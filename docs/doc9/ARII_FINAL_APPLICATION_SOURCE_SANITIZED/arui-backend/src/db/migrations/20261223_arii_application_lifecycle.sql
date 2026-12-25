-- ARII application lifecycle and notification foundation (additive migration)
-- Keep product_code='arui' as a backward-compatible internal key until a separately
-- approved data migration. User-facing product label is ARII.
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
  event_key VARCHAR(100) NOT NULL,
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
  subject TEXT NOT NULL,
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
  metric_code VARCHAR(80) NOT NULL,
  continuity_state VARCHAR(32) NOT NULL CHECK (continuity_state IN
    ('REAFFIRMED','REASSESSED','RECALIBRATED','NOT_COMPARABLE','DEFERRED_NOT_OBSERVABLE','NOT_APPLICABLE','FULL_REBASELINE')),
  prior_score NUMERIC,
  current_score NUMERIC,
  rationale TEXT,
  evidence_refs JSONB NOT NULL DEFAULT '[]'::jsonb,
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  UNIQUE(cycle_id, metric_code)
);
