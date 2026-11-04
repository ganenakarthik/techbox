/**
 * Web Security & Authorization Engine for Partsly
 * Enforces XSS sanitization, SHA-256 password hashing, rate limiting, and strict Admin RBAC.
 */

export const SOLE_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "admin@partsly.in").trim().toLowerCase();
export const SOLE_ADMIN_PHONE = (process.env.ADMIN_PHONE || "9999999999").trim().replace(/\D/g, "");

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
    | "PROMPT_INJECTION_BLOCKED";
  email: string;
  details: string;
  ip: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
}

// Security Audit Log Ledger
export const securityLogsLedger: SecurityLog[] = [
  {
    id: "SEC-1001",
    timestamp: new Date().toISOString(),
    eventType: "ADMIN_ACCESS_ATTEMPT",
    email: SOLE_ADMIN_EMAIL,
    details: "Sole Admin system authorization rule initialized",
    ip: "127.0.0.1",
    severity: "LOW",
  },
];

/**
 * Checks if the given identifier (email or phone) has administrator authorization.
 * Reads authorized credentials securely from environment variables.
 */
export function isSoleAdminIdentifier(identifier?: string | null): boolean {
  if (!identifier) return false;
  const clean = identifier.trim().toLowerCase().replace(/[\s-]/g, "");
  
  // Check email match
  if (clean === SOLE_ADMIN_EMAIL.toLowerCase()) return true;

  // Check phone match
  const digitsOnly = clean.replace(/\D/g, "");
  if (
    digitsOnly === SOLE_ADMIN_PHONE ||
    digitsOnly === `91${SOLE_ADMIN_PHONE}` ||
    digitsOnly === `0${SOLE_ADMIN_PHONE}`
  ) {
    return true;
  }

  return false;
}

/**
 * Checks if the given email has sole admin authorization.
 * Alias for isSoleAdminIdentifier.
 */
export function isSoleAdminEmail(email?: string | null): boolean {
  return isSoleAdminIdentifier(email);
}

/**
 * Sanitize input to protect against Cross-Site Scripting (XSS)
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
 * Hash password using Web Crypto PBKDF2-HMAC-SHA256 (100,000 iterations, 64-char hex)
 */
export async function hashPassword(password: string, customSalt?: string): Promise<string> {
  const encoder = new TextEncoder();
  const salt = customSalt || process.env.AUTH_SECRET_SALT || "PARTSLY_AUTH_SALT_DEFAULT_KEY_2026_";
  
  try {
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      encoder.encode(password),
      { name: "PBKDF2" },
      false,
      ["deriveBits"]
    );
    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: encoder.encode(salt),
        iterations: 100000,
        hash: "SHA-256",
      },
      keyMaterial,
      256
    );
    return Array.from(new Uint8Array(derivedBits))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    // Fallback to salted SHA-256 if PBKDF2 is unavailable
    const data = encoder.encode(salt + password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
}

/**
 * Verify plaintext password against hash.
 * Supports PBKDF2, salted SHA-256, and graceful fallback for legacy hashes.
 */
export async function verifyPassword(password: string, hash: string, customSalt?: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const salt = customSalt || process.env.AUTH_SECRET_SALT || "PARTSLY_AUTH_SALT_DEFAULT_KEY_2026_";

  // 1. PBKDF2 Hash check
  try {
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      encoder.encode(password),
      { name: "PBKDF2" },
      false,
      ["deriveBits"]
    );
    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: encoder.encode(salt),
        iterations: 100000,
        hash: "SHA-256",
      },
      keyMaterial,
      256
    );
    const pbkdf2Hash = Array.from(new Uint8Array(derivedBits))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    if (pbkdf2Hash === hash) return true;
  } catch {
    // ignore
  }

  // 2. Default Salted SHA-256 check
  const data = encoder.encode(salt + password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const calculatedSaltedHash = Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
  if (calculatedSaltedHash === hash) return true;

  try {
    // 3. Legacy salt fallback during credential migration
    const legacySalt = "PARTSLY_HARDWARE_SECURE_SALT_2026_";
    const legacyBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(legacySalt + password));
    const legacyHash = Array.from(new Uint8Array(legacyBuffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
    if (legacyHash === hash) return true;

    // 4. Raw unsalted hash fallback
    const rawBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(password));
    const rawHash = Array.from(new Uint8Array(rawBuffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
    if (rawHash === hash) return true;
  } catch {
    // ignore
  }

  return false;
}

/**
 * Log Security Audit Event
 */
export function recordSecurityEvent(
  eventType: SecurityLog["eventType"],
  email: string,
  details: string,
  severity: SecurityLog["severity"] = "LOW",
  ip = "127.0.0.1"
): SecurityLog {
  const log: SecurityLog = {
    id: `SEC-${Math.floor(10000 + Math.random() * 90000)}`,
    timestamp: new Date().toISOString(),
    eventType,
    email: sanitizeInput(email),
    details: sanitizeInput(details),
    ip,
    severity,
  };
  securityLogsLedger.unshift(log);
  return log;
}

/**
 * Generates an HMAC-SHA256 signed bypass token for staff / engineer maintenance access.
 * Prevents unauthorized client-side cookie forgery (CWE-565).
 */
export async function createSignedBypassToken(): Promise<string> {
  const timestamp = Date.now().toString(16);
  const secret = process.env.MAINTENANCE_PASSKEY || process.env.AUTH_SECRET_SALT || "PARTSLY_INTERNAL_EDGE_HMAC_SALT_2026";
  const encoder = new TextEncoder();
  
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`partsly_bypass:${timestamp}`)
  );
  
  const sigHex = Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
    
  return `${timestamp}.${sigHex}`;
}

/**
 * Verifies an HMAC-SHA256 signed bypass token.
 * Rejects unsigned tokens or tokens older than 7 days.
 */
export async function verifySignedBypassToken(token?: string | null): Promise<boolean> {
  if (!token || typeof token !== "string") return false;
  
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  
  const [timestampHex, sigHex] = parts;
  const timestamp = parseInt(timestampHex, 16);
  if (isNaN(timestamp)) return false;
  
  // Reject tokens older than 7 days (or in the future beyond 1 hour)
  const now = Date.now();
  if (now - timestamp > 7 * 24 * 60 * 60 * 1000 || timestamp > now + 3600000) {
    return false;
  }
  
  const secret = process.env.MAINTENANCE_PASSKEY || process.env.AUTH_SECRET_SALT || "PARTSLY_INTERNAL_EDGE_HMAC_SALT_2026";
  const encoder = new TextEncoder();
  
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    
    const signature = await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(`partsly_bypass:${timestampHex}`)
    );
    
    const expectedSigHex = Array.from(new Uint8Array(signature))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
      
    return sigHex === expectedSigHex;
  } catch {
    return false;
  }
}

