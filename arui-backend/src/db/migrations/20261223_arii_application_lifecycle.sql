-- ============================================================================
-- Migration: 20261223_arii_application_lifecycle.sql
-- Description: Additive ARII lifecycle, notifications, Resend email outbox,
--              longitudinal metric continuity (P0-10), adaptive probes (P0-11),
--              diagnosis & roadmap (P0-9), safeguard gates (GATE-01..GATE-06),
--              and authoritative assessor approval/adjudication columns.
-- Engine Scope: Keep product_code='arui' as a backward-compatible internal key.
-- ============================================================================

-- UP MIGRATION

ALTER TABLE institutions
  ADD COLUMN IF NOT EXISTS timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata';

ALTER TABLE assessments
  ADD COLUMN IF NOT EXISTS accepted_score_run_id UUID,
  ADD COLUMN IF NOT EXISTS accepted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS accepted_by UUID,
  ADD COLUMN IF NOT EXISTS baseline_cycle_id UUID,
  ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS submitted_by UUID;

ALTER TABLE score_runs
  ADD COLUMN IF NOT EXISTS score_status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN IF NOT EXISTS cycle_id UUID,
  ADD COLUMN IF NOT EXISTS safeguard_results_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS continuity_results_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS authoritative_by UUID,
  ADD COLUMN IF NOT EXISTS authoritative_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS adjudication_summary TEXT;

ALTER TABLE metric_assessments
  ADD COLUMN IF NOT EXISTS self_maturity INT,
  ADD COLUMN IF NOT EXISTS self_implementation INT,
  ADD COLUMN IF NOT EXISTS self_outcomes INT,
  ADD COLUMN IF NOT EXISTS self_score NUMERIC(5,2),
  ADD COLUMN IF NOT EXISTS self_rationale TEXT,
  ADD COLUMN IF NOT EXISTS review_status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN IF NOT EXISTS adjudication_note TEXT,
  ADD COLUMN IF NOT EXISTS adjudicated_by UUID,
  ADD COLUMN IF NOT EXISTS adjudicated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS na_approved BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS na_approved_by UUID,
  ADD COLUMN IF NOT EXISTS na_approved_at TIMESTAMPTZ;

ALTER TABLE assessment_responses
  ADD COLUMN IF NOT EXISTS structured_payload_json JSONB,
  ADD COLUMN IF NOT EXISTS na_approved BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS na_approved_by UUID,
  ADD COLUMN IF NOT EXISTS na_review_note TEXT;

ALTER TABLE evidence_items
  ADD COLUMN IF NOT EXISTS evidence_item_code VARCHAR(32),
  ADD COLUMN IF NOT EXISTS captured_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS population_scope TEXT,
  ADD COLUMN IF NOT EXISTS denominator_notes TEXT,
  ADD COLUMN IF NOT EXISTS corroboration_source TEXT;

CREATE TABLE IF NOT EXISTS arii_assessment_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  assessment_id UUID REFERENCES assessments(id) ON DELETE SET NULL,
  baseline_cycle_id UUID REFERENCES arii_assessment_cycles(id) ON DELETE SET NULL,
  previous_cycle_id UUID REFERENCES arii_assessment_cycles(id) ON DELETE SET NULL,
  cycle_type VARCHAR(24) NOT NULL CHECK (cycle_type IN ('BASELINE','Q1','Q2','Q3','Q4','ANNUAL_RENEWAL','FULL_REBASELINE')),
  cycle_number INTEGER NOT NULL DEFAULT 0,
  anchor_date DATE NOT NULL,
  reminder_date DATE NOT NULL,
  window_opens_at TIMESTAMPTZ NOT NULL,
  window_closes_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'SCHEDULED'
    CHECK (status IN ('SCHEDULED','REMINDER_SENT','OPEN','IN_PROGRESS','SUBMITTED','UNDER_REVIEW','COMPLETED','OVERDUE','CANCELLED')),
  methodology_version VARCHAR(100) NOT NULL,
  score_run_id UUID,
  created_by UUID,
  completed_at TIMESTAMPTZ,
  timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
  trigger_summary_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  continuity_summary_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(institution_id, cycle_number, cycle_type)
);

CREATE INDEX IF NOT EXISTS idx_arii_cycles_schedule
  ON arii_assessment_cycles(status, reminder_date, window_opens_at);
CREATE INDEX IF NOT EXISTS idx_arii_cycles_institution
  ON arii_assessment_cycles(institution_id, anchor_date DESC);

