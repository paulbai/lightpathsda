"""
app/services/rag/pipeline.py — RAG orchestration.

Ties every stage together (Technical Architecture §7.3):

    pre-query guardrails
      -> embed query (OpenAI)
      -> retrieve candidates (Pinecone, top_k=20, source-filtered by mode)
      -> rerank (cross-encoder) -> top_k=7
      -> threshold gate: drop chunks with cosine < RAG_MIN_SIMILARITY_THRESHOLD
      -> if 0 remain: raise NoCorpusResultsError (returns "not found", not 500)
      -> assemble numbered context [1]..[n]
      -> Claude Sonnet generates an answer with inline [n] markers
      -> post-response guardrails (zero citations / out-of-range / pastoral)
      -> resolve citations for the Chain of Evidence

Both a non-streaming (generate_answer) and an SSE-compatible (stream_answer)
entry point are provided. The streaming path buffers model output until the
same post-response validation used by generate_answer has succeeded, then
emits safe token chunks. No raw model token reaches a user before validation.
"""

from __future__ import annotations

from functools import lru_cache
from typing import TYPE_CHECKING, Iterator, Optional

from app.config import settings
from app.models.domain import ChatTurn, Citation, RetrievedChunk
from app.services.rag import guardrails
from app.services.rag.citation_resolver import resolve_citations
from app.services.rag.embedder import embed_query
from app.services.rag.reranker import rerank
from app.services.rag.retriever import retrieve
from app.services.rag.system_prompts import (
    BASE_SYSTEM_PROMPT,
    ONBOARDING_PROMPT,
    SABBATH_SCHOOL_PROMPT,
    SERMON_PROMPT,
)

if TYPE_CHECKING:
    from anthropic import Anthropic

ANTHROPIC_MODEL = "claude-sonnet-4-6"
MAX_TOKENS = 4096

PROMPT_BY_MODE = {
    "qa": BASE_SYSTEM_PROMPT,
    "sabbath_school": SABBATH_SCHOOL_PROMPT,
    "sermon": SERMON_PROMPT,
    "onboarding": ONBOARDING_PROMPT,
}


# -- Pipeline errors (Technical Architecture §16.2) --------------------------
class RagPipelineError(Exception):
    pass


class NoCorpusResultsError(RagPipelineError):
    """No chunk cleared the similarity threshold. Returns 'not found', not 500."""


class CitationResolutionError(RagPipelineError):
    """A cited chunk could not be resolved. Flagged in audit_logs."""


@lru_cache(maxsize=1)
def _anthropic() -> "Anthropic":
    import anthropic

    return anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)


def _assemble_context(chunks: list[RetrievedChunk]) -> str:
    """Number chunks [1]..[n] in priority order for the model and citations."""
    blocks = []
    for i, c in enumerate(chunks, start=1):
        ref = c.metadata.get("reference") or c.source_tier
        blocks.append(f"[{i}] (source: {c.source_tier}; {ref})\n{c.text}")
    return "\n\n".join(blocks)


def _build_messages(context: str, query: str, history: Optional[list[ChatTurn]]):
    messages = []
    for turn in history or []:
        messages.append({"role": turn.role, "content": turn.content})
    messages.append(
        {"role": "user", "content": f"CONTEXT:\n{context}\n\nQUESTION:\n{query}"}
    )
    return messages


def _gate_retrieval(query: str, mode: str) -> list[RetrievedChunk]:
    """Run pre-checks + retrieve + rerank + threshold. Raise if nothing passes.

    This is the part that MUST happen before any token reaches the user.
    """
    guardrails.check_pre_query(query)  # may raise QueryRejected

    if settings.LOCAL_MODE:
        # Offline lexical search over the public-domain sample corpus.
        from app.services.rag.local import backend as local_backend

        kept = local_backend.search(query, mode=mode)
        if not kept:
            raise NoCorpusResultsError(guardrails.NOT_FOUND_MESSAGE)
        return kept

    embedding = embed_query(query)
    candidates = retrieve(embedding, mode=mode, top_k=settings.RAG_TOP_K_RETRIEVAL)
    reranked = rerank(query, candidates, top_k=settings.RAG_TOP_K_FINAL)
    kept = [c for c in reranked if c.score >= settings.RAG_MIN_SIMILARITY_THRESHOLD]
    if not kept:
        raise NoCorpusResultsError(guardrails.NOT_FOUND_MESSAGE)
    return kept


