import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Pool } from "pg";
import fs from "fs";
import path from "path";
import { redactSensitiveData } from "@/lib/neon";

const testDbUrl = process.env.TEST_DATABASE_URL;
const isIntegration = Boolean(testDbUrl);

// Gate test suite: Only execute when TEST_DATABASE_URL is provided
describe.skipIf(!isIntegration)("Phase 4.1B: Dedicated PostgreSQL Integration Test Suite", () => {
  let pool: Pool;
  const testBatchId = `INT-BATCH-${Date.now()}`;

  beforeAll(async () => {
    if (!testDbUrl) {
      throw new Error("TEST_DATABASE_URL must be set to run integration tests.");
    }

    // Safety Validation: Test database MUST be distinct from production
    const parsedUrl = new URL(testDbUrl);
    const dbName = parsedUrl.pathname.replace(/^\//, "").toLowerCase();

    if (!dbName.includes("test")) {
      throw new Error(
        `SAFETY VIOLATION: Refusing to run tests against database '${dbName}'. Database name must contain 'test'.`
      );
    }

    if (dbName.includes("prod") || dbName.includes("production")) {
      throw new Error(
        `SAFETY VIOLATION: Refusing to run tests against database '${dbName}'. Database name indicates production.`
      );
    }

    pool = new Pool({
      connectionString: testDbUrl,
      max: 10,
      idleTimeoutMillis: 5000,
      connectionTimeoutMillis: 5000,
    });

    // Authoritative Migration Application
    const migrationPath = path.resolve(process.cwd(), "src/lib/db/migrations/0002_create_security_logs.sql");
    expect(fs.existsSync(migrationPath)).toBe(true);
    const migrationSql = fs.readFileSync(migrationPath, "utf8");

    const client = await pool.connect();
    try {
      await client.query(migrationSql);
    } finally {
      client.release();
    }
  });

  afterAll(async () => {
    if (pool) {
      const client = await pool.connect();
      try {
        await client.query("DELETE FROM security_logs WHERE correlation_id LIKE $1", [`%${testBatchId}%`]);
      } catch (err) {
        console.warn("Cleanup warning:", err);
      } finally {
        client.release();
        await pool.end();
      }
    }
  });

  it("1. Verifies writes persist across separate database connections", async () => {
    const testLogId = `SEC-INT-CROSS-${Date.now()}`;
    const testEmail = "cross_conn@partsly.in";
    const correlationId = `${testBatchId}-cross`;

    // Connection A: INSERT
    const clientA = await pool.connect();
    try {
      await clientA.query(
        `INSERT INTO security_logs (
          id, event_type, severity, actor_email, actor_id, target_user_id, ip_address, correlation_id, details, metadata
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          testLogId,
          "AUTH_LOGIN_SUCCESS",
          "LOW",
          testEmail,
          "USR-TEST-001",
          null,
          "127.0.0.1",
          correlationId,
          "Cross-connection persistence test",
          JSON.stringify({ client: "ConnectionA" }),
        ]
      );
    } finally {
      clientA.release();
    }

    // Connection B: SELECT
    const clientB = await pool.connect();
    try {
      const res = await clientB.query("SELECT * FROM security_logs WHERE id = $1", [testLogId]);
      expect(res.rows.length).toBe(1);
      const row = res.rows[0];
      expect(row.id).toBe(testLogId);
      expect(row.event_type).toBe("AUTH_LOGIN_SUCCESS");
      expect(row.severity).toBe("LOW");
      expect(row.actor_email).toBe(testEmail);
      expect(row.details).toBe("Cross-connection persistence test");
      expect(row.metadata).toEqual({ client: "ConnectionA" });
    } finally {
      clientB.release();
    }
  });

  it("2. Verifies concurrent writes do not drop logs or deadlock under concurrency", async () => {
    const concurrency = 20;
    const correlationId = `${testBatchId}-concurrent`;

    const writePromises = Array.from({ length: concurrency }, async (_, i) => {
      const client = await pool.connect();
      try {
        const id = `SEC-INT-CONC-${Date.now()}-${i}`;
        await client.query(
          `INSERT INTO security_logs (
            id, event_type, severity, actor_email, ip_address, correlation_id, details, metadata
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            id,
            "RATE_LIMIT_EXCEEDED",
            "MEDIUM",
            `user_${i}@partsly.in`,
            `10.0.0.${i}`,
            correlationId,
            `Concurrent write worker ${i}`,
            JSON.stringify({ workerIndex: i }),
          ]
        );
        return id;
      } finally {
        client.release();
      }
    });

    const insertedIds = await Promise.all(writePromises);
    expect(insertedIds.length).toBe(concurrency);

    const checkClient = await pool.connect();
    try {
      const res = await checkClient.query(
        "SELECT COUNT(*)::int as count FROM security_logs WHERE correlation_id = $1",
        [correlationId]
      );
      expect(res.rows[0].count).toBe(concurrency);
    } finally {
      checkClient.release();
    }
  });

  it("3. Verifies deterministic pagination ordering with identical timestamps", async () => {
    const correlationId = `${testBatchId}-pag`;
    const fixedTimestamp = "2026-11-10T12:00:00.000Z";
    const client = await pool.connect();

    try {
      // Insert 5 items with identical created_at but different IDs
      for (let i = 1; i <= 5; i++) {
        const id = `SEC-INT-PAG-${String(i).padStart(3, "0")}`;
        await client.query(
          `INSERT INTO security_logs (
            id, event_type, severity, actor_email, ip_address, correlation_id, details, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            id,
            "ADMIN_DATA_EXPORT",
            "HIGH",
            "audit@partsly.in",
            "127.0.0.1",
            correlationId,
            `Pagination item ${i}`,
            fixedTimestamp,
          ]
        );
      }

      // Query page 1 (limit 2, offset 0)
      const p1 = await client.query(
        `SELECT id FROM security_logs 
         WHERE correlation_id = $1 
         ORDER BY created_at DESC, id DESC 
         LIMIT 2 OFFSET 0`,
        [correlationId]
      );

      // Query page 2 (limit 2, offset 2)
      const p2 = await client.query(
        `SELECT id FROM security_logs 
         WHERE correlation_id = $1 
         ORDER BY created_at DESC, id DESC 
         LIMIT 2 OFFSET 2`,
        [correlationId]
      );

      // Query page 3 (limit 2, offset 4)
      const p3 = await client.query(
        `SELECT id FROM security_logs 
         WHERE correlation_id = $1 
         ORDER BY created_at DESC, id DESC 
         LIMIT 2 OFFSET 4`,
        [correlationId]
      );

      const allIds = [
        ...p1.rows.map((r: any) => r.id),
        ...p2.rows.map((r: any) => r.id),
        ...p3.rows.map((r: any) => r.id),
      ];

      expect(allIds).toEqual([
        "SEC-INT-PAG-005",
        "SEC-INT-PAG-004",
        "SEC-INT-PAG-003",
        "SEC-INT-PAG-002",
        "SEC-INT-PAG-001",
      ]);
      expect(new Set(allIds).size).toBe(5);
    } finally {
      client.release();
    }
  });

  it("4. Correctly persists and retrieves NULL values for optional actor and IP fields", async () => {
    const testLogId = `SEC-INT-NULL-${Date.now()}`;
    const correlationId = `${testBatchId}-nulls`;
    const client = await pool.connect();

    try {
      await client.query(
        `INSERT INTO security_logs (
          id, event_type, severity, actor_email, actor_id, target_user_id, ip_address, correlation_id, details
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          testLogId,
          "SYSTEM_HEARTBEAT",
          "LOW",
          null, // actor_email
          null, // actor_id
          null, // target_user_id
          null, // ip_address
          correlationId,
          "Unauthenticated system event with null actor/ip",
        ]
      );

      const res = await client.query("SELECT * FROM security_logs WHERE id = $1", [testLogId]);
      expect(res.rows.length).toBe(1);
      const row = res.rows[0];
      expect(row.actor_email).toBeNull();
      expect(row.actor_id).toBeNull();
      expect(row.target_user_id).toBeNull();
      expect(row.ip_address).toBeNull();
    } finally {
      client.release();
    }
  });

  it("5. Enforces PostgreSQL CHECK constraint on severity column", async () => {
    const invalidId = `SEC-INT-BADSEV-${Date.now()}`;
    const client = await pool.connect();

    try {
      let threwCheckViolation = false;
      try {
        await client.query(
          `INSERT INTO security_logs (
            id, event_type, severity, details
          ) VALUES ($1, $2, $3, $4)`,
          [invalidId, "INVALID_EVENT", "UNKNOWN_SEVERITY", "Should fail check constraint"]
        );
      } catch (err: any) {
        // PostgreSQL error code 23514 is check_violation
        if (err.code === "23514") {
          threwCheckViolation = true;
        } else {
          throw err;
        }
      }
      expect(threwCheckViolation).toBe(true);
    } finally {
      client.release();
    }
  });

  it("6. Persists redacted sensitive metadata and preserves non-sensitive keys in PostgreSQL", async () => {
    const testId = `SEC-INT-REDACT-${Date.now()}`;
    const correlationId = `${testBatchId}-redact`;

    const rawMeta = {
      apiKey: "rzp_test_secret_998877",
      privateKey: "-----BEGIN RSA PRIVATE KEY-----",
      webhookSignature: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
      cookie: "session_id=super_secret_cookie_token",
      authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
      keyboard: "Mechanical Tenkeyless",
      pancake: "Blueberry Pancake Mix",
      panel: "OLED display panel",
      monkey: "Browser monkey tester",
      notes: "Safe developer diagnostics note",
    };

    const sanitizedMeta = redactSensitiveData(rawMeta);

    const client = await pool.connect();
    try {
      await client.query(
        `INSERT INTO security_logs (
          id, event_type, severity, actor_email, correlation_id, details, metadata
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          testId,
          "SECURITY_AUDIT_VERIFY",
          "MEDIUM",
          "auditor@partsly.in",
          correlationId,
          "Testing database persistence of sanitized metadata",
          JSON.stringify(sanitizedMeta),
        ]
      );

      const res = await client.query("SELECT metadata FROM security_logs WHERE id = $1", [testId]);
      expect(res.rows.length).toBe(1);
      const storedMeta = res.rows[0].metadata;

      // Assert credentials are redacted
      expect(storedMeta.apiKey).toBe("[REDACTED]");
      expect(storedMeta.privateKey).toBe("[REDACTED]");
      expect(storedMeta.webhookSignature).toBe("[REDACTED]");
      expect(storedMeta.cookie).toBe("[REDACTED]");
      expect(storedMeta.authorization).toBe("[REDACTED]");

      // Assert harmless keys are preserved verbatim
      expect(storedMeta.keyboard).toBe("Mechanical Tenkeyless");
      expect(storedMeta.pancake).toBe("Blueberry Pancake Mix");
      expect(storedMeta.panel).toBe("OLED display panel");
      expect(storedMeta.monkey).toBe("Browser monkey tester");
      expect(storedMeta.notes).toBe("Safe developer diagnostics note");
    } finally {
      client.release();
    }
  });
});
