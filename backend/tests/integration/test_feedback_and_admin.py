"""Integration tests: message rating, onboarding progress, admin CRUD + audit."""

import uuid

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
DEVICE = str(uuid.uuid4())
H = {"X-Device-ID": DEVICE}
ADMIN = {"X-Admin-Token": "test-admin-token"}


# -- Rating (PRD §3.2 KPI) ---------------------------------------------------
def test_rate_own_message():
    r = client.post("/api/v1/chat", headers=H, json={"query": "What is the Sabbath?"}).json()["data"]
    message_id = r["message_id"]
    rated = client.post(
        "/api/v1/chat/feedback", headers=H, json={"message_id": message_id, "rating": "up"}
    )
    assert rated.status_code == 200
    assert rated.json()["data"]["rating"] == "up"


def test_cannot_rate_another_devices_message():
    r = client.post("/api/v1/chat", headers=H, json={"query": "Why is Saturday the Sabbath?"}).json()["data"]
    other = {"X-Device-ID": str(uuid.uuid4())}
    rated = client.post(
        "/api/v1/chat/feedback", headers=other, json={"message_id": r["message_id"], "rating": "down"}
    )
    assert rated.status_code == 404  # device isolation


# -- Onboarding progress ------------------------------------------------------
def test_onboarding_progress_upsert_and_read():
    reflection = "I am working through a private concern."
    rejected = client.post(
        "/api/v1/onboarding/progress",
        headers=H,
        json={"stage_id": 1, "status": "completed", "comprehension_responses": {"0": reflection}},
    )
    assert rejected.status_code == 422

    r = client.post(
        "/api/v1/onboarding/progress",
        headers=H,
        json={"stage_id": 1, "status": "completed"},
    )
    assert r.status_code == 200
    assert "comprehension_responses" not in r.json()["data"]
    # Upsert: same stage again updates rather than duplicates.
    client.post("/api/v1/onboarding/progress", headers=H, json={"stage_id": 1, "status": "completed"})
    rows = client.get("/api/v1/onboarding/progress", headers=H).json()["data"]
    stage_one = [x for x in rows if x["stage_id"] == 1]
    assert len(stage_one) == 1
    assert stage_one[0]["status"] == "completed"
    assert "comprehension_responses" not in stage_one[0]


def test_onboarding_progress_requires_device():
    r = client.post("/api/v1/onboarding/progress", json={"stage_id": 1, "status": "completed"})
    assert r.status_code == 400


# -- Admin: calendar CRUD -----------------------------------------------------
def test_admin_requires_token():
    assert client.get("/api/v1/admin/calendar").status_code == 403


def test_admin_calendar_crud_roundtrip():
    created = client.post(
        "/api/v1/admin/calendar",
        headers=ADMIN,
        json={
            "event_year": 2026,
            "event_date_start": "2026-08-29",
            "title": "Test Local Church Day",
            "category": "mission",
        },
    )
    assert created.status_code == 200
    event_id = created.json()["data"]["id"]

    updated = client.patch(
        f"/api/v1/admin/calendar/{event_id}",
        headers=ADMIN,
        json={
            "event_year": 2026,
            "event_date_start": "2026-08-29",
            "title": "Test Local Church Day (renamed)",
            "category": "mission",
        },
    )
    assert updated.json()["data"]["title"].endswith("(renamed)")

    deleted = client.delete(f"/api/v1/admin/calendar/{event_id}", headers=ADMIN)
    assert deleted.status_code == 200


# -- Admin: audit review ------------------------------------------------------
def test_admin_audit_review_flow():
    # Trigger a suppressed answer -> audit_logs row.
    client.post("/api/v1/chat", headers=H, json={"query": "What is the price of bitcoin today?"})
    pending = client.get("/api/v1/admin/audit?status=pending", headers=ADMIN).json()["data"]
    assert len(pending) >= 1
    entry_id = pending[0]["id"]

    resolved = client.post(
        f"/api/v1/admin/audit/{entry_id}/resolve",
        headers=ADMIN,
        json={"review_status": "resolved", "review_note": "Correct suppression."},
    )
    assert resolved.status_code == 200
    assert resolved.json()["data"]["review_status"] == "resolved"


# -- Push subscription storage ------------------------------------------------
def test_push_subscribe_stores():
    r = client.post(
        "/api/v1/notifications/subscribe",
        headers=H,
        json={"endpoint": "https://push.example/abc", "p256dh_key": "k", "auth_key": "a"},
    )
    assert r.status_code == 200