def generate_answer(
    query: str,
    mode: str = "qa",
    history: Optional[list[ChatTurn]] = None,
) -> dict:
    """Non-streaming generation with full anti-hallucination enforcement.

    Returns a dict: {answer, citations, flagged, flag_type, flag_detail,
    retrieved_chunks, tokens_used}. The caller (chat route) persists the
    message and, when flagged is True, writes the audit log.
    """
    chunks = _gate_retrieval(query, mode)  # raises NoCorpusResultsError if empty

    if settings.LOCAL_MODE:
        from app.services.rag.local import backend as local_backend

        raw = local_backend.compose_answer(chunks)
        tokens_used = None
    else:
        context = _assemble_context(chunks)
        system_prompt = PROMPT_BY_MODE.get(mode, BASE_SYSTEM_PROMPT)
        message = _anthropic().messages.create(
            model=ANTHROPIC_MODEL,
            max_tokens=MAX_TOKENS,
            system=system_prompt,
            messages=_build_messages(context, query, history),
        )
        raw = "".join(block.text for block in message.content if block.type == "text")
        tokens_used = getattr(getattr(message, "usage", None), "output_tokens", None)

    post = guardrails.check_post_response(raw, num_retrieved=len(chunks))

    if not post.ok:
        # Suppressed: return the "not found" message; caller writes audit_logs.
        return {
            "answer": post.text,
            "citations": [],
            "flagged": True,
            "flag_type": post.flag_type,
            "flag_detail": post.flag_detail,
            "retrieved_chunks": [c.model_dump() for c in chunks],
            "tokens_used": tokens_used,
        }

    citations: list[Citation] = resolve_citations(chunks)
    return {
        "answer": post.text,
        "citations": citations,
        "flagged": post.flag_type is not None,  # e.g. pastoral language stripped
        "flag_type": post.flag_type,
        "flag_detail": post.flag_detail,
        "retrieved_chunks": [c.model_dump() for c in chunks],
        "tokens_used": tokens_used,
    }


def stream_answer(
    query: str,
    mode: str = "qa",
    history: Optional[list[ChatTurn]] = None,
) -> Iterator[dict]:
    """Streaming generation. Yields event dicts the SSE route serialises:

        {"type": "token", "value": "..."}        repeated
        {"type": "citations", "value": [...] }    on success
        {"type": "flagged", "flag_type": "...", "value": NOT_FOUND}  on failure
        {"type": "done"}                          always last

    Retrieval and post-response validation happen before the first token. The
    resulting safe answer is chunked into token-style events for the existing
    SSE client protocol.
    """
    chunks = _gate_retrieval(query, mode)  # raises before any token is sent

    accumulated: list[str] = []
    if settings.LOCAL_MODE:
        from app.services.rag.local import backend as local_backend

        for piece in local_backend.stream_answer(chunks):
            accumulated.append(piece)
    else:
        context = _assemble_context(chunks)
        system_prompt = PROMPT_BY_MODE.get(mode, BASE_SYSTEM_PROMPT)
        with _anthropic().messages.stream(
            model=ANTHROPIC_MODEL,
            max_tokens=MAX_TOKENS,
            system=system_prompt,
            messages=_build_messages(context, query, history),
        ) as stream:
            for text in stream.text_stream:
                accumulated.append(text)

    raw = "".join(accumulated)
    post = guardrails.check_post_response(raw, num_retrieved=len(chunks))

    if not post.ok:
        yield {
            "type": "flagged",
            "flag_type": post.flag_type,
            "flag_detail": post.flag_detail,
            "value": post.text,
            "retrieved_chunks": [c.model_dump() for c in chunks],
        }
    else:
        for piece in _safe_token_chunks(post.text):
            yield {"type": "token", "value": piece}
        yield {
            "type": "citations",
            "value": [c.model_dump() for c in resolve_citations(chunks)],
            "flag_type": post.flag_type,
        }
    yield {"type": "done"}


def _safe_token_chunks(text: str, size: int = 64) -> Iterator[str]:
    """Emit bounded chunks only after the complete response has been approved."""
    for start in range(0, len(text), size):
        yield text[start : start + size]
