"""
app/db/queries/progress.py — study & onboarding progress queries.

INVARIANT: every read/write of user_study_progress and onboarding_progress
filters by device_id. study_tracks and onboarding_stages are PUBLIC catalogues
(no device scope on their listing).
"""

from __future__ import annotations

from datetime import datetime, timezone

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


def upsert_onboarding_progress(
    device_id: str,
    stage_id: int,
    status: str,
) -> dict:
    """Upsert on the composite (device_id, stage_id) key — device-scoped."""
    sb = get_supabase()
    now = datetime.now(timezone.utc).isoformat()
    fields = {
        "status": status,
        "completed_at": now if status == "completed" else None,
        "updated_at": now,
    }
    existing = (
        sb.table("onboarding_progress")
        .select("*")
        .eq("device_id", device_id)  # mandatory device scope
        .eq("stage_id", stage_id)
        .limit(1)
        .execute()
    ).data or []
    if existing:
        result = (
            sb.table("onboarding_progress")
            .update(fields)
            .eq("device_id", device_id)
            .eq("stage_id", stage_id)
            .execute()
        )
        return _without_reflections(result.data[0])
    result = sb.table("onboarding_progress").insert(
        {"device_id": device_id, "stage_id": stage_id, **fields}
    ).execute()
    return _without_reflections(result.data[0])


def get_onboarding_progress(device_id: str) -> list[dict]:
    sb = get_supabase()
    result = (
        sb.table("onboarding_progress")
        .select("*")
        .eq("device_id", device_id)  # mandatory device scope
        .execute()
    )
    return [_without_reflections(row) for row in result.data or []]


def _without_reflections(row: dict) -> dict:
    """Defence in depth for rows created before migration 010 is deployed."""
    return {key: value for key, value in row.items() if key != "comprehension_responses"}
