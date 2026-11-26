-- Partsly Enterprise PostgreSQL Schema Migration
-- Migration 0009: Harden Row Level Security, Least-Privilege Role & Eliminate Static Superuser Bypasses

DO $$
BEGIN
  -- 1. Create dedicated least-privilege application role if not present
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'partsly_app') THEN
    CREATE ROLE partsly_app WITH LOGIN PASSWORD 'partsly_app_staging_pass_2026' NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;

  -- 2. Grant least-privilege permissions on schema public to partsly_app
  GRANT USAGE ON SCHEMA public TO partsly_app;
  GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO partsly_app;
  GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO partsly_app;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO partsly_app;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO partsly_app;

  -- 3. Force Row Level Security on sensitive tenant tables
  -- FORCE ROW LEVEL SECURITY ensures table owners (e.g. neondb_owner) cannot accidentally bypass RLS policies.
  ALTER TABLE IF EXISTS user_addresses FORCE ROW LEVEL SECURITY;
  ALTER TABLE IF EXISTS orders FORCE ROW LEVEL SECURITY;
  ALTER TABLE IF EXISTS refunds FORCE ROW LEVEL SECURITY;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_carts') THEN
    ALTER TABLE user_carts FORCE ROW LEVEL SECURITY;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'manufacturing_uploads') THEN
    ALTER TABLE manufacturing_uploads FORCE ROW LEVEL SECURITY;
  END IF;

  -- 4. Replace user_addresses policy: eliminate 'current_user = postgres' static bypass
  DROP POLICY IF EXISTS user_addresses_tenant_isolation ON user_addresses;
  CREATE POLICY user_addresses_tenant_isolation ON user_addresses
    FOR ALL
    USING (
      user_id = NULLIF(current_setting('app.current_user_id', true), '')
      OR (
        current_setting('app.is_admin', true) = 'true'
        AND current_setting('app.admin_authorized', true) = 'true'
      )
    );

  -- 5. Replace orders policy: eliminate 'current_user = postgres' static bypass
  DROP POLICY IF EXISTS orders_tenant_isolation ON orders;
  CREATE POLICY orders_tenant_isolation ON orders
    FOR ALL
    USING (
      user_id = NULLIF(current_setting('app.current_user_id', true), '')
      OR (
        current_setting('app.is_admin', true) = 'true'
        AND current_setting('app.admin_authorized', true) = 'true'
      )
    );

  -- 6. Replace refunds policy: eliminate 'CURRENT_USER = postgres' static bypass
  DROP POLICY IF EXISTS refunds_tenant_isolation ON refunds;
  CREATE POLICY refunds_tenant_isolation ON refunds
    FOR ALL
    USING (
      (
        current_setting('app.is_admin', true) = 'true'
        AND current_setting('app.admin_authorized', true) = 'true'
      )
      OR EXISTS (
        SELECT 1 FROM orders 
        WHERE orders.id = refunds.order_id 
          AND orders.user_id = NULLIF(current_setting('app.current_user_id', true), '')
      )
    );

  -- 7. Replace user_carts policy if exists
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_carts') THEN
    DROP POLICY IF EXISTS user_carts_tenant_isolation ON user_carts;
    EXECUTE 'CREATE POLICY user_carts_tenant_isolation ON user_carts
      FOR ALL
      USING (
        user_id = NULLIF(current_setting(''app.current_user_id'', true), '''')
        OR (
          current_setting(''app.is_admin'', true) = ''true''
          AND current_setting(''app.admin_authorized'', true) = ''true''
        )
      )';
  END IF;

  -- 8. Replace manufacturing_uploads policy if exists
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'manufacturing_uploads') THEN
    DROP POLICY IF EXISTS manufacturing_uploads_tenant_isolation ON manufacturing_uploads;
    EXECUTE 'CREATE POLICY manufacturing_uploads_tenant_isolation ON manufacturing_uploads
      FOR ALL
      USING (
        user_id = NULLIF(current_setting(''app.current_user_id'', true), '''')
        OR (
          current_setting(''app.is_admin'', true) = ''true''
          AND current_setting(''app.admin_authorized'', true) = ''true''
        )
      )';
  END IF;
END $$;
