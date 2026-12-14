"""
app/main.py — FastAPI application entrypoint (Technical Architecture §6.1).

No user auth middleware. CORS allows the configured origins; the only cookie
is a short-lived, HttpOnly admin session used on protected admin requests.
device_id is extracted from the X-Device-ID header by the get_device_id
dependency on the routes that need it.
"""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from app.api.v1.router import api_router
from app.config import settings
from app.rate_limit import limiter

app = FastAPI(title="LightPath SDA API", version="1.1.0")

# Rate limiting (slowapi) — limits declared per-route; see app/rate_limit.py.
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# Cookies are only accepted from explicitly configured origins. This keeps the
# local frontend usable on :3000 and supports the same-origin production proxy.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")


@app.get("/health", tags=["meta"])
def health() -> dict:
    """Lightweight liveness probe (no device_id, no DB call)."""
    return {"status": "ok", "service": "lightpath-sda", "version": "1.1.0"}
