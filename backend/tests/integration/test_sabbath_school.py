"""Integration tests for /sabbath-school/generate (LOCAL_MODE via conftest)."""

import uuid

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
HEADERS = {"X-Device-ID": str(uuid.uuid4())}

EXPECTED_HEADINGS = {
    "Lesson Outline",
    "Scripture Map",
    "Ellen White Spotlight",
    "Discussion Questions",
    "Common Misconceptions",
    "Closing Appeal",
}


def test_requires_device_id():
    r = client.post("/api/v1/sabbath-school/generate", json={"lesson_title": "The Sabbath"})
    assert r.status_code == 400


def test_generates_six_section_package():
    r = client.post(
        "/api/v1/sabbath-school/generate",
        headers=HEADERS,
        json={"lesson_title": "The Sabbath", "quarterly_theme": "Worship"},
    )
    assert r.status_code == 200
    data = r.json()["data"]
    assert data["title"] == "The Sabbath"
    assert {s["heading"] for s in data["sections"]} == EXPECTED_HEADINGS
    assert len(data["citations"]) >= 1
