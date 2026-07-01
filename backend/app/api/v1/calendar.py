"""
app/api/v1/calendar.py — GC Calendar endpoints. FULLY PUBLIC.

  GET /calendar/events            list events (filter by year/month/category)
  GET /calendar/events/upcoming   next 5 events

CRITICAL: these routes take NO X-Device-ID and have NO get_device_id
dependency. A login prompt is never shown on the calendar (PRD §5.7.6,
Technical Architecture key invariant #6).
"""

from __future__ import annotations

from datetime import date, datetime, timezone
from typing import Optional

from fastapi import APIRouter, Query

from app.db.queries import calendar as calendar_q
from app.models.response import APIResponse

router = APIRouter(prefix="/calendar", tags=["calendar"])


@router.get("/events", response_model=APIResponse)
def list_events(
    year: Optional[int] = Query(None),
    month: Optional[int] = Query(None, ge=1, le=12),
    category: Optional[str] = Query(None),
) -> APIResponse:
    """Public list of calendar events. Defaults to the current year."""
    if year is None:
        year = datetime.now(timezone.utc).year
    events = calendar_q.list_events(year=year, month=month, category=category)
    return APIResponse(success=True, data=events, meta={"year": year, "count": len(events)})


@router.get("/events/upcoming", response_model=APIResponse)
def upcoming_events(limit: int = Query(5, ge=1, le=20)) -> APIResponse:
    """Public list of the next `limit` events from today onward."""
    today = date.today().isoformat()
    events = calendar_q.list_upcoming(from_date=today, limit=limit)
    return APIResponse(success=True, data=events, meta={"count": len(events)})
