-- ====================================================================
-- Migration: 0010_support_ticket_reliability.sql
-- Description: Add idempotency, notification tracking, and audit fields to support_tickets
-- ====================================================================

-- 1. Add idempotency and notification delivery tracking columns
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS idempotency_hash VARCHAR(64);
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS status_notes TEXT;
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMPTZ;
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS notification_status VARCHAR(32) NOT NULL DEFAULT 'PENDING';
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS notification_attempts INT NOT NULL DEFAULT 0;
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS notification_error TEXT;
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS notified_at TIMESTAMPTZ;

-- 2. Enforce valid notification statuses
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_support_tickets_notification_status'
  ) THEN
    ALTER TABLE support_tickets
      ADD CONSTRAINT chk_support_tickets_notification_status
      CHECK (notification_status IN ('PENDING', 'QUEUED', 'NOT_CONFIGURED', 'SENT', 'FAILED'));
  END IF;
END $$;

-- 3. Create indexes for idempotency, notification queues, and status queries
CREATE INDEX IF NOT EXISTS idx_support_tickets_idempotency ON support_tickets(idempotency_hash);
CREATE INDEX IF NOT EXISTS idx_support_tickets_notification ON support_tickets(notification_status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_created_at_desc ON support_tickets(created_at DESC);

-- 4. Enable Row Level Security and grants for partsly_app role
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'partsly_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON support_tickets TO partsly_app;
  END IF;
END $$;
