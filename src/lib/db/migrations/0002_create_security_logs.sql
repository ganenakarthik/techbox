-- Partsly Enterprise Security Audit Log Schema
-- Migration 0002: Create Security Logs Table

CREATE TABLE IF NOT EXISTS security_logs (
  id VARCHAR(64) PRIMARY KEY,
  event_type VARCHAR(64) NOT NULL,
  severity VARCHAR(16) NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  actor_email VARCHAR(255),
  actor_id VARCHAR(64),
  target_user_id VARCHAR(64),
  ip_address VARCHAR(45),
  correlation_id VARCHAR(64),
  details TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_security_logs_created_at ON security_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_logs_severity ON security_logs(severity);
CREATE INDEX IF NOT EXISTS idx_security_logs_event_type ON security_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_security_logs_actor_email ON security_logs(LOWER(actor_email));
CREATE INDEX IF NOT EXISTS idx_security_logs_correlation_id ON security_logs(correlation_id) WHERE correlation_id IS NOT NULL;
