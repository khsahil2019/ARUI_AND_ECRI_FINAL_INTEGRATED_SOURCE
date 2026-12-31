-- ============================================================================
-- Migration: 20261230_mira_architecture.sql
-- Description: Normalized relational schema for MIRA Revised Platform:
--   5-level hierarchy (Super Admin, MIRA Employee, Institution Admin, Role Owner/
--   Contributor, Assessment & Reporting Services), 11-engine catalogue & readiness
--   gating, 59-role master & equivalent designations, single-use token invites,
--   shared-role question assignments without duplicate questions, attributable
--   contributions, conflict-preserving clarifications, distinct declarations,
--   immutable closure snapshots, AI extraction exception queue, background report
--   jobs, institution-approved public HTML profiles, quarterly continuity, and
--   tamper-evident audit events.
-- ============================================================================

-- 1. Institutions extensions (MIRA Institution ID & lifecycle, zero payment gate)
ALTER TABLE institutions
  ADD COLUMN IF NOT EXISTS institution_code VARCHAR(32),
  ADD COLUMN IF NOT EXISTS institution_type VARCHAR(120),
  ADD COLUMN IF NOT EXISTS location VARCHAR(255),
  ADD COLUMN IF NOT EXISTS website VARCHAR(255),
  ADD COLUMN IF NOT EXISTS primary_contact_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS primary_contact_email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS primary_contact_phone VARCHAR(100),
  ADD COLUMN IF NOT EXISTS lifecycle_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN IF NOT EXISTS commercial_reference VARCHAR(120),
  ADD COLUMN IF NOT EXISTS created_by_user_id UUID;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE tablename = 'institutions' AND indexname = 'idx_institutions_mira_code_unique'
  ) THEN
    CREATE UNIQUE INDEX idx_institutions_mira_code_unique
      ON institutions(institution_code) WHERE institution_code IS NOT NULL;
  END IF;
END $$;

-- 2. Users extensions (email verification, WhatsApp consent, MFA flag, status)
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS whatsapp_number VARCHAR(100),
  ADD COLUMN IF NOT EXISTS whatsapp_consent BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS mfa_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS account_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN IF NOT EXISTS invited_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS activated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;

-- 3. MIRA Employees & Granular Permissions + Institution Allocations (Level 2)
CREATE TABLE IF NOT EXISTS mira_employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  employee_code VARCHAR(40) UNIQUE NOT NULL,
  department VARCHAR(120) DEFAULT 'Institutional Operations',
  permissions_json JSONB NOT NULL DEFAULT '["CREATE_INSTITUTION","PROVISION_ENGINES","ISSUE_INVITES","MONITOR_ALLOCATED","VIEW_REPORTS","TRIGGER_ASSESSMENT_JOBS"]'::jsonb,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','SUSPENDED')),
  notes TEXT,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mira_institution_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mira_employee_id UUID NOT NULL REFERENCES mira_employees(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  allocation_role VARCHAR(64) NOT NULL DEFAULT 'PRIMARY_ADVISOR',
  is_active BOOLEAN NOT NULL DEFAULT true,
  allocated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  notes TEXT,
  allocated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(mira_employee_id, institution_id)
);
CREATE INDEX IF NOT EXISTS idx_mira_allocations_inst
  ON mira_institution_allocations(institution_id, is_active);

-- 4. Single-use Expiring Activation Invitations (NO plaintext password emails)
CREATE TABLE IF NOT EXISTS mira_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  email VARCHAR(320) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  designation VARCHAR(255),
  phone VARCHAR(100),
  invite_type VARCHAR(48) NOT NULL CHECK (invite_type IN ('INSTITUTION_ADMIN','ROLE_OWNER','MIRA_EMPLOYEE','SUPER_ADMIN')),
  token_hash VARCHAR(128) NOT NULL UNIQUE,
  delivery_status VARCHAR(32) NOT NULL DEFAULT 'INVITED'
    CHECK (delivery_status IN ('INVITED','DELIVERED','ACKNOWLEDGED','BOUNCED','REASSIGNED','EXPIRED','REVOKED')),
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  accepted_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  invited_by UUID REFERENCES users(id) ON DELETE SET NULL,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_mira_invitations_inst_email
  ON mira_invitations(institution_id, LOWER(email));

