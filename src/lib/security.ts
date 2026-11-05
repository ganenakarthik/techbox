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

export interface SecurityLog {
  id: string;
  timestamp: string;
  eventType:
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
    | "WEBHOOK_PAYMENT_MISMATCH";
  email: string;
  details: string;
  ip: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
}

// In-memory security event ledger
export const securityLogsLedger: SecurityLog[] = [];

/**
 * Record a security or audit event
 */
export function recordSecurityEvent(
  eventType: SecurityLog["eventType"],
  email: string,
  details: string,
  severity: SecurityLog["severity"] = "LOW",
  ip = "127.0.0.1"
) {
  const log: SecurityLog = {
    id: `SEC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    timestamp: new Date().toISOString(),
    eventType,
    email: email.trim().toLowerCase(),
    details,
    ip,
    severity,
  };
  securityLogsLedger.unshift(log);
  if (securityLogsLedger.length > 500) securityLogsLedger.pop();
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

const BYPASS_SECRET = process.env.BYPASS_SECRET || "PARTSLY_DEV_BYPASS_TOKEN_SECRET_32_CHARS";

export async function createSignedBypassToken(): Promise<string> {
  const timestampHex = Date.now().toString(16);
  const sig = crypto.createHmac("sha256", BYPASS_SECRET).update(timestampHex).digest("hex");
  return `${timestampHex}.${sig}`;
}

export async function verifySignedBypassToken(token?: string | null): Promise<boolean> {
  if (!token || typeof token !== "string" || !token.includes(".")) return false;
  const [timestampHex, sig] = token.split(".");
  if (!timestampHex || !sig || sig.length !== 64) return false;
  const expected = crypto.createHmac("sha256", BYPASS_SECRET).update(timestampHex).digest("hex");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
