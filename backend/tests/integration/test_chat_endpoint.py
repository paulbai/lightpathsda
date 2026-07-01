"""Integration tests for /chat (run in LOCAL_MODE via conftest)."""

import uuid

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
HEADERS = {"X-Device-ID": str(uuid.uuid4())}


def test_missing_device_id_is_400():
    r = client.post("/api/v1/chat", json={"query": "What is the Sabbath?"})
    assert r.status_code == 400


def test_body_is_parsed_not_treated_as_query():
    # Regression guard: slowapi + annotations once made `body` a query param (422).
    r = client.post("/api/v1/chat", headers=HEADERS, json={"query": "What is the Sabbath?"})
    assert r.status_code == 200


def test_answer_is_cited():
    r = client.post(
        "/api/v1/chat", headers=HEADERS, json={"query": "Why is Saturday the Sabbath?"}
    ).json()["data"]
    assert r["flagged"] is False
    assert len(r["citations"]) >= 1


def test_out_of_corpus_is_suppressed():
    r = client.post(
        "/api/v1/chat", headers=HEADERS, json={"query": "What is the price of bitcoin?"}
    ).json()["data"]
    assert r["flagged"] is True
    assert r["citations"] == []
