/**
 * High-Performance Sliding Window API Rate Limiter
 * Guards authentication endpoints against brute-force attacks and prevents order flooding.
 */

interface RateLimitRecord {
  timestamps: number[];
}

// In-memory sliding window bucket store
const rateLimitStore = new Map<string, RateLimitRecord>();

// Periodic prune to prevent unbounded memory growth (cleans every 5 minutes)
const PRUNE_INTERVAL_MS = 5 * 60 * 1000;
let lastPrune = Date.now();

function pruneExpiredEntries(now: number, maxWindowMs: number) {
  if (now - lastPrune < PRUNE_INTERVAL_MS) return;
  lastPrune = now;

  for (const [key, record] of rateLimitStore.entries()) {
    record.timestamps = record.timestamps.filter((ts) => now - ts < maxWindowMs);
    if (record.timestamps.length === 0) {
      rateLimitStore.delete(key);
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
}

/**
 * Checks whether the specified key has exceeded its rate limit.
 */
export function checkRateLimit({ key, limit, windowMs }: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  pruneExpiredEntries(now, windowMs);

  let record = rateLimitStore.get(key);
  if (!record) {
    record = { timestamps: [] };
    rateLimitStore.set(key, record);
  }

  // Filter out timestamps outside the active sliding window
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
  };
}

/**
 * Safely extracts client IP address from standard proxy headers.
 */
export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  const cfConnectingIp = req.headers.get("cf-connecting-ip");
  if (cfConnectingIp) return cfConnectingIp.trim();

  return "127.0.0.1";
}

/**
 * Creates standard HTTP 429 Too Many Requests response with Retry-After header.
 */
export function createRateLimitResponse(resetMsOrResult: number | RateLimitResult, customMessage?: string): Response {
  const resetMs = typeof resetMsOrResult === "number" ? resetMsOrResult : (resetMsOrResult?.resetMs || 60000);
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
 * Helper to reset a key (e.g., in testing or after successful MFA)
 */
export function resetRateLimit(key: string): void {
  rateLimitStore.delete(key);
}

/**
 * Helper to completely clear the store (primarily for unit tests)
 */
export function clearRateLimitStore(): void {
  rateLimitStore.clear();
}
