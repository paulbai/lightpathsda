"""Integration tests for /sermon/generate (LOCAL_MODE via conftest)."""

import uuid

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
HEADERS = {"X-Device-ID": str(uuid.uuid4())}


def test_requires_device_id():
    r = client.post("/api/v1/sermon/generate", json={"scripture": "John 14:1-3"})
    assert r.status_code == 400


def test_generates_framework_with_citations():
    r = client.post(
        "/api/v1/sermon/generate",
        headers=HEADERS,
        json={
            "scripture": "John 14:1-3",
            "topic": "The Second Coming",
            "context": "Youth week of prayer",
            "audience": "youth",
            "length": "standard",
        },
    )
    assert r.status_code == 200
    data = r.json()["data"]
    headings = [s["heading"] for s in data["sections"]]
    assert "Title Suggestions" in headings
    assert "Appeal & Close" in headings
    assert any(h.startswith("Body Point") for h in headings)
    assert len(data["citations"]) >= 1
    assert data["flagged"] is False


def test_topic_only_works():
    r = client.post(
        "/api/v1/sermon/generate",
        headers=HEADERS,
        json={"topic": "the Sabbath rest"},
    )
    assert r.status_code == 200
    data = r.json()["data"]
    assert data["title"] == "Sermon: the Sabbath rest"
    assert len(data["citations"]) >= 1


def test_context_only_works():
    r = client.post(
        "/api/v1/sermon/generate",
        headers=HEADERS,
        json={"context": "a congregation grieving a death, needing resurrection hope"},
    )
    assert r.status_code == 200


def test_empty_inputs_rejected():
    r = client.post("/api/v1/sermon/generate", headers=HEADERS, json={"audience": "general"})
    assert r.status_code == 422


def test_rejects_bad_audience():
    r = client.post(
        "/api/v1/sermon/generate",
        headers=HEADERS,
        json={"scripture": "John 3:16", "audience": "stadium"},
    )
    assert r.status_code == 422


def test_public_study_tracks_listing():
    # Companion public catalogue used by the Study Plans page — no device header.
    r = client.get("/api/v1/study-plan/tracks")
    assert r.status_code == 200
    tracks = r.json()["data"]
    assert len(tracks) == 8
    assert all("track_key" in t and "duration_weeks" in t for t in tracks)
