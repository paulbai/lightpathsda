"""
app/services/calendar_service.py — calendar domain helpers.

Thin layer over app.db.queries.calendar. The public calendar routes call the
queries directly today; richer logic (category grouping, full-year view
assembly, admin bulk import validation) lands here as needed.

TODO: group_by_month(events), validate_bulk_import(payload) for the annual
January update (PRD §5.7.6, Technical Architecture §12).
"""

from __future__ import annotations

# Helpers added as the admin calendar tooling is built.
