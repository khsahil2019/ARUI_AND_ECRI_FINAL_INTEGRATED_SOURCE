-- ============================================================================
-- THREE-LEVEL ROLE-BASED MANAGEMENT ENHANCEMENT (ADDITIVE MIGRATION)
-- Preserves all existing engines, questions, calculations, reports & data.
-- Levels: SUPER_ADMIN -> INSTITUTION_ADMIN (Institute) -> ROLE_OWNER / CONTRIBUTOR
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Additive Institute & User Metadata Columns
ALTER TABLE institutions ADD COLUMN IF NOT EXISTS contact_email VARCHAR(255);
ALTER TABLE institutions ADD COLUMN IF NOT EXISTS contact_phone VARCHAR(100);
ALTER TABLE institutions ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE institutions ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE institutions ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE institutions ADD COLUMN IF NOT EXISTS deactivated_at TIMESTAMPTZ;

ALTER TABLE users ADD COLUMN IF NOT EXISTS department VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS role_label VARCHAR(120);
ALTER TABLE users ADD COLUMN IF NOT EXISTS created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS deactivated_at TIMESTAMPTZ;

ALTER TABLE mira_engines ADD COLUMN IF NOT EXISTS display_name_updated_at TIMESTAMPTZ;
ALTER TABLE mira_engines ADD COLUMN IF NOT EXISTS display_name_updated_by UUID REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE institution_engines ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ;
ALTER TABLE institution_engines ADD COLUMN IF NOT EXISTS revoked_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE institution_engines DROP CONSTRAINT IF EXISTS institution_engines_activation_status_check;
ALTER TABLE institution_engines ADD CONSTRAINT institution_engines_activation_status_check
  CHECK (activation_status IN ('ACTIVE', 'SUSPENDED', 'COMPLETED', 'ARCHIVED', 'REVOKED'));

ALTER TABLE assessment_responses ADD COLUMN IF NOT EXISTS approved_submission_id UUID;
ALTER TABLE assessment_responses ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE assessment_responses ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;

-- 2. Institute -> Role-Based User Assignments (Engines & Existing Modules)
CREATE TABLE IF NOT EXISTS user_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  engine_code VARCHAR(30) NOT NULL REFERENCES mira_engines(code) ON DELETE CASCADE,
  module_codes_json JSONB NOT NULL DEFAULT '[]',
  question_scope_mode VARCHAR(30) NOT NULL DEFAULT 'ALL_IN_MODULES', -- ALL_IN_MODULES | SPECIFIC_QUESTIONS
  designation VARCHAR(255),
  department VARCHAR(255),
  role_title VARCHAR(150),
  assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(institution_id, user_id, engine_code)
);

CREATE INDEX IF NOT EXISTS idx_user_assignments_inst_user
  ON user_assignments (institution_id, user_id, is_active);

-- 3. Optional Granular Question-Level Scoping within Assigned Modules
CREATE TABLE IF NOT EXISTS assignment_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID NOT NULL REFERENCES user_assignments(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  engine_code VARCHAR(30) NOT NULL,
  module_code VARCHAR(30) NOT NULL,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  question_code VARCHAR(100) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(assignment_id, module_code, question_code)
);

CREATE INDEX IF NOT EXISTS idx_assignment_questions_user
  ON assignment_questions (user_id, engine_code, module_code, is_active);

-- 4. Draft / Formal Submission Workflow Headers (Isolated from Final Approved DB)
CREATE TABLE IF NOT EXISTS submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
  assignment_id UUID REFERENCES user_assignments(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  engine_code VARCHAR(30) NOT NULL,
  module_code VARCHAR(30) NOT NULL DEFAULT 'ALL',
  version INT NOT NULL DEFAULT 1,
  status VARCHAR(40) NOT NULL DEFAULT 'DRAFT', -- DRAFT | SUBMITTED | UNDER_REVIEW | CHANGES_REQUESTED | RESUBMITTED | APPROVED | REJECTED
  submitted_at TIMESTAMPTZ,
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ,
  latest_remarks TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submissions_inst_status
  ON submissions (institution_id, status, engine_code);
CREATE INDEX IF NOT EXISTS idx_submissions_user_engine
  ON submissions (user_id, engine_code, module_code);

-- 5. Individual Question Answers inside Drafts/Submissions
CREATE TABLE IF NOT EXISTS submission_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  submission_id UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  engine_code VARCHAR(30) NOT NULL,
  module_code VARCHAR(30) NOT NULL,
  prompt_id VARCHAR(100) NOT NULL,
  state VARCHAR(50) NOT NULL DEFAULT 'answered',
  response_value_json JSONB,
  structured_payload_json JSONB,
  notes TEXT,
  submission_version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(submission_id, prompt_id)
);