-- 5. 11-Engine Catalogue & Deployment Readiness (Section 9, 18, SHR-14)
CREATE TABLE IF NOT EXISTS mira_engines (
  code VARCHAR(20) PRIMARY KEY,
  internal_product_code VARCHAR(32) NOT NULL,
  name VARCHAR(255) NOT NULL,
  tagline VARCHAR(500),
  what_it_assesses TEXT NOT NULL,
  source_status_label VARCHAR(255) NOT NULL,
  readiness_status VARCHAR(40) NOT NULL
    CHECK (readiness_status IN ('PRODUCTION_READY','ROLE_EVIDENCE_MAPPED','MAPPING_INCOMPLETE')),
  dimensions_count_label VARCHAR(32),
  source_architecture TEXT,
  indicative_naac TEXT,
  indicative_nirf TEXT,
  is_normal_activation_allowed BOOLEAN NOT NULL DEFAULT false,
  detail_spec_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Agreed Institutional Engine Provisioning (NO payment dependencies)
CREATE TABLE IF NOT EXISTS institution_engines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  engine_code VARCHAR(20) NOT NULL REFERENCES mira_engines(code) ON DELETE CASCADE,
  methodology_version_id UUID REFERENCES methodology_versions(id) ON DELETE SET NULL,
  activation_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE'
    CHECK (activation_status IN ('ACTIVE','SUSPENDED','COMPLETED','ARCHIVED')),
  override_by_super_admin BOOLEAN NOT NULL DEFAULT false,
  override_reason TEXT,
  activated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  activated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  cycle_label VARCHAR(50) DEFAULT '2026-2027',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(institution_id, engine_code)
);

-- 6. Canonical Role Master (59 roles from Excel) + Multi-role Memberships + Equivalent Designations
CREATE TABLE IF NOT EXISTS institutional_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_key VARCHAR(120) NOT NULL UNIQUE,
  engine_code VARCHAR(20) NOT NULL,
  role_title VARCHAR(255) NOT NULL,
  likely_department VARCHAR(255),
  workflow_role VARCHAR(160) NOT NULL,
  responsibility_scope TEXT NOT NULL,
  suggested_backup_role VARCHAR(255),
  mapping_basis TEXT,
  mapping_status VARCHAR(255),
  is_common_role BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS institution_role_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  institutional_role_id UUID NOT NULL REFERENCES institutional_roles(id) ON DELETE CASCADE,
  custom_designation VARCHAR(255),
  office_department VARCHAR(255),
  backup_person_name VARCHAR(255),
  backup_official_email VARCHAR(320),
  assignment_confirmed BOOLEAN NOT NULL DEFAULT true,
  confirmed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  confirmed_at TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(institution_id, user_id, institutional_role_id)
);
CREATE INDEX IF NOT EXISTS idx_role_memberships_inst_user
  ON institution_role_memberships(institution_id, user_id, is_active);

CREATE TABLE IF NOT EXISTS equivalent_designation_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  institutional_role_id UUID NOT NULL REFERENCES institutional_roles(id) ON DELETE CASCADE,
  proposed_designation VARCHAR(255) NOT NULL,
  proposed_office VARCHAR(255) NOT NULL,
  nominee_name VARCHAR(255) NOT NULL,
  nominee_email VARCHAR(320) NOT NULL,
  nominee_phone VARCHAR(100),
  backup_name VARCHAR(255),
  backup_email VARCHAR(320),
  rationale TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
  requested_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  review_note TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Normalized Responsibility Map, Evidence Reuse Register & Open Gaps from Excel
