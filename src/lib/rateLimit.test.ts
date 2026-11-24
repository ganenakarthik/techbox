import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  checkRateLimit,
  checkRateLimitSync,
  getClientIp,
  isValidIp,
  createRateLimitResponse,
  resetRateLimit,
  clearRateLimitStore,
  resetRedisClientForTesting,
} from "./rateLimit";

describe("Distributed Rate Limiter & Trusted IP Extraction", () => {
  beforeEach(() => {
    clearRateLimitStore();
    vi.useRealTimers();
  });

  describe("1. Rate Limiting Operations", () => {
    it("permits requests within specified limit and tracks remaining", async () => {
      const key = "test-user-ip-1";
      const limit = 3;
      const windowMs = 60000;

      const res1 = await checkRateLimit({ key, limit, windowMs });
      expect(res1.success).toBe(true);
      expect(res1.allowed).toBe(true);
      expect(res1.remaining).toBe(2);

      const res2 = await checkRateLimit({ key, limit, windowMs });
      expect(res2.success).toBe(true);
      expect(res2.allowed).toBe(true);
      expect(res2.remaining).toBe(1);

      const res3 = await checkRateLimit({ key, limit, windowMs });
      expect(res3.success).toBe(true);
      expect(res3.allowed).toBe(true);
      expect(res3.remaining).toBe(0);

      // 4th request exceeds limit
      const res4 = await checkRateLimit({ key, limit, windowMs });
      expect(res4.success).toBe(false);
      expect(res4.allowed).toBe(false);
      expect(res4.remaining).toBe(0);
      expect(res4.resetMs).toBeGreaterThan(0);
    });

    it("works synchronously with checkRateLimitSync", () => {
      const key = "test-sync-key";
      const limit = 2;
      const windowMs = 60000;

      const r1 = checkRateLimitSync({ key, limit, windowMs });
      expect(r1.success).toBe(true);
      expect(r1.remaining).toBe(1);

      const r2 = checkRateLimitSync({ key, limit, windowMs });
      expect(r2.success).toBe(true);
      expect(r2.remaining).toBe(0);

      const r3 = checkRateLimitSync({ key, limit, windowMs });
      expect(r3.success).toBe(false);
      expect(r3.remaining).toBe(0);
    });

    it("resets rate limit when manually invoked", async () => {
      const key = "test-reset-key";
      await checkRateLimit({ key, limit: 1, windowMs: 60000 });
      const blocked = await checkRateLimit({ key, limit: 1, windowMs: 60000 });
      expect(blocked.success).toBe(false);

      await resetRateLimit(key);
      const retry = await checkRateLimit({ key, limit: 1, windowMs: 60000 });
      expect(retry.success).toBe(true);
    });
  });

  describe("2. Trusted Proxy Headers & Anti-Spoofing IP Verification", () => {
    it("validates valid IPv4 and IPv6 strings and rejects malformed values", () => {
      expect(isValidIp("203.0.113.195")).toBe(true);
      expect(isValidIp("127.0.0.1")).toBe(true);
      expect(isValidIp("::1")).toBe(true);
      expect(isValidIp("2001:db8::1")).toBe(true);

      // Rejections
      expect(isValidIp("999.999.999.999")).toBe(false);
      expect(isValidIp("not-an-ip")).toBe(false);
      expect(isValidIp("<script>alert(1)</script>")).toBe(false);
      expect(isValidIp("")).toBe(false);
      expect(isValidIp(null)).toBe(false);
    });

    it("PREVENTS IP SPOOFING: x-vercel-forwarded-for overrides client-supplied x-forwarded-for", () => {
      // Attacker attempts to spoof 1.1.1.1 by injecting x-forwarded-for
      const req = new Request("https://partsly.in/api/test", {
        headers: {
          "x-forwarded-for": "1.1.1.1",
          "x-vercel-forwarded-for": "203.0.113.195",
        },
      });
      // MUST use the Vercel edge-authenticated IP, NOT the attacker's header
      expect(getClientIp(req)).toBe("203.0.113.195");
    });

    it("PREVENTS IP SPOOFING: cf-connecting-ip overrides client-supplied x-forwarded-for", () => {
      const req = new Request("https://partsly.in/api/test", {
        headers: {
          "x-forwarded-for": "10.0.0.1",
          "cf-connecting-ip": "198.51.100.55",
        },
      });
      expect(getClientIp(req)).toBe("198.51.100.55");
    });

    it("extracts real IP from x-real-ip when edge platform headers are absent", () => {
      const req = new Request("https://partsly.in/api/test", {
        headers: { "x-real-ip": "198.51.100.42" },
      });
      expect(getClientIp(req)).toBe("198.51.100.42");
    });

    it("extracts the trusted rightmost proxy hop from x-forwarded-for chains", () => {
      // In a proxy chain "spoofed_client_ip, intermediate_proxy, edge_client_ip",
      // the rightmost IP was appended by the trusted edge proxy
      const reqWithChain = new Request("https://partsly.in/api/test", {
        headers: { "x-forwarded-for": "10.0.0.1, 172.16.0.2, 203.0.113.88" },
      });
      expect(getClientIp(reqWithChain)).toBe("203.0.113.88");
    });

    it("falls back to 127.0.0.1 safely when no headers are present", () => {
      const reqWithoutHeaders = new Request("https://partsly.in/api/test");
      expect(getClientIp(reqWithoutHeaders)).toBe("127.0.0.1");
    });
  });

  describe("3. HTTP 429 Protocol Compliance", () => {
    it("generates a compliant HTTP 429 response with Retry-After header", async () => {
      const response = createRateLimitResponse(15000, "Too many login attempts.");
      expect(response.status).toBe(429);
      expect(response.headers.get("Retry-After")).toBe("15");

      const body = await response.json();
      expect(body.success).toBe(false);
      expect(body.error).toBe("TOO_MANY_REQUESTS");
      expect(body.retryAfterSeconds).toBe(15);
      expect(body.message).toBe("Too many login attempts.");
    });
  });

  describe("4. Production Fail-Closed Protection & Redis Outage Failure Modes", () => {
    const originalEnv = process.env.NODE_ENV;

    afterEach(() => {
      (process.env as any).NODE_ENV = originalEnv;
      resetRedisClientForTesting(null);
    });

    it("FAILS CLOSED in production when Upstash Redis credentials are missing", async () => {
      (process.env as any).NODE_ENV = "production";
      delete process.env.UPSTASH_REDIS_REST_URL;
      delete process.env.UPSTASH_REDIS_REST_TOKEN;
      delete process.env.KV_REST_API_URL;
      delete process.env.KV_REST_API_TOKEN;
      resetRedisClientForTesting(null);

      const res = await checkRateLimit({ key: "prod-missing-creds", limit: 5, windowMs: 60000 });
      expect(res.allowed).toBe(false);
      expect(res.success).toBe(false);
      expect(res.source).toBe("redis");
      expect(res.error).toContain("service unconfigured");
    });

    it("FAILS CLOSED in production when Redis throws connection timeout", async () => {
      (process.env as any).NODE_ENV = "production";

      const mockTimeoutRedis = {
        eval: vi.fn().mockRejectedValue(new Error("Connection timed out after 3000ms (ETIMEDOUT)")),
        evalsha: vi.fn().mockRejectedValue(new Error("Connection timed out after 3000ms (ETIMEDOUT)")),
      } as any;
      resetRedisClientForTesting(mockTimeoutRedis);

      const res = await checkRateLimit({ key: "prod-timeout", limit: 5, windowMs: 60000 });
      expect(res.allowed).toBe(false);
      expect(res.success).toBe(false);
      expect(res.source).toBe("redis");
      expect(res.error).toContain("service temporarily unavailable");
    });

    it("FAILS CLOSED in production when Redis authentication fails (401 Unauthorized)", async () => {
      (process.env as any).NODE_ENV = "production";

      const mockAuthFailRedis = {
        eval: vi.fn().mockRejectedValue(new Error("Upstash REST API: 401 Unauthorized - Invalid token")),
        evalsha: vi.fn().mockRejectedValue(new Error("Upstash REST API: 401 Unauthorized - Invalid token")),
      } as any;
      resetRedisClientForTesting(mockAuthFailRedis);

      const res = await checkRateLimit({ key: "prod-auth-fail", limit: 5, windowMs: 60000 });
      expect(res.allowed).toBe(false);
      expect(res.success).toBe(false);
      expect(res.source).toBe("redis");
      expect(res.error).toContain("service temporarily unavailable");
    });

    it("recovers successfully when Redis connection is restored", async () => {
      (process.env as any).NODE_ENV = "production";

      // First call fails with outage
      const mockOutage = {
        eval: vi.fn().mockRejectedValue(new Error("ECONNREFUSED")),
        evalsha: vi.fn().mockRejectedValue(new Error("ECONNREFUSED")),
      } as any;
      resetRedisClientForTesting(mockOutage);

      const failedRes = await checkRateLimit({ key: "prod-recover", limit: 5, windowMs: 60000 });
      expect(failedRes.allowed).toBe(false);

      // Redis recovers: mock successful Upstash sliding window response [allowed (1), remaining (4), resetTimestamp]
      const mockRecovered = {
        eval: vi.fn().mockResolvedValue([1, 4, Date.now() + 60000]),
        evalsha: vi.fn().mockResolvedValue([1, 4, Date.now() + 60000]),
      } as any;
      resetRedisClientForTesting(mockRecovered);

      const recoveredRes = await checkRateLimit({ key: "prod-recover", limit: 5, windowMs: 60000 });
      expect(recoveredRes.allowed).toBe(true);
      expect(recoveredRes.remaining).toBeGreaterThan(0);
      expect(recoveredRes.source).toBe("redis");
    });

    it("permits local in-memory fallback ONLY in non-production environments", async () => {
      (process.env as any).NODE_ENV = "development";
      resetRedisClientForTesting(null);

      const res = await checkRateLimit({ key: "dev-fallback", limit: 3, windowMs: 60000 });
      expect(res.allowed).toBe(true);
      expect(res.source).toBe("memory");
    });
  });
});
