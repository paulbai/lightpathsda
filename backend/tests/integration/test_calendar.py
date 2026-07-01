"""Integration tests for the public calendar (LOCAL_MODE via conftest)."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_calendar_is_public_no_device_header():
    # Never 400/403 — the calendar takes no X-Device-ID.
    r = client.get("/api/v1/calendar/events?year=2026")
    assert r.status_code == 200
    assert len(r.json()["data"]) > 0


def test_category_filter():
    r = client.get("/api/v1/calendar/events?year=2026&category=prayer").json()["data"]
    assert len(r) > 0
    assert all(e["category"] == "prayer" for e in r)


def test_upcoming_endpoint_public():
    r = client.get("/api/v1/calendar/events/upcoming?limit=5")
    assert r.status_code == 200
    assert len(r.json()["data"]) <= 5
