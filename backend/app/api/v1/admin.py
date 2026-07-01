"""
app/api/v1/admin.py — admin-only endpoints. Gated by require_admin (X-Admin-Token).

  POST /admin/calendar              create/update a calendar event (TODO)
  GET  /admin/audit                 list pending flagged responses (TODO)
  POST /admin/audit/{id}/resolve    resolve a flagged response (TODO)

This is the ONLY gated section. Every route here Depends(require_admin). There
are still no user accounts — just a static token (Technical Architecture §9.3).

TODO (Phase 1+ — Admin dashboard, §12):
  POST /calendar: upsert calendar_events (bulk JSON import for annual update).
  GET  /audit: list audit_logs WHERE review_status='pending' with full context.
  POST /audit/{id}/resolve: set review_status, review_note, reviewed_at.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends

from app.dependencies import require_admin

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])
