-- Migration: 0004_decouple_order_state_domains.sql
-- Description: Decouple monolithic orders.status into 4 authoritative domains:
--   1. payment_status (PENDING, AUTHORIZED, CAPTURED, FAILED, REFUNDED, PARTIALLY_REFUNDED)
--   2. fulfillment_status (UNFULFILLED, PROCESSING, PACKING, SHIPPED, DELIVERED, CANCELLED)
--   3. refund_status (NONE, REQUESTED, PROCESSING, SUCCEEDED, FAILED)
--   4. inventory_status (RESERVED, COMMITTED, RESTOCKED, RELEASED)

DO $$ 
BEGIN
  -- 1. Add columns if not existing
  ALTER TABLE orders 
    ADD COLUMN IF NOT EXISTS payment_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    ADD COLUMN IF NOT EXISTS fulfillment_status VARCHAR(32) NOT NULL DEFAULT 'UNFULFILLED',
    ADD COLUMN IF NOT EXISTS refund_status VARCHAR(32) NOT NULL DEFAULT 'NONE',
    ADD COLUMN IF NOT EXISTS inventory_status VARCHAR(32) NOT NULL DEFAULT 'COMMITTED';

  -- 2. Backfill existing orders based on legacy status
  UPDATE orders
  SET 
    payment_status = CASE 
      WHEN status IN ('PAID', 'PROCESSING', 'PACKING', 'DISPATCHED', 'DELIVERED') THEN 'CAPTURED'
      WHEN status = 'PAYMENT_FAILED' THEN 'FAILED'
      ELSE 'PENDING'
    END,
    fulfillment_status = CASE 
      WHEN status = 'DELIVERED' THEN 'DELIVERED'
      WHEN status = 'DISPATCHED' THEN 'SHIPPED'
      WHEN status = 'PACKING' THEN 'PACKING'
      WHEN status = 'PROCESSING' THEN 'PROCESSING'
      WHEN status = 'CANCELLED' THEN 'CANCELLED'
      ELSE 'UNFULFILLED'
    END,
    inventory_status = CASE 
      WHEN status = 'CANCELLED' THEN 'RESTOCKED'
      WHEN status = 'PAYMENT_FAILED' THEN 'RELEASED'
      WHEN status IN ('UTR_PENDING', 'PENDING_PAYMENT') THEN 'RESERVED'
      ELSE 'COMMITTED'
    END,
    refund_status = CASE
      WHEN status = 'CANCELLED' AND payment_status = 'CAPTURED' THEN 'REQUESTED'
      ELSE 'NONE'
    END
  WHERE payment_status = 'PENDING' AND fulfillment_status = 'UNFULFILLED' AND status != 'UTR_PENDING';

  -- 3. Add domain value validation constraints safely
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_orders_payment_status') THEN
    ALTER TABLE orders ADD CONSTRAINT chk_orders_payment_status 
      CHECK (payment_status IN ('PENDING', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_orders_fulfillment_status') THEN
    ALTER TABLE orders ADD CONSTRAINT chk_orders_fulfillment_status 
      CHECK (fulfillment_status IN ('UNFULFILLED', 'PROCESSING', 'PACKING', 'SHIPPED', 'DELIVERED', 'CANCELLED'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_orders_refund_status') THEN
    ALTER TABLE orders ADD CONSTRAINT chk_orders_refund_status 
      CHECK (refund_status IN ('NONE', 'REQUESTED', 'PROCESSING', 'SUCCEEDED', 'FAILED'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_orders_inventory_status') THEN
    ALTER TABLE orders ADD CONSTRAINT chk_orders_inventory_status 
      CHECK (inventory_status IN ('RESERVED', 'COMMITTED', 'RESTOCKED', 'RELEASED'));
  END IF;

  -- 4. Create performance indexes for authoritative domain queries
  CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON orders(payment_status);
  CREATE INDEX IF NOT EXISTS idx_orders_fulfillment_status ON orders(fulfillment_status);
  CREATE INDEX IF NOT EXISTS idx_orders_inventory_status ON orders(inventory_status);
END $$;
