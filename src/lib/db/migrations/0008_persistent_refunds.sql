-- Migration: 0008_persistent_refunds.sql
-- Description: Provision persistent financial refunds table with transactional integrity,
--   gateway reference tracking, status constraints, and Row Level Security.

DO $$
BEGIN
  -- 1. Create refunds table if not exists
  CREATE TABLE IF NOT EXISTS refunds (
    id VARCHAR(64) PRIMARY KEY,
    order_id VARCHAR(64) REFERENCES orders(id) ON DELETE SET NULL,
    gateway_payment_id VARCHAR(128) NOT NULL,
    gateway_refund_id VARCHAR(128) UNIQUE,
    gateway_event_id VARCHAR(128),
    idempotency_key VARCHAR(128) UNIQUE,
    amount_paise BIGINT NOT NULL,
    currency VARCHAR(16) NOT NULL DEFAULT 'INR',
    reason VARCHAR(255),
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    error_description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  -- 2. Financial validation constraints
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_refunds_status') THEN
    ALTER TABLE refunds ADD CONSTRAINT chk_refunds_status 
      CHECK (status IN ('PENDING', 'PROCESSED', 'FAILED'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_refunds_amount_positive') THEN
    ALTER TABLE refunds ADD CONSTRAINT chk_refunds_amount_positive 
      CHECK (amount_paise > 0);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_refunds_currency') THEN
    ALTER TABLE refunds ADD CONSTRAINT chk_refunds_currency 
      CHECK (currency IN ('INR'));
  END IF;

  -- 3. High-throughput query indexes
  CREATE INDEX IF NOT EXISTS idx_refunds_gateway_payment_id ON refunds(gateway_payment_id);
  CREATE INDEX IF NOT EXISTS idx_refunds_order_id ON refunds(order_id);
  CREATE INDEX IF NOT EXISTS idx_refunds_gateway_refund_id ON refunds(gateway_refund_id);
  CREATE INDEX IF NOT EXISTS idx_refunds_status ON refunds(status);
  CREATE INDEX IF NOT EXISTS idx_refunds_created_at ON refunds(created_at);

  -- 4. Enable Row Level Security (RLS)
  ALTER TABLE refunds ENABLE ROW LEVEL SECURITY;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'refunds' AND policyname = 'refunds_tenant_isolation'
  ) THEN
    CREATE POLICY refunds_tenant_isolation ON refunds
      FOR ALL
      USING (
        current_setting('app.is_admin', true) = 'true'
        OR CURRENT_USER = 'postgres'
        OR EXISTS (
          SELECT 1 FROM orders 
          WHERE orders.id = refunds.order_id 
            AND orders.user_id = NULLIF(current_setting('app.current_user_id', true), '')
        )
      );
  END IF;
END $$;
