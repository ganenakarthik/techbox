import { NextRequest, NextResponse } from "next/server";
import { getUserByEmailFromDB, DBUser } from "@/lib/neon";
import { isSoleAdminIdentifier } from "@/lib/security";

export interface AuthSession {
  user: DBUser;
  isAdmin: boolean;
}

const SESSION_SECRET = process.env.SESSION_SECRET || "PARTSLY_AUTH_HMAC_SESSION_SECRET_2026_";

/**
 * Computes HMAC-SHA256 signature using standard Web Crypto API.
 */
export async function computeHmac(data: string, secret: string = SESSION_SECRET): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
  const sigBuffer = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return Array.from(new Uint8Array(sigBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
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
  const signature = await computeHmac(data, SESSION_SECRET);
  return `partsly_sec_${data}.${signature}`;
}

/**
 * Verifies HMAC-SHA256 signature and returns the validated payload.
 * Rejects unsigned, altered, or expired tokens.
 */
export async function verifySessionToken(token: string): Promise<{ id: string; email: string; role: string } | null> {
  if (!token || typeof token !== "string") return null;

  if (token.startsWith("partsly_sec_")) {
    const raw = token.substring(12);
    const dotIdx = raw.indexOf(".");
    if (dotIdx === -1) return null;

    const data = raw.substring(0, dotIdx);
    const signature = raw.substring(dotIdx + 1);

    const expectedSig = await computeHmac(data, SESSION_SECRET);
    if (signature !== expectedSig) {
      // Signature mismatch - forged token!
      return null;
    }

    try {
      const decoded = Buffer.from(data, "base64url").toString("utf-8");
      const parsed = JSON.parse(decoded);
      const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
      if (parsed.issuedAt && Date.now() - parsed.issuedAt > SEVEN_DAYS_MS) {
        return null; // Expired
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

  // Any non-HMAC token format is rejected
  return null;
}

/**
 * Extracts and cryptographically verifies current session user from Request cookies or Authorization header.
 */
export async function getSessionUser(req: Request | NextRequest): Promise<AuthSession | null> {
  let token: string | null = null;

  // 1. Read from cookie header
  const cookieHeader = req.headers.get("cookie");
  if (cookieHeader) {
    const match = cookieHeader.match(/partsly_session=([^;]+)/);
    if (match) {
      token = decodeURIComponent(match[1]);
    }
  }

  // 2. Read from Authorization Bearer header
  if (!token) {
    const authHeader = req.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }
  }

  if (!token) {
    return null;
  }

  // 3. Cryptographic signature verification
  const verifiedPayload = await verifySessionToken(token);
  if (!verifiedPayload) {
    return null;
  }

  // 4. Verify user exists in database
  const user = await getUserByEmailFromDB(verifiedPayload.email);
  if (!user) {
    return null;
  }

  // 5. Strict role evaluation: database role takes precedence, with admin env check
  const isAdmin = user.role === "admin" || isSoleAdminIdentifier(user.email) || isSoleAdminIdentifier(user.phone);

  return {
    user: {
      ...user,
      role: isAdmin ? "admin" : "customer",
    },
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
 * ZERO reliance on query parameters (?adminEmail=) or spoofed headers.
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
