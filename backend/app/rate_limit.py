"""Rate limits for expensive anonymous endpoints.

Quotas are keyed by the peer address, never ``X-Device-ID``. That header is a
client-generated data-scope identifier and an attacker could mint fresh UUIDs
to evade a device-keyed bucket. In production configure Redis via
``RATE_LIMIT_STORAGE_URI`` so limits survive process restarts and scale out.
"""

from __future__ import annotations

from slowapi import Limiter
from slowapi.util import get_remote_address

from app.config import settings


def device_key(request) -> str:
    """Return the server-observed peer address for abuse-limit bucketing."""
    return get_remote_address(request)


limiter = Limiter(
    key_func=device_key,
    storage_uri=settings.RATE_LIMIT_STORAGE_URI,
)
