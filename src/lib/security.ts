import crypto, { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt) as (
  pw: string,
  salt: Buffer,
  len: number,
  opts: { N: number; r: number; p: number; maxmem: number }
) => Promise<Buffer>;

// Memory-hard scrypt parameters (OWASP Recommended: N=32768, r=8, p=1, maxmem=64MB)
const SCRYPT_N = 32768;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_MAXMEM = 64 * 1024 * 1024;

export type SecurityEventType =
  | "AUTH_LOGIN_SUCCESS"
  | "AUTH_LOGIN_FAILED"
  | "AUTH_SIGNUP"
  | "ADMIN_ACCESS_ATTEMPT"
  | "XSS_BLOCKED"
  | "ORDER_STATUS_MUTATION"
  | "RATE_LIMIT_EXCEEDED"
  | "ORDER_CANCELLED"
  | "IDOR_ATTEMPT_BLOCKED"
  | "PRICE_TAMPERING_ATTEMPT"
  | "PROMPT_INJECTION_BLOCKED"
  | "WEBHOOK_SIGNATURE_FORGERY"
  | "WEBHOOK_PAYMENT_CAPTURED"
  | "WEBHOOK_PAYMENT_FAILED"
  | "WEBHOOK_PAYMENT_MISMATCH"
  | "ORDER_INTENT_EXPIRED"
  | "GUEST_CHECKOUT_HIJACK_ATTEMPT"
  | "GATEWAY_VERIFICATION_NON_200"
  | "GATEWAY_VERIFICATION_NETWORK_ERROR"
  | "AUTH_PASSWORD_RESET_REQUESTED"
  | "AUTH_PASSWORD_RESET_SUCCESS"
  | "AUTH_PASSWORD_RESET_FAILED"
  | "AUTH_EMAIL_VERIFIED"
  | "AUTH_EMAIL_VERIFY_FAILED";

export interface SecurityEventInput {
  eventType: SecurityEventType;
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  actorEmail?: string | null;
  actorId?: string | null;
  targetUserId?: string | null;
  ip?: string | null;
  details: string;
  metadata?: Record<string, any>;
  correlationId?: string | null;
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  eventType: SecurityEventType;
  email: string;
  details: string;
  ip: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  actorEmail?: string | null;
  actorId?: string | null;
  targetUserId?: string | null;
  correlationId?: string | null;
  metadata?: Record<string, any>;
  createdAt?: string;
  durable: boolean;
}

export function isCriticalSecurityEvent(eventType: string): boolean {
  return [
    "WEBHOOK_SIGNATURE_FORGERY",
    "PRICE_TAMPERING_ATTEMPT",
    "IDOR_ATTEMPT_BLOCKED",
    "ADMIN_ACCESS_ATTEMPT",
    "GUEST_CHECKOUT_HIJACK_ATTEMPT",
    "ORDER_STATUS_MUTATION",
  ].includes(eventType);
}

// In-memory security event ledger
export const securityLogsLedger: SecurityLog[] = [];

/**
 * Record a security or audit event asynchronously.
 * Persists to PostgreSQL security_logs table with bounded timeout and updates in-memory ledger.
 * Returns standard Promise<SecurityLog> with explicit durable flag.
 */
export async function recordSecurityEvent(input: SecurityEventInput): Promise<SecurityLog> {
  const id = `SEC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
  const timestamp = new Date().toISOString();
  const severity = input.severity || "LOW";
  const email = (input.actorEmail || "").trim().toLowerCase();

  const log: SecurityLog = {
    id,
    timestamp,
    eventType: input.eventType,
    email: email || "system",
    details: input.details || "",
    ip: input.ip || "127.0.0.1",
    severity,
    actorEmail: input.actorEmail || null,
    actorId: input.actorId || null,
    targetUserId: input.targetUserId || null,
    correlationId: input.correlationId || null,
    metadata: input.metadata || {},
    createdAt: timestamp,
    durable: false, // will be marked true only if PostgreSQL write succeeds
  };

  // Immediate in-memory fallback ledger tracking
  if (!securityLogsLedger.some((l) => l.id === log.id)) {
    securityLogsLedger.unshift(log);
    if (securityLogsLedger.length > 500) securityLogsLedger.pop();
  }

  try {
    // Dynamic import to isolate from test mock harnesses
    const neon = await import("./neon");
    if (typeof neon.insertSecurityLogToDB === "function") {
      // 5-second bounded database write timeout
      const insertPromise = neon.insertSecurityLogToDB({
        ...input,
        actorEmail: email || null,
      });

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Security log database write timed out (5000ms)")), 5000)
      );

      const persisted = await Promise.race([insertPromise, timeoutPromise]);
      if (persisted && persisted.id) {
        log.id = persisted.id;
        log.durable = Boolean(persisted.durable);
      }
    }
  } catch (err: any) {
    log.durable = false;
    if (log.severity === "CRITICAL" || isCriticalSecurityEvent(log.eventType)) {
      console.error("[CRITICAL SECURITY AUDIT WRITE FAILED]", {
        eventType: log.eventType,
        id: log.id,
        error: err?.message || err,
      });
    } else {
      console.warn("[SECURITY AUDIT TELEMETRY WRITE FAILED]", err?.message || err);
    }
  }

  return log;
}

/**
 * XSS prevention: Sanitize untrusted input strings
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}

/**
 * Cryptographic Password Hashing using Node scrypt with unique per-user 16-byte random salt.
 * Stored format: scrypt$N$r$p$salt_b64$hash_b64
 */
export async function hashPassword(password: string): Promise<string> {
  if (!password || typeof password !== "string") {
    throw new Error("Password must be a non-empty string");
  }
  const salt = randomBytes(16);
  const dk = await scryptAsync(password, salt, 64, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: SCRYPT_MAXMEM,
  });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString("base64")}$${dk.toString("base64")}`;
}

/**
 * Verify plaintext password against modular scrypt hash.
 * Constant-time comparison using timingSafeEqual to prevent side-channel timing attacks.
 */
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  if (!password || !storedHash || typeof storedHash !== "string") return false;
  if (!storedHash.startsWith("scrypt$")) return false;

  const parts = storedHash.split("$");
  if (parts.length !== 6) return false;

  const [alg, nStr, rStr, pStr, saltB64, hashB64] = parts;
  if (alg !== "scrypt") return false;

  try {
    const expected = Buffer.from(hashB64, "base64");
    const salt = Buffer.from(saltB64, "base64");
    const dk = await scryptAsync(password, salt, expected.length, {
      N: Number(nStr),
      r: Number(rStr),
      p: Number(pStr),
      maxmem: SCRYPT_MAXMEM,
    });

    return dk.length === expected.length && timingSafeEqual(dk, expected);
  } catch {
    return false;
  }
}

// Re-export consolidated bypass signing functions
export { createSignedBypassToken, verifySignedBypassToken } from "./bypass";
