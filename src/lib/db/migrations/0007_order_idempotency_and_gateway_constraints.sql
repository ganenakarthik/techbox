-- ====================================================================
-- Migration: 0007_order_idempotency_and_gateway_constraints.sql
-- Description: Enforce database-level order idempotency, payment uniqueness,
--              relational line items, inventory ledger, and outbox durability.
-- ====================================================================

-- 1. Ensure idempotency, gateway tracking, and pricing columns exist on orders
ALTER TABLE orders 
  ADD COLUMN IF NOT EXISTS user_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS gateway_order_id VARCHAR(128),
  ADD COLUMN IF NOT EXISTS gateway_payment_id VARCHAR(128),
  ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(128),
  ADD COLUMN IF NOT EXISTS grand_total_paise BIGINT,
  ADD COLUMN IF NOT EXISTS cancellation_reason TEXT;

-- Make utr_number nullable for COD and gateway payment flows
ALTER TABLE orders ALTER COLUMN utr_number DROP NOT NULL;

-- 2. Partial unique indexes for atomic concurrency & duplicate order prevention
CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_idempotency_key 
ON orders (idempotency_key) 
WHERE idempotency_key IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_order_id 
ON orders (gateway_order_id) 
WHERE gateway_order_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_payment_id 
ON orders (gateway_payment_id) 
WHERE gateway_payment_id IS NOT NULL;

-- 3. Relational Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  id VARCHAR(64) PRIMARY KEY,
  order_id VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id VARCHAR(64) REFERENCES products(id) ON DELETE SET NULL,
  sku VARCHAR(64) NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL,
  quantity INT NOT NULL,
  total_price NUMERIC(10, 2) NOT NULL,
  hsn_code VARCHAR(16) NOT NULL DEFAULT '85423100',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_sku ON order_items(sku);

-- 4. Order Intents Table (Server-side price verification and 30-min TTL)
CREATE TABLE IF NOT EXISTS order_intents (
  gateway_order_id VARCHAR(128) PRIMARY KEY,
  user_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
  customer_name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(32),
  address TEXT,
  items JSONB NOT NULL DEFAULT '[]',
  subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  coupon_code VARCHAR(32),
  gst_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  grand_total NUMERIC(10, 2) NOT NULL DEFAULT 0,
  grand_total_paise BIGINT NOT NULL DEFAULT 0,
  currency VARCHAR(8) NOT NULL DEFAULT 'INR',
  status VARCHAR(32) NOT NULL DEFAULT 'CREATED',
  gateway_payment_id VARCHAR(128),
  checkout_token_hash VARCHAR(128),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_order_intents_email ON order_intents(LOWER(email));
CREATE INDEX IF NOT EXISTS idx_order_intents_status ON order_intents(status);

-- 5. Webhook Events Audit Ledger (Idempotent Webhook Processing)
CREATE TABLE IF NOT EXISTS webhook_events (
  event_id VARCHAR(128) PRIMARY KEY,
  event_type VARCHAR(64) NOT NULL,
  gateway_order_id VARCHAR(128),
  payment_id VARCHAR(128),
  status VARCHAR(32) NOT NULL DEFAULT 'RECEIVED',
  payload JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_webhook_events_gateway_order ON webhook_events (gateway_order_id);
CREATE INDEX IF NOT EXISTS idx_webhook_events_payment ON webhook_events (payment_id);

-- 6. Inventory Ledger (Audit trail for sales, reservations, restocks)
CREATE TABLE IF NOT EXISTS inventory_ledger (
  id VARCHAR(64) PRIMARY KEY,
  product_id VARCHAR(64) NOT NULL,
  change_qty INT NOT NULL,
  reference_type VARCHAR(64) NOT NULL,
  reference_id VARCHAR(128) NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_inventory_ledger_product ON inventory_ledger(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_ledger_ref ON inventory_ledger(reference_id);

-- 7. One-Time Used Quotes Registry (Replay attack defense)
CREATE TABLE IF NOT EXISTS used_quotes (
  quote_id VARCHAR(128) PRIMARY KEY,
  order_id VARCHAR(64) NOT NULL,
  used_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. Transactional Outbox for Reliable Message Dispatch
CREATE TABLE IF NOT EXISTS outbox_events (
  id VARCHAR(64) PRIMARY KEY,
  event_type VARCHAR(64) NOT NULL,
  idempotency_key VARCHAR(128) NOT NULL UNIQUE,
  payload JSONB NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
  retry_count INT NOT NULL DEFAULT 0,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_outbox_events_status ON outbox_events(status, created_at);
