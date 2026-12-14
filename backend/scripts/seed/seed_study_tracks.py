"""
seed_study_tracks.py — LightPath SDA

Seeds public.study_tracks with the 8 Personal Study Plan tracks (PRD §5.6.2).
Track data lives in app/data/study_tracks.py (shared with LOCAL_MODE).

IDEMPOTENT: upserts on the unique track_key.

    python scripts/seed/seed_study_tracks.py
"""

from __future__ import annotations

import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from app.data.study_tracks import TRACKS  # noqa: E402

try:
    from supabase import Client, create_client
except ImportError:  # pragma: no cover
    sys.exit("Missing dependency 'supabase'. Run: pip install -r requirements.txt")

try:
    from dotenv import load_dotenv

    _ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
    load_dotenv(os.path.join(_ROOT, ".env"))
except ImportError:
    pass


def get_client() -> "Client":
    url = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not url or not key:
        sys.exit(
            "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n"
            "Set them in the repo-root .env before seeding."
        )
    return create_client(url, key)


def main() -> None:
    client = get_client()
    result = client.table("study_tracks").upsert(TRACKS, on_conflict="track_key").execute()

    affected = len(result.data or [])
    print(f"Seeded {affected} study tracks.")
    if affected != len(TRACKS):
        sys.exit(f"WARNING: expected {len(TRACKS)} tracks, upserted {affected}.")


if __name__ == "__main__":
    main()
