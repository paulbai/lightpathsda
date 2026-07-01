-- ============================================================================
-- 006_saved_outputs.sql
-- LightPath SDA — Migration 006: Saved Sabbath School & Sermon outputs
-- ----------------------------------------------------------------------------
-- Server-side persistence for generated lesson packages and sermon
-- frameworks that a user chooses to save.
--
--   * output_type constrained to 'sabbath_school' | 'sermon'.
--   * content (JSONB): the generated output package.
--   * source_input (JSONB): the inputs used to generate it (lesson title /
--     scripture / audience / length), so it can be regenerated or audited.
--   * device_id -> devices ON DELETE CASCADE. Every read MUST filter by
--     device_id (enforced in db/queries/, not RLS).
-- ============================================================================

CREATE TABLE public.saved_outputs (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id    UUID NOT NULL REFERENCES public.devices(device_id) ON DELETE CASCADE,
    output_type  TEXT NOT NULL CHECK (output_type IN ('sabbath_school','sermon')),
    title        TEXT NOT NULL,
    content      JSONB NOT NULL,
    source_input JSONB NOT NULL,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_saved_outputs_device_id ON public.saved_outputs(device_id);
