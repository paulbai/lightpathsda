"""Regression tests for the short-lived admin session cookie contract."""

import base64
import hashlib
import hmac
import time
from typing import Optional

from fastapi.testclient import TestClient

from app.main import app


def _session_cookie(timestamp: Optional[int] = None) -> str:
    issued_at = timestamp or int(time.time())
    payload = str(issued_at)
    signature = base64.urlsafe_b64encode(
        hmac.new(b"test-admin-token", payload.encode(), hashlib.sha256).digest()
    ).rstrip(b"=").decode()
    return f"lp_admin_session={payload}.{signature}"


def test_admin_accepts_a_valid_short_lived_session_cookie():
    client = TestClient(app)

    response = client.get("/api/v1/admin/calendar", headers={"Cookie": _session_cookie()})

    assert response.status_code == 200


def test_admin_rejects_an_expired_session_cookie():
    client = TestClient(app)

    response = client.get(
        "/api/v1/admin/calendar",
        headers={"Cookie": _session_cookie(int(time.time()) - 60 * 60 * 9)},
    )

    assert response.status_code == 403
