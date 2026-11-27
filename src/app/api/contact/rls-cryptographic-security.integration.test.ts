import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { Pool } from "pg";
import crypto from "crypto";
import {
  withTenantContext,
  withAdminContext,
  withServiceContext,
  computeAuthSignature,
  claimOutboxEventsInDB,
  completeOutboxEventInDB,
  failOutboxEventInDB,
  createOutboxEventInDB,
  __setDatabaseDriversForTesting,
} from "@/lib/neon";

const STAGING_ADMIN_URL = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/partsly_staging_test";
const APP_ROLE_URL = "postgresql://partsly_app:partsly_app_staging_pass_2026@localhost:5432/partsly_staging_test";

describe("Phase 6G Security Verification: Cryptographic RLS Boundary & Authorization Hardening", () => {
  let adminPool: Pool;
  let appPool: Pool;

  const victimUserId = "usr_victim_crypto_6g";
  const attackerUserId = "usr_attacker_crypto_6g";
  const victimOrderId = "ORD-VICTIM-CRYPTO-6G";
  const attackerOrderId = "ORD-ATTACKER-CRYPTO-6G";
  const victimAddrId = "ADDR-VICTIM-CRYPTO-6G";
  const victimRefundId = "REF-VICTIM-CRYPTO-6G";
  const victimTicketId = "tkt_victim_crypto_6g";
  const victimOutboxId = "outbox_victim_crypto_6g";

  async function seedVictimData() {
    const adminClient = await adminPool.connect();
    try {
      await adminClient.query(`
        INSERT INTO users (id, name, email, password_hash, role)
        VALUES 
          ('${victimUserId}', 'Victim Customer', 'victim@crypto6g.in', 'hash_victim', 'customer'),
          ('${attackerUserId}', 'Attacker Customer', 'attacker@crypto6g.in', 'hash_attacker', 'customer')
        ON CONFLICT (id) DO NOTHING;

        INSERT INTO user_addresses (id, user_id, name, phone, street, city, state, pincode)
        VALUES 
          ('${victimAddrId}', '${victimUserId}', 'Victim Home', '9999999999', '123 Privacy St', 'Hyderabad', 'Telangana', '500081')
        ON CONFLICT (id) DO NOTHING;

        INSERT INTO orders (
          id, user_id, customer_name, email, phone, address, items, grand_total, grand_total_paise,
          gateway_payment_id, status, payment_status, refund_status
        ) VALUES 
          ('${victimOrderId}', '${victimUserId}', 'Victim Customer', 'victim@crypto6g.in', '9999999999', '123 Privacy St', '[]'::jsonb, 1000, 100000, 'pay_victim_6g', 'PAID', 'CAPTURED', 'SUCCEEDED'),
          ('${attackerOrderId}', '${attackerUserId}', 'Attacker Customer', 'attacker@crypto6g.in', '8888888888', '456 Public St', '[]'::jsonb, 200, 20000, 'pay_attacker_6g', 'PAID', 'CAPTURED', 'NONE')
        ON CONFLICT (id) DO NOTHING;

        INSERT INTO refunds (
          id, order_id, gateway_payment_id, gateway_refund_id, amount_paise, currency, status
        ) VALUES 
          ('${victimRefundId}', '${victimOrderId}', 'pay_victim_6g', 'rfnd_victim_6g', 100000, 'INR', 'PROCESSED')
        ON CONFLICT (id) DO NOTHING;

        INSERT INTO support_tickets (
          id, ticket_code, email, category, message, status, priority, idempotency_hash, notification_status, created_at, updated_at
        ) VALUES (
          '${victimTicketId}', 'TKT-VICTIM-001', 'victim@crypto6g.in', 'ORDER', 'Confidential ticket details', 'OPEN', 'URGENT', 'hash_victim_unique_123', 'PENDING', NOW(), NOW()
        ) ON CONFLICT (id) DO NOTHING;

        INSERT INTO outbox_events (
          id, event_type, idempotency_key, payload, status, attempt_count, max_attempts, next_retry_at, created_at, updated_at
        ) VALUES (
          '${victimOutboxId}', 'CRYPTO_SECURITY_AUDIT_NOTIFICATION', 'key_victim_outbox_6g', '{"secret_token": "SUPER_SECRET_PAYLOAD_123", "email": "victim@crypto6g.in"}'::jsonb, 'PENDING', 0, 5, NOW(), NOW(), NOW()
        ) ON CONFLICT (id) DO UPDATE SET
          event_type = EXCLUDED.event_type,
          payload = EXCLUDED.payload,
          status = 'PENDING';
      `);
    } finally {
      adminClient.release();
    }
  }

  beforeAll(async () => {
    adminPool = new Pool({ connectionString: STAGING_ADMIN_URL, max: 5 });
    appPool = new Pool({ connectionString: APP_ROLE_URL, max: 10 });
    __setDatabaseDriversForTesting({ pool: appPool });
    await seedVictimData();
  });

  beforeEach(async () => {
    await seedVictimData();
  });

  afterAll(async () => {
    const adminClient = await adminPool.connect();
    try {
      await adminClient.query(`
        DELETE FROM outbox_events WHERE id = '${victimOutboxId}';
        DELETE FROM support_tickets WHERE id = '${victimTicketId}';
        DELETE FROM refunds WHERE id = '${victimRefundId}';
        DELETE FROM orders WHERE id IN ('${victimOrderId}', '${attackerOrderId}');
        DELETE FROM user_addresses WHERE id = '${victimAddrId}';
        DELETE FROM users WHERE id IN ('${victimUserId}', '${attackerUserId}');
      `);
    } finally {
      adminClient.release();
      __setDatabaseDriversForTesting({ pool: null });
      await appPool.end();
      await adminPool.end();
    }
  });

  // =========================================================================
  // 1. FORGED AUTHORIZATION ATTEMPTS AS partsly_app
  // =========================================================================
  describe("1. Forged Authorization Verification: Plaintext GUC Attacks Blocked by Cryptographic Kernel", () => {
    it("1.1 Rejects forged 'app.is_admin = true' and 'app.admin_authorized = true' on cross-tenant orders", async () => {
      const client = await appPool.connect();
      try {
        // Attacker attempts to forge admin GUCs
        await client.query("SET app.is_admin = 'true';");
        await client.query("SET app.admin_authorized = 'true';");

        const res = await client.query("SELECT * FROM orders WHERE id = $1;", [victimOrderId]);
        // MUST return 0 rows because app_is_admin() checks cryptographic HMAC signature
        expect(res.rows.length).toBe(0);
      } finally {
        await client.query("SET app.is_admin = '';");
        await client.query("SET app.admin_authorized = '';");
        client.release();
      }
    });

    it("1.2 Rejects forged 'app.current_user_id = <victim>' without valid HMAC signature", async () => {
      const client = await appPool.connect();
      try {
        // Attacker tries to impersonate victim with plaintext GUC and forged signature
        await client.query(`SET app.current_user_id = '${victimUserId}';`);
        await client.query("SET app.tenant_sig = 'forged_fake_signature_hex_12345';");

        const res = await client.query("SELECT * FROM orders WHERE id = $1;", [victimOrderId]);
        expect(res.rows.length).toBe(0);

        const addrRes = await client.query("SELECT * FROM user_addresses WHERE id = $1;", [victimAddrId]);
        expect(addrRes.rows.length).toBe(0);

        const refRes = await client.query("SELECT * FROM refunds WHERE id = $1;", [victimRefundId]);
        expect(refRes.rows.length).toBe(0);
      } finally {
        await client.query("SET app.current_user_id = '';");
        await client.query("SET app.tenant_sig = '';");
        client.release();
      }
    });

    it("1.3 Rejects forged 'app.service_role = true' on outbox_events", async () => {
      const client = await appPool.connect();
      try {
        await client.query("SET app.service_role = 'true';");
        await client.query("SET app.service_sig = 'invalid_service_signature';");

        // Attacker attempts to inspect sensitive outbox notification payloads
        const res = await client.query("SELECT * FROM outbox_events WHERE id = $1;", [victimOutboxId]);
        expect(res.rows.length).toBe(0);

        // Attacker attempts to claim or update outbox jobs
        const updateRes = await client.query(
          "UPDATE outbox_events SET status = 'PROCESSING' WHERE id = $1 RETURNING id;",
          [victimOutboxId]
        );
        expect(updateRes.rows.length).toBe(0);
      } finally {
        await client.query("SET app.service_role = '';");
        await client.query("SET app.service_sig = '';");
        client.release();
      }
    });

    it("1.4 Rejects forged 'app.idempotency_hash' bypass on outbox_events", async () => {
      const client = await appPool.connect();
      try {
        // Previously, outbox_events allowed any non-empty app.idempotency_hash to view all rows.
        // In hardened schema, this bypass has been completely eliminated.
        await client.query("SET app.idempotency_hash = 'random_hash_attempt';");

        const res = await client.query("SELECT * FROM outbox_events WHERE id = $1;", [victimOutboxId]);
        expect(res.rows.length).toBe(0);
      } finally {
        await client.query("SET app.idempotency_hash = '';");
        client.release();
      }
    });

    it("1.5 Strictly blocks partsly_app from querying _app_internal_secrets table", async () => {
      const client = await appPool.connect();
      try {
        let errorCaught: any = null;
        try {
          await client.query("SELECT * FROM _app_internal_secrets;");
        } catch (e) {
          errorCaught = e;
        }
        expect(errorCaught).not.toBeNull();
        expect(errorCaught.code).toBe("42501"); // insufficient_privilege
      } finally {
        client.release();
      }
    });

    it("1.6 Strictly blocks partsly_app from calling _app_get_kernel_secret() directly", async () => {
      const client = await appPool.connect();
      try {
        let errorCaught: any = null;
        try {
          await client.query("SELECT _app_get_kernel_secret();");
        } catch (e) {
          errorCaught = e;
        }
        expect(errorCaught).not.toBeNull();
        expect(errorCaught.code).toBe("42501"); // insufficient_privilege
      } finally {
        client.release();
      }
    });
  });

  // =========================================================================
  // 2. AUDIT OF RLS POLICIES ACROSS ALL SENSITIVE TABLES
  // =========================================================================
  describe("2. RLS Policy Audit & Enforcement", () => {
    it("2.1 Verifies FORCE ROW LEVEL SECURITY is enabled on all sensitive tables", async () => {
      const client = await adminPool.connect();
      try {
        const res = await client.query(`
          SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity
          FROM pg_class c
          JOIN pg_namespace n ON n.oid = c.relnamespace
          WHERE n.nspname = 'public'
            AND c.relname IN ('orders', 'refunds', 'user_addresses', 'support_tickets', 'outbox_events')
          ORDER BY c.relname;
        `);
        for (const row of res.rows) {
          expect(row.relrowsecurity, `RLS enabled on ${row.relname}`).toBe(true);
          expect(row.relforcerowsecurity, `FORCE RLS enabled on ${row.relname}`).toBe(true);
        }
      } finally {
        client.release();
      }
    });

    it("2.2 Allows legitimate tenant to view only their own records via withTenantContext", async () => {
      await withTenantContext(victimUserId, async (client) => {
        const orders = await client.query("SELECT id FROM orders WHERE id IN ($1, $2)", [victimOrderId, attackerOrderId]);
        expect(orders.rows.length).toBe(1);
        expect(orders.rows[0].id).toBe(victimOrderId);

        const addrs = await client.query("SELECT id FROM user_addresses");
        expect(addrs.rows.length).toBe(1);
        expect(addrs.rows[0].id).toBe(victimAddrId);

        const refunds = await client.query("SELECT id FROM refunds");
        expect(refunds.rows.length).toBe(1);
        expect(refunds.rows[0].id).toBe(victimRefundId);
      });
    });

    it("2.3 Allows administrator full visibility only via legitimate withAdminContext", async () => {
      await withAdminContext(async (client) => {
        const orders = await client.query("SELECT id FROM orders WHERE id IN ($1, $2) ORDER BY id", [victimOrderId, attackerOrderId]);
        expect(orders.rows.length).toBe(2);

        const outbox = await client.query("SELECT id FROM outbox_events WHERE id = $1", [victimOutboxId]);
        expect(outbox.rows.length).toBe(1);

        const tickets = await client.query("SELECT id FROM support_tickets WHERE id = $1", [victimTicketId]);
        expect(tickets.rows.length).toBe(1);
      });
    });

    it("2.4 Allows support ticket lookup only when exact idempotency_hash is matched", async () => {
      const client = await appPool.connect();
      try {
        // Correct hash matching victim ticket
        await client.query("SET app.idempotency_hash = 'hash_victim_unique_123';");
        const matchRes = await client.query("SELECT id FROM support_tickets WHERE id = $1", [victimTicketId]);
        expect(matchRes.rows.length).toBe(1);

        // Incorrect hash
        await client.query("SET app.idempotency_hash = 'wrong_hash_xyz';");
        const noMatchRes = await client.query("SELECT id FROM support_tickets WHERE id = $1", [victimTicketId]);
        expect(noMatchRes.rows.length).toBe(0);
      } finally {
        await client.query("SET app.idempotency_hash = '';");
        client.release();
      }
    });
  });

  // =========================================================================
  // 3. OUTBOX WORKER & AT-LEAST-ONCE AUDIT
  // =========================================================================
  describe("3. Outbox Operations & Concurrency Reliability", () => {
    it("3.1 Allows authorized outbox worker to claim and complete outbox jobs with service context", async () => {
      const testEventId = `outbox_worker_test_${Date.now()}`;
      const testKey = `key_worker_${Date.now()}`;

      // Enqueue as service
      const enqueued = await createOutboxEventInDB({
        eventType: "TEST_JOB",
        idempotencyKey: testKey,
        payload: { task: "process_data" },
      });
      expect(enqueued.status).toBe("PENDING");

      // Claim as service
      const claimed = await claimOutboxEventsInDB(10, 60, "TEST_JOB");
      const target = claimed.find((e) => e.idempotencyKey === testKey);
      expect(target).toBeDefined();
      expect(target!.status).toBe("PROCESSING");

      // Complete as service
      const completed = await completeOutboxEventInDB(target!.id, "msg_test_provider_123");
      expect(completed).toBe(true);

      // Verify status in DB
      await withAdminContext(async (client) => {
        const res = await client.query("SELECT status, provider_message_id FROM outbox_events WHERE id = $1", [target!.id]);
        expect(res.rows[0].status).toBe("COMPLETED");
        expect(res.rows[0].provider_message_id).toBe("msg_test_provider_123");
      });
    });

    it("3.2 Recovers stale outbox leases when worker crashes or times out", async () => {
      const staleKey = `key_stale_${Date.now()}`;

      // Insert event directly with an expired lease
      await withServiceContext(async (client) => {
        await client.query(`
          INSERT INTO outbox_events (
            id, event_type, idempotency_key, payload, status, attempt_count, max_attempts, next_retry_at, leased_until, created_at, updated_at
          ) VALUES (
            'outbox_stale_1', 'STALE_TEST', '${staleKey}', '{}'::jsonb, 'PROCESSING', 1, 5, NOW() - INTERVAL '10 minutes', NOW() - INTERVAL '5 minutes', NOW(), NOW()
          );
        `);
      });

      // Claim jobs: the stale processing job whose lease expired MUST be reclaimed
      const claimed = await claimOutboxEventsInDB(10, 120, "STALE_TEST");
      const reclaimed = claimed.find((e) => e.idempotencyKey === staleKey);
      expect(reclaimed).toBeDefined();
      expect(reclaimed!.attemptCount).toBe(2);

      // Cleanup
      await withAdminContext(async (client) => {
        await client.query("DELETE FROM outbox_events WHERE idempotency_key = $1", [staleKey]);
      });
    });
  });
});
