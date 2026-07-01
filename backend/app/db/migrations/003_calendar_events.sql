-- ============================================================================
-- 003_calendar_events.sql
-- LightPath SDA — Migration 003: GC Calendar of Events
-- ----------------------------------------------------------------------------
-- The General Conference calendar is a PUBLIC, static-data feature. It does
-- not pass through the RAG pipeline and is NOT scoped to a device.
--
--   * Anyone can read these rows (no device_id, no account).
--   * Only the admin (X-Admin-Token / app.admin_request) may write.
--   * This is the ONE place RLS is used in the user-data schema — and it is
--     used to protect WRITES, not to isolate per-user reads.
--   * category is constrained to the 7 colour-coded categories from
--     PRD §5.7.3 (prayer, youth, mission, health, stewardship, family, education).
--   * is_offering / offering_destination capture the "Offering: ..." rows
--     from the official 2026 calendar (PRD §5.7.4).
-- ============================================================================

CREATE TABLE public.calendar_events (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_year           INTEGER NOT NULL,
    event_date_start     DATE NOT NULL,
    event_date_end       DATE,
    title                TEXT NOT NULL,
    description          TEXT,
    category             TEXT NOT NULL
                         CHECK (category IN (
                             'prayer','youth','mission',
                             'health','stewardship','family','education'
                         )),
    is_offering          BOOLEAN NOT NULL DEFAULT FALSE,
    offering_destination TEXT,
    external_url         TEXT,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Public read, admin write
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Calendar publicly readable"
    ON public.calendar_events FOR SELECT USING (TRUE);
CREATE POLICY "Admin can modify calendar"
    ON public.calendar_events FOR ALL
    USING (current_setting('app.admin_request', true) = 'true');

CREATE INDEX idx_calendar_events_date ON public.calendar_events(event_date_start);
CREATE INDEX idx_calendar_events_year ON public.calendar_events(event_year);
