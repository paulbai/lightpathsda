"""
app/db/queries/audit.py — audit_logs writes/reads.

The post-response guardrails layer writes here whenever a response is
suppressed or flagged (Technical Architecture §7.6). This is the ledger
behind the anti-hallucination guarantee.
"""

from __future__ import annotations

from typing import Optional

from app.db.client import get_supabase


def write_audit_log(
    *,
    flag_type: str,
    query_text: str,
    response_text: str,
    device_id: Optional[str] = None,
    message_id: Optional[str] = None,
    flag_detail: Optional[str] = None,
    retrieved_chunks: Optional[list[dict]] = None,
) -> dict:
    """Record a flagged/suppressed response for pastoral review."""
    sb = get_supabase()
    row = {
        "flag_type": flag_type,  # no_citation | hallucination_suspect | pastoral_authority_language | out_of_scope
        "device_id": device_id,
        "message_id": message_id,
        "flag_detail": flag_detail,
        "query_text": query_text,
        "response_text": response_text,
        "retrieved_chunks": retrieved_chunks,
        # Explicit (not relying on the SQL default) so the in-memory LOCAL_MODE
        # store filters correctly too.
        "review_status": "pending",
    }
    result = sb.table("audit_logs").insert(row).execute()
    return result.data[0]


def list_audit_logs(review_status: str = "pending") -> list[dict]:
    """Admin: the pastoral review queue (Technical Architecture §12)."""
    sb = get_supabase()
    result = (
        sb.table("audit_logs")
        .select("*")
        .eq("review_status", review_status)
        .order("created_at", desc=True)
        .execute()
    )
    return result.data or []


def resolve_audit_log(
    audit_id: str, review_status: str, review_note: Optional[str] = None
) -> Optional[dict]:
    """Admin: mark an audit entry resolved/escalated with an optional note."""
    from datetime import datetime, timezone

    sb = get_supabase()
    result = (
        sb.table("audit_logs")
        .update(
            {
                "review_status": review_status,
                "review_note": review_note,
                "reviewed_at": datetime.now(timezone.utc).isoformat(),
            }
        )
        .eq("id", audit_id)
        .execute()
    )
    data = result.data or []
    return data[0] if data else None
