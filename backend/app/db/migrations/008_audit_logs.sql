-- ============================================================================
-- 008_audit_logs.sql
-- LightPath SDA — Migration 008: Audit logs (anti-hallucination ledger)
-- ----------------------------------------------------------------------------
-- The post-response guardrails layer writes here whenever a response is
-- suppressed or flagged. This is the system of record for the platform's
-- core promise: no uncited answer ever reaches a user.
--
--   * flag_type constrained to the four guardrail failure modes from §7.6:
--       - no_citation                -> response had zero citations
--       - hallucination_suspect      -> citation referenced a chunk not in
--                                        the retrieved set
--       - pastoral_authority_language-> response made a spiritual judgment
--       - out_of_scope               -> crisis / outside-corpus routing
--   * query_text / response_text / retrieved_chunks capture full context so a
--     pastoral review board can audit the decision later (PRD §6, §9 of arch).
--   * message_id / device_id are nullable references (the offending message
--     may never be persisted to chat_messages when fully suppressed).
--   * review_status drives the admin Audit Review queue (§12).
-- ============================================================================

CREATE TABLE public.audit_logs (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id       UUID REFERENCES public.chat_messages(id),
    device_id        UUID REFERENCES public.devices(device_id),
    flag_type        TEXT NOT NULL
                     CHECK (flag_type IN (
                         'no_citation','hallucination_suspect',
                         'pastoral_authority_language','out_of_scope'
                     )),
    flag_detail      TEXT,
    query_text       TEXT NOT NULL,
    response_text    TEXT NOT NULL,
    retrieved_chunks JSONB,
    review_status    TEXT NOT NULL DEFAULT 'pending'
                     CHECK (review_status IN ('pending','resolved','escalated')),
    review_note      TEXT,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at      TIMESTAMPTZ
);

CREATE INDEX idx_audit_logs_review_status ON public.audit_logs(review_status);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at);
