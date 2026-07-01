"""
app/db/queries/devices.py — queries against public.devices.

The devices table is the identity anchor. These functions are the only place
device rows are read or written.
"""

from __future__ import annotations

from typing import Optional

from app.db.client import get_supabase


def upsert_device(device_id: str, display_name: str = "Friend") -> dict:
    """Insert or update a device on first visit / re-register.

    Called by POST /device/register. last_seen_at is refreshed on every call.
    """
    sb = get_supabase()
    row = {
        "device_id": device_id,
        "display_name": display_name or "Friend",
        "last_seen_at": "now()",
    }
    result = sb.table("devices").upsert(row, on_conflict="device_id").execute()
    return (result.data or [row])[0]


def update_display_name(device_id: str, display_name: str) -> Optional[dict]:
    """Update display_name for a device (PATCH /device/name)."""
    sb = get_supabase()
    result = (
        sb.table("devices")
        .update({"display_name": display_name})
        .eq("device_id", device_id)  # mandatory device scope
        .execute()
    )
    data = result.data or []
    return data[0] if data else None


def mark_disclaimer_seen(device_id: str) -> None:
    """Record that the one-time disclaimer has been shown on this device."""
    sb = get_supabase()
    sb.table("devices").update({"disclaimer_seen": True}).eq(
        "device_id", device_id
    ).execute()
