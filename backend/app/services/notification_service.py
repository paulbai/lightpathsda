"""
app/services/notification_service.py — reminder creation (Technical Architecture §11).

create_reminder computes remind_at = event_date_start - 7 days and stores it.
Actual Web Push delivery (pywebpush + VAPID) runs in the daily cron job
app/jobs/notification_dispatch.py — Phase 3.
"""

from __future__ import annotations

from datetime import date, timedelta

from app.db.queries import calendar as calendar_q
from app.db.queries import notifications as notifications_q

REMIND_DAYS_BEFORE = 7


def create_reminder(device_id: str, calendar_event_id: str) -> dict | None:
    """Create a 7-days-before reminder for an event the calendar knows about."""
    event = calendar_q.get_event(calendar_event_id)
    if not event:
        return None
    start = str(event["event_date_start"])  # YYYY-MM-DD
    y, m, d = (int(p) for p in start.split("-"))
    remind_at = (date(y, m, d) - timedelta(days=REMIND_DAYS_BEFORE)).isoformat()
    return notifications_q.create_event_reminder(device_id, calendar_event_id, remind_at)


def remove_reminder(device_id: str, calendar_event_id: str) -> None:
    notifications_q.delete_event_reminder(device_id, calendar_event_id)
