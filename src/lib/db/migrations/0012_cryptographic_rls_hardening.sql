-- ====================================================================
-- PARTSLY ENTERPRISE POSTGRESQL SCHEMA MIGRATION
-- Migration 0012: Cryptographic Row Level Security Hardening & Zero-Trust Kernel Authorization
-- ====================================================================

-- 1. Enable pgcrypto extension for HMAC hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Create isolated internal secrets store (Accessible ONLY by postgres/table owner)
CREATE TABLE IF NOT EXISTS _app_internal_secrets (
  key TEXT PRIMARY KEY,
  secret TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Strict permissions: partsly_app and PUBLIC are strictly denied access to the secrets table
REVOKE ALL ON _app_internal_secrets FROM PUBLIC;
REVOKE ALL ON _app_internal_secrets FROM partsly_app;
GRANT ALL ON _app_internal_secrets TO postgres;

-- Seed default kernel HMAC key for staging/testing environments
INSERT INTO _app_internal_secrets (key, secret)
VALUES ('kernel_hmac_key', 'partsly_secure_kernel_secret_2026_test_only')
ON CONFLICT (key) DO NOTHING;

-- 3. Kernel secret retrieval helper (SECURITY DEFINER, restricted execution)
CREATE OR REPLACE FUNCTION _app_get_kernel_secret() RETURNS TEXT AS $$
DECLARE
  s TEXT;
BEGIN
  SELECT secret INTO s FROM _app_internal_secrets WHERE key = 'kernel_hmac_key';
  RETURN s;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

REVOKE EXECUTE ON FUNCTION _app_get_kernel_secret() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION _app_get_kernel_secret() FROM partsly_app;
GRANT EXECUTE ON FUNCTION _app_get_kernel_secret() TO postgres;

-- 4. Cryptographically verified admin role check
-- Prevents ordinary connections from spoofing 'app.is_admin = true'
CREATE OR REPLACE FUNCTION app_is_admin() RETURNS BOOLEAN AS $$
BEGIN
  IF current_setting('app.admin_sig', true) IS NULL OR current_setting('app.admin_sig', true) = '' THEN
    RETURN false;
  END IF;
  RETURN encode(hmac('PARTSLY_ADMIN_AUTHORIZED', _app_get_kernel_secret(), 'sha256'), 'hex') = current_setting('app.admin_sig', true);
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 5. Cryptographically verified service role check
-- Prevents ordinary connections from spoofing 'app.service_role = true'
CREATE OR REPLACE FUNCTION app_is_service_role() RETURNS BOOLEAN AS $$
BEGIN
  IF current_setting('app.service_sig', true) IS NULL OR current_setting('app.service_sig', true) = '' THEN
    RETURN false;
  END IF;
  RETURN encode(hmac('PARTSLY_SERVICE_ROLE_AUTHORIZED', _app_get_kernel_secret(), 'sha256'), 'hex') = current_setting('app.service_sig', true);
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 6. Cryptographically verified tenant context
-- Prevents ordinary connections from spoofing 'app.current_user_id'
CREATE OR REPLACE FUNCTION app_current_user_id() RETURNS TEXT AS $$
DECLARE
  claimed_user TEXT;
  sig TEXT;
BEGIN
  claimed_user := current_setting('app.current_user_id', true);
  sig := current_setting('app.tenant_sig', true);
  IF claimed_user IS NULL OR claimed_user = '' OR sig IS NULL OR sig = '' THEN
    RETURN NULL;
  END IF;
  IF encode(hmac(claimed_user, _app_get_kernel_secret(), 'sha256'), 'hex') = sig THEN
    RETURN claimed_user;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Grant execution of verification functions to partsly_app
GRANT EXECUTE ON FUNCTION app_is_admin() TO partsly_app;
GRANT EXECUTE ON FUNCTION app_is_service_role() TO partsly_app;
GRANT EXECUTE ON FUNCTION app_current_user_id() TO partsly_app;

-- 7. Enforce FORCE ROW LEVEL SECURITY on all tenant & sensitive tables
ALTER TABLE orders FORCE ROW LEVEL SECURITY;
ALTER TABLE refunds FORCE ROW LEVEL SECURITY;
ALTER TABLE user_addresses FORCE ROW LEVEL SECURITY;
ALTER TABLE support_tickets FORCE ROW LEVEL SECURITY;
ALTER TABLE outbox_events FORCE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_carts') THEN
    ALTER TABLE user_carts FORCE ROW LEVEL SECURITY;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'manufacturing_uploads') THEN
    ALTER TABLE manufacturing_uploads FORCE ROW LEVEL SECURITY;
  END IF;
