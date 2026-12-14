"""
app/api/v1/chat.py — Core RAG Q&A endpoints.

  POST /chat                  non-streaming JSON answer (strict guarantee)
  POST /chat/stream           SSE token stream
  GET  /chat/history/{id}     conversation history (device-scoped)

All require a valid X-Device-ID (get_device_id). Rate limit: 20/hour/peer IP
(Technical Architecture §15.2). Every persisted answer carries its citations;
every suppressed/flagged answer is written to audit_logs.
"""

import json
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse

from app.db.queries import audit as audit_q
from app.db.queries import sessions as sessions_q
from app.dependencies import get_device_id
from app.models.domain import ChatTurn
from app.models.request import ChatRequest, FeedbackRequest
from app.models.response import APIResponse, ChatResponse
from app.rate_limit import limiter
from app.services.rag import guardrails, pipeline

router = APIRouter(prefix="/chat", tags=["chat"])

HISTORY_TURNS = 20  # context window (PRD §5.1.4: >= 20 turns per session)


def _ensure_session(device_id: str, session_id: Optional[str], mode: str) -> str:
    """Return a session id owned by this device, creating one if needed."""
    if session_id:
        existing = sessions_q.get_session(device_id, session_id)
        if existing:
            return existing["id"]
    return sessions_q.create_session(device_id, mode=mode)["id"]


def _history_turns(device_id: str, session_id: str) -> list[ChatTurn]:
    rows = sessions_q.get_history(device_id, session_id)[-HISTORY_TURNS:]
    return [ChatTurn(role=r["role"], content=r["content"]) for r in rows]


@router.post("", response_model=APIResponse)
@limiter.limit("20/hour")
def chat(
    request: Request,
    body: ChatRequest,
    device_id: str = Depends(get_device_id),
) -> APIResponse:
    session_id = _ensure_session(device_id, body.session_id, body.mode)
    history = _history_turns(device_id, session_id)
    sessions_q.add_message(session_id, "user", body.query)

    # Pre-query crisis / length guardrails (skips RAG entirely on crisis).
    try:
        guardrails.check_pre_query(body.query)
    except guardrails.QueryRejected as rejected:
        return _persist_and_respond(
            device_id, session_id, body.query, rejected.message,
            citations=[], flagged=rejected.flag_type is not None,
            flag_type=rejected.flag_type,
            flag_detail="Pre-query guardrail",
        )

    # Retrieval + generation. NoCorpusResultsError -> "not found", not a 500.
    try:
        result = pipeline.generate_answer(body.query, mode=body.mode, history=history)
    except pipeline.NoCorpusResultsError:
        return _persist_and_respond(
            device_id, session_id, body.query, guardrails.NOT_FOUND_MESSAGE,
            citations=[], flagged=True, flag_type="out_of_scope",
            flag_detail="No chunk cleared the similarity threshold.",
        )

    return _persist_and_respond(
        device_id, session_id, body.query, result["answer"],
        citations=result["citations"], flagged=result["flagged"],
        flag_type=result.get("flag_type"), flag_detail=result.get("flag_detail"),
        retrieved_chunks=result.get("retrieved_chunks"),
        tokens_used=result.get("tokens_used"),
    )


def _persist_and_respond(
    device_id: str,
    session_id: str,
    query: str,
    answer: str,
    *,
    citations,
    flagged: bool,
    flag_type: Optional[str],
    flag_detail: Optional[str] = None,
    retrieved_chunks=None,
    tokens_used=None,
) -> APIResponse:
    msg = sessions_q.add_message(
        session_id, "assistant", answer,
        citations=citations or None, is_flagged=flagged,
        flag_reason=flag_type, tokens_used=tokens_used,
    )
    if flag_type:
        audit_q.write_audit_log(
            flag_type=flag_type, query_text=query, response_text=answer,
            device_id=device_id, message_id=msg["id"], flag_detail=flag_detail,
            retrieved_chunks=retrieved_chunks,
        )
    return APIResponse(
        success=True,
        data=ChatResponse(
            session_id=session_id, message_id=msg["id"], answer=answer,
            citations=citations or [], flagged=flagged,
        ),
    )


