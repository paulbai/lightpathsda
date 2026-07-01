"""
app/db/memory_client.py — in-memory stand-in for the Supabase client (LOCAL_MODE).

Duck-types the small slice of the supabase-py builder API that app/db/queries/*
uses (table().select()/insert()/upsert()/update()/delete() with
.eq()/.gte()/.lt()/.order()/.limit()/.execute()), so NONE of the query modules
need to change. Data lives in process memory and resets on restart.

Pre-seeded with the calendar, study tracks, and onboarding stages so the public
pages work offline. NOT for production — there is no persistence or concurrency
safety here.
"""

from __future__ import annotations

import uuid
from datetime import datetime, timezone

from app.data.calendar_2026 import EVENTS
from app.data.onboarding_stages import STAGES
from app.data.study_tracks import TRACKS


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _resolve(value):
    return _now() if value == "now()" else value


class _Result:
    def __init__(self, data: list[dict]):
        self.data = data


class _Query:
    def __init__(self, store: dict[str, list[dict]], table: str):
        self._store = store
        self._table = table
        self._op: str | None = None
        self._payload = None
        self._on_conflict: str | None = None
        self._filters: list[tuple[str, str, object]] = []
        self._order: tuple[str, bool] | None = None
        self._limit: int | None = None

    # -- builders -----------------------------------------------------------
    def select(self, *_args, **_kwargs) -> "_Query":
        self._op = "select"
        return self

    def insert(self, rows) -> "_Query":
        self._op = "insert"
        self._payload = rows
        return self

    def upsert(self, rows, on_conflict: str | None = None) -> "_Query":
        self._op = "upsert"
        self._payload = rows
        self._on_conflict = on_conflict
        return self

    def update(self, values: dict) -> "_Query":
        self._op = "update"
        self._payload = values
        return self

    def delete(self) -> "_Query":
        self._op = "delete"
        return self

    def eq(self, col: str, val) -> "_Query":
        self._filters.append((col, "eq", val))
        return self

    def gte(self, col: str, val) -> "_Query":
        self._filters.append((col, "gte", val))
        return self

    def lt(self, col: str, val) -> "_Query":
        self._filters.append((col, "lt", val))
        return self

    def order(self, col: str, desc: bool = False) -> "_Query":
        self._order = (col, desc)
        return self

    def limit(self, n: int) -> "_Query":
        self._limit = n
        return self

    # -- execution ----------------------------------------------------------
    def _rows(self) -> list[dict]:
        return self._store.setdefault(self._table, [])

    def _matches(self, row: dict) -> bool:
        for col, op, val in self._filters:
            cur = row.get(col)
            if op == "eq" and cur != val:
                return False
            if op == "gte" and not (cur is not None and cur >= val):
                return False
            if op == "lt" and not (cur is not None and cur < val):
                return False
        return True

    def _prepare(self, row: dict) -> dict:
        out = {k: _resolve(v) for k, v in row.items()}
        out.setdefault("id", str(uuid.uuid4()))
        return out

    def execute(self) -> _Result:
        rows = self._rows()

        if self._op == "insert":
            payload = self._payload if isinstance(self._payload, list) else [self._payload]
            inserted = [self._prepare(r) for r in payload]
            rows.extend(inserted)
            return _Result(inserted)

        if self._op == "upsert":
            payload = self._payload if isinstance(self._payload, list) else [self._payload]
            affected = []
            for r in payload:
                prepared = self._prepare(r)
                key = self._on_conflict
                existing = None
                if key:
                    existing = next((x for x in rows if x.get(key) == prepared.get(key)), None)
                if existing:
                    existing.update(prepared)
                    affected.append(existing)
                else:
                    rows.append(prepared)
                    affected.append(prepared)
            return _Result(affected)

        if self._op == "update":
            values = {k: _resolve(v) for k, v in (self._payload or {}).items()}
            updated = []
            for row in rows:
                if self._matches(row):
                    row.update(values)
                    updated.append(row)
            return _Result(updated)

        if self._op == "delete":
            kept, removed = [], []
            for row in rows:
                (removed if self._matches(row) else kept).append(row)
            self._store[self._table] = kept
            return _Result(removed)

        # select
        result = [dict(r) for r in rows if self._matches(r)]
        if self._order:
            col, desc = self._order
            result.sort(key=lambda r: (r.get(col) is None, r.get(col)), reverse=desc)
        if self._limit is not None:
            result = result[: self._limit]
        return _Result(result)


class MemorySupabase:
    """Minimal in-memory client compatible with app/db/queries usage."""

    def __init__(self):
        self._store: dict[str, list[dict]] = {}
        self._seed()

    def _seed(self) -> None:
        # Calendar + tracks + onboarding stages, with stable ids.
        self._store["calendar_events"] = [
            {**e, "id": str(uuid.uuid4()), "created_at": _now(), "updated_at": _now()}
            for e in EVENTS
        ]
        self._store["study_tracks"] = [
            {**t, "id": str(uuid.uuid4()), "is_active": t.get("is_active", True)}
            for t in TRACKS
        ]
        self._store["onboarding_stages"] = [dict(s) for s in STAGES]
        # User-data tables start empty.
        for t in ("devices", "chat_sessions", "chat_messages", "audit_logs"):
            self._store[t] = []

    def table(self, name: str) -> _Query:
        return _Query(self._store, name)