CREATE INDEX IF NOT EXISTS idx_submission_answers_user_prompt
  ON submission_answers (user_id, engine_code, prompt_id);

-- 6. Immutable Submission & Review History (Preserves Previous Versions & Remarks)
CREATE TABLE IF NOT EXISTS approval_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  submission_id UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  submission_version INT NOT NULL,
  action VARCHAR(40) NOT NULL, -- DRAFT_SAVED | SUBMITTED | UNDER_REVIEW | APPROVED | REJECTED | CHANGES_REQUESTED | RESUBMITTED
  actor_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  actor_role VARCHAR(50) NOT NULL,
  remarks TEXT,
  snapshot_answers_json JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_approval_history_sub
  ON approval_history (submission_id, created_at DESC);

-- 7. Published Final Approved Database Records (Single Publish per Approved Version)
CREATE TABLE IF NOT EXISTS approved_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  submission_id UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  submission_version INT NOT NULL,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
  engine_code VARCHAR(30) NOT NULL,
  module_code VARCHAR(30) NOT NULL,
  prompt_id VARCHAR(100) NOT NULL,
  submitted_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  approved_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  approved_state VARCHAR(50) NOT NULL,
  approved_value_json JSONB,
  approved_structured_payload_json JSONB,
  approved_notes TEXT,
  approval_remarks TEXT,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(submission_id, submission_version, prompt_id)
);

CREATE INDEX IF NOT EXISTS idx_approved_records_inst_engine
  ON approved_records (institution_id, engine_code, published_at DESC);

-- 8. Super Admin Global Role Permissions Matrix
CREATE TABLE IF NOT EXISTS role_permissions_matrix (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  role_code VARCHAR(50) NOT NULL,
  permission_key VARCHAR(100) NOT NULL,
  label VARCHAR(200) NOT NULL,
  description TEXT,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(role_code, permission_key)
);

INSERT INTO role_permissions_matrix (role_code, permission_key, label, description, is_enabled)
VALUES
  ('INSTITUTION_ADMIN', 'MANAGE_USERS', 'Manage Institute Users', 'Create, activate/deactivate, and resend invites for role-based users within own institute', true),
  ('INSTITUTION_ADMIN', 'ASSIGN_MODULES', 'Assign Engines & Modules', 'Assign authorized engines, modules, and specific questions to institute users', true),
  ('INSTITUTION_ADMIN', 'REVIEW_SUBMISSIONS', 'Review & Approve Submissions', 'Approve, reject with remarks, or request corrections on institute submissions', true),
  ('INSTITUTION_ADMIN', 'EXPORT_REPORTS', 'Export Authorized Reports', 'Download and export authorized engine assessment reports for own institute', true),
  ('ROLE_OWNER', 'SAVE_DRAFT', 'Save Draft Responses', 'Save incomplete answers cleanly inside assigned modules without publishing', true),
  ('ROLE_OWNER', 'SUBMIT_FOR_APPROVAL', 'Submit For Approval', 'Submit and resubmit completed module forms to Institute Admin for review', true),
  ('ROLE_OWNER', 'SELF_APPROVE', 'Self-Approve Submissions', 'Must remain false: users cannot approve their own submissions', false),
  ('CONTRIBUTOR', 'SAVE_DRAFT', 'Save Draft Responses', 'Save draft responses inside assigned modules and questions', true),
  ('CONTRIBUTOR', 'SUBMIT_FOR_APPROVAL', 'Submit For Approval', 'Submit completed assigned forms for Institute approval', true),
  ('CONTRIBUTOR', 'SELF_APPROVE', 'Self-Approve Submissions', 'Must remain false: users cannot approve their own submissions', false)
ON CONFLICT (role_code, permission_key) DO NOTHING;

-- 9. Compatibility Index & Email Notification Delivery Status Column Extensions
ALTER TABLE mira_notifications ADD COLUMN IF NOT EXISTS category VARCHAR(60);
ALTER TABLE mira_notifications ADD COLUMN IF NOT EXISTS entity_type VARCHAR(80);
ALTER TABLE mira_notifications ADD COLUMN IF NOT EXISTS entity_id UUID;