CREATE TABLE IF NOT EXISTS mira_responsibility_mappings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mapping_key VARCHAR(160) NOT NULL UNIQUE,
  engine_code VARCHAR(20) NOT NULL,
  dimension_name VARCHAR(255) NOT NULL,
  metric_area VARCHAR(500) NOT NULL,
  metric_code VARCHAR(64) NOT NULL,
  evidence_code VARCHAR(64) NOT NULL,
  evidence_request TEXT NOT NULL,
  proof_points TEXT,
  primary_role_title VARCHAR(255) NOT NULL,
  office_department VARCHAR(255),
  supporting_roles TEXT,
  expected_response_format VARCHAR(255),
  collection_frequency VARCHAR(255),
  naac_crosswalk_indicative TEXT,
  nirf_crosswalk_indicative TEXT,
  potential_reuse_engines TEXT,
  source_mapping_note TEXT,
  default_collaboration_mode VARCHAR(40) NOT NULL DEFAULT 'SINGLE_OWNER',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_mira_resp_map_engine
  ON mira_responsibility_mappings(engine_code, metric_code);

CREATE TABLE IF NOT EXISTS mira_evidence_reuse_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reuse_key VARCHAR(120) NOT NULL UNIQUE,
  evidence_code VARCHAR(64) NOT NULL,
  evidence_request TEXT NOT NULL,
  mapped_engines TEXT NOT NULL,
  mapped_metrics TEXT,
  potential_source_owners TEXT,
  reuse_rule TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mira_open_gaps (
  gap_id VARCHAR(32) PRIMARY KEY,
  issue TEXT NOT NULL,
  affected_engines VARCHAR(255) NOT NULL,
  required_action TEXT NOT NULL,
  status VARCHAR(120) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Unified Multi-Engine Assessment Cycles & Immutable Closure Snapshots
CREATE TABLE IF NOT EXISTS mira_assessment_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  cycle_code VARCHAR(64) NOT NULL,
  cycle_title VARCHAR(255) NOT NULL,
  quarter_stage VARCHAR(40) NOT NULL DEFAULT 'Q1_BASELINE'
    CHECK (quarter_stage IN ('Q1_BASELINE','Q2_EFFECTIVENESS','Q3_INSTITUTIONALISATION','Q4_OUTCOMES_SUSTAINABILITY')),
  cycle_number INT NOT NULL DEFAULT 1,
  prior_cycle_id UUID REFERENCES mira_assessment_cycles(id) ON DELETE SET NULL,
  selected_engines_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  linked_assessments_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  window_opens_at TIMESTAMPTZ,
  window_closes_at TIMESTAMPTZ,
  extended_closes_at TIMESTAMPTZ,
  extension_reason TEXT,
  extension_approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reminder_72h_enabled BOOLEAN NOT NULL DEFAULT true,
  reminder_24h_enabled BOOLEAN NOT NULL DEFAULT true,
  escalation_enabled BOOLEAN NOT NULL DEFAULT false,
  reminder_72h_sent_at TIMESTAMPTZ,
  reminder_24h_sent_at TIMESTAMPTZ,
  status VARCHAR(40) NOT NULL DEFAULT 'NOMINATIONS_IN_PROGRESS'
    CHECK (status IN (
      'DRAFT','NOMINATIONS_IN_PROGRESS','OPEN','IN_PROGRESS',
      'CLOSURE_SUBMITTED','LOCKED','AI_PROCESSING','REPORT_READY','PUBLIC_APPROVED','ARCHIVED'
    )),
  profile_validated BOOLEAN NOT NULL DEFAULT false,
  profile_validated_at TIMESTAMPTZ,
  profile_validated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  closed_at TIMESTAMPTZ,
  closed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  closure_declaration_id UUID,
  snapshot_id UUID,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(institution_id, cycle_code)
);
CREATE INDEX IF NOT EXISTS idx_mira_cycles_inst
  ON mira_assessment_cycles(institution_id, status, created_at DESC);

