-- ============================================================================
-- 009_feedback.sql
-- LightPath SDA — Migration 009: answer accuracy rating (PRD §3.2 KPI)
-- ----------------------------------------------------------------------------
-- One thumbs-up/down per assistant message, set by the owning device. Powers
-- the "User Answer Accuracy Rating ≥90%" KPI. Nullable — most messages will
-- simply never be rated.
-- ============================================================================

ALTER TABLE public.chat_messages
    ADD COLUMN rating TEXT CHECK (rating IN ('up', 'down'));

CREATE INDEX idx_chat_messages_rating ON public.chat_messages(rating)
    WHERE rating IS NOT NULL;
