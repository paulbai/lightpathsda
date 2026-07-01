-- ============================================================================
-- 005_onboarding.sql
-- LightPath SDA — Migration 005: New Believer Onboarding Path
-- ----------------------------------------------------------------------------
--   * onboarding_stages: the 9 stages of the guided journey from PRD §5.3.2.
--     Seeded at deploy time. PUBLIC to list (GET /onboarding/stages requires
--     no device_id). SERIAL integer PK — stages are a fixed, ordered set.
--   * onboarding_progress: per-device progress through the stages.
--     device_id -> devices ON DELETE CASCADE. UNIQUE(device_id, stage_id).
--     comprehension_responses (JSONB) stores the non-graded reflective
--     check answers from each stage. Every read MUST filter by device_id.
-- ============================================================================

CREATE TABLE public.onboarding_stages (
    id                  SERIAL PRIMARY KEY,
    stage_key           TEXT NOT NULL UNIQUE,
    stage_number        INTEGER NOT NULL,
    title               TEXT NOT NULL,
    description         TEXT NOT NULL,
    estimated_minutes   INTEGER NOT NULL
);
-- 9 rows seeded at deploy time (PRD section 5.3.2)

CREATE TABLE public.onboarding_progress (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id               UUID NOT NULL REFERENCES public.devices(device_id) ON DELETE CASCADE,
    stage_id                INTEGER NOT NULL REFERENCES public.onboarding_stages(id),
    status                  TEXT NOT NULL DEFAULT 'not_started'
                            CHECK (status IN ('not_started','in_progress','completed')),
    comprehension_responses JSONB,
    completed_at            TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(device_id, stage_id)
);

CREATE INDEX idx_onboarding_progress_device_id ON public.onboarding_progress(device_id);
