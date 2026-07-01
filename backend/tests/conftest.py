"""
tests/conftest.py — shared test setup.

Sets dummy environment variables BEFORE app modules import so that
app.config.Settings() can instantiate without real secrets. No test makes a
real network/database/model call; external clients are lazy and unused here.
"""

from __future__ import annotations

import os

_TEST_ENV = {
    "NEXT_PUBLIC_SUPABASE_URL": "https://test.supabase.co",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY": "test-anon",
    "SUPABASE_SERVICE_ROLE_KEY": "test-service-role",
    "ANTHROPIC_API_KEY": "test-anthropic",
    "OPENAI_API_KEY": "test-openai",
    "PINECONE_API_KEY": "test-pinecone",
    "ADMIN_SECRET_TOKEN": "test-admin-token",
    # Run the whole suite in LOCAL_MODE — no external services, and it exercises
    # the in-memory DB + offline RAG so the API endpoints are testable in CI.
    "LOCAL_MODE": "true",
}

for key, value in _TEST_ENV.items():
    os.environ.setdefault(key, value)
