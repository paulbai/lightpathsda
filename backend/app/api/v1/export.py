"""
app/api/v1/export.py — server-side PDF export.

  POST /export/pdf   device-scoped — render a saved output / certificate (TODO)

TODO (Phase 3 — PDF export):
  POST /pdf (Depends(get_device_id), rate limit 20/day per §15.2):
    body identifies what to render (saved_output id, study certificate, or
    sermon/lesson payload) -> app.services.export_service renders HTML+CSS via
    WeasyPrint and returns the PDF (Technical Architecture §2.6).
"""

from __future__ import annotations

from fastapi import APIRouter

router = APIRouter(prefix="/export", tags=["export"])
