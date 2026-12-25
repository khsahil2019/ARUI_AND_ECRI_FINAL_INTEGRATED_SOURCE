-- ============================================================================
-- Migration: 20261010_arui_auth_tables.sql
-- Description: Creates persistent storage for ARUI/MIRA First-Time Access
--              Requests and Password Reset tokens.
-- Engine Scope: Multi-Engine Auth Support (ARUI / ECRI)
-- ============================================================================

-- UP MIGRATION
CREATE TABLE IF NOT EXISTS access_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_name VARCHAR(255) NOT NULL,
  institution_type VARCHAR(100) NOT NULL,
  contact_name VARCHAR(255) NOT NULL,
  work_email VARCHAR(255) NOT NULL,
  role_title VARCHAR(255) NOT NULL,
  notes TEXT,
  engine VARCHAR(50) NOT NULL DEFAULT 'arui',
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING_REVIEW',
  ip_address VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_access_requests_email ON access_requests(work_email);
CREATE INDEX IF NOT EXISTS idx_access_requests_engine_status ON access_requests(engine, status);

CREATE TABLE IF NOT EXISTS password_resets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL,
  reset_token VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_resets_token ON password_resets(reset_token);
CREATE INDEX IF NOT EXISTS idx_password_resets_email ON password_resets(email);

-- ============================================================================
-- DOWN MIGRATION (ROLLBACK INSTRUCTIONS)
-- Run the following queries to reverse this migration:
--
-- DROP INDEX IF EXISTS idx_password_resets_email;
-- DROP INDEX IF EXISTS idx_password_resets_token;
-- DROP TABLE IF EXISTS password_resets;
--
-- DROP INDEX IF EXISTS idx_access_requests_engine_status;
-- DROP INDEX IF EXISTS idx_access_requests_email;
-- DROP TABLE IF EXISTS access_requests;
-- ============================================================================
