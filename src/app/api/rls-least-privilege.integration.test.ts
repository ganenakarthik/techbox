import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { Pool, PoolClient } from "pg";
import { withTenantContext, withAdminContext, computeAuthSignature, __setDatabaseDriversForTesting } from "@/lib/neon";

const STAGING_ADMIN_URL = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/partsly_staging_test";
const APP_ROLE_URL = "postgresql://partsly_app:partsly_app_staging_pass_2026@localhost:5432/partsly_staging_test";

describe("Phase 6D: PostgreSQL Row Level Security & Least-Privilege Role Suite", () => {
  let adminPool: Pool;
  let appPool: Pool;

  const aliceId = "usr_alice_sec6d";
  const bobId = "usr_bob_sec6d";
  const aliceAddrId = "ADDR-ALICE-6D";
  const bobAddrId = "ADDR-BOB-6D";
  const aliceOrderId = "ORD-ALICE-6D";
  const bobOrderId = "ORD-BOB-6D";
  const aliceRefundId = "REF-ALICE-6D";
  const bobRefundId = "REF-BOB-6D";

  async function seedData() {
    const adminClient = await adminPool.connect();
    try {
      await adminClient.query(`
        INSERT INTO users (id, name, email, password_hash, role)
        VALUES 
          ('${aliceId}', 'Alice Engineer', 'alice@partsly.in', 'hash_alice', 'customer'),
          ('${bobId}', 'Bob Hardware', 'bob@partsly.in', 'hash_bob', 'customer')
        ON CONFLICT (id) DO NOTHING;

        INSERT INTO user_addresses (id, user_id, name, phone, street, city, state, pincode)
        VALUES 
          ('${aliceAddrId}', '${aliceId}', 'Alice Lab', '9100000001', 'Alice Tech Park', 'Hyderabad', 'Telangana', '500001'),
          ('${bobAddrId}', '${bobId}', 'Bob Workshop', '9100000002', 'Bob Industrial Area', 'Bengaluru', 'Karnataka', '560001')
        ON CONFLICT (id) DO NOTHING;

        INSERT INTO orders (
          id, user_id, customer_name, email, phone, address, items, grand_total, grand_total_paise,
          gateway_payment_id, status, payment_status, refund_status
        ) VALUES 
          ('${aliceOrderId}', '${aliceId}', 'Alice Engineer', 'alice@partsly.in', '9100000001', 'Hyderabad', '[]'::jsonb, 500, 50000, 'pay_alice_6d', 'PAID', 'CAPTURED', 'SUCCEEDED'),
          ('${bobOrderId}', '${bobId}', 'Bob Hardware', 'bob@partsly.in', '9100000002', 'Bengaluru', '[]'::jsonb, 900, 90000, 'pay_bob_6d', 'PAID', 'CAPTURED', 'SUCCEEDED')
        ON CONFLICT (id) DO NOTHING;

        INSERT INTO refunds (
          id, order_id, gateway_payment_id, gateway_refund_id, amount_paise, currency, status
        ) VALUES 
          ('${aliceRefundId}', '${aliceOrderId}', 'pay_alice_6d', 'rfnd_alice_6d', 50000, 'INR', 'PROCESSED'),
          ('${bobRefundId}', '${bobOrderId}', 'pay_bob_6d', 'rfnd_bob_6d', 90000, 'INR', 'PROCESSED')
        ON CONFLICT (id) DO NOTHING;
      `);
    } finally {
      adminClient.release();
    }
  }

  let originalPool: any;

  beforeAll(async () => {
    adminPool = new Pool({ connectionString: STAGING_ADMIN_URL, max: 5 });
    appPool = new Pool({ connectionString: APP_ROLE_URL, max: 10 });
    await seedData();
    const neonModule = await import("@/lib/neon");
    originalPool = neonModule.pool;
    __setDatabaseDriversForTesting({ pool: appPool });
  });

  beforeEach(async () => {
    await seedData();
  });

  afterAll(async () => {
    const adminClient = await adminPool.connect();
    try {
      await adminClient.query(`
        DELETE FROM refunds WHERE id IN ('${aliceRefundId}', '${bobRefundId}');
        DELETE FROM orders WHERE id IN ('${aliceOrderId}', '${bobOrderId}');
        DELETE FROM user_addresses WHERE id IN ('${aliceAddrId}', '${bobAddrId}');
        DELETE FROM users WHERE id IN ('${aliceId}', '${bobId}');
      `);
    } finally {
      adminClient.release();
      await appPool.end();
      await adminPool.end();
      __setDatabaseDriversForTesting({ pool: originalPool });
    }
  });

  // 1. No tenant context
  it("1. Returns zero rows when no tenant context is set on least-privilege connection", async () => {
    const client = await appPool.connect();
    try {
      const addrRes = await client.query("SELECT id FROM user_addresses WHERE id IN ($1, $2)", [aliceAddrId, bobAddrId]);
      expect(addrRes.rows.length).toBe(0);

      const orderRes = await client.query("SELECT id FROM orders WHERE id IN ($1, $2)", [aliceOrderId, bobOrderId]);
      expect(orderRes.rows.length).toBe(0);

      const refRes = await client.query("SELECT id FROM refunds WHERE id IN ($1, $2)", [aliceRefundId, bobRefundId]);
      expect(refRes.rows.length).toBe(0);
    } finally {
      client.release();
    }
  });

  // 2. Valid Alice session
  it("2. Returns Alice records when executed within Alice tenant context", async () => {
    await withTenantContext(aliceId, async (client) => {
      const addrRes = await client.query("SELECT id, user_id FROM user_addresses");
      expect(addrRes.rows.length).toBe(1);
      expect(addrRes.rows[0].id).toBe(aliceAddrId);
      expect(addrRes.rows[0].user_id).toBe(aliceId);

      const orderRes = await client.query("SELECT id, user_id FROM orders");
      expect(orderRes.rows.length).toBe(1);
      expect(orderRes.rows[0].id).toBe(aliceOrderId);
    });
  });

  // 3. Valid Bob session
  it("3. Returns Bob records when executed within Bob tenant context", async () => {
    await withTenantContext(bobId, async (client) => {
      const addrRes = await client.query("SELECT id, user_id FROM user_addresses");
      expect(addrRes.rows.length).toBe(1);
      expect(addrRes.rows[0].id).toBe(bobAddrId);
      expect(addrRes.rows[0].user_id).toBe(bobId);

      const orderRes = await client.query("SELECT id, user_id FROM orders");
      expect(orderRes.rows.length).toBe(1);
      expect(orderRes.rows[0].id).toBe(bobOrderId);
    });
  });

  // 4. Alice attempting Bob's records (IDOR attack blocked at DB layer)
  it("4. Rejects Alice attempting to read, update or delete Bob's records under RLS", async () => {
    await withTenantContext(aliceId, async (client) => {
      // Direct SELECT attempt on Bob's address ID
      const directRead = await client.query("SELECT * FROM user_addresses WHERE id = $1", [bobAddrId]);
      expect(directRead.rows.length).toBe(0);

      // Malicious UPDATE attempt on Bob's address
      const updateRes = await client.query("UPDATE user_addresses SET street = 'Hacked Street' WHERE id = $1", [bobAddrId]);
      expect(updateRes.rowCount).toBe(0);

      // Malicious DELETE attempt on Bob's order
      const deleteRes = await client.query("DELETE FROM orders WHERE id = $1", [bobOrderId]);
      expect(deleteRes.rowCount).toBe(0);
    });
  });

  // 5. Concurrent Alice and Bob requests on pooled connections
  it("5. Completely isolates concurrent Alice and Bob transactions on shared pool", async () => {
    const operations = Array.from({ length: 20 }, (_, i) => {
      const isAlice = i % 2 === 0;
      const targetUser = isAlice ? aliceId : bobId;
      const expectedAddr = isAlice ? aliceAddrId : bobAddrId;
      const forbiddenAddr = isAlice ? bobAddrId : aliceAddrId;

      return withTenantContext(targetUser, async (client) => {
        // Small artificial delay to ensure concurrency interleaving
        await new Promise((r) => setTimeout(r, Math.random() * 20));

        const res = await client.query("SELECT id FROM user_addresses");
        const ids = res.rows.map((r: any) => r.id);

        expect(ids).toContain(expectedAddr);
        expect(ids).not.toContain(forbiddenAddr);
      });
    });

    await Promise.all(operations);
  });

  // 6. Connection reuse after rollback and errors
  it("6. Clears tenant context immediately on transaction rollback or error, preventing state leakage", async () => {
    const rawClient = await appPool.connect();
    try {
      // Step A: Alice starts transaction, sets context, then encounters an error & rolls back
      await rawClient.query("BEGIN;");
      await rawClient.query("SELECT set_config('app.current_user_id', $1, true);", [aliceId]);
      await rawClient.query("SELECT set_config('app.tenant_sig', $1, true);", [computeAuthSignature(aliceId)]);
      
      const aliceRead = await rawClient.query("SELECT id FROM user_addresses");
      expect(aliceRead.rows.length).toBe(1);
      expect(aliceRead.rows[0].id).toBe(aliceAddrId);

      // Intentional rollback
      await rawClient.query("ROLLBACK;");

      // Step B: Connection reused without any tenant context set
      const leakCheck = await rawClient.query("SELECT id FROM user_addresses");
      expect(leakCheck.rows.length).toBe(0);

      // Step C: Connection reused for Bob
      await rawClient.query("BEGIN;");
      await rawClient.query("SELECT set_config('app.current_user_id', $1, true);", [bobId]);
      await rawClient.query("SELECT set_config('app.tenant_sig', $1, true);", [computeAuthSignature(bobId)]);
      const bobRead = await rawClient.query("SELECT id FROM user_addresses");
      expect(bobRead.rows.length).toBe(1);
      expect(bobRead.rows[0].id).toBe(bobAddrId);
      await rawClient.query("COMMIT;");
    } finally {
      rawClient.release();
    }
  });

  // 7. Refund isolation
  it("7. Restricts refund visibility strictly to the owner of the associated order", async () => {
    // Alice tenant context
    await withTenantContext(aliceId, async (client) => {
      const refunds = await client.query("SELECT id, order_id FROM refunds");
      expect(refunds.rows.length).toBe(1);
      expect(refunds.rows[0].id).toBe(aliceRefundId);
      expect(refunds.rows[0].order_id).toBe(aliceOrderId);
    });

    // Bob tenant context
    await withTenantContext(bobId, async (client) => {
      const refunds = await client.query("SELECT id, order_id FROM refunds");
      expect(refunds.rows.length).toBe(1);
      expect(refunds.rows[0].id).toBe(bobRefundId);
      expect(refunds.rows[0].order_id).toBe(bobOrderId);
    });
  });

  // 8. Administrative access
  it("8. Grants full administrative visibility only when server-authorized admin context is set", async () => {
    await withAdminContext(async (client) => {
      const addrRes = await client.query("SELECT id FROM user_addresses WHERE id IN ($1, $2) ORDER BY id", [aliceAddrId, bobAddrId]);
      expect(addrRes.rows.length).toBe(2);

      const orderRes = await client.query("SELECT id FROM orders WHERE id IN ($1, $2) ORDER BY id", [aliceOrderId, bobOrderId]);
      expect(orderRes.rows.length).toBe(2);

      const refRes = await client.query("SELECT id FROM refunds WHERE id IN ($1, $2) ORDER BY id", [aliceRefundId, bobRefundId]);
      expect(refRes.rows.length).toBe(2);
    });
  });

  // 9. Direct SQL access using the actual application role
  it("9. Enforces RLS strictly on direct queries executed by partsly_app", async () => {
    const directClient = await appPool.connect();
    try {
      // Query current user role
      const roleCheck = await directClient.query("SELECT current_user, session_user;");
      expect(roleCheck.rows[0].current_user).toBe("partsly_app");

      // Superuser bypass check: Table owner bypass is blocked by FORCE ROW LEVEL SECURITY
      const unauthOrders = await directClient.query("SELECT * FROM orders;");
      expect(unauthOrders.rows.length).toBe(0);

      const unauthAddresses = await directClient.query("SELECT * FROM user_addresses;");
      expect(unauthAddresses.rows.length).toBe(0);
    } finally {
      directClient.release();
    }
  });
});
