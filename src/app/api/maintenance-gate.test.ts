import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";
import { POST as handleWebhook } from "./webhooks/razorpay/route";
import { POST as handleProcessOutbox } from "./cron/process-outbox/route";
import { POST as handleExpireUnpaid } from "./orders/expire-unpaid/route";
import { GET as handleHealth } from "./health/route";

describe("Maintenance Gate & Machine Endpoint Security", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  describe("1. Middleware Routing Under Active Maintenance Gate", () => {
    beforeEach(() => {
      // Turn on maintenance mode explicitly
      process.env.MAINTENANCE_MODE = "true";
    });

    it("allows /api/webhooks/razorpay without staff cookie or session", async () => {
      const req = new NextRequest("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
      });
      const res = await middleware(req);
      expect(res.headers.get("location")).toBeNull();
      expect(res.status).not.toBe(307);
    });

    it("allows /api/cron/process-outbox without staff cookie or session", async () => {
      const req = new NextRequest("http://localhost:3000/api/cron/process-outbox", {
        method: "POST",
      });
      const res = await middleware(req);
      expect(res.headers.get("location")).toBeNull();
      expect(res.status).not.toBe(307);
    });

    it("allows /api/orders/expire-unpaid without staff cookie or session", async () => {
      const req = new NextRequest("http://localhost:3000/api/orders/expire-unpaid", {
        method: "POST",
      });
      const res = await middleware(req);
      expect(res.headers.get("location")).toBeNull();
      expect(res.status).not.toBe(307);
    });

    it("allows /api/health without staff cookie or session", async () => {
      const req = new NextRequest("http://localhost:3000/api/health", {
        method: "GET",
      });
      const res = await middleware(req);
      expect(res.headers.get("location")).toBeNull();
      expect(res.status).not.toBe(307);
    });

    it("redirects the home page (/) to /maintenance", async () => {
      const req = new NextRequest("http://localhost:3000/", {
        method: "GET",
      });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toContain("/maintenance");
    });

    it("redirects /login to /maintenance", async () => {
      const req = new NextRequest("http://localhost:3000/login", {
        method: "GET",
      });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toContain("/maintenance");
    });

    it("redirects /signup to /maintenance", async () => {
      const req = new NextRequest("http://localhost:3000/signup", {
        method: "GET",
      });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toContain("/maintenance");
    });

    it("redirects /verify-email to /maintenance", async () => {
      const req = new NextRequest("http://localhost:3000/verify-email?token=xyz123", {
        method: "GET",
      });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toContain("/maintenance");
    });

    it("redirects /reset-password and /forgot-password to /maintenance", async () => {
      const resetReq = new NextRequest("http://localhost:3000/reset-password?token=xyz123", {
        method: "GET",
      });
      const resetRes = await middleware(resetReq);
      expect(resetRes.status).toBe(307);
      expect(resetRes.headers.get("location")).toContain("/maintenance");

      const forgotReq = new NextRequest("http://localhost:3000/forgot-password", {
        method: "GET",
      });
      const forgotRes = await middleware(forgotReq);
      expect(forgotRes.status).toBe(307);
      expect(forgotRes.headers.get("location")).toContain("/maintenance");
    });

    it("fails safe in production: closes site if MAINTENANCE_MODE is missing", async () => {
      process.env.NODE_ENV = "production";
      delete process.env.MAINTENANCE_MODE;

      const req = new NextRequest("http://localhost:3000/", {
        method: "GET",
      });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toContain("/maintenance");
    });

    it("fails safe in production: closes site if MAINTENANCE_MODE is 'true'", async () => {
      process.env.NODE_ENV = "production";
      process.env.MAINTENANCE_MODE = "true";

      const req = new NextRequest("http://localhost:3000/", {
        method: "GET",
      });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toContain("/maintenance");
    });

    it("opens site in production ONLY when MAINTENANCE_MODE is exactly 'false'", async () => {
      process.env.NODE_ENV = "production";
      process.env.MAINTENANCE_MODE = "false";

      const req = new NextRequest("http://localhost:3000/", {
        method: "GET",
      });
      const res = await middleware(req);
      expect(res.status).not.toBe(307);
      expect(res.headers.get("location")).toBeNull();
    });
  });

  describe("2. Security Hardening on Exposed Machine Endpoints", () => {
    describe("/api/webhooks/razorpay", () => {
      it("rejects webhook request with missing signature header", async () => {
        process.env.RAZORPAY_WEBHOOK_SECRET = "TEST_WEBHOOK_SECRET_32_CHARS_LONG_123";
        const req = new Request("http://localhost:3000/api/webhooks/razorpay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ event: "payment.captured" }),
        });
        const res = await handleWebhook(req);
        expect(res.status).toBe(400);
        const data = await res.json();
        expect(data.success).toBe(false);
        expect(data.message).toMatch(/Missing signature/i);
      });

      it("rejects webhook request with invalid signature header", async () => {
        process.env.RAZORPAY_WEBHOOK_SECRET = "TEST_WEBHOOK_SECRET_32_CHARS_LONG_123";
        const req = new Request("http://localhost:3000/api/webhooks/razorpay", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-razorpay-signature": "bogus_forged_hex_signature_value_here",
          },
          body: JSON.stringify({ event: "payment.captured" }),
        });
        const res = await handleWebhook(req);
        expect(res.status).toBe(400);
        const data = await res.json();
        expect(data.success).toBe(false);
        expect(data.message).toMatch(/Invalid.*signature/i);
      });
    });

    describe("/api/cron/process-outbox", () => {
      it("rejects request with missing Authorization header", async () => {
        process.env.CRON_SECRET = "valid_cron_secret_minimum_16_characters";
        const req = new Request("http://localhost:3000/api/cron/process-outbox", {
          method: "POST",
        });
        const res = await handleProcessOutbox(req);
        expect(res.status).toBe(401);
        const data = await res.json();
        expect(data.error).toMatch(/Unauthorized/i);
      });

      it("rejects request with invalid Bearer token", async () => {
        process.env.CRON_SECRET = "valid_cron_secret_minimum_16_characters";
        const req = new Request("http://localhost:3000/api/cron/process-outbox", {
          method: "POST",
          headers: {
            Authorization: "Bearer invalid_forged_cron_token_12345",
          },
        });
        const res = await handleProcessOutbox(req);
        expect(res.status).toBe(401);
        const data = await res.json();
        expect(data.error).toMatch(/Unauthorized/i);
      });

      it("returns 503 if CRON_SECRET is unconfigured", async () => {
        delete process.env.CRON_SECRET;
        const req = new Request("http://localhost:3000/api/cron/process-outbox", {
          method: "POST",
          headers: {
            Authorization: "Bearer something",
          },
        });
        const res = await handleProcessOutbox(req);
        expect(res.status).toBe(503);
      });
    });

    describe("/api/orders/expire-unpaid", () => {
      it("rejects request with missing Authorization header", async () => {
        process.env.CRON_SECRET = "valid_cron_secret_minimum_16_characters";
        const req = new Request("http://localhost:3000/api/orders/expire-unpaid", {
          method: "POST",
        });
        const res = await handleExpireUnpaid(req);
        expect(res.status).toBe(401);
        const data = await res.json();
        expect(data.error).toMatch(/Unauthorized/i);
      });

      it("rejects request with invalid Bearer token", async () => {
        process.env.CRON_SECRET = "valid_cron_secret_minimum_16_characters";
        const req = new Request("http://localhost:3000/api/orders/expire-unpaid", {
          method: "POST",
          headers: {
            Authorization: "Bearer wrong_token_secret_123",
          },
        });
        const res = await handleExpireUnpaid(req);
        expect(res.status).toBe(401);
        const data = await res.json();
        expect(data.error).toMatch(/Unauthorized/i);
      });

      it("returns 503 if CRON_SECRET is unconfigured", async () => {
        delete process.env.CRON_SECRET;
        const req = new Request("http://localhost:3000/api/orders/expire-unpaid", {
          method: "POST",
          headers: {
            Authorization: "Bearer something",
          },
        });
        const res = await handleExpireUnpaid(req);
        expect(res.status).toBe(503);
      });
    });

    describe("/api/health", () => {
      it("returns 200 with service health info and no sensitive data", async () => {
        const res = await handleHealth();
        expect(res.status).toBe(200);

        const data = await res.json();
        // Required status fields
        expect(["healthy", "degraded"]).toContain(data.status);
        expect(data.services.api).toBe("operational");
        expect(typeof data.timestamp).toBe("string");
        expect(typeof data.uptimeSeconds).toBe("number");
        expect(data.version).toBe("2.0.0-production");

        // Strict security assertion: No sensitive information leaks
        const rawJson = JSON.stringify(data).toLowerCase();
        expect(rawJson).not.toContain("password");
        expect(rawJson).not.toContain("secret");
        expect(rawJson).not.toContain("postgres://");
        expect(rawJson).not.toContain("postgresql://");
        expect(rawJson).not.toContain("token");
        expect(rawJson).not.toContain("apikey");
        expect(rawJson).not.toContain("api_key");
        expect(rawJson).not.toContain("passkey");
      });
    });
  });
});