-- 9. Shared-Role Question Assignments & Attributable Contributions (SHR-01..SHR-12)
CREATE TABLE IF NOT EXISTS question_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL REFERENCES mira_assessment_cycles(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  assessment_id UUID REFERENCES assessments(id) ON DELETE SET NULL,
  engine_code VARCHAR(20) NOT NULL,
  dimension_code VARCHAR(32) NOT NULL,
  metric_code VARCHAR(64) NOT NULL,
  question_id UUID,
  question_code VARCHAR(120) NOT NULL,
  question_prompt TEXT NOT NULL,
  response_type VARCHAR(64) NOT NULL DEFAULT 'single_choice',
  collaboration_mode VARCHAR(32) NOT NULL DEFAULT 'SINGLE_OWNER'
    CHECK (collaboration_mode IN ('SINGLE_OWNER','SHARED_RESPONSE','SEPARATE_CONTRIBUTIONS','REVIEWER_CONFIRMATION')),
  primary_role_id UUID REFERENCES institutional_roles(id) ON DELETE SET NULL,
  primary_owner_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  consolidation_owner_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  due_at TIMESTAMPTZ,
  status VARCHAR(40) NOT NULL DEFAULT 'NOT_STARTED'
    CHECK (status IN (
      'NOT_STARTED','IN_PROGRESS','SUBMITTED','DECLARED_NOT_AVAILABLE',
      'DECLARED_NO_FORMAL_DOCUMENT','NA_REQUESTED','NA_APPROVED',
      'CLARIFICATION_REQUIRED','NOT_SUBMITTED','OVERDUE'
    )),
  conflict_flag BOOLEAN NOT NULL DEFAULT false,
  conflict_summary TEXT,
  na_request_rationale TEXT,
  na_approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  na_approved_at TIMESTAMPTZ,
  evidence_coverage_count INT NOT NULL DEFAULT 0,
  is_locked BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(cycle_id, engine_code, question_code)
);
CREATE INDEX IF NOT EXISTS idx_q_assign_owner
  ON question_assignments(institution_id, primary_owner_user_id, status);
CREATE INDEX IF NOT EXISTS idx_q_assign_cycle_engine
  ON question_assignments(cycle_id, engine_code, dimension_code);

