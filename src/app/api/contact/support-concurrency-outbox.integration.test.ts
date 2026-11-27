import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { Pool } from "pg";
import {
  createSupportTicketInDB,
  getSupportTicketsFromDB,
  getSupportTicketByIdFromDB,
  retryTicketNotificationInDB,
  claimOutboxEventsInDB,
  completeOutboxEventInDB,
  failOutboxEventInDB,
  processSupportNotificationOutbox,
  __setDatabaseDriversForTesting,
} from "@/lib/neon";

const STAGING_ADMIN_URL = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/partsly_staging_test";
const APP_ROLE_URL = "postgresql://partsly_app:partsly_app_staging_pass_2026@localhost:5432/partsly_staging_test";

describe("Phase 6G: Support System Concurrency & Transactional Outbox Suite", () => {
  let adminPool: Pool;
  let appPool: Pool;

  beforeAll(async () => {
    adminPool = new Pool({ connectionString: STAGING_ADMIN_URL, max: 10 });
    // appPool with 30 connections to support 20+ concurrent client simulations
    appPool = new Pool({ connectionString: APP_ROLE_URL, max: 30 });

    // Inject appPool into neon module so all neon operations execute as partsly_app
    __setDatabaseDriversForTesting({ pool: appPool });
  });

  afterAll(async () => {
    __setDatabaseDriversForTesting({ pool: null });
    await appPool.end();
    await adminPool.end();
  });

  beforeEach(async () => {
    // Clean up test data
    const adminClient = await adminPool.connect();
    try {
      await adminClient.query("DELETE FROM outbox_events WHERE event_type = 'SUPPORT_TICKET_NOTIFICATION';");
      await adminClient.query("DELETE FROM support_tickets WHERE email LIKE '%@test6g.in' OR email LIKE '%@example.com';");
    } finally {
      adminClient.release();
    }
  });

  // =========================================================================
  // SECTION D: ACTUAL APPLICATION DATABASE ROLE & PERMISSIONS
  // =========================================================================
  describe("Section D: Actual Application Database Identity & Least-Privilege Verification", () => {
    it("1. Connects with the unprivileged 'partsly_app' role at runtime", async () => {
      const client = await appPool.connect();
      try {
        const res = await client.query("SELECT current_user, session_user, current_database();");
        expect(res.rows[0].current_user).toBe("partsly_app");
        expect(res.rows[0].session_user).toBe("partsly_app");
        expect(res.rows[0].current_database).toBe("partsly_staging_test");

        // Verify partsly_app is NOT superuser and CANNOT bypass RLS
        const roleRes = await client.query(
          "SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname = 'partsly_app';"
        );
        expect(roleRes.rows[0].rolsuper).toBe(false);
        expect(roleRes.rows[0].rolbypassrls).toBe(false);
      } finally {
        client.release();
      }
    });

    it("2. Enforces Row Level Security on support_tickets against unauthorized direct queries", async () => {
      // Seed a ticket as admin
      const adminClient = await adminPool.connect();
      try {
        await adminClient.query(`
          INSERT INTO support_tickets (
            id, ticket_code, email, category, message, status, priority, idempotency_hash, notification_status, created_at, updated_at
          ) VALUES (
            'tkt_priv_test', 'TKT-2026-000001', 'secret@test6g.in', 'GENERAL', 'Sensitive Inquiry', 'OPEN', 'NORMAL', 'hash_secret_1', 'PENDING', NOW(), NOW()
          );
        `);
      } finally {
        adminClient.release();
      }

      // Query directly with partsly_app without admin context or matching idempotency hash
      const appClient = await appPool.connect();
      try {
        const res = await appClient.query("SELECT * FROM support_tickets WHERE id = 'tkt_priv_test';");
        // RLS prevents unprivileged visibility
        expect(res.rows.length).toBe(0);
      } finally {
        appClient.release();
      }
    });
  });

  // =========================================================================
  // SECTION A: DUPLICATE SUBMISSION CONCURRENCY
  // =========================================================================
  describe("Section A: Duplicate Submission Concurrency & Window Semantics", () => {
    it("3. Launches at least 20 concurrent identical requests and creates EXACTLY one ticket", async () => {
      const payload = {
        name: "Concurrent Test Customer",
        email: "concurrency20@test6g.in",
        orderId: "ORD-CONC-20",
        category: "ORDER_STATUS",
        message: "Where is my PCB order package? Urgent status required.",
      };

      // Launch 20 simultaneous submissions
      const results = await Promise.all(
        Array.from({ length: 20 }, () => createSupportTicketInDB(payload))
      );

      // Verify all 20 succeeded
      for (const r of results) {
        expect(r.success).toBe(true);
        expect(r.ticket).toBeDefined();
      }

      const created = results.filter((r) => !r.duplicate);
      const duplicates = results.filter((r) => r.duplicate);

      // Exactly 1 new ticket created
      expect(created.length).toBe(1);
      // Exactly 19 returned as duplicates
      expect(duplicates.length).toBe(19);

      const primaryTicketId = created[0].ticket!.id;
      const primaryTicketCode = created[0].ticket!.ticketCode;

      // All 19 duplicates reference the identical ticket ID and Code
      for (const d of duplicates) {
        expect(d.ticket!.id).toBe(primaryTicketId);
        expect(d.ticket!.ticketCode).toBe(primaryTicketCode);
      }

      // Verify database count via admin connection
      const adminClient = await adminPool.connect();
      try {
        const countRes = await adminClient.query(
          "SELECT count(*) FROM support_tickets WHERE email = 'concurrency20@test6g.in';"
        );
        expect(Number(countRes.rows[0].count)).toBe(1);
      } finally {
        adminClient.release();
      }
    });

    it("4. Accepts a legitimate separate enquiry just outside the ten-minute window", async () => {
      const email = "window_test@test6g.in";
      const message = "Component inquiry about ESP32-S3 module stock.";
      const category = "COMPONENT_SOURCING";

      // 1. Seed initial enquiry with created_at = 11 minutes ago
      const adminClient = await adminPool.connect();
      const crypto = await import("crypto");
      const hash = crypto
        .createHash("sha256")
        .update(`${email}::${message.toLowerCase()}`)
        .digest("hex");

      try {
        await adminClient.query(`
          INSERT INTO support_tickets (
            id, ticket_code, email, category, message, status, priority, idempotency_hash, notification_status, created_at, updated_at
          ) VALUES (
            'tkt_old_window', 'TKT-2026-111111', '${email}', '${category}', '${message}', 'OPEN', 'NORMAL', '${hash}', 'PENDING', NOW() - INTERVAL '11 minutes', NOW() - INTERVAL '11 minutes'
          );
        `);
      } finally {
        adminClient.release();
      }

      // 2. Submit the same enquiry now (11 minutes later)
      const res = await createSupportTicketInDB({ email, category, message });

      expect(res.success).toBe(true);
      // Because previous submission was > 10 minutes ago, this must NOT be marked duplicate
      expect(res.duplicate).toBeUndefined();
      expect(res.ticket!.id).not.toBe("tkt_old_window");

      // Verify both tickets exist in DB
      const countRes = await adminPool.query("SELECT count(*) FROM support_tickets WHERE email = $1;", [email]);
      expect(Number(countRes.rows[0].count)).toBe(2);
    });

    it("5. Does not block or interfere with unrelated concurrent customer enquiries", async () => {
      const submissions = Array.from({ length: 5 }, (_, i) => ({
        name: `Customer ${i}`,
        email: `customer_${i}@test6g.in`,
        orderId: `ORD-DIFF-${i}`,
        category: "TECHNICAL_SUPPORT",
        message: `Different issue description for customer ${i}`,
      }));

      const results = await Promise.all(submissions.map((s) => createSupportTicketInDB(s)));

      for (const r of results) {
        expect(r.success).toBe(true);
        expect(r.duplicate).toBeUndefined();
      }

      const ticketCodes = new Set(results.map((r) => r.ticket!.ticketCode));
      expect(ticketCodes.size).toBe(5);
    });
  });

  // =========================================================================
  // SECTION B & C: TRANSACTIONAL NOTIFICATION OUTBOX & CONCURRENCY
  // =========================================================================
  describe("Section B & C: Transactional Outbox Lifecycle, Job Claiming, & Retries", () => {
    it("6. Creates ticket and outbox job atomically in the database", async () => {
      // Temporarily simulate RESEND_API_KEY configured
      const originalKey = process.env.RESEND_API_KEY;
      const originalNodeEnv = process.env.NODE_ENV;
      process.env.RESEND_API_KEY = "re_live_test_staging_key_12345";
      (process.env as any).NODE_ENV = "production";

      try {
        const res = await createSupportTicketInDB({
          name: "Outbox Atomic Customer",
          email: "atomic_outbox@test6g.in",
          category: "BILLING",
          message: "Requesting GST B2B tax invoice copy.",
        });

        expect(res.success).toBe(true);
        const ticketId = res.ticket!.id;

        // Verify outbox_events row created atomically
        const adminClient = await adminPool.connect();
        try {
          const outboxRes = await adminClient.query(
            "SELECT * FROM outbox_events WHERE idempotency_key = $1;",
            [`support_notif_${ticketId}`]
          );
          expect(outboxRes.rows.length).toBe(1);
          const job = outboxRes.rows[0];
          expect(job.event_type).toBe("SUPPORT_TICKET_NOTIFICATION");
          expect(job.status).toBe("PENDING");
          expect(job.attempt_count).toBe(0);
          expect(job.payload.ticketId).toBe(ticketId);
          expect(job.payload.email).toBe("atomic_outbox@test6g.in");
        } finally {
          adminClient.release();
        }
      } finally {
        process.env.RESEND_API_KEY = originalKey;
        (process.env as any).NODE_ENV = originalNodeEnv;
      }
    });

    it("7. Two admins retrying the same notification simultaneously send ONLY ONE email", async () => {
      // Seed a ticket with QUEUED / FAILED status
      const ticketId = "tkt_simul_retry_1";
      const adminClient = await adminPool.connect();
      try {
        await adminClient.query(`
          INSERT INTO support_tickets (
            id, ticket_code, email, category, message, status, priority, idempotency_hash, notification_status, notification_attempts, created_at, updated_at
          ) VALUES (
            '${ticketId}', 'TKT-2026-999001', 'admin_retry@test6g.in', 'GENERAL', 'Simultaneous retry test', 'OPEN', 'NORMAL', 'hash_simul', 'FAILED', 1, NOW(), NOW()
          );
        `);
      } finally {
        adminClient.release();
      }

      let emailSendCount = 0;
      const mockProvider = {
        sendEmail: async () => {
          emailSendCount++;
          // Add a slight async delay to expose race conditions
          await new Promise((resolve) => setTimeout(resolve, 50));
          return { success: true, messageId: `msg_mock_${Date.now()}` };
        },
      };

      // Launch 2 simultaneous admin retries
      const [res1, res2] = await Promise.all([
        retryTicketNotificationInDB(ticketId, { emailProvider: mockProvider }),
        retryTicketNotificationInDB(ticketId, { emailProvider: mockProvider }),
      ]);

      expect(res1.success).toBe(true);
      expect(res2.success).toBe(true);

      // Provider was called EXACTLY ONCE
      expect(emailSendCount).toBe(1);

      // One received 'SENT', the second detected 'ALREADY_SENT' due to row lock
      const reasons = [res1.reason, res2.reason].sort();
      expect(reasons).toEqual(["ALREADY_SENT", "SENT"]);
    });

    it("8. Automatically reclaims abandoned jobs after worker crash lease expiration", async () => {
      // Seed a job in PROCESSING status with an expired lease
      const outboxId = "outbox_crash_test_1";
      const ticketId = "tkt_crash_test_1";

      const adminClient = await adminPool.connect();
      try {
        await adminClient.query(`
          INSERT INTO support_tickets (
            id, ticket_code, email, category, message, status, priority, idempotency_hash, notification_status, created_at, updated_at
          ) VALUES (
            '${ticketId}', 'TKT-2026-777001', 'crashed@test6g.in', 'GENERAL', 'Worker crashed test', 'OPEN', 'NORMAL', 'hash_crash', 'PENDING', NOW(), NOW()
          );

          INSERT INTO outbox_events (
            id, event_type, idempotency_key, payload, status, attempt_count, max_attempts, next_retry_at, leased_until, created_at, updated_at
          ) VALUES (
            '${outboxId}', 'SUPPORT_TICKET_NOTIFICATION', 'support_notif_${ticketId}',
            '{"ticketId": "${ticketId}", "ticketCode": "TKT-2026-777001", "email": "crashed@test6g.in"}'::jsonb,
            'PROCESSING', 1, 5, NOW(), NOW() - INTERVAL '5 seconds', NOW(), NOW()
          );
        `);
      } finally {
        adminClient.release();
      }

      // Worker 2 claims jobs
      const claimed = await claimOutboxEventsInDB(10, 60, "SUPPORT_TICKET_NOTIFICATION");
      const reclaimed = claimed.find((j) => j.id === outboxId);

      expect(reclaimed).toBeDefined();
      expect(reclaimed!.id).toBe(outboxId);
      // Attempt count incremented upon reclaim
      expect(reclaimed!.attemptCount).toBe(2);
      expect(reclaimed!.status).toBe("PROCESSING");
    });

    it("9. Handles provider timeout gracefully with exponential backoff and QUEUED status", async () => {
      const ticketId = "tkt_timeout_test_1";
      const outboxId = "outbox_timeout_test_1";

      const adminClient = await adminPool.connect();
      try {
        await adminClient.query(`
          INSERT INTO support_tickets (
            id, ticket_code, email, category, message, status, priority, idempotency_hash, notification_status, created_at, updated_at
          ) VALUES (
            '${ticketId}', 'TKT-2026-888001', 'timeout@test6g.in', 'GENERAL', 'Timeout test enquiry', 'OPEN', 'NORMAL', 'hash_timeout', 'PENDING', NOW(), NOW()
          );

          INSERT INTO outbox_events (
            id, event_type, idempotency_key, payload, status, attempt_count, max_attempts, next_retry_at, created_at, updated_at
          ) VALUES (
            '${outboxId}', 'SUPPORT_TICKET_NOTIFICATION', 'support_notif_${ticketId}',
            '{"ticketId": "${ticketId}", "ticketCode": "TKT-2026-888001", "email": "timeout@test6g.in"}'::jsonb,
            'PENDING', 0, 5, NOW(), NOW(), NOW()
          );
        `);
      } finally {
        adminClient.release();
      }

      const timeoutMockProvider = {
        sendEmail: async () => {
          throw new Error("ETIMEDOUT: Connection timed out to provider");
        },
      };

      const outcome = await processSupportNotificationOutbox(10, 60, { emailProvider: timeoutMockProvider });
      expect(outcome.failed).toBeGreaterThanOrEqual(1);

      // Verify outbox event scheduled for retry (PENDING with backoff)
      const inspectRes = await adminPool.query("SELECT * FROM outbox_events WHERE id = $1;", [outboxId]);
      const job = inspectRes.rows[0];
      expect(job.status).toBe("PENDING");
      expect(job.attempt_count).toBe(1);
      expect(job.last_error).toContain("ETIMEDOUT");

      // Verify support ticket is QUEUED with error reason
      const tktRes = await adminPool.query("SELECT * FROM support_tickets WHERE id = $1;", [ticketId]);
      expect(tktRes.rows[0].notification_status).toBe("QUEUED");
      expect(tktRes.rows[0].notification_error).toContain("ETIMEDOUT");
      // Ticket itself is safely intact
      expect(tktRes.rows[0].status).toBe("OPEN");
    });

    it("10. Multiple concurrent workers claiming jobs never receive the same active job", async () => {
      // Seed 5 separate pending jobs
      const adminClient = await adminPool.connect();
      try {
        for (let i = 0; i < 5; i++) {
          await adminClient.query(`
            INSERT INTO outbox_events (
              id, event_type, idempotency_key, payload, status, attempt_count, max_attempts, next_retry_at, created_at, updated_at
            ) VALUES (
              'outbox_worker_conc_${i}', 'SUPPORT_TICKET_NOTIFICATION', 'support_notif_wconc_${i}',
              '{"ticketId": "tkt_w_${i}"}'::jsonb,
              'PENDING', 0, 5, NOW(), NOW(), NOW()
            );
          `);
        }
      } finally {
        adminClient.release();
      }

      // 5 workers concurrently attempt to claim 1 job each
      const workerClaims = await Promise.all(
        Array.from({ length: 5 }, () => claimOutboxEventsInDB(1, 60, "SUPPORT_TICKET_NOTIFICATION"))
      );

      const allClaimedIds = workerClaims.flat().map((j) => j.id);
      expect(allClaimedIds.length).toBe(5);

      // Verify ZERO overlap: all 5 claimed IDs must be unique
      const uniqueIds = new Set(allClaimedIds);
      expect(uniqueIds.size).toBe(5);
    });

    it("11. Preserves original support ticket when notification permanently fails (DEAD_LETTER)", async () => {
      const ticketId = "tkt_deadletter_1";
      const outboxId = "outbox_deadletter_1";

      const adminClient = await adminPool.connect();
      try {
        await adminClient.query(`
          INSERT INTO support_tickets (
            id, ticket_code, email, category, message, status, priority, idempotency_hash, notification_status, created_at, updated_at
          ) VALUES (
            '${ticketId}', 'TKT-2026-666001', 'deadletter@test6g.in', 'GENERAL', 'Fatal notification test', 'OPEN', 'NORMAL', 'hash_dead', 'PENDING', NOW(), NOW()
          );

          INSERT INTO outbox_events (
            id, event_type, idempotency_key, payload, status, attempt_count, max_attempts, next_retry_at, created_at, updated_at
          ) VALUES (
            '${outboxId}', 'SUPPORT_TICKET_NOTIFICATION', 'support_notif_${ticketId}',
            '{"ticketId": "${ticketId}", "ticketCode": "TKT-2026-666001", "email": "deadletter@test6g.in"}'::jsonb,
            'PENDING', 4, 5, NOW(), NOW(), NOW()
          );
        `);
      } finally {
        adminClient.release();
      }

      const fatalProvider = {
        sendEmail: async () => ({ success: false, error: "Permanent delivery reject: mailbox disabled" }),
      };

      await processSupportNotificationOutbox(10, 60, { emailProvider: fatalProvider });

      // Verify outbox transitioned to DEAD_LETTER after max attempts (5)
      const outboxRes = await adminPool.query("SELECT * FROM outbox_events WHERE id = $1;", [outboxId]);
      expect(outboxRes.rows[0].status).toBe("DEAD_LETTER");
      expect(outboxRes.rows[0].attempt_count).toBe(5);

      // Verify support ticket is NOT lost: row exists, status is OPEN, notification_status is FAILED
      const tktRes = await adminPool.query("SELECT * FROM support_tickets WHERE id = $1;", [ticketId]);
      expect(tktRes.rows.length).toBe(1);
      expect(tktRes.rows[0].status).toBe("OPEN");
      expect(tktRes.rows[0].notification_status).toBe("FAILED");
      expect(tktRes.rows[0].notification_error).toContain("Permanent delivery reject");
    });
  });
});
