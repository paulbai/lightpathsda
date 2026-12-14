"""
app/api/v1/sabbath_school.py — Sabbath School Preparation Assistant.

  POST /sabbath-school/generate   device-scoped, rate limit 10/day per peer IP (§15.2)

Generates the 6-section lesson package (PRD §5.4.2) via the RAG pipeline in
mode "sabbath_school" (production) or the offline composer (LOCAL_MODE).
"""

from fastapi import APIRouter, Depends, Request

from app.dependencies import get_device_id
from app.models.request import SabbathSchoolRequest
from app.models.response import APIResponse, LessonPackage, LessonSection
from app.rate_limit import limiter
from app.services.features import sabbath_school
from app.services.rag import guardrails, pipeline

router = APIRouter(prefix="/sabbath-school", tags=["sabbath-school"])


@router.post("/generate", response_model=APIResponse)
@limiter.limit("10/day")
def generate(
    request: Request,
    body: SabbathSchoolRequest,
    device_id: str = Depends(get_device_id),
) -> APIResponse:
    try:
        package = sabbath_school.generate_lesson(body.lesson_title, body.quarterly_theme)
    except pipeline.NoCorpusResultsError:
        package = LessonPackage(
            title=body.lesson_title,
            theme=body.quarterly_theme,
            sections=[LessonSection(heading="Not found", content=guardrails.NOT_FOUND_MESSAGE)],
            citations=[],
            flagged=True,
        )
    return APIResponse(success=True, data=package)