@router.post("/stream")
@limiter.limit("20/hour")
def chat_stream(
    request: Request,
    body: ChatRequest,
    device_id: str = Depends(get_device_id),
) -> StreamingResponse:
    """SSE stream whose answer is validated before its first token is sent."""
    query = body.query
    sid = _ensure_session(device_id, body.session_id, body.mode)
    history = _history_turns(device_id, sid)
    sessions_q.add_message(sid, "user", query)

    def event_stream():
        def sse(payload: dict) -> str:
            return f"data: {json.dumps(payload)}\n\n"

        # Pre-query guardrail (crisis/length) before opening the model stream.
        try:
            guardrails.check_pre_query(query)
        except guardrails.QueryRejected as rejected:
            sessions_q.add_message(
                sid, "assistant", rejected.message, is_flagged=True,
                flag_reason=rejected.flag_type,
            )
            if rejected.flag_type:
                audit_q.write_audit_log(
                    flag_type=rejected.flag_type, query_text=query,
                    response_text=rejected.message, device_id=device_id,
                )
            yield sse({"type": "flagged", "flag_type": rejected.flag_type, "value": rejected.message})
            yield sse({"type": "done", "session_id": sid})
            return

        accumulated: list[str] = []
        flag_type = None
        flag_detail = None
        suppressed_text = None
        retrieved = None
        try:
            for event in pipeline.stream_answer(query, mode=body.mode, history=history):
                etype = event.get("type")
                if etype == "done":
                    # The route appends persistence metadata first, then emits
                    # the sole terminal frame for a consistent SSE contract.
                    continue
                if etype == "token":
                    accumulated.append(event["value"])
                elif etype == "citations":
                    flag_type = event.get("flag_type")
                elif etype == "flagged":
                    flag_type = event.get("flag_type")
                    flag_detail = event.get("flag_detail")
                    suppressed_text = event.get("value")
                    retrieved = event.get("retrieved_chunks")
                yield sse({**event, "session_id": sid})
        except pipeline.NoCorpusResultsError:
            suppressed_text = guardrails.NOT_FOUND_MESSAGE
            flag_type = "out_of_scope"
            flag_detail = "No chunk cleared the similarity threshold."
            yield sse({"type": "flagged", "flag_type": flag_type, "value": suppressed_text, "session_id": sid})

        # Persist + audit after the stream completes.
        answer = suppressed_text if suppressed_text is not None else "".join(accumulated)
        flagged = flag_type is not None
        msg = sessions_q.add_message(
            sid, "assistant", answer,
            citations=None,  # citations were already sent in the SSE response
            is_flagged=flagged, flag_reason=flag_type,
        )
        if flag_type:
            audit_q.write_audit_log(
                flag_type=flag_type, query_text=query, response_text=answer,
                device_id=device_id, message_id=msg["id"], flag_detail=flag_detail,
                retrieved_chunks=retrieved,
            )
        # Final frame: hand the client the persisted message id (for feedback).
        yield sse({"type": "saved", "message_id": msg["id"], "session_id": sid})
        yield sse({"type": "done", "session_id": sid})

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no"},
    )


@router.post("/feedback", response_model=APIResponse)
def rate_message(
    body: FeedbackRequest,
    device_id: str = Depends(get_device_id),
) -> APIResponse:
    """Thumbs up/down on an assistant answer (accuracy KPI, PRD §3.2)."""
    updated = sessions_q.set_message_rating(device_id, body.message_id, body.rating)
    if updated is None:
        raise HTTPException(status_code=404, detail="Message not found")
    return APIResponse(success=True, data={"message_id": body.message_id, "rating": body.rating})


@router.get("/history/{session_id}", response_model=APIResponse)
def chat_history(
    session_id: str,
    device_id: str = Depends(get_device_id),
) -> APIResponse:
    """Return the message history for a session the device owns (empty if not)."""
    messages = sessions_q.get_history(device_id, session_id)
    return APIResponse(success=True, data={"session_id": session_id, "messages": messages})