CREATE TABLE IF NOT EXISTS arii_in_app_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  cycle_id UUID REFERENCES arii_assessment_cycles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  event_key VARCHAR(100) NOT NULL,
  severity VARCHAR(24) NOT NULL DEFAULT 'INFO',
  title VARCHAR(250) NOT NULL,
  body TEXT NOT NULL,
  action_url TEXT,
  idempotency_key VARCHAR(220) NOT NULL UNIQUE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_arii_notifications_institution
  ON arii_in_app_notifications(institution_id, created_at DESC);

CREATE TABLE IF NOT EXISTS arii_email_outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  cycle_id UUID REFERENCES arii_assessment_cycles(id) ON DELETE CASCADE,
  event_key VARCHAR(100) NOT NULL,
  recipient_email VARCHAR(320) NOT NULL,
  reply_to VARCHAR(320),
  subject TEXT NOT NULL,
  text_body TEXT,
  html_body TEXT NOT NULL,
  idempotency_key VARCHAR(220) NOT NULL UNIQUE,
  status VARCHAR(16) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','PROCESSING','SENT','FAILED')),
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_error TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_arii_email_outbox_due
  ON arii_email_outbox(status, next_attempt_at);

CREATE TABLE IF NOT EXISTS arii_cycle_metric_states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL REFERENCES arii_assessment_cycles(id) ON DELETE CASCADE,
  prior_cycle_id UUID REFERENCES arii_assessment_cycles(id) ON DELETE SET NULL,
  metric_code VARCHAR(80) NOT NULL,
  continuity_state VARCHAR(32) NOT NULL CHECK (continuity_state IN
    ('REAFFIRMED','REASSESSED','RECALIBRATED','NOT_COMPARABLE','DEFERRED_NOT_OBSERVABLE','NOT_APPLICABLE','FULL_REBASELINE')),
  prior_score NUMERIC,
  current_score NUMERIC,
  score_delta NUMERIC,
  rationale TEXT,
  evidence_refs JSONB NOT NULL DEFAULT '[]'::jsonb,
  plateau_classification VARCHAR(64),
  ceiling_validated BOOLEAN NOT NULL DEFAULT false,
  durability_verified BOOLEAN NOT NULL DEFAULT false,
  trigger_codes JSONB NOT NULL DEFAULT '[]'::jsonb,
  override_comparability BOOLEAN NOT NULL DEFAULT false,
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  UNIQUE(cycle_id, metric_code)
);

CREATE TABLE IF NOT EXISTS arii_adaptive_probe_instances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID REFERENCES arii_assessment_cycles(id) ON DELETE CASCADE,
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  metric_code VARCHAR(32) NOT NULL,
  probe_question_id VARCHAR(64) NOT NULL,
  trigger_type VARCHAR(48) NOT NULL CHECK (trigger_type IN
    ('WEAK_EVIDENCE','EXPIRED_EVIDENCE','CONTRADICTION','MATERIAL_CHANGE','RISK','ACTION_MILESTONE','PLATEAU','OUTCOME_VALIDATION')),
  trigger_reason TEXT NOT NULL,
  priority VARCHAR(16) NOT NULL DEFAULT 'HIGH',
  status VARCHAR(32) NOT NULL DEFAULT 'TRIGGERED' CHECK (status IN
    ('TRIGGERED','IN_PROGRESS','RESPONDED','VERIFIED','RESOLVED','DISMISSED')),
  response_json JSONB,
  evidence_refs JSONB NOT NULL DEFAULT '[]'::jsonb,
  responded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  responded_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  review_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_arii_active_probe_unique
  ON arii_adaptive_probe_instances(assessment_id, metric_code, trigger_type)
  WHERE status IN ('TRIGGERED','IN_PROGRESS','RESPONDED');
CREATE INDEX IF NOT EXISTS idx_arii_probes_assessment
  ON arii_adaptive_probe_instances(assessment_id, status, metric_code);

CREATE TABLE IF NOT EXISTS arii_safeguard_gate_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  cycle_id UUID REFERENCES arii_assessment_cycles(id) ON DELETE SET NULL,
  gate_id VARCHAR(24) NOT NULL,
  safeguard_name VARCHAR(255) NOT NULL,
  result VARCHAR(32) NOT NULL DEFAULT 'NOT_EVIDENCED' CHECK (result IN
    ('PASS','CONDITIONAL','FAIL','NOT_EVIDENCED','NA_APPROVED')),
  auto_detected_result VARCHAR(32),
  auto_reasons_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  disclosure_text TEXT,
  remediation_required BOOLEAN NOT NULL DEFAULT true,
  evidence_refs JSONB NOT NULL DEFAULT '[]'::jsonb,
  na_rationale TEXT,
  na_approved BOOLEAN NOT NULL DEFAULT false,
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(assessment_id, gate_id)
);

