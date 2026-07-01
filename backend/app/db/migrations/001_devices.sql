-- ============================================================================
-- 001_devices.sql
-- LightPath SDA — Migration 001: Devices (the identity anchor)
-- ----------------------------------------------------------------------------
-- This is the ONLY identity table in the platform.
--
--   * There is NO auth.users table.
--   * There is NO Supabase Auth.
--   * There is NO foreign key to any auth schema.
--   * There are NO passwords, JWTs, or session tokens.
--
-- device_id is a UUID v4 generated CLIENT-SIDE in the browser (localStorage)
-- and sent to the backend in the X-Device-ID header on every request. The
-- backend trusts it at face value and scopes every user-data query to it.
-- This table is the parent that every other user-data table references via
-- device_id ... REFERENCES public.devices(device_id) ON DELETE CASCADE.
-- ============================================================================

CREATE TABLE public.devices (
    device_id       UUID PRIMARY KEY,
    display_name    TEXT NOT NULL DEFAULT 'Friend',
    disclaimer_seen BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_seen_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_devices_device_id ON public.devices(device_id);
