/**
 * Distributed API Rate Limiter (Upstash Redis + Resilient Local In-Memory Fallback)
 *
 * Implements a distributed sliding-window rate limiter via Upstash Redis REST API.
 * When UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN (or KV_REST_API_*) are set,
 * rate limit state is synchronized across all serverless containers and edge workers.
 *
 * In local development, CI test suites, or during transient network/Redis disconnects,
 * the limiter gracefully and safely falls back to an in-memory sliding window bucket.
 *
 * Prevents IP spoofing via authoritative proxy header precedence:
 *   1. x-vercel-forwarded-for (Vercel edge verified peer)
 *   2. cf-connecting-ip (Cloudflare edge verified peer)
 *   3. x-real-ip (Trusted reverse proxy header)
 *   4. x-forwarded-for (Rightmost trusted proxy hop, validated via IP regex)
 */

import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { recordSecurityEvent } from "@/lib/security";

// ============================================================================
// 1. IP Validation & Proxy Extraction
// ============================================================================

const IPV4_REGEX =
  /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

const IPV6_REGEX =
  /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^([0-9a-fA-F]{1,4}:){1,7}:|^::([0-9a-fA-F]{1,4}:){0,6}[0-9a-fA-F]{1,4}$/;

export function isValidIp(ip?: string | null): boolean {
  if (!ip || typeof ip !== "string") return false;
  const trimmed = ip.trim();
  return IPV4_REGEX.test(trimmed) || IPV6_REGEX.test(trimmed);
}

/**
 * Safely extracts client IP address preventing client-supplied header spoofing.
 * Prioritizes platform-authenticated headers (Vercel, Cloudflare, trusted proxies).
 */
export function getClientIp(req: Request): string {
  // 1. Vercel edge verified client IP (unspoofable on Vercel infrastructure)
  const vercelIp = req.headers.get("x-vercel-forwarded-for");
  if (vercelIp) {
    const candidate = vercelIp.split(",")[0]?.trim();
    if (isValidIp(candidate)) return candidate;
  }

  // 2. Cloudflare edge verified client IP
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) {
    const candidate = cfIp.trim();
    if (isValidIp(candidate)) return candidate;
  }

  // 3. Trusted reverse proxy Real IP
  const realIp = req.headers.get("x-real-ip");
  if (realIp) {
    const candidate = realIp.trim();
    if (isValidIp(candidate)) return candidate;
  }

  // 4. Standard proxy X-Forwarded-For
  // In proxy chains, untrusted clients can inject spoofed IPs at the start of the header.
  // When x-vercel-forwarded-for is missing, inspect the chain and take the rightmost valid IP.
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const ips = forwardedFor.split(",").map((s) => s.trim()).filter(Boolean);
    // Walk from right to left (most recently appended by proxies)
    for (let i = ips.length - 1; i >= 0; i--) {
      if (isValidIp(ips[i])) {
        return ips[i];
      }
    }
  }

  return "127.0.0.1";
}

// ============================================================================
// 2. Upstash Redis Distributed Limiter Setup
// ============================================================================

let redisClient: Redis | null = null;
let redisInitialized = false;

export function isProductionRateLimit(): boolean {
  return process.env.NODE_ENV === "production";
}

export function resetRedisClientForTesting(customClient?: Redis | null): void {
  redisClient = customClient !== undefined ? customClient : null;
  redisInitialized = customClient !== undefined;
  redisLimiterCache.clear();
}

function getRedisClient(): Redis | null {
  if (redisInitialized) return redisClient;
  redisInitialized = true;

  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

  if (url && token) {
    try {
      redisClient = new Redis({ url, token });
    } catch (err) {
      console.warn("[RATE LIMIT] Failed to initialize Upstash Redis client:", err);
      redisClient = null;
    }
  }

  return redisClient;
}

/** Cache of Ratelimit instances keyed by "limit:windowMs" */
const redisLimiterCache = new Map<string, Ratelimit>();

function getRedisLimiter(limit: number, windowMs: number): Ratelimit | null {
  const client = getRedisClient();
  if (!client) return null;

  const cacheKey = `${limit}:${windowMs}`;
  let limiter = redisLimiterCache.get(cacheKey);
  if (!limiter) {
    limiter = new Ratelimit({
      redis: client,
      limiter: Ratelimit.slidingWindow(limit, `${windowMs} ms`),
      analytics: true,
      prefix: "partsly:ratelimit",
    });
    redisLimiterCache.set(cacheKey, limiter);
  }
  return limiter;
}

// ============================================================================
// 3. Resilient In-Memory Sliding Window Store (Fallback & Testing)
// ============================================================================

interface RateLimitRecord {
  timestamps: number[];
}

const inMemoryStore = new Map<string, RateLimitRecord>();

const PRUNE_INTERVAL_MS = 5 * 60 * 1000;
let lastPrune = Date.now();

function pruneExpiredEntries(now: number, maxWindowMs: number) {
  if (now - lastPrune < PRUNE_INTERVAL_MS) return;
  lastPrune = now;

  for (const [key, record] of inMemoryStore.entries()) {
    record.timestamps = record.timestamps.filter((ts) => now - ts < maxWindowMs);
    if (record.timestamps.length === 0) {
      inMemoryStore.delete(key);
    }
  }
}

export interface RateLimitOptions {
  /** Identifier key (e.g., `login:${ip}`, `signup:${ip}`, `orders:${ip}`) */
  key: string;
  /** Maximum number of requests permitted in the window */
  limit: number;
  /** Sliding window duration in milliseconds (e.g., 5 * 60 * 1000 for 5 minutes) */
  windowMs: number;
}

