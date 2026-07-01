"""Integration tests for event reminders (LOCAL_MODE via conftest)."""

import uuid

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
HEADERS = {"X-Device-ID": str(uuid.uuid4())}


def _an_event_id() -> str:
    events = client.get("/api/v1/calendar/events?year=2026").json()["data"]
    return events[0]["id"]


def test_reminder_requires_device_id():
    r = client.post("/api/v1/notifications/reminder", json={"calendar_event_id": "x"})
    assert r.status_code == 400


def test_set_and_clear_reminder():
    event_id = _an_event_id()
    r = client.post(
        "/api/v1/notifications/reminder", headers=HEADERS, json={"calendar_event_id": event_id}
    )
    assert r.status_code == 200
    reminder = r.json()["data"]
    assert reminder["calendar_event_id"] == event_id
    assert reminder["is_sent"] is False
    assert "remind_at" in reminder

    cleared = client.delete(f"/api/v1/notifications/reminder/{event_id}", headers=HEADERS)
    assert cleared.status_code == 200


def test_reminder_unknown_event_404():
    r = client.post(
        "/api/v1/notifications/reminder",
        headers=HEADERS,
        json={"calendar_event_id": str(uuid.uuid4())},
    )
    assert r.status_code == 404
