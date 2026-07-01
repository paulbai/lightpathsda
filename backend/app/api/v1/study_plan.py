"""
app/api/v1/study_plan.py — Personal Study Plan endpoints.

  GET  /study-plan/tracks         PUBLIC — list active tracks (implemented)
  GET  /study-plan/tracks/{id}    device-scoped — track + progress (TODO)
  POST /study-plan/progress       device-scoped — mark session complete (TODO)

The tracks listing is fully public (no device_id) per the key invariants.
"""

from __future__ import annotations

from fastapi import APIRouter

from app.db.queries import progress as progress_q
from app.models.response import APIResponse

router = APIRouter(prefix="/study-plan", tags=["study-plan"])


@router.get("/tracks", response_model=APIResponse)
def list_tracks() -> APIResponse:
    """Public catalogue of the 8 study tracks (PRD §5.6.2)."""
    tracks = progress_q.list_study_tracks()
    return APIResponse(success=True, data=tracks, meta={"count": len(tracks)})


# TODO (Phase 3 — Study Plan Generator):
#   GET /tracks/{id}  -> track detail + this device's session progress
#     (Depends(get_device_id); progress_q.get_track_progress(device_id, id))
#   POST /progress    -> upsert user_study_progress for (device_id, session_id);
#     mark complete / skipped, store optional journal_entry. Must filter by
#     device_id and respect UNIQUE(device_id, session_id).
