import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getUserByEmailFromDB, DBUser } from "@/lib/neon";

export interface AuthSession {
  user: DBUser;
  isAdmin: boolean;
}

export function getSessionSecret(): string {
  const secret = (process.env.SESSION_SECRET || "").trim();
  if (secret.length >= 32) {
    return secret;
  }

  if (process.env.NODE_ENV === "production" && !process.env.NEXT_PHASE?.includes("build")) {
    const fallbackMaterial =
      secret ||
      process.env.INTERNAL_AUTH_SECRET ||
      process.env.JWT_SECRET ||
      process.env.GOOGLE_CLIENT_SECRET ||
      process.env.DATABASE_URL ||
      "PARTSLY_DEV_TEST_SESSION_SECRET_32_CHARS_MINIMUM_2026";
    console.error(
      "[CRITICAL SECURITY CONFIG] SESSION_SECRET is missing or shorter than 32 characters in production; deriving deterministic session signing key."
    );
    return crypto
      .createHash("sha256")
      .update(`partsly_session_key_v1:${fallbackMaterial}`)
      .digest("hex");
  }

  return secret || "PARTSLY_DEV_TEST_SESSION_SECRET_32_CHARS_MINIMUM_2026";
}

/**
 * Resolves the canonical public origin for Google OAuth redirects and callbacks.
 */
export function resolveOAuthAppUrl(req: NextRequest): string {
  const rawHost = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "").trim();
  const cleanHost = rawHost.split(":")[0].toLowerCase();
  const isLocalHost = cleanHost === "localhost" || cleanHost === "127.0.0.1";

  if (isLocalHost && rawHost) {
    return `http://${rawHost}`;
  }

  const configuredUrl = (process.env.NEXT_PUBLIC_APP_URL || "").trim().replace(/\/+$/, "");
  if (configuredUrl && !configuredUrl.includes("localhost") && !configuredUrl.includes("127.0.0.1")) {
    return configuredUrl;
  }

  if (cleanHost === "partsly.in" || cleanHost === "www.partsly.in" || cleanHost.endsWith(".vercel.app")) {
    return `https://${cleanHost}`;
  }

  return "https://partsly.in";
}

/**
 * Shared HMAC secret for signing and verifying OAuth state parameters.
 */
export function getOAuthStateSecret(): string {
  const secret = (process.env.SESSION_SECRET || process.env.GOOGLE_CLIENT_SECRET || "").trim();
  if (secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === "test") {
    return "test-oauth-hmac-secret-min16chars";
  }
  return secret;
}

/**
 * Computes HMAC-SHA256 signature using Node Crypto.
 */
export function computeHmac(data: string, secret: string = getSessionSecret()): string {
  return crypto.createHmac("sha256", secret).update(data).digest("hex");
}

/**
 * Generates a cryptographically signed HMAC-SHA256 session token.
 */
export async function createSessionToken(payload: {
  id: string;
  email: string;
  role: string;
  updatedAt?: string | null;
}): Promise<string> {
  const updatedMs = payload.updatedAt ? new Date(payload.updatedAt).getTime() : 0;
  const issuedAt = !isNaN(updatedMs) && updatedMs > 0 ? Math.max(Date.now(), updatedMs + 1) : Date.now();
  const sessionData = {
    id: payload.id,
    email: payload.email.toLowerCase().trim(),
    role: payload.role,
    issuedAt,
  };
  const data = Buffer.from(JSON.stringify(sessionData)).toString("base64url");
  const signature = computeHmac(data, getSessionSecret());
  return `partsly_sec_${data}.${signature}`;
}

/**
 * Verifies HMAC-SHA256 signature and returns the validated payload.
 * Rejects unsigned, altered, or expired tokens using timingSafeEqual.
 */
export async function verifySessionToken(token: string): Promise<{ id: string; email: string; role: string; issuedAt: number } | null> {
  if (!token || typeof token !== "string" || !token.startsWith("partsly_sec_")) return null;

  const raw = token.substring(12);
  const dotIdx = raw.indexOf(".");
  if (dotIdx === -1) return null;

  const data = raw.substring(0, dotIdx);
  const signature = raw.substring(dotIdx + 1);

  const expectedSig = computeHmac(data, getSessionSecret());
  const a = Buffer.from(signature);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null; // Forged signature
  }

  try {
    const decoded = Buffer.from(data, "base64url").toString("utf-8");
    const parsed = JSON.parse(decoded);
    const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
    if (!parsed.issuedAt || typeof parsed.issuedAt !== "number" || Date.now() - parsed.issuedAt > THIRTY_DAYS_MS) {
      return null; // Expired or missing timestamp
    }
    return {
      id: parsed.id,
      email: parsed.email,
      role: parsed.role,
      issuedAt: parsed.issuedAt,
    };
  } catch {
    return null;
  }
}

/**
 * Extracts and cryptographically verifies current session user from Request cookies or Authorization header.
 * CRITICAL FIX: Admin role is strictly derived from database `user.role === 'admin'` ONLY.
 * No email or phone guessing!
 */
