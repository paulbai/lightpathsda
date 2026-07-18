"""
app/db/queries/notifications.py — push subscriptions & event reminders.

INVARIANT: every read/write is scoped by device_id.
"""

from __future__ import annotations

from app.db.client import get_supabase


def create_event_reminder(device_id: str, calendar_event_id: str, remind_at: str) -> dict:
    """Insert (or replace) a reminder for (device, event). remind_at is ISO date/time."""
    sb = get_supabase()
    # Enforce one reminder per (device, event) — clear any existing first.
    sb.table("event_reminders").delete().eq("device_id", device_id).eq(
        "calendar_event_id", calendar_event_id
    ).execute()
    result = sb.table("event_reminders").insert(
        {
            "device_id": device_id,
            "calendar_event_id": calendar_event_id,
            "remind_at": remind_at,
            "is_sent": False,
        }
    ).execute()
    return result.data[0]


def delete_event_reminder(device_id: str, calendar_event_id: str) -> None:
    sb = get_supabase()
    sb.table("event_reminders").delete().eq("device_id", device_id).eq(
        "calendar_event_id", calendar_event_id
    ).execute()


def upsert_push_subscription(
    device_id: str, endpoint: str, p256dh_key: str, auth_key: str
) -> dict:
    """Store a Web Push subscription (UNIQUE(device_id, endpoint)); delivery
    runs in the daily cron once VAPID keys are configured."""
    sb = get_supabase()
    sb.table("push_subscriptions").delete().eq("device_id", device_id).eq(
        "endpoint", endpoint
    ).execute()
    result = sb.table("push_subscriptions").insert(
        {
            "device_id": device_id,
            "endpoint": endpoint,
            "p256dh_key": p256dh_key,
            "auth_key": auth_key,
        }
    ).execute()
    return result.data[0]


def list_event_reminders(device_id: str) -> list[dict]:
    sb = get_supabase()
    result = (
        sb.table("event_reminders").select("*").eq("device_id", device_id).execute()
    )
    return result.data or []
