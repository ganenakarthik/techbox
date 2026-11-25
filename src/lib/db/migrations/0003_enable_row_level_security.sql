-- Partsly Enterprise PostgreSQL Schema Migration
-- Migration 0003: Enable Row Level Security (RLS) & Multi-Tenant Defense-in-Depth Policies

-- 1. Enable Row Level Security across sensitive tenant tables
ALTER TABLE IF EXISTS users ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS user_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS user_carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS manufacturing_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS security_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS security_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS rfqs ENABLE ROW LEVEL SECURITY;

-- 2. Ensure Table Owners / Superusers retain full operational bypass
-- while unprivileged roles, direct pooling clients, or potential injection vectors are constrained.
DO $$
BEGIN
  -- Address Book Isolation Policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_addresses' AND policyname = 'user_addresses_tenant_isolation'
  ) THEN
    CREATE POLICY user_addresses_tenant_isolation ON user_addresses
      FOR ALL
      USING (
        user_id = NULLIF(current_setting('app.current_user_id', true), '')
        OR current_setting('app.is_admin', true) = 'true'
        OR current_user = 'postgres'
      );
  END IF;

  -- Order Isolation Policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'orders' AND policyname = 'orders_tenant_isolation'
  ) THEN
    CREATE POLICY orders_tenant_isolation ON orders
      FOR ALL
      USING (
        user_id = NULLIF(current_setting('app.current_user_id', true), '')
        OR current_setting('app.is_admin', true) = 'true'
        OR current_user = 'postgres'
      );
  END IF;

  -- Cart Isolation Policy (applied dynamically if table exists)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_carts') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies WHERE tablename = 'user_carts' AND policyname = 'user_carts_tenant_isolation'
    ) THEN
      EXECUTE 'CREATE POLICY user_carts_tenant_isolation ON user_carts
        FOR ALL
        USING (
          user_id = NULLIF(current_setting(''app.current_user_id'', true), '''')
          OR current_setting(''app.is_admin'', true) = ''true''
          OR current_user = ''postgres''
        )';
    END IF;
  END IF;

  -- Manufacturing Uploads Isolation Policy (applied dynamically if table exists)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'manufacturing_uploads') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies WHERE tablename = 'manufacturing_uploads' AND policyname = 'manufacturing_uploads_tenant_isolation'
    ) THEN
      EXECUTE 'CREATE POLICY manufacturing_uploads_tenant_isolation ON manufacturing_uploads
        FOR ALL
        USING (
          user_id = NULLIF(current_setting(''app.current_user_id'', true), '''')
          OR current_setting(''app.is_admin'', true) = ''true''
          OR current_user = ''postgres''
        )';
    END IF;
  END IF;
END $$;
