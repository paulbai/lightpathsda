-- ============================================================================
-- 004_study_tracks.sql
-- LightPath SDA — Migration 004: Personal Study Plan tracks & progress
-- ----------------------------------------------------------------------------
--   * study_tracks: the 8 curricula from PRD §5.6.2. Seeded at deploy time
--     by scripts/seed/seed_study_tracks.py. PUBLIC to list (GET
--     /study-plan/tracks requires no device_id).
--   * study_sessions: the per-day reading sessions that make up a track.
--   * user_study_progress: per-device progress. device_id -> devices
--     ON DELETE CASCADE. UNIQUE(device_id, session_id) so a device has one
--     progress row per session. Every read of this table MUST filter by
--     device_id (enforced in db/queries/, not RLS).
-- ============================================================================

CREATE TABLE public.study_tracks (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    track_key       TEXT NOT NULL UNIQUE,
    title           TEXT NOT NULL,
    description     TEXT NOT NULL,
    duration_weeks  INTEGER NOT NULL,
    primary_sources TEXT[] NOT NULL,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order      INTEGER NOT NULL DEFAULT 0
);
-- 8 rows seeded at deploy time (PRD section 5.6.2)

CREATE TABLE public.study_sessions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    track_id            UUID NOT NULL REFERENCES public.study_tracks(id),
    week_number         INTEGER NOT NULL,
    day_number          INTEGER NOT NULL,
    title               TEXT NOT NULL,
    content             JSONB NOT NULL,
    estimated_minutes   INTEGER NOT NULL DEFAULT 18
);

CREATE TABLE public.user_study_progress (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id       UUID NOT NULL REFERENCES public.devices(device_id) ON DELETE CASCADE,
    track_id        UUID NOT NULL REFERENCES public.study_tracks(id),
    session_id      UUID REFERENCES public.study_sessions(id),
    status          TEXT NOT NULL DEFAULT 'not_started'
                    CHECK (status IN ('not_started','in_progress','completed','skipped')),
    journal_entry   TEXT,
    completed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(device_id, session_id)
);

CREATE INDEX idx_user_study_progress_device_id ON public.user_study_progress(device_id);
