-- ============================================================================
-- 002_chat.sql
-- LightPath SDA — Migration 002: Chat sessions & messages
-- ----------------------------------------------------------------------------
-- Stores the Core RAG Q&A conversation history, scoped to a device.
--
--   * chat_sessions.device_id -> devices(device_id) ON DELETE CASCADE
--     (when a device row is removed, all its chat data is removed too).
--   * Every user-data query against these tables MUST filter by device_id
--     (sessions) — enforced in db/queries/, not by RLS.
--   * citations is JSONB: the resolved Chain of Evidence for an assistant
--     message (array of Citation objects from the RAG pipeline).
--   * is_flagged / flag_reason mark responses suppressed by the guardrails
--     layer (e.g. zero citations) and mirror what is written to audit_logs.
-- ============================================================================

CREATE TABLE public.chat_sessions (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id   UUID NOT NULL REFERENCES public.devices(device_id) ON DELETE CASCADE,
    mode        TEXT NOT NULL DEFAULT 'qa'
                CHECK (mode IN ('qa', 'sabbath_school', 'sermon', 'onboarding')),
    title       TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.chat_messages (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id  UUID NOT NULL REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
    role        TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content     TEXT NOT NULL,
    citations   JSONB,
    is_flagged  BOOLEAN NOT NULL DEFAULT FALSE,
    flag_reason TEXT,
    tokens_used INTEGER,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_chat_sessions_device_id ON public.chat_sessions(device_id);
CREATE INDEX idx_chat_messages_session_id ON public.chat_messages(session_id);
