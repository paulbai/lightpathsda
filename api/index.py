"""
api/index.py — Vercel Python entrypoint for the LightPath SDA backend.

Exposes the FastAPI app (backend/app) as an ASGI function. Runs in LOCAL_MODE:
no external keys — in-memory data + the offline lexical RAG over the
public-domain sample corpus. Two demo caveats by design:
  * per-instance memory: chat history/reminders reset on cold starts
  * SSE may arrive buffered rather than token-by-token

The production path (Railway + Supabase + Anthropic/OpenAI/Pinecone) is
unchanged — this file is only used by the Vercel deployment.
"""

import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
os.environ.setdefault("LOCAL_MODE", "true")

from app.main import app  # noqa: E402,F401  (ASGI app, discovered by Vercel)
