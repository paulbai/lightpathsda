"""
app/dependencies.py — FastAPI dependencies for LightPath SDA.

There is NO authentication system. There is no get_current_user(), no JWT
decoding, no session middleware. Identity is a device_id (UUID v4) passed in
the X-Device-ID header and validated here.

This module contains EXACTLY two dependencies:

  * get_device_id()  — validates X-Device-ID as a UUID v4 and returns it.
                       This is what get_current_user() would have been in an
                       auth system. It does not authenticate; it identifies.
  * require_admin()  — checks X-Admin-Token against settings.ADMIN_SECRET_TOKEN.
                       The ONLY gate in the system, used only on /admin routes.
"""

from __future__ import annotations

import re

from fastapi import Header, HTTPException

from app.config import settings

# UUID v4 only: version nibble must be 4, variant nibble must be 8/9/a/b.
UUID_PATTERN = re.compile(
    r"^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$",
    re.IGNORECASE,
)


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


async def require_admin(x_admin_token: str = Header(None)) -> bool:
    """Gate /admin routes on a static secret token (Technical Architecture §9.3)."""
    if not x_admin_token or x_admin_token != settings.ADMIN_SECRET_TOKEN:
        raise HTTPException(status_code=403, detail="Forbidden")
    return True