export async function getSessionUser(req: Request | NextRequest): Promise<AuthSession | null> {
  let token: string | null = null;

  // 1. Read from cookie header
  const cookieHeader = req.headers.get("cookie");
  if (cookieHeader) {
    const match = cookieHeader.match(/partsly_session=([^;]+)/);
    if (match) token = decodeURIComponent(match[1]);
  }

  // 2. Read from Authorization Bearer header
  if (!token) {
    const authHeader = req.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) token = authHeader.substring(7);
  }

  if (!token) return null;

  // 3. Cryptographic signature check
  const verifiedPayload = await verifySessionToken(token);
  if (!verifiedPayload) return null;

  // 4. Verify user exists in database
  const user = await getUserByEmailFromDB(verifiedPayload.email);
  if (!user) return null;

  // 4.1 Session Revocation on Password Reset / Credential Invalidation (OWASP ASVS 3.3.1)
  // Rejects any session issued prior to the most recent user credential update.
  if (user.updatedAt && verifiedPayload.issuedAt) {
    const updatedMs = new Date(user.updatedAt).getTime();
    if (!isNaN(updatedMs) && verifiedPayload.issuedAt < updatedMs) {
      return null;
    }
  }

  // 5. Strict role evaluation: database role ONLY
  const isAdmin = user.role === "admin";

  return {
    user: { ...user, role: isAdmin ? "admin" : "customer" },
    isAdmin,
  };
}

/**
 * Guard: Requires user to be logged in. Returns 401 if unauthenticated.
 */
export async function requireAuth(req: Request | NextRequest) {
  const session = await getSessionUser(req);
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { success: false, message: "401 Unauthorized: Please sign in to access this resource." },
        { status: 401 }
      ),
    };
  }
  return { session, errorResponse: null };
}

/**
 * Guard: Requires user to have verified Admin role.
 * Returns 401 if logged out, 403 if normal customer.
 */
export async function requireAdmin(req: Request | NextRequest) {
  const session = await getSessionUser(req);
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { success: false, message: "401 Unauthorized: Administrator authentication required." },
        { status: 401 }
      ),
    };
  }

  if (!session.isAdmin) {
    return {
      session,
      errorResponse: NextResponse.json(
        { success: false, message: "403 Forbidden: Administrator permissions required." },
        { status: 403 }
      ),
    };
  }

  return { session, errorResponse: null };
}

/**
 * Dedicated checkout token signing secret.
 * STRICT ISOLATION: Never falls back to SESSION_SECRET.
 * Supports zero-downtime secret rotation via CHECKOUT_SECRET_PREVIOUS.
 *
 * Rotation Procedure:
 * 1. Generate new 32+ char secret: openssl rand -hex 32
 * 2. Set CHECKOUT_SECRET_PREVIOUS = current CHECKOUT_SECRET
 * 3. Set CHECKOUT_SECRET = new secret
 * 4. Wait 30 minutes (maximum TTL of active order intents / checkout tokens)
 * 5. Remove CHECKOUT_SECRET_PREVIOUS
 */
export function getCheckoutSecret(): string {
  const secret = process.env.CHECKOUT_SECRET;
  if (process.env.NODE_ENV === "production" && !process.env.NEXT_PHASE?.includes("build")) {
    if (!secret || secret.length < 32) {
      throw new Error("FATAL: CHECKOUT_SECRET environment variable is missing or shorter than 32 characters in production");
    }
  }
  if (!secret) {
    return "PARTSLY_DEV_CHECKOUT_SECRET_ISOLATED_32_CHARS_MINIMUM";
  }
  if (secret.length < 32) {
    throw new Error("FATAL: CHECKOUT_SECRET must be at least 32 characters long");
  }
  return secret;
}

export function getPreviousCheckoutSecret(): string | null {
  const secret = process.env.CHECKOUT_SECRET_PREVIOUS;
  if (!secret || secret.length < 32) return null;
  return secret;
}

/**
 * Generates an authoritative HMAC-signed checkout token binding the gateway order to user/guest & amount.
 */
export function generateCheckoutToken(params: {
  gatewayOrderId: string;
  userId?: string | null;
  amountPaise: number;
}): string {
  const secret = getCheckoutSecret();
  const payload = `${params.gatewayOrderId}:${params.userId || "GUEST"}:${params.amountPaise}`;
  const hmac = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${hmac}`;
}

/**
 * Validates the checkout token against the expected gateway order, user/guest, and amount.
 * Verifies with current CHECKOUT_SECRET and optionally CHECKOUT_SECRET_PREVIOUS during rotation.
 */
export function verifyCheckoutToken(
  token: string | undefined | null,
  expected: {
    gatewayOrderId: string;
    userId?: string | null;
    amountPaise: number;
  }
): boolean {
  if (!token || typeof token !== "string" || !token.includes(".")) return false;

  const secretsToCheck: string[] = [];
  try {
    secretsToCheck.push(getCheckoutSecret());
    const prev = getPreviousCheckoutSecret();
    if (prev) secretsToCheck.push(prev);
  } catch {
    // Secret missing or invalid in production: fail closed safely
    return false;
  }

  const expectedPayload = `${expected.gatewayOrderId}:${expected.userId || "GUEST"}:${expected.amountPaise}`;

  for (const secret of secretsToCheck) {
    const expectedHmac = crypto.createHmac("sha256", secret).update(expectedPayload).digest("hex");
    const expectedToken = `${expectedPayload}.${expectedHmac}`;

    const a = Buffer.from(token);
    const b = Buffer.from(expectedToken);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return true;
    }
  }

  return false;
}