CREATE TABLE IF NOT EXISTS arii_p09_diagnoses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  score_run_id UUID REFERENCES score_runs(id) ON DELETE CASCADE,
  cycle_id UUID REFERENCES arii_assessment_cycles(id) ON DELETE SET NULL,
  metric_code VARCHAR(32) NOT NULL,
  domain_code VARCHAR(16) NOT NULL,
  metric_name VARCHAR(255) NOT NULL,
  observed_signal VARCHAR(64) NOT NULL,
  root_cause_class VARCHAR(255) NOT NULL,
  root_cause_test TEXT NOT NULL,
  evidence_needed TEXT NOT NULL,
  owner_level VARCHAR(120),
  avoided_misdiagnosis TEXT,
  gap_signal NUMERIC(6,2) NOT NULL DEFAULT 0,
  cross_domain_pressure NUMERIC(6,2) NOT NULL DEFAULT 0,
  evidence_confidence NUMERIC(5,2) NOT NULL DEFAULT 0,
  priority_score NUMERIC(6,2) NOT NULL DEFAULT 0,
  priority_band VARCHAR(16) NOT NULL DEFAULT 'P2',
  intervention_id VARCHAR(24),
  intervention_title TEXT,
  why_it_matters TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(assessment_id, score_run_id, metric_code)
);

CREATE TABLE IF NOT EXISTS arii_p09_roadmaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  score_run_id UUID REFERENCES score_runs(id) ON DELETE CASCADE,
  cycle_id UUID REFERENCES arii_assessment_cycles(id) ON DELETE SET NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  horizon VARCHAR(24) NOT NULL CHECK (horizon IN ('90_DAY','12_MONTH','3_YEAR')),
  metric_code VARCHAR(32) NOT NULL,
  domain_code VARCHAR(16) NOT NULL,
  intervention_id VARCHAR(24) NOT NULL,
  title TEXT NOT NULL,
  expected_mechanism TEXT,
  required_evidence_of_change TEXT,
  owner_role VARCHAR(160),
  anti_pattern TEXT,
  priority_band VARCHAR(16) NOT NULL,
  priority_score NUMERIC(6,2) NOT NULL DEFAULT 0,
  action_status VARCHAR(32) NOT NULL DEFAULT 'PLANNED' CHECK (action_status IN
    ('PLANNED','IN_PROGRESS','COMPLETED','VERIFIED_OUTCOME','BLOCKED')),
  milestone_due_date DATE,
  outcome_verified BOOLEAN NOT NULL DEFAULT false,
  outcome_notes TEXT,
  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(assessment_id, version_number, horizon, metric_code)
);
CREATE INDEX IF NOT EXISTS idx_arii_p09_roadmaps_assessment
  ON arii_p09_roadmaps(assessment_id, version_number DESC, horizon);

-- ============================================================================
-- Product Branding Alignment (keep internal code='arui' compatible)
-- ============================================================================
UPDATE products
SET name = 'Institutional AI Resilience Index (ARII)',
    tagline = 'Governance, academic, human capability, digital infrastructure & adaptability resilience'
WHERE code = 'arui';

UPDATE methodology_versions
SET name = 'ARII Master v4.0 - Exhaustive 11 Domains & 143 Metrics'
WHERE product_code = 'arui' AND version = 'v4.0';

-- ============================================================================
-- DOWN MIGRATION (MANUAL ROLLBACK REFERENCE ONLY)
-- DROP TABLE IF EXISTS arii_p09_roadmaps;
-- DROP TABLE IF EXISTS arii_p09_diagnoses;
-- DROP TABLE IF EXISTS arii_safeguard_gate_evaluations;
-- DROP TABLE IF EXISTS arii_adaptive_probe_instances;
-- DROP TABLE IF EXISTS arii_cycle_metric_states;
-- DROP TABLE IF EXISTS arii_email_outbox;
-- DROP TABLE IF EXISTS arii_in_app_notifications;
-- DROP TABLE IF EXISTS arii_assessment_cycles;
-- ============================================================================
