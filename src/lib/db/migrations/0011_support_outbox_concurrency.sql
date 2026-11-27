-- ====================================================================
-- Migration: 0011_support_outbox_concurrency.sql
-- Description: Implement atomic duplicate protection, transactional outbox for support notifications, and least-privilege RLS policies
-- ====================================================================

-- 1. Add provider_message_id to support_tickets
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS provider_message_id VARCHAR(128);

-- 2. Create composite index for rolling 10-minute idempotency window lookup
CREATE INDEX IF NOT EXISTS idx_support_tickets_hash_created ON support_tickets(idempotency_hash, created_at DESC);

-- 3. Ensure outbox_events table exists and has all required scheduling and lease columns
CREATE TABLE IF NOT EXISTS outbox_events (
  id VARCHAR(64) PRIMARY KEY,
  event_type VARCHAR(64) NOT NULL,
  idempotency_key VARCHAR(128) UNIQUE NOT NULL,
  payload JSONB NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
  attempt_count INT NOT NULL DEFAULT 0,
  max_attempts INT NOT NULL DEFAULT 5,
  next_retry_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  leased_until TIMESTAMPTZ,
  last_error TEXT,
  provider_message_id VARCHAR(128),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMPTZ
);

ALTER TABLE outbox_events ADD COLUMN IF NOT EXISTS attempt_count INT NOT NULL DEFAULT 0;
ALTER TABLE outbox_events ADD COLUMN IF NOT EXISTS max_attempts INT NOT NULL DEFAULT 5;
ALTER TABLE outbox_events ADD COLUMN IF NOT EXISTS next_retry_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE outbox_events ADD COLUMN IF NOT EXISTS leased_until TIMESTAMPTZ;
ALTER TABLE outbox_events ADD COLUMN IF NOT EXISTS last_error TEXT;
ALTER TABLE outbox_events ADD COLUMN IF NOT EXISTS provider_message_id VARCHAR(128);
ALTER TABLE outbox_events ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;
ALTER TABLE outbox_events ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_outbox_support_notifications 
  ON outbox_events(event_type, status, next_retry_at) 
  WHERE event_type = 'SUPPORT_TICKET_NOTIFICATION';

CREATE INDEX IF NOT EXISTS idx_outbox_events_status_retry ON outbox_events (status, next_retry_at);
CREATE INDEX IF NOT EXISTS idx_outbox_events_lease ON outbox_events (status, leased_until);

-- 4. Enable Row Level Security and configure least-privilege policies
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbox_events ENABLE ROW LEVEL SECURITY;

-- 4.1 Support Tickets Policies
DROP POLICY IF EXISTS support_tickets_insert_policy ON support_tickets;
CREATE POLICY support_tickets_insert_policy ON support_tickets
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS support_tickets_admin_policy ON support_tickets;
CREATE POLICY support_tickets_admin_policy ON support_tickets
  FOR ALL USING (
    (current_setting('app.is_admin', true) = 'true' AND current_setting('app.admin_authorized', true) = 'true')
    OR (idempotency_hash = NULLIF(current_setting('app.idempotency_hash', true), ''))
    OR (current_setting('app.service_role', true) = 'true')
  );

-- 4.2 Outbox Events Policies
DROP POLICY IF EXISTS outbox_events_insert_policy ON outbox_events;
DROP POLICY IF EXISTS outbox_events_worker_policy ON outbox_events;
DROP POLICY IF EXISTS outbox_events_policy ON outbox_events;
CREATE POLICY outbox_events_policy ON outbox_events
  FOR ALL USING (
    (current_setting('app.is_admin', true) = 'true' AND current_setting('app.admin_authorized', true) = 'true')
    OR (current_setting('app.service_role', true) = 'true')
    OR (current_setting('app.idempotency_hash', true) != '')
  )
  WITH CHECK (true);

-- 5. Grant least-privilege permissions to partsly_app
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'partsly_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON support_tickets TO partsly_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON outbox_events TO partsly_app;
  END IF;
END $$;
