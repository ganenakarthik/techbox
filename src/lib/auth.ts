import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getUserByEmailFromDB, DBUser } from "@/lib/neon";

export interface AuthSession {
  user: DBUser;
  isAdmin: boolean;
}

export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (process.env.NODE_ENV === "production" && !process.env.NEXT_PHASE?.includes("build")) {
    if (!secret || secret.length < 32) {
      throw new Error("FATAL: SESSION_SECRET environment variable is missing or shorter than 32 characters in production");
    }
  }
  return secret || "PARTSLY_DEV_TEST_SESSION_SECRET_32_CHARS_MINIMUM_2026";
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
export async function createSessionToken(payload: { id: string; email: string; role: string }): Promise<string> {
  const sessionData = {
    id: payload.id,
    email: payload.email.toLowerCase().trim(),
    role: payload.role,
    issuedAt: Date.now(),
  };
  const data = Buffer.from(JSON.stringify(sessionData)).toString("base64url");
  const signature = computeHmac(data, getSessionSecret());
  return `partsly_sec_${data}.${signature}`;
}

/**
 * Verifies HMAC-SHA256 signature and returns the validated payload.
 * Rejects unsigned, altered, or expired tokens using timingSafeEqual.
 */
export async function verifySessionToken(token: string): Promise<{ id: string; email: string; role: string } | null> {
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
 * Generates an authoritative HMAC-signed checkout token binding the gateway order to user/guest & amount.
 */
export function generateCheckoutToken(params: {
  gatewayOrderId: string;
  userId?: string | null;
  amountPaise: number;
}): string {
  const secret = getSessionSecret();
  const payload = `${params.gatewayOrderId}:${params.userId || "GUEST"}:${params.amountPaise}`;
  const hmac = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${hmac}`;
}

/**
 * Validates the checkout token against the expected gateway order, user/guest, and amount.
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
  const secret = getSessionSecret();
  const expectedPayload = `${expected.gatewayOrderId}:${expected.userId || "GUEST"}:${expected.amountPaise}`;
  const expectedHmac = crypto.createHmac("sha256", secret).update(expectedPayload).digest("hex");
  const expectedToken = `${expectedPayload}.${expectedHmac}`;

  const a = Buffer.from(token);
  const b = Buffer.from(expectedToken);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