CREATE TABLE IF NOT EXISTS question_contributors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES question_assignments(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  institutional_role_id UUID REFERENCES institutional_roles(id) ON DELETE SET NULL,
  contribution_scope TEXT NOT NULL,
  required_flag BOOLEAN NOT NULL DEFAULT true,
  due_at TIMESTAMPTZ,
  status VARCHAR(40) NOT NULL DEFAULT 'NOT_STARTED'
    CHECK (status IN (
      'NOT_STARTED','IN_PROGRESS','SUBMITTED','DECLARED_NOT_AVAILABLE',
      'DECLARED_NO_FORMAL_DOCUMENT','NA_REQUESTED','NA_APPROVED',
      'CLARIFICATION_REQUIRED','NOT_SUBMITTED','OVERDUE'
    )),
  last_saved_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(assignment_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_q_contrib_user
  ON question_contributors(user_id, institution_id, status);

CREATE TABLE IF NOT EXISTS declarations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  cycle_id UUID REFERENCES mira_assessment_cycles(id) ON DELETE CASCADE,
  subject_type VARCHAR(40) NOT NULL
    CHECK (subject_type IN ('CONTRIBUTION','CONSOLIDATION','INSTITUTIONAL_CLOSURE','PUBLICATION_APPROVAL','UNAVAILABLE_INFO')),
  subject_id UUID,
  declaration_text TEXT NOT NULL,
  gaps_disclosed_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  actor_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  actor_role VARCHAR(80) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS question_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES question_assignments(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  contributor_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  institutional_role_id UUID REFERENCES institutional_roles(id) ON DELETE SET NULL,
  response_part VARCHAR(255) NOT NULL DEFAULT 'Primary Contribution',
  response_state VARCHAR(40) NOT NULL DEFAULT 'IN_PROGRESS'
    CHECK (response_state IN (
      'NOT_STARTED','IN_PROGRESS','SUBMITTED','DECLARED_NOT_AVAILABLE',
      'DECLARED_NO_FORMAL_DOCUMENT','NA_REQUESTED','NA_APPROVED',
      'CLARIFICATION_REQUIRED','NOT_SUBMITTED','OVERDUE'
    )),
  structured_values_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  notes TEXT,
  version INT NOT NULL DEFAULT 1,
  is_latest BOOLEAN NOT NULL DEFAULT true,
  is_draft BOOLEAN NOT NULL DEFAULT true,
  submitted_at TIMESTAMPTZ,
  declaration_id UUID REFERENCES declarations(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_q_contributions_assign_user
  ON question_contributions(assignment_id, contributor_user_id, is_latest);

CREATE TABLE IF NOT EXISTS consolidated_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES question_assignments(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  consolidated_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  response_state VARCHAR(40) NOT NULL DEFAULT 'SUBMITTED'
    CHECK (response_state IN (
      'NOT_STARTED','IN_PROGRESS','SUBMITTED','DECLARED_NOT_AVAILABLE',
      'DECLARED_NO_FORMAL_DOCUMENT','NA_REQUESTED','NA_APPROVED',
      'CLARIFICATION_REQUIRED','NOT_SUBMITTED','OVERDUE'
    )),
  response_payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  coordination_notes TEXT,
  conflict_resolution_notes TEXT,
  contributor_ids_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  version INT NOT NULL DEFAULT 1,
  is_latest BOOLEAN NOT NULL DEFAULT true,
  declaration_id UUID REFERENCES declarations(id) ON DELETE SET NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_consolidated_assign_latest
  ON consolidated_responses(assignment_id, is_latest);

CREATE TABLE IF NOT EXISTS clarifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES question_assignments(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  raised_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  clarification_type VARCHAR(32) NOT NULL DEFAULT 'CONFLICT'
    CHECK (clarification_type IN ('CONFLICT','AMBIGUITY','EVIDENCE_GAP','NA_REVIEW','SYSTEM_AI')),
  query_text TEXT NOT NULL,
  response_text TEXT,
  status VARCHAR(24) NOT NULL DEFAULT 'OPEN'
    CHECK (status IN ('OPEN','RESPONDED','RESOLVED','DISMISSED')),
  responded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  responded_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  resolved_at TIMESTAMPTZ,
  history_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS response_evidence_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  assignment_id UUID NOT NULL REFERENCES question_assignments(id) ON DELETE CASCADE,
  contribution_id UUID REFERENCES question_contributions(id) ON DELETE SET NULL,
  consolidated_response_id UUID REFERENCES consolidated_responses(id) ON DELETE SET NULL,
  evidence_id UUID NOT NULL REFERENCES evidence_items(id) ON DELETE CASCADE,
  uploader_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  relevance_note TEXT,
  reporting_period VARCHAR(120),
  reuse_basis TEXT,
  reused_from_cycle_id UUID REFERENCES mira_assessment_cycles(id) ON DELETE SET NULL,
  valid_until TIMESTAMPTZ,
  is_unavailable_declaration BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_resp_ev_link_assign
  ON response_evidence_links(assignment_id, evidence_id);

-- 10. Immutable Closure Snapshot & Automated Assessment / Reporting Services (Level 5)
CREATE TABLE IF NOT EXISTS assessment_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL UNIQUE REFERENCES mira_assessment_cycles(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  snapshot_hash VARCHAR(128) NOT NULL,
  assignments_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  contributions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  consolidated_responses_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  evidence_manifest_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  declarations_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  completion_metrics_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assessment_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL REFERENCES mira_assessment_cycles(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  snapshot_id UUID REFERENCES assessment_snapshots(id) ON DELETE SET NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'QUEUED'
    CHECK (status IN ('QUEUED','RUNNING','COMPLETED','COMPLETED_WITH_EXCEPTIONS','FAILED')),
  model_metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  summary_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  error_message TEXT,
  initiated_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS extraction_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES assessment_jobs(id) ON DELETE CASCADE,
  cycle_id UUID NOT NULL REFERENCES mira_assessment_cycles(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  evidence_id UUID REFERENCES evidence_items(id) ON DELETE SET NULL,
  assignment_id UUID REFERENCES question_assignments(id) ON DELETE SET NULL,
  engine_code VARCHAR(20) NOT NULL,
  metric_code VARCHAR(64),
  extraction_status VARCHAR(32) NOT NULL DEFAULT 'EXTRACTED'
    CHECK (extraction_status IN ('EXTRACTED','UNREADABLE','MISSING_PERIOD','CONFLICT','UNSUPPORTED_CLAIM','EXCEPTION_RESOLVED')),
  extracted_fields_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  confidence NUMERIC(5,4) NOT NULL DEFAULT 1.0000,
  exception_reason TEXT,
  resolution_note TEXT,
  resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  resolved_at TIMESTAMPTZ,
  model_version VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS report_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL REFERENCES mira_assessment_cycles(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  assessment_job_id UUID REFERENCES assessment_jobs(id) ON DELETE SET NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'QUEUED'
    CHECK (status IN ('QUEUED','RUNNING','COMPLETED','FAILED')),
  pdf_file_path TEXT,
  pdf_page_count INT,
  html_profile_id UUID,
  report_code VARCHAR(64) NOT NULL,
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  error_message TEXT,
  initiated_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  retry_count INT NOT NULL DEFAULT 0,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL UNIQUE REFERENCES mira_assessment_cycles(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  public_slug VARCHAR(160) NOT NULL UNIQUE,
  embed_token VARCHAR(96) NOT NULL,
  publication_status VARCHAR(40) NOT NULL DEFAULT 'DRAFT_PENDING_APPROVAL'
    CHECK (publication_status IN ('DRAFT_PENDING_APPROVAL','PUBLISHED','WITHDRAWN')),
  profile_payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  rendered_html TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS publication_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  public_profile_id UUID NOT NULL REFERENCES public_profiles(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  cycle_id UUID NOT NULL REFERENCES mira_assessment_cycles(id) ON DELETE CASCADE,
  decision VARCHAR(24) NOT NULL CHECK (decision IN ('APPROVED','REJECTED','WITHDRAWN')),
  note TEXT,
  approved_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  declaration_id UUID REFERENCES declarations(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Notifications, Multi-Channel Delivery Attempts & Tamper-Evident Audit Events
CREATE TABLE IF NOT EXISTS mira_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
  cycle_id UUID REFERENCES mira_assessment_cycles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  event_type VARCHAR(64) NOT NULL,
  severity VARCHAR(24) NOT NULL DEFAULT 'INFO',
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  action_url TEXT,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_mira_notif_user
  ON mira_notifications(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS mira_delivery_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL REFERENCES mira_notifications(id) ON DELETE CASCADE,
  channel VARCHAR(24) NOT NULL CHECK (channel IN ('IN_APP','EMAIL','WHATSAPP')),
  recipient VARCHAR(320) NOT NULL,
  consent_verified BOOLEAN NOT NULL DEFAULT true,
  template_name VARCHAR(120),
  delivery_status VARCHAR(24) NOT NULL CHECK (delivery_status IN ('QUEUED','SENT','DELIVERED','SKIPPED_NO_CONSENT','FAILED')),
  provider_response_json JSONB DEFAULT '{}'::jsonb,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mira_audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID,
  actor_role VARCHAR(64),
  view_as_actor_id UUID,
  tenant_id UUID,
  object_type VARCHAR(80) NOT NULL,
  object_id VARCHAR(120),
  action VARCHAR(80) NOT NULL,
  before_json JSONB,
  after_json JSONB,
  reason TEXT,
  request_id VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_mira_audit_tenant_created
  ON mira_audit_events(tenant_id, created_at DESC);
