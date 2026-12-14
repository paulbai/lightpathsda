"""Regression tests for server-enforced abuse-limit identity."""

from starlette.requests import Request

from app.rate_limit import device_key


def _request(headers: list[tuple[bytes, bytes]]) -> Request:
    return Request(
        {
            "type": "http",
            "method": "POST",
            "path": "/api/v1/chat",
            "headers": headers,
            "client": ("203.0.113.27", 51111),
        }
    )


def test_costly_rate_limit_ignores_client_controlled_device_id():
    """Minting a UUID must not mint a fresh quota bucket."""
    request = _request([(b"x-device-id", b"0d4c8cd3-d136-4a95-b9c3-4874e9f3af84")])

    assert device_key(request) == "203.0.113.27"
