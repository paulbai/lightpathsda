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
    }
    result = sb.table("audit_logs").insert(row).execute()
    return result.data[0]
