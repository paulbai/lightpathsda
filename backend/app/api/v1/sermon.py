"""
app/api/v1/sermon.py — Sermon Builder.

  POST /sermon/generate   device-scoped, rate limit 10/day per peer IP (§15.2)

NOTE: no `from __future__ import annotations` here — it breaks FastAPI body
introspection under the slowapi decorator (see the chat.py regression).
"""

from fastapi import APIRouter, Depends, Request

from app.dependencies import get_device_id
from app.models.request import SermonRequest
from app.models.response import APIResponse, LessonPackage, LessonSection
from app.rate_limit import limiter
from app.services.features import sermon
from app.services.rag import guardrails, pipeline

router = APIRouter(prefix="/sermon", tags=["sermon"])


@router.post("/generate", response_model=APIResponse)
@limiter.limit("10/day")
def generate(
    request: Request,
    body: SermonRequest,
    device_id: str = Depends(get_device_id),
) -> APIResponse:
    try:
        package = sermon.generate_sermon(
            topic=body.topic,
            scripture=body.scripture,
            context=body.context,
            audience=body.audience,
            length=body.length,
        )
    except pipeline.NoCorpusResultsError:
        subject = body.topic or body.scripture or "your request"
        package = LessonPackage(
            title=f"Sermon: {subject}",
            theme=None,
            sections=[LessonSection(heading="Not found", content=guardrails.NOT_FOUND_MESSAGE)],
            citations=[],
            flagged=True,
        )
    return APIResponse(success=True, data=package)
