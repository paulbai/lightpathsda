"""
app/services/export_service.py — server-side PDF rendering (WeasyPrint).

TODO (Phase 3, Technical Architecture §2.6):
  * render_pdf(html, css) -> bytes via WeasyPrint.
  * study_certificate(device_id, track/onboarding completion) -> PDF.
  * lesson_package_pdf(...) / sermon_pdf(...) for the export bar.
Rendering is server-side for consistent output across low-end mobile devices.
"""

from __future__ import annotations

# Implemented in Phase 3.
