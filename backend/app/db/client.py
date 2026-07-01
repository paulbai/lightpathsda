"""
app/db/client.py — Supabase client access.

The backend talks to Supabase PostgreSQL using the SERVICE ROLE key. There is
no Supabase Auth; the service role is used purely for data access from a
trusted server. Data isolation is enforced in code (every user-data query
filters by device_id), NOT by RLS.

Use get_supabase() to obtain the singleton client. Do not construct clients
elsewhere. All table access lives in app/db/queries/.
"""

from __future__ import annotations

from functools import lru_cache
from typing import TYPE_CHECKING

from app.config import settings

if TYPE_CHECKING:  # avoid importing the SDK at module load
    from supabase import Client


@lru_cache(maxsize=1)
def get_supabase() -> "Client":
    """Return a cached DB client.

    In LOCAL_MODE this is an in-memory stand-in (no Supabase project needed);
    otherwise it's the real service-role Supabase client (lazy-imported).
    """
    if settings.LOCAL_MODE:
        from app.db.memory_client import MemorySupabase

        return MemorySupabase()  # type: ignore[return-value]

    from supabase import create_client

    return create_client(
        settings.NEXT_PUBLIC_SUPABASE_URL,
        settings.SUPABASE_SERVICE_ROLE_KEY,
    )