export interface RateLimitResult {
  success: boolean;
  allowed: boolean;
  limit: number;
  remaining: number;
  resetMs: number;
  source: "redis" | "memory";
  error?: string;
}

/**
 * Synchronous in-memory rate check (Used for unit testing and instant synchronous evaluation)
 */
export function checkRateLimitSync({ key, limit, windowMs }: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  pruneExpiredEntries(now, windowMs);

  let record = inMemoryStore.get(key);
  if (!record) {
    record = { timestamps: [] };
    inMemoryStore.set(key, record);
  }

  // Filter out timestamps outside active sliding window
  record.timestamps = record.timestamps.filter((ts) => now - ts < windowMs);

  if (record.timestamps.length >= limit) {
    const oldest = record.timestamps[0];
    const resetMs = Math.max(0, windowMs - (now - oldest));
    return {
      success: false,
      allowed: false,
      limit,
      remaining: 0,
      resetMs,
      source: "memory",
    };
  }

  // Record this request
  record.timestamps.push(now);

  return {
    success: true,
    allowed: true,
    limit,
    remaining: Math.max(0, limit - record.timestamps.length),
    resetMs: windowMs,
    source: "memory",
  };
}

/**
 * Primary Rate Limit Checker:
 * - Uses Upstash Redis distributed sliding window when configured.
 * - In production (NODE_ENV === "production"), enforces FAIL-CLOSED protection:
 *   If Redis is unconfigured, times out, or fails authentication, protected requests
 *   are safely rejected with critical operational telemetry. Silent in-memory fallback
 *   is strictly disabled in production.
 * - In development/testing, falls back gracefully to in-memory sliding window store.
 */
export async function checkRateLimit({ key, limit, windowMs }: RateLimitOptions): Promise<RateLimitResult> {
  const isProd = isProductionRateLimit();
  const limiter = getRedisLimiter(limit, windowMs);

  if (limiter) {
    try {
      const res = await limiter.limit(key);
      const resetMs = Math.max(0, res.reset - Date.now());
      return {
        success: res.success,
        allowed: res.success,
        limit: res.limit,
        remaining: res.remaining,
        resetMs,
        source: "redis",
      };
    } catch (err: any) {
      console.warn(`[RATE LIMIT ERROR] Redis sliding window failed for ${key}:`, err?.message || err);

      if (isProd) {
        await recordSecurityEvent({
          eventType: "RATE_LIMIT_OUTAGE",
          actorEmail: null,
          ip: "127.0.0.1",
          details: `CRITICAL: Distributed rate limiter failure for key '${key}': ${err?.message || String(err)}`,
          severity: "CRITICAL",
        }).catch(() => {});

        return {
          success: false,
          allowed: false,
          limit: 0,
          remaining: 0,
          resetMs: 60000,
          source: "redis",
          error: "Rate limiting service temporarily unavailable.",
        };
      }
    }
  } else if (isProd) {
    // Missing credentials or uninitialized Redis client in production -> FAIL CLOSED
    await recordSecurityEvent({
      eventType: "RATE_LIMIT_CONFIG_ERROR",
      actorEmail: null,
      ip: "127.0.0.1",
      details: "CRITICAL: Upstash Redis rate limiting credentials missing in production environment. Failing closed.",
      severity: "CRITICAL",
    }).catch(() => {});

    return {
      success: false,
      allowed: false,
      limit: 0,
      remaining: 0,
      resetMs: 60000,
      source: "redis",
      error: "Distributed rate limiting service unconfigured.",
    };
  }

  // Development/Testing fallback to local in-memory
  return checkRateLimitSync({ key, limit, windowMs });
}

/**
 * Auth-specific rate limit wrapper:
 * Uses distributed Redis via checkRateLimit(), and if Redis is unconfigured or
 * temporarily unreachable (indicated by `res.error`), falls back to process-local
 * sliding-window rate limiting instead of locking all users out of login/signup.
 */
export async function checkAuthRateLimit(options: RateLimitOptions): Promise<RateLimitResult> {
  const res = await checkRateLimit(options);
  if (!res.success && res.error) {
    console.warn(`[AUTH RATE LIMIT FALLBACK] Using local sliding window for ${options.key}: ${res.error}`);
    return checkRateLimitSync(options);
  }
  return res;
}

/**
 * Creates standard HTTP 429 Too Many Requests response with Retry-After header.
 */
export function createRateLimitResponse(
  resetMsOrResult: number | RateLimitResult,
  customMessage?: string
): Response {
  const resetMs =
    typeof resetMsOrResult === "number" ? resetMsOrResult : resetMsOrResult?.resetMs || 60000;
  const retrySeconds = Math.max(1, Math.ceil(resetMs / 1000));
  return new Response(
    JSON.stringify({
      success: false,
      error: "TOO_MANY_REQUESTS",
      message:
        customMessage ||
        `Rate limit exceeded. Too many requests. Please wait ${retrySeconds} seconds before trying again.`,
      retryAfterSeconds: retrySeconds,
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": retrySeconds.toString(),
      },
    }
  );
}

/**
 * Reset a rate limit key (e.g. after successful login or MFA verification)
 */
export async function resetRateLimit(key: string): Promise<void> {
  inMemoryStore.delete(key);
  const client = getRedisClient();
  if (client) {
    try {
      await client.del(`partsly:ratelimit:${key}`);
    } catch (err) {
      console.warn(`[RATE LIMIT] Failed to delete Redis key partsly:ratelimit:${key}:`, err);
    }
  }
}

/**
 * Reset test store (Used for unit testing)
 */
export function clearRateLimitStore(): void {
  inMemoryStore.clear();
  redisLimiterCache.clear();
}
