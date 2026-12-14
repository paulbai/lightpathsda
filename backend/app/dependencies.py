"""
app/dependencies.py — FastAPI dependencies for LightPath SDA.

There is NO authentication system. There is no get_current_user(), no JWT
decoding, no session middleware. Identity is a device_id (UUID v4) passed in
the X-Device-ID header and validated here.

This module contains EXACTLY two dependencies:

  * get_device_id()  — validates X-Device-ID as a UUID v4 and returns it.
                       This is what get_current_user() would have been in an
                       auth system. It does not authenticate; it identifies.
  * require_admin()  — accepts a direct X-Admin-Token for scripts or the
                       short-lived signed admin session cookie used by the web UI.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import re
import time
from http.cookies import CookieError, SimpleCookie
from typing import Optional

from fastapi import Header, HTTPException

from app.config import settings

# UUID v4 only: version nibble must be 4, variant nibble must be 8/9/a/b.
UUID_PATTERN = re.compile(
    r"^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$",
    re.IGNORECASE,
)
ADMIN_SESSION_COOKIE = "lp_admin_session"


async def get_device_id(x_device_id: str = Header(None)) -> str:
    """Validate and return the device_id from the X-Device-ID header.

    Raises 400 if the header is missing or not a valid UUID v4. Every
    user-data route depends on this; the returned value is then used as the
    mandatory ``WHERE device_id = $1`` filter in db/queries/.
    """
    if not x_device_id:
        raise HTTPException(status_code=400, detail="X-Device-ID header is required")
    if not UUID_PATTERN.match(x_device_id):
        raise HTTPException(status_code=400, detail="X-Device-ID must be a valid UUID v4")
    return x_device_id


def _admin_session_signature(payload: str) -> str:
    digest = hmac.new(
        settings.ADMIN_SECRET_TOKEN.encode(), payload.encode(), hashlib.sha256
    ).digest()
    return base64.urlsafe_b64encode(digest).rstrip(b"=").decode()


def _valid_admin_session(cookie_header: Optional[str]) -> bool:
    """Verify the HMAC timestamp session set by the frontend login route."""
    if not cookie_header or not settings.ADMIN_SECRET_TOKEN:
        return False
    try:
        cookies = SimpleCookie()
        cookies.load(cookie_header)
        value = cookies.get(ADMIN_SESSION_COOKIE)
    except (CookieError, ValueError):
        return False
    if value is None:
        return False

    payload, separator, signature = value.value.partition(".")
    if not separator or not payload.isdecimal() or not signature:
        return False
    issued_at = int(payload)
    age = int(time.time()) - issued_at
    if age < -60 or age > settings.ADMIN_SESSION_TTL_SECONDS:
        return False
    return hmac.compare_digest(signature, _admin_session_signature(payload))


async def require_admin(
    x_admin_token: Optional[str] = Header(None),
    cookie: Optional[str] = Header(None),
) -> bool:
    """Gate /admin routes without exposing the static token in a browser URL."""
    if (
        not settings.ADMIN_SECRET_TOKEN
        or not (
            x_admin_token
            and hmac.compare_digest(x_admin_token, settings.ADMIN_SECRET_TOKEN)
        )
    ) and not _valid_admin_session(cookie):
        raise HTTPException(status_code=403, detail="Forbidden")
    return True
