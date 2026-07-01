-- ============================================================================
-- 007_notifications.sql
-- LightPath SDA — Migration 007: Web Push subscriptions & event reminders
-- ----------------------------------------------------------------------------
-- Powers optional calendar reminders via the Web Push Protocol. No email is
-- ever required — subscriptions are tied to the device.
--
--   * push_subscriptions: one row per (device, browser push endpoint).
--     endpoint / p256dh_key / auth_key are the standard Web Push fields.
--     UNIQUE(device_id, endpoint) prevents duplicate subscriptions.
--   * event_reminders: a scheduled reminder for a calendar event. remind_at
--     is set to 7 days before event_date_start (see notification_service).
--     The Railway Cron job (notification_dispatch.py) scans for due, unsent
--     reminders daily at 08:00 UTC.
--   * Both reference devices ON DELETE CASCADE. The partial index on
--     event_reminders(remind_at) WHERE is_sent = FALSE keeps the cron scan
--     cheap by indexing only pending reminders.
-- ============================================================================

CREATE TABLE public.push_subscriptions (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id  UUID NOT NULL REFERENCES public.devices(device_id) ON DELETE CASCADE,
    endpoint   TEXT NOT NULL,
    p256dh_key TEXT NOT NULL,
    auth_key   TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(device_id, endpoint)
);

CREATE TABLE public.event_reminders (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id         UUID NOT NULL REFERENCES public.devices(device_id) ON DELETE CASCADE,
    calendar_event_id UUID NOT NULL REFERENCES public.calendar_events(id) ON DELETE CASCADE,
    remind_at         TIMESTAMPTZ NOT NULL,
    is_sent           BOOLEAN NOT NULL DEFAULT FALSE,
    sent_at           TIMESTAMPTZ,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(device_id, calendar_event_id)
);

CREATE INDEX idx_push_subscriptions_device_id ON public.push_subscriptions(device_id);
CREATE INDEX idx_event_reminders_remind_at ON public.event_reminders(remind_at)
    WHERE is_sent = FALSE;
