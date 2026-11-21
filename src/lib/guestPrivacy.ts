/**
 * Cryptographic Guest Order Privacy & PII Protection Utilities
 *
 * Implements:
 * 1. HMAC-SHA256 signed, time-limited tracking tokens (default 72-hour TTL).
 * 2. Constant-time signature verification preventing token tampering or forging.
 * 3. Systematic PII masking for guest order responses (phone numbers, residential
 *    street addresses, and recipient names are redacted).
 * 4. Ensures authorized logged-in users / admins retain access to full unmasked orders.
 */

import crypto from "crypto";
import { getSessionSecret } from "@/lib/auth";

export interface GuestTrackingPayload {
  orderId: string;
  email: string;
  exp: number; // Unix epoch ms
  iat: number; // Unix epoch ms
}

/**
 * Generates an HMAC-SHA256 signed, time-limited order tracking token.
 * Defaults to 72 hours TTL from generation time.
 */
export function generateGuestTrackingToken(
  orderId: string,
  email: string,
  ttlHours: number = 72
): string {
  const iat = Date.now();
  const exp = iat + ttlHours * 60 * 60 * 1000;
  const payload: GuestTrackingPayload = {
    orderId: orderId.trim(),
    email: email.trim().toLowerCase(),
    exp,
    iat,
  };

  const dataB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const hmac = crypto
    .createHmac("sha256", getSessionSecret())
    .update(`partsly_trk_${dataB64}`)
    .digest("hex");

  return `partsly_trk_${dataB64}.${hmac}`;
}

export interface VerifyTrackingResult {
  valid: boolean;
  expired?: boolean;
  revoked?: boolean;
  reason?: string;
  payload?: GuestTrackingPayload;
}

interface RevocationEntry {
  revokedAt: number;
  reason: string;
}

const revokedTokensStore = new Map<string, RevocationEntry>();

/**
 * Revokes an issued tracking token or all tokens for an order ID.
 */
export function revokeGuestTrackingToken(orderIdOrToken: string, reason = "Explicit token revocation"): void {
  if (!orderIdOrToken) return;
  const key = orderIdOrToken.trim().toLowerCase();
  revokedTokensStore.set(key, {
    revokedAt: Date.now(),
    reason,
  });
}

export function isGuestTokenRevoked(orderIdOrToken: string): boolean {
  if (!orderIdOrToken) return false;
  return revokedTokensStore.has(orderIdOrToken.trim().toLowerCase());
}

export function clearGuestTokenRevocationStore(): void {
  revokedTokensStore.clear();
}

/**
 * Cryptographically verifies tracking token signature and checks expiration.
 * Compares expected order ID and email to prevent cross-order token replay attacks.
 */
export function verifyGuestTrackingToken(
  token: string | null | undefined,
  expectedOrderId: string,
  expectedEmail: string
): VerifyTrackingResult {
  if (!token || typeof token !== "string" || !token.startsWith("partsly_trk_")) {
    return { valid: false, reason: "Missing or malformed tracking token prefix" };
  }

  const dotIdx = token.indexOf(".");
  if (dotIdx === -1) {
    return { valid: false, reason: "Invalid token delimiter" };
  }

  const rawPrefixAndData = token.substring(0, dotIdx);
  const signature = token.substring(dotIdx + 1);

  const expectedHmac = crypto
    .createHmac("sha256", getSessionSecret())
    .update(rawPrefixAndData)
    .digest("hex");

  const a = Buffer.from(signature);
  const b = Buffer.from(expectedHmac);

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, reason: "Cryptographic signature mismatch" };
  }

  try {
    const dataB64 = rawPrefixAndData.substring("partsly_trk_".length);
    const decoded = Buffer.from(dataB64, "base64url").toString("utf-8");
    const payload: GuestTrackingPayload = JSON.parse(decoded);

    if (Date.now() > payload.exp) {
      return { valid: false, expired: true, reason: "Tracking token has expired" };
    }

    if (isGuestTokenRevoked(token) || isGuestTokenRevoked(payload.orderId)) {
      return { valid: false, revoked: true, reason: "Tracking token has been revoked" };
    }

    if (payload.orderId.toLowerCase() !== expectedOrderId.trim().toLowerCase()) {
      return { valid: false, reason: "Token orderId mismatch" };
    }

    if (payload.email.toLowerCase() !== expectedEmail.trim().toLowerCase()) {
      return { valid: false, reason: "Token email mismatch" };
    }

    return { valid: true, payload };
  } catch {
    return { valid: false, reason: "Corrupted token payload" };
  }
}

/**
 * Mask phone numbers: "+91 98765 43210" -> "+91 ••••• ••210"
 */
export function maskPhoneNumber(phone?: string | null): string {
  if (!phone || typeof phone !== "string") return "••••••••••";
  const clean = phone.trim();
  if (clean.length <= 4) return "••••";

  const visibleEnd = clean.slice(-3);
  const prefix = clean.startsWith("+") ? clean.slice(0, 3) + " " : "";
  return `${prefix}••••••${visibleEnd}`;
}

/**
 * Mask email: "karthik@example.com" -> "k••••••@example.com"
 */
export function maskEmail(email?: string | null): string {
  if (!email || typeof email !== "string" || !email.includes("@")) return "••••@••••.•••";
  const [local, domain] = email.split("@");
  const visibleChar = local.charAt(0) || "u";
  return `${visibleChar}••••••@${domain}`;
}

/**
 * Redacts recipient residential street address while retaining city/state for delivery tracking.
 */
export function maskAddress(addr: any): any {
  if (!addr) return null;
  if (typeof addr === "string") {
    return "•••••••••••••••••••• (Protected Address)";
  }

  return {
    ...addr,
    fullName: addr.fullName
      ? addr.fullName
          .split(" ")
          .map((part: string) => (part.length > 1 ? `${part[0]}•••••` : part))
          .join(" ")
      : "Recipient (Protected)",
    phone: maskPhoneNumber(addr.phone),
    addressLine1: "•••••••••••••••••••• (Protected for Guest Privacy)",
    addressLine2: addr.addressLine2 ? "••••••••••" : "",
    street: "••••••••••••••••••••",
    pincode: addr.pincode && String(addr.pincode).length >= 3 ? `${String(addr.pincode).slice(0, 3)}•••` : "••••••",
    city: addr.city || "Hyderabad",
    state: addr.state || "Telangana",
  };
}

/**
 * Masks an order object for unauthenticated guest viewers.
 * Hides phone number, email, and exact street address while preserving items,
 * courier carrier, tracking number, order status, and financial totals.
 */
export function maskOrderForGuest(order: any): any {
  if (!order) return null;

  return {
    ...order,
    email: maskEmail(order.email),
    phone: maskPhoneNumber(order.phone),
    shippingAddress: maskAddress(order.shippingAddress),
    billingAddress: maskAddress(order.billingAddress),
    isGuestMasked: true,
  };
}
