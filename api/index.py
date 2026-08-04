"""
api/index.py — Vercel Python entrypoint for the LightPath SDA backend.

Serves the FastAPI app (backend/app) in LOCAL_MODE (keyless demo: in-memory
data + offline lexical RAG). Production (Railway/Supabase/AI keys) is separate.

PATH SHIM: vercel.json rewrites every request to this function with the real
path carried in `?__path=/...`, and the shim below restores it onto the ASGI
scope. This makes routing immune to Vercel Python runtime changes in how
rewritten paths are forwarded (a runtime update silently switched from
forwarding the original path to forwarding "/api/index", 404-ing every route).
"""

import os
import sys
from urllib.parse import parse_qsl, urlencode

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
os.environ.setdefault("LOCAL_MODE", "true")

from app.main import app as _fastapi_app  # noqa: E402


async def app(scope, receive, send):
    """ASGI wrapper: restore the original request path from __path."""
    if scope.get("type") == "http":
        pairs = parse_qsl(scope.get("query_string", b"").decode(), keep_blank_values=True)
        path = None
        rest = []
        for key, value in pairs:
            if key == "__path" and path is None:
                path = value
            else:
                rest.append((key, value))
        if path:
            scope = dict(scope)
            scope["path"] = path
            scope["raw_path"] = path.encode()
            scope["query_string"] = urlencode(rest).encode()
    await _fastapi_app(scope, receive, send)
