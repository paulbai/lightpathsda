"""
app/db/queries/calendar.py — calendar_events queries.

The calendar is PUBLIC: these reads take NO device_id and are not scoped to a
device. Writes happen only through the admin path (service role / RLS policy).
"""

from __future__ import annotations

from typing import Optional

from app.db.client import get_supabase


def list_events(
    year: Optional[int] = None,
    month: Optional[int] = None,
    category: Optional[str] = None,
) -> list[dict]:
    """List calendar events, optionally filtered by year, month, or category.

    No device scoping — the calendar is fully public (PRD §5.7.6).
    """
    sb = get_supabase()
    query = sb.table("calendar_events").select("*")
    if year is not None:
        query = query.eq("event_year", year)
    if category is not None:
        query = query.eq("category", category)
    if month is not None and year is not None:
        # Month window on event_date_start (inclusive start, exclusive next month).
        start = f"{year:04d}-{month:02d}-01"
        end_year, end_month = (year + 1, 1) if month == 12 else (year, month + 1)
        end = f"{end_year:04d}-{end_month:02d}-01"
        query = query.gte("event_date_start", start).lt("event_date_start", end)
    result = query.order("event_date_start", desc=False).execute()
    return result.data or []


def list_upcoming(from_date: str, limit: int = 5) -> list[dict]:
    """Next `limit` events on or after from_date (YYYY-MM-DD). Public."""
    sb = get_supabase()
    result = (
        sb.table("calendar_events")
        .select("*")
        .gte("event_date_start", from_date)
        .order("event_date_start", desc=False)
        .limit(limit)
        .execute()
    )
    return result.data or []


def get_event(event_id: str) -> Optional[dict]:
    sb = get_supabase()
    result = (
        sb.table("calendar_events").select("*").eq("id", event_id).limit(1).execute()
    )
    data = result.data or []
    return data[0] if data else None


# -- Admin writes (service role; RLS admin policy applies in production) ------
def create_event(event: dict) -> dict:
    sb = get_supabase()
    result = sb.table("calendar_events").insert(event).execute()
    return result.data[0]


def update_event(event_id: str, fields: dict) -> Optional[dict]:
    sb = get_supabase()
    result = (
        sb.table("calendar_events").update(fields).eq("id", event_id).execute()
    )
    data = result.data or []
    return data[0] if data else None


def delete_event(event_id: str) -> None:
    sb = get_supabase()
    sb.table("calendar_events").delete().eq("id", event_id).execute()
