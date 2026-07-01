"""
app/db/queries/progress.py — study & onboarding progress queries.

INVARIANT: every read/write of user_study_progress and onboarding_progress
filters by device_id. study_tracks and onboarding_stages are PUBLIC catalogues
(no device scope on their listing).

TODO (Phase 2/3 — Study Plan & Onboarding verticals):
    * upsert_study_progress(device_id, track_id, session_id, status, journal)
    * get_track_progress(device_id, track_id)
    * upsert_onboarding_progress(device_id, stage_id, status, responses)
    * get_onboarding_progress(device_id)
  Each mutation must include WHERE device_id = $1 and use the UNIQUE
  (device_id, session_id) / (device_id, stage_id) constraints for upserts.
"""

from __future__ import annotations

from app.db.client import get_supabase


def list_study_tracks() -> list[dict]:
    """Public catalogue listing (GET /study-plan/tracks). No device scope."""
    sb = get_supabase()
    result = (
        sb.table("study_tracks")
        .select("*")
        .eq("is_active", True)
        .order("sort_order", desc=False)
        .execute()
    )
    return result.data or []


def list_onboarding_stages() -> list[dict]:
    """Public catalogue listing (GET /onboarding/stages). No device scope."""
    sb = get_supabase()
    result = (
        sb.table("onboarding_stages")
        .select("*")
        .order("stage_number", desc=False)
        .execute()
    )
    return result.data or []