END $$;

-- 8. Hardened RLS Policies using cryptographic verification

-- 8.1 orders
DROP POLICY IF EXISTS orders_tenant_isolation ON orders;
CREATE POLICY orders_tenant_isolation ON orders
  FOR ALL
  USING (
    (user_id = app_current_user_id() AND app_current_user_id() IS NOT NULL)
    OR app_is_admin()
  )
  WITH CHECK (
    (user_id = app_current_user_id() AND app_current_user_id() IS NOT NULL)
    OR app_is_admin()
  );

-- 8.2 user_addresses
DROP POLICY IF EXISTS user_addresses_tenant_isolation ON user_addresses;
CREATE POLICY user_addresses_tenant_isolation ON user_addresses
  FOR ALL
  USING (
    (user_id = app_current_user_id() AND app_current_user_id() IS NOT NULL)
    OR app_is_admin()
  )
  WITH CHECK (
    (user_id = app_current_user_id() AND app_current_user_id() IS NOT NULL)
    OR app_is_admin()
  );

-- 8.3 refunds
DROP POLICY IF EXISTS refunds_tenant_isolation ON refunds;
CREATE POLICY refunds_tenant_isolation ON refunds
  FOR ALL
  USING (
    app_is_admin()
    OR EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = refunds.order_id
        AND orders.user_id = app_current_user_id()
        AND app_current_user_id() IS NOT NULL
    )
  )
  WITH CHECK (
    app_is_admin()
  );

-- 8.4 support_tickets
DROP POLICY IF EXISTS support_tickets_insert_policy ON support_tickets;
CREATE POLICY support_tickets_insert_policy ON support_tickets
  FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS support_tickets_admin_policy ON support_tickets;
DROP POLICY IF EXISTS support_tickets_select_policy ON support_tickets;
CREATE POLICY support_tickets_select_policy ON support_tickets
  FOR SELECT
  USING (
    app_is_admin()
    OR app_is_service_role()
    OR (idempotency_hash = NULLIF(current_setting('app.idempotency_hash', true), ''))
  );

DROP POLICY IF EXISTS support_tickets_update_policy ON support_tickets;
CREATE POLICY support_tickets_update_policy ON support_tickets
  FOR UPDATE
  USING (app_is_admin() OR app_is_service_role())
  WITH CHECK (app_is_admin() OR app_is_service_role());

DROP POLICY IF EXISTS support_tickets_delete_policy ON support_tickets;
CREATE POLICY support_tickets_delete_policy ON support_tickets
  FOR DELETE
  USING (app_is_admin());

-- 8.5 outbox_events
-- Revoke the insecure app.idempotency_hash bypass and require genuine admin or service HMAC signatures
DROP POLICY IF EXISTS outbox_events_policy ON outbox_events;
DROP POLICY IF EXISTS outbox_events_insert_policy ON outbox_events;
DROP POLICY IF EXISTS outbox_events_worker_policy ON outbox_events;
CREATE POLICY outbox_events_policy ON outbox_events
  FOR ALL
  USING (app_is_admin() OR app_is_service_role())
  WITH CHECK (app_is_admin() OR app_is_service_role());

-- 8.6 user_carts & manufacturing_uploads (if present)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_carts') THEN
    DROP POLICY IF EXISTS user_carts_tenant_isolation ON user_carts;
    EXECUTE 'CREATE POLICY user_carts_tenant_isolation ON user_carts
      FOR ALL
      USING (
        (user_id = app_current_user_id() AND app_current_user_id() IS NOT NULL)
        OR app_is_admin()
      )
      WITH CHECK (
        (user_id = app_current_user_id() AND app_current_user_id() IS NOT NULL)
        OR app_is_admin()
      )';
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'manufacturing_uploads') THEN
    DROP POLICY IF EXISTS manufacturing_uploads_tenant_isolation ON manufacturing_uploads;
    EXECUTE 'CREATE POLICY manufacturing_uploads_tenant_isolation ON manufacturing_uploads
      FOR ALL
      USING (
        (user_id = app_current_user_id() AND app_current_user_id() IS NOT NULL)
        OR app_is_admin()
      )
      WITH CHECK (
        (user_id = app_current_user_id() AND app_current_user_id() IS NOT NULL)
        OR app_is_admin()
      )';
  END IF;
END $$;
