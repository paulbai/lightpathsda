"""
app/api/v1/sermon.py — Sermon Builder.

  POST /sermon/generate   device-scoped — generate a sermon framework (TODO)

TODO (Phase 2 — Verticals):
  POST /generate (Depends(get_device_id), rate limit 10/day per §15.2):
    body: { primary_scripture, theme?, audience, length } ->
    app.services.features.sermon.generate(...) which calls the RAG pipeline in
    mode "sermon" (SERMON_PROMPT, sources ["bible","egw","fundamentals"]) and
    returns the framework (PRD §5.5.3). Optionally persist to saved_outputs
    (output_type='sermon').
"""

from __future__ import annotations

from fastapi import APIRouter

router = APIRouter(prefix="/sermon", tags=["sermon"])
