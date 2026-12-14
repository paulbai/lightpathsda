"""
seed_calendar.py — LightPath SDA

Seeds public.calendar_events with the official 2026 GC Calendar (PRD §5.7.4).
The event data itself lives in app/data/calendar_2026.py (shared with LOCAL_MODE).

Run once at deploy time, and again each January for the new year (PRD §5.7.6).
IDEMPOTENT: deletes the target year's rows before inserting, so re-running
never duplicates.

Connection: Supabase service-role client (deploy-time only) — required because
calendar_events has an admin-write RLS policy (migration 003).

    python scripts/seed/seed_calendar.py
"""

from __future__ import annotations

import os
import sys

# Make `app` importable when run directly (script lives in backend/scripts/seed).
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from app.data.calendar_2026 import EVENT_YEAR, EVENTS  # noqa: E402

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
    # Idempotency: clear this year's rows first, then insert fresh.
    client.table("calendar_events").delete().eq("event_year", EVENT_YEAR).execute()
    result = client.table("calendar_events").insert(EVENTS).execute()

    inserted = len(result.data or [])
    print(f"Seeded {inserted} calendar events for {EVENT_YEAR}.")
    if inserted != len(EVENTS):
        sys.exit(f"WARNING: expected {len(EVENTS)} rows, inserted {inserted}.")


if __name__ == "__main__":
    main()
