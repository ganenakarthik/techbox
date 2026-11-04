import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  checkRateLimit,
  getClientIp,
  createRateLimitResponse,
  resetRateLimit,
  clearRateLimitStore,
} from "./rateLimit";

describe("API Rate Limiter & Brute-Force Guard", () => {
  beforeEach(() => {
    clearRateLimitStore();
    vi.useRealTimers();
  });

  it("permits requests within specified limit and tracks remaining", () => {
    const key = "test-user-ip-1";
    const limit = 3;
    const windowMs = 60000;

    const res1 = checkRateLimit({ key, limit, windowMs });
    expect(res1.success).toBe(true);
    expect(res1.remaining).toBe(2);

    const res2 = checkRateLimit({ key, limit, windowMs });
    expect(res2.success).toBe(true);
    expect(res2.remaining).toBe(1);

    const res3 = checkRateLimit({ key, limit, windowMs });
    expect(res3.success).toBe(true);
    expect(res3.remaining).toBe(0);

    // 4th request exceeds limit
    const res4 = checkRateLimit({ key, limit, windowMs });
    expect(res4.success).toBe(false);
    expect(res4.remaining).toBe(0);
    expect(res4.resetMs).toBeGreaterThan(0);
  });

  it("resets rate limit when manually invoked", () => {
    const key = "test-reset-key";
    checkRateLimit({ key, limit: 1, windowMs: 60000 });
    const blocked = checkRateLimit({ key, limit: 1, windowMs: 60000 });
    expect(blocked.success).toBe(false);

    resetRateLimit(key);
    const retry = checkRateLimit({ key, limit: 1, windowMs: 60000 });
    expect(retry.success).toBe(true);
  });

  it("extracts IP correctly from x-forwarded-for and x-real-ip", () => {
    const reqWithForwarded = new Request("https://partsly.in/api/test", {
      headers: { "x-forwarded-for": "203.0.113.195, 70.41.3.18" },
    });
    expect(getClientIp(reqWithForwarded)).toBe("203.0.113.195");

    const reqWithRealIp = new Request("https://partsly.in/api/test", {
      headers: { "x-real-ip": "198.51.100.42" },
    });
    expect(getClientIp(reqWithRealIp)).toBe("198.51.100.42");

    const reqWithoutHeaders = new Request("https://partsly.in/api/test");
    expect(getClientIp(reqWithoutHeaders)).toBe("127.0.0.1");
  });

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
