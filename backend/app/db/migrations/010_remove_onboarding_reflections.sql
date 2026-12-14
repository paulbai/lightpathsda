-- ============================================================================
-- 010_remove_onboarding_reflections.sql
-- Privacy remediation: reflective onboarding answers belong only on the
-- learner's device. Dropping this column permanently removes historical copies
-- from the backend as well as preventing future writes in the API layer.
-- ============================================================================

ALTER TABLE public.onboarding_progress
    DROP COLUMN IF EXISTS comprehension_responses;
