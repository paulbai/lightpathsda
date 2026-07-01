"""
app/rate_limit.py — slowapi limiter keyed by device_id.

Per-device limits (Technical Architecture §15.2). The key is the X-Device-ID
header so limits are per device, not per IP, for user routes. Unauthenticated
routes fall back to the client IP.

Configure storage via the standard slowapi env (e.g. a Railway Redis URL);
defaults to in-memory for local development.
"""

from __future__ import annotations

from slowapi import Limiter
from slowapi.util import get_remote_address


def device_key(request) -> str:
    return request.headers.get("X-Device-ID") or get_remote_address(request)


limiter = Limiter(key_func=device_key)
