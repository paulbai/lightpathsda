"""
app/db/queries/sessions.py — chat_sessions and chat_messages queries.

INVARIANT (Technical Architecture §9.2): every function that reads user data
MUST filter by device_id. There is no path here that returns one device's
data to another. chat_messages are reached only via a session that has first
been confirmed to belong to the device.
"""

from __future__ import annotations

from typing import Optional

from app.db.client import get_supabase
from app.models.domain import Citation


def create_session(device_id: str, mode: str = "qa", title: Optional[str] = None) -> dict:
    sb = get_supabase()
    result = (
        sb.table("chat_sessions")
        .insert({"device_id": device_id, "mode": mode, "title": title})
        .execute()
    )
    return result.data[0]


def get_session(device_id: str, session_id: str) -> Optional[dict]:
    """Fetch a session ONLY if it belongs to this device."""
    sb = get_supabase()
    result = (
        sb.table("chat_sessions")
        .select("*")
        .eq("device_id", device_id)  # mandatory device scope
        .eq("id", session_id)
        .limit(1)
        .execute()
    )
    data = result.data or []
    return data[0] if data else None


def list_sessions_for_device(device_id: str) -> list[dict]:
    sb = get_supabase()
    result = (
        sb.table("chat_sessions")
        .select("*")
        .eq("device_id", device_id)  # mandatory device scope
        .order("updated_at", desc=True)
        .execute()
    )
    return result.data or []


def add_message(
    session_id: str,
    role: str,
    content: str,
    citations: Optional[list[Citation]] = None,
    is_flagged: bool = False,
    flag_reason: Optional[str] = None,
    tokens_used: Optional[int] = None,
) -> dict:
    sb = get_supabase()
    row = {
        "session_id": session_id,
        "role": role,
        "content": content,
        "citations": [c.model_dump() for c in citations] if citations else None,
        "is_flagged": is_flagged,
        "flag_reason": flag_reason,
        "tokens_used": tokens_used,
    }
    result = sb.table("chat_messages").insert(row).execute()
    return result.data[0]


def set_message_rating(device_id: str, message_id: str, rating: str) -> Optional[dict]:
    """Rate an assistant message — only if it belongs to this device's session."""
    sb = get_supabase()
    found = (
        sb.table("chat_messages").select("*").eq("id", message_id).limit(1).execute()
    ).data or []
    if not found:
        return None
    message = found[0]
    if get_session(device_id, message["session_id"]) is None:
        return None  # not this device's message
    result = (
        sb.table("chat_messages").update({"rating": rating}).eq("id", message_id).execute()
    )
    data = result.data or []
    return data[0] if data else None


def get_history(device_id: str, session_id: str) -> list[dict]:
    """Return all messages for a session the device owns (GET /chat/history)."""
    if get_session(device_id, session_id) is None:
        return []  # not this device's session -> nothing
    sb = get_supabase()
    result = (
        sb.table("chat_messages")
        .select("*")
        .eq("session_id", session_id)
        .order("created_at", desc=False)
        .execute()
    )
    return result.data or []
