"""
app/api/v1/onboarding.py — New Believer Onboarding Path endpoints.

  GET  /onboarding/stages     PUBLIC — list the 9 stages (implemented)
  POST /onboarding/progress   device-scoped — update stage progress (TODO)

The stages listing is fully public (no device_id).
"""

from __future__ import annotations

from fastapi import APIRouter

from app.db.queries import progress as progress_q
from app.models.response import APIResponse

router = APIRouter(prefix="/onboarding", tags=["onboarding"])


@router.get("/stages", response_model=APIResponse)
def list_stages() -> APIResponse:
    """Public list of the 9 onboarding stages (PRD §5.3.2)."""
    stages = progress_q.list_onboarding_stages()
    return APIResponse(success=True, data=stages, meta={"count": len(stages)})


# TODO (Phase 2/3 — New Believer Path):
#   POST /progress -> upsert onboarding_progress for (device_id, stage_id):
#     status, comprehension_responses (JSONB), completed_at. Depends(get_device_id),
#     filter by device_id, respect UNIQUE(device_id, stage_id).
#   Free-question handling within a stage uses the RAG pipeline in mode
#   "onboarding" (ONBOARDING_PROMPT) — reuse app.services.rag.pipeline.
