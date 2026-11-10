import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { GET as adminUsersGet } from "./users/route";
import { GET as adminLogsGet } from "./logs/route";
import {
  getUsersFromDB,
  getSecurityLogsFromDB,
  insertSecurityLogToDB,
  redactSensitiveData,
  isSensitiveKey,
  inMemorySecurityLogs,
  isCriticalSecurityEvent,
  inMemoryUsers,
} from "@/lib/neon";
import {
  recordSecurityEvent,
  securityLogsLedger,
} from "@/lib/security";
import { createSessionToken } from "@/lib/auth";

describe("Phase 4.1B: Admin & Security Data Persistence Verification", () => {
  let adminToken: string;
  let customerToken: string;

  beforeEach(async () => {
    adminToken = await createSessionToken({
      id: "USR-0001",
      email: "admin@partsly.in",
      role: "admin",
    });
    customerToken = await createSessionToken({
      id: "USR-0002",
      email: "customer@techbox.com",
      role: "customer",
    });
  });

  describe("1. Sensitive Field Protection (Users)", () => {
    it("getUsersFromDB strictly projects safe fields and never leaks password_hash or password_salt", async () => {
      const result = await getUsersFromDB({ page: 1, limit: 50 });

      expect(result.users.length).toBeGreaterThan(0);
      expect(result.totalCount).toBeGreaterThanOrEqual(result.users.length);

      for (const u of result.users) {
        // Assert required safe fields exist
        expect(u.id).toBeDefined();
        expect(u.name).toBeDefined();
        expect(u.email).toBeDefined();
        expect(u.role).toBeDefined();

        // STRICT SECURITY ASSERTION: Passwords, salts, hashes, and secrets must NEVER be present
        expect((u as any).passwordHash).toBeUndefined();
        expect((u as any).password_hash).toBeUndefined();
        expect((u as any).passwordSalt).toBeUndefined();
        expect((u as any).password_salt).toBeUndefined();
        expect((u as any).token).toBeUndefined();
        expect((u as any).secret).toBeUndefined();
      }
    });

    it("GET /api/admin/users never leaks credential fields in JSON responses", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/users", {
        headers: { cookie: `partsly_session=${adminToken}` },
      });

      const res = await adminUsersGet(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(Array.isArray(data.users)).toBe(true);

      const jsonString = JSON.stringify(data);
      expect(jsonString).not.toContain("passwordHash");
      expect(jsonString).not.toContain("password_hash");
      expect(jsonString).not.toContain("passwordSalt");
      expect(jsonString).not.toContain("password_salt");
    });
  });

  describe("2. Admin Users API Authorization & Bounded Pagination", () => {
    it("rejects unauthenticated requests with 401", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/users");
      const res = await adminUsersGet(req);
      expect(res.status).toBe(401);
    });

    it("rejects non-admin customers with 403 Forbidden", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/users", {
        headers: { cookie: `partsly_session=${customerToken}` },
      });
      const res = await adminUsersGet(req);
      expect(res.status).toBe(403);
    });

    it("enforces bounded server-side pagination", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/users?page=1&limit=1", {
        headers: { cookie: `partsly_session=${adminToken}` },
      });

      const res = await adminUsersGet(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.users.length).toBe(1);
      expect(data.page).toBe(1);
      expect(data.limit).toBe(1);
      expect(data.totalPages).toBeGreaterThanOrEqual(1);
    });

    it("supports search and role filtering", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/users?role=admin", {
        headers: { cookie: `partsly_session=${adminToken}` },
      });

      const res = await adminUsersGet(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      for (const u of data.users) {
        expect(u.role).toBe("admin");
      }
    });
  });

  describe("3. Security Audit Logging Persistence & Metadata Redaction", () => {
    it("redactSensitiveData automatically masks sensitive credentials in metadata", () => {
      const rawMeta = {
        browser: "Firefox",
        ip: "1.2.3.4",
        password: "SuperSecretPassword123!",
        nested: {
          sessionToken: "sess_xyz_123456",
          cardNumber: "4111222233334444",
          safeData: "Maker Lab 4",
        },
      };

      const redacted = redactSensitiveData(rawMeta);

      expect(redacted.browser).toBe("Firefox");
      expect(redacted.password).toBe("[REDACTED]");
      expect(redacted.nested.sessionToken).toBe("[REDACTED]");
      expect(redacted.nested.cardNumber).toBe("[REDACTED]");
      expect(redacted.nested.safeData).toBe("Maker Lab 4");
    });

    it("recordSecurityEvent durably records event with typed structured input", async () => {
      const testEmail = `sec_audit_${Date.now()}@partsly.in`;
      const log = await recordSecurityEvent({
        eventType: "AUTH_LOGIN_SUCCESS",
        actorEmail: testEmail,
        actorId: "USR-TEST-01",
        ip: "192.168.1.100",
        details: "Durable audit record verification",
        severity: "LOW",
        correlationId: "CORR-AUDIT-TEST",
        metadata: {
          authMethod: "password",
          secretKey: "SHOULD_BE_REDACTED",
        },
      });

      expect(log.id).toMatch(/^SEC-\d+/);
      expect(log.eventType).toBe("AUTH_LOGIN_SUCCESS");
      expect(log.email).toBe(testEmail);
      expect(log.actorEmail).toBe(testEmail);
      expect(log.correlationId).toBe("CORR-AUDIT-TEST");

      // Verify in getSecurityLogsFromDB
      const logsResult = await getSecurityLogsFromDB({
        actorEmail: testEmail,
        limit: 10,
      });

      expect(logsResult.logs.length).toBeGreaterThan(0);
      const found = logsResult.logs.find((l) => l.actorEmail === testEmail);
      expect(found).toBeDefined();
      expect(found?.details).toBe("Durable audit record verification");
      expect(found?.metadata?.secretKey).toBe("[REDACTED]");
    });

    it("redactSensitiveData redacts credentials (apiKey, privateKey, webhookSignature) while preserving harmless tokens (keyboard, pancake, panel)", () => {
      const rawMeta = {
        apiKey: "rzp_test_secret_12345",
        privateKey: "-----BEGIN PRIVATE KEY-----",
        webhookSignature: "sig_abc12345",
        cookie: "session=xyz",
        authorization: "Bearer my-token",
        keyboard: "Mechanical Cherry MX",
        pancake: "Breakfast pancake",
        panel: "Solar panel",
        monkey: "Curious monkey",
        cardboard: "Packaging box",
      };

      const redacted = redactSensitiveData(rawMeta);

      expect(redacted.apiKey).toBe("[REDACTED]");
      expect(redacted.privateKey).toBe("[REDACTED]");
      expect(redacted.webhookSignature).toBe("[REDACTED]");
      expect(redacted.cookie).toBe("[REDACTED]");
      expect(redacted.authorization).toBe("[REDACTED]");

      expect(redacted.keyboard).toBe("Mechanical Cherry MX");
      expect(redacted.pancake).toBe("Breakfast pancake");
      expect(redacted.panel).toBe("Solar panel");
      expect(redacted.monkey).toBe("Curious monkey");
      expect(redacted.cardboard).toBe("Packaging box");
    });

    it("getSecurityLogsFromDB performs deterministic pagination ordering using id DESC tie-breaker for identical timestamps", async () => {
      const fixedTime = "2026-11-10T12:00:00.000Z";
      const idPrefix = `SEC-TIE-${Date.now()}`;

      for (let i = 1; i <= 4; i++) {
        const id = `${idPrefix}-${String(i).padStart(3, "0")}`;
        inMemorySecurityLogs.unshift({
          id,
          eventType: "TIE_TEST",
          severity: "LOW",
          actorEmail: "tie@partsly.in",
          actorId: null,
          targetUserId: null,
          ip: "127.0.0.1",
          correlationId: null,
          details: `Tie test ${i}`,
          metadata: {},
          createdAt: fixedTime,
          email: "tie@partsly.in",
          timestamp: fixedTime,
          durable: false,
        });
      }

      const p1 = await getSecurityLogsFromDB({ eventType: "TIE_TEST", page: 1, limit: 2 });
      const p2 = await getSecurityLogsFromDB({ eventType: "TIE_TEST", page: 2, limit: 2 });

      expect(p1.logs.length).toBe(2);
      expect(p2.logs.length).toBe(2);

      const allIds = [...p1.logs.map((l) => l.id), ...p2.logs.map((l) => l.id)];
      expect(new Set(allIds).size).toBe(4);
      // Verify strict descending ID ordering
      expect(allIds[0] > allIds[1]).toBe(true);
      expect(allIds[1] > allIds[2]).toBe(true);
      expect(allIds[2] > allIds[3]).toBe(true);
    });

    it("critical security events identify correctly for failure handling policies", () => {
      expect(isCriticalSecurityEvent("WEBHOOK_SIGNATURE_FORGERY")).toBe(true);
      expect(isCriticalSecurityEvent("PRICE_TAMPERING_ATTEMPT")).toBe(true);
      expect(isCriticalSecurityEvent("IDOR_ATTEMPT_BLOCKED")).toBe(true);
      expect(isCriticalSecurityEvent("RATE_LIMIT_EXCEEDED")).toBe(false);
      expect(isCriticalSecurityEvent("AUTH_LOGIN_SUCCESS")).toBe(false);
    });
  });

  describe("4. Admin Security Logs API Authorization & Filtering", () => {
    it("rejects unauthenticated requests to GET /api/admin/logs with 401", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/logs");
      const res = await adminLogsGet(req);
      expect(res.status).toBe(401);
    });

    it("rejects non-admin customers from GET /api/admin/logs with 403 Forbidden", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/logs", {
        headers: { cookie: `partsly_session=${customerToken}` },
      });
      const res = await adminLogsGet(req);
      expect(res.status).toBe(403);
    });

    it("returns paginated logs and backward-compatible user summaries for admins", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/logs?page=1&limit=5", {
        headers: { cookie: `partsly_session=${adminToken}` },
      });

      const res = await adminLogsGet(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(Array.isArray(data.logs)).toBe(true);
      expect(data.page).toBe(1);
      expect(data.limit).toBe(5);
      expect(typeof data.totalCount).toBe("number");

      // Backward-compatibility properties
      expect(typeof data.usersCount).toBe("number");
      expect(Array.isArray(data.usersList)).toBe(true);
    });

    it("filters security logs by eventType and severity", async () => {
      await recordSecurityEvent({
        eventType: "PRICE_TAMPERING_ATTEMPT",
        actorEmail: "attacker@malicious.com",
        ip: "203.0.113.1",
        details: "Simulated tamper event for filter verification",
        severity: "CRITICAL",
      });

      const req = new NextRequest(
        "http://localhost:3000/api/admin/logs?eventType=PRICE_TAMPERING_ATTEMPT&severity=CRITICAL",
        {
          headers: { cookie: `partsly_session=${adminToken}` },
        }
      );

      const res = await adminLogsGet(req);
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      for (const log of data.logs) {
        expect(log.eventType).toBe("PRICE_TAMPERING_ATTEMPT");
        expect(log.severity).toBe("CRITICAL");
      }
    });
  });

  describe("5. Concurrency & Error Isolation", () => {
    it("handles concurrent security log writes cleanly without race conditions", async () => {
      const promises = Array.from({ length: 15 }, (_, i) =>
        recordSecurityEvent({
          eventType: "RATE_LIMIT_EXCEEDED",
          actorEmail: `concurrent_user_${i}@partsly.in`,
          ip: `192.168.0.${i}`,
          details: `Concurrent write test iteration ${i}`,
          severity: "MEDIUM",
        })
      );

      const results = await Promise.all(promises);
      expect(results.length).toBe(15);
      for (const r of results) {
        expect(r.id).toBeDefined();
        expect(r.eventType).toBe("RATE_LIMIT_EXCEEDED");
      }
    });
  });
});
