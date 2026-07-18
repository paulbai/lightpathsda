"""
app/api/v1/onboarding.py — New Believer Onboarding Path endpoints.

  GET  /onboarding/stages     PUBLIC — list the 9 stages
  GET  /onboarding/progress   device-scoped — this device's stage progress
  POST /onboarding/progress   device-scoped — upsert one stage's progress

Stage teaching content lives in the frontend (device-first, works offline);
the backend records progress so it survives if the corpus/UX evolves.
"""

from typing import Literal, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.db.queries import progress as progress_q
from app.dependencies import get_device_id
from app.models.response import APIResponse

router = APIRouter(prefix="/onboarding", tags=["onboarding"])


class OnboardingProgressRequest(BaseModel):
    stage_id: int = Field(ge=1, le=9)
    status: Literal["not_started", "in_progress", "completed"]
    comprehension_responses: Optional[dict] = None


@router.get("/stages", response_model=APIResponse)
def list_stages() -> APIResponse:
    """Public list of the 9 onboarding stages (PRD §5.3.2)."""
    stages = progress_q.list_onboarding_stages()
    return APIResponse(success=True, data=stages, meta={"count": len(stages)})


@router.get("/progress", response_model=APIResponse)
def get_progress(device_id: str = Depends(get_device_id)) -> APIResponse:
    rows = progress_q.get_onboarding_progress(device_id)
    return APIResponse(success=True, data=rows, meta={"count": len(rows)})


@router.post("/progress", response_model=APIResponse)
def update_progress(
    body: OnboardingProgressRequest,
    device_id: str = Depends(get_device_id),
) -> APIResponse:
    row = progress_q.upsert_onboarding_progress(
        device_id, body.stage_id, body.status, body.comprehension_responses
    )
    return APIResponse(success=True, data=row)
