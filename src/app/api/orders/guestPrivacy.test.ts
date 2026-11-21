import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  generateGuestTrackingToken,
  verifyGuestTrackingToken,
  revokeGuestTrackingToken,
  clearGuestTokenRevocationStore,
  maskPhoneNumber,
  maskEmail,
  maskAddress,
  maskOrderForGuest,
} from "@/lib/guestPrivacy";
import { GET as getOrders } from "./route";
import { GET as getInvoice } from "./[id]/invoice/route";
import { POST as cancelOrder } from "./[id]/cancel/route";
import * as neon from "@/lib/neon";
import * as auth from "@/lib/auth";
import { clearRateLimitStore } from "@/lib/rateLimit";

describe("Phase 2: Guest Order Privacy & Cryptographic Tracking Tokens", () => {
  const sampleOrder = {
    id: "ORD-SEC-001",
    userId: "usr_alice_123",
    customerName: "Dr. Alice Sharma",
    email: "alice.sharma@research.iit.ac.in",
    phone: "+91 98765 43210",
    address: "Department of Microelectronics, Lab 304, IIT Hyderabad, Kandi, Sangareddy, Telangana 502285",
    shippingAddress: {
      fullName: "Dr. Alice Sharma",
      phone: "+91 98765 43210",
      street: "Main Faculty Block 4",
      addressLine1: "Faculty Residence B-12",
      addressLine2: "IIT Campus",
      city: "Hyderabad",
      state: "Telangana",
      pincode: 502285,
    },
    items: [{ id: "prt-001-arduino-uno-r3", name: "Arduino UNO R3", price: 549, quantity: 2 }],
    subtotal: 1098,
    gstAmount: 197.64,
    shippingFee: 0,
    grandTotal: 1295.64,
    status: "PAID",
    trackingNumber: "EXP-9872138",
    courierPartner: "Bluedart Aviation",
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    clearRateLimitStore();
  });

  describe("1. Cryptographic HMAC-SHA256 Tracking Token Security", () => {
    it("generates and verifies a valid tracking token within TTL", () => {
      const token = generateGuestTrackingToken("ORD-SEC-001", "alice.sharma@research.iit.ac.in", 72);
      expect(token).toMatch(/^partsly_trk_[A-Za-z0-9_-]+\.[a-f0-9]{64}$/);

      const verification = verifyGuestTrackingToken(
        token,
        "ORD-SEC-001",
        "alice.sharma@research.iit.ac.in"
      );
      expect(verification.valid).toBe(true);
      expect(verification.payload?.orderId).toBe("ORD-SEC-001");
      expect(verification.payload?.email).toBe("alice.sharma@research.iit.ac.in");
    });

    it("rejects token when attempting cross-order replay", () => {
      const token = generateGuestTrackingToken("ORD-SEC-001", "alice.sharma@research.iit.ac.in");

      // Attacker attempts to use Alice's token to track Bob's order
      const verification = verifyGuestTrackingToken(
        token,
        "ORD-SEC-002",
        "bob@attacker.com"
      );
      expect(verification.valid).toBe(false);
      expect(verification.reason).toContain("orderId mismatch");
    });

    it("rejects cryptographically tampered tracking tokens", () => {
      const token = generateGuestTrackingToken("ORD-SEC-001", "alice.sharma@research.iit.ac.in");
      const [headerAndData, signature] = token.split(".");

      // Tamper signature by flipping a nibble
      const tamperedSig = signature.slice(0, -1) + (signature.endsWith("a") ? "b" : "a");
      const tamperedToken = `${headerAndData}.${tamperedSig}`;

      const verification = verifyGuestTrackingToken(
        tamperedToken,
        "ORD-SEC-001",
        "alice.sharma@research.iit.ac.in"
      );
      expect(verification.valid).toBe(false);
      expect(verification.reason).toContain("signature mismatch");
    });

    it("rejects expired tracking tokens", () => {
      // Generate token with negative TTL (expired 1 hour ago)
      const expiredToken = generateGuestTrackingToken("ORD-SEC-001", "alice.sharma@research.iit.ac.in", -1);

      const verification = verifyGuestTrackingToken(
        expiredToken,
        "ORD-SEC-001",
        "alice.sharma@research.iit.ac.in"
      );
      expect(verification.valid).toBe(false);
      expect(verification.expired).toBe(true);
      expect(verification.reason).toContain("expired");
    });
  });

  describe("2. PII Masking & Data Minimization", () => {
    it("masks phone numbers preserving only non-identifying country code and last 3 digits", () => {
      expect(maskPhoneNumber("+91 98765 43210")).toBe("+91 ••••••210");
      expect(maskPhoneNumber("9876543210")).toBe("••••••210");
      expect(maskPhoneNumber("123")).toBe("••••");
    });

    it("masks email addresses protecting mailbox localpart", () => {
      expect(maskEmail("alice.sharma@research.iit.ac.in")).toBe("a••••••@research.iit.ac.in");
      expect(maskEmail("invalid-email")).toBe("••••@••••.•••");
    });

    it("masks residential street addresses protecting recipient home privacy while keeping city/state", () => {
      const masked = maskAddress(sampleOrder.shippingAddress);
      expect(masked.addressLine1).toContain("Protected");
      expect(masked.phone).toBe("+91 ••••••210");
      expect(masked.city).toBe("Hyderabad");
      expect(masked.state).toBe("Telangana");
      expect(masked.pincode).toBe("502•••");
    });

    it("creates a safe masked order view for unauthenticated viewers", () => {
      const maskedOrder = maskOrderForGuest(sampleOrder);
      expect(maskedOrder.email).toBe("a••••••@research.iit.ac.in");
      expect(maskedOrder.phone).toBe("+91 ••••••210");
      expect(maskedOrder.shippingAddress.addressLine1).toContain("Protected");
      expect(maskedOrder.isGuestMasked).toBe(true);
      // Ensure fulfillment data remains scannable
      expect(maskedOrder.trackingNumber).toBe("EXP-9872138");
      expect(maskedOrder.courierPartner).toBe("Bluedart Aviation");
      expect(maskedOrder.status).toBe("PAID");
    });
  });

  describe("3. API Authorization & Guest Masking Enforcement", () => {
    it("returns masked order and signed trackingToken for unauthenticated guest lookup", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(sampleOrder as any);
      vi.spyOn(auth, "getSessionUser").mockResolvedValue(null);

      const req = new Request(
        "http://localhost/api/orders?orderId=ORD-SEC-001&email=alice.sharma@research.iit.ac.in"
      );
      const res = await getOrders(req);
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.isGuestMasked).toBe(true);
      expect(data.order.email).toBe("a••••••@research.iit.ac.in");
      expect(data.order.phone).toBe("+91 ••••••210");
      expect(data.trackingToken).toMatch(/^partsly_trk_/);
    });

    it("returns unmasked order when request is authenticated by the order owner", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(sampleOrder as any);
      vi.spyOn(auth, "requireAuth").mockResolvedValue({
        session: {
          user: { id: "usr_alice_123", email: "alice.sharma@research.iit.ac.in" },
          isAdmin: false,
        },
        errorResponse: null,
      } as any);
      vi.spyOn(auth, "getSessionUser").mockResolvedValue({
        user: { id: "usr_alice_123", email: "alice.sharma@research.iit.ac.in" },
        isAdmin: false,
      } as any);

      const req = new Request(
        "http://localhost/api/orders?orderId=ORD-SEC-001&email=alice.sharma@research.iit.ac.in"
      );
      const res = await getOrders(req);
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.isGuestMasked).toBe(false);
      expect(data.order.email).toBe("alice.sharma@research.iit.ac.in");
      expect(data.order.phone).toBe("+91 98765 43210");
    });

    it("prevents IDOR: unauthorized email cannot look up order", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(sampleOrder as any);

      const req = new Request(
        "http://localhost/api/orders?orderId=ORD-SEC-001&email=eve@attacker.org"
      );
      const res = await getOrders(req);
      expect(res.status).toBe(404);

      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toContain("No order found");
    });
  });

  describe("4. Cryptographic Token Revocation", () => {
    beforeEach(() => {
      clearGuestTokenRevocationStore();
    });

    it("invalidates tokens upon explicit order revocation", () => {
      const token = generateGuestTrackingToken("ORD-REV-101", "carol@engineering.org");
      expect(verifyGuestTrackingToken(token, "ORD-REV-101", "carol@engineering.org").valid).toBe(true);

      // Revoke the token
      revokeGuestTrackingToken("ORD-REV-101", "Customer requested cancellation");

      const postRevocation = verifyGuestTrackingToken(token, "ORD-REV-101", "carol@engineering.org");
      expect(postRevocation.valid).toBe(false);
      expect(postRevocation.revoked).toBe(true);
      expect(postRevocation.reason).toContain("revoked");
    });
  });

  describe("5. Complete Guest Invoice Privacy & Authorization (JSON and HTML)", () => {
    beforeEach(() => {
      clearGuestTokenRevocationStore();
    });

    it("REJECTS invoice access when guest provides matching email but NO tracking token", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(sampleOrder as any);
      vi.spyOn(auth, "getSessionUser").mockResolvedValue(null);

      const req = new Request(
        "http://localhost/api/orders/ORD-SEC-001/invoice?email=alice.sharma@research.iit.ac.in&format=json"
      );
      const res = await getInvoice(req, { params: Promise.resolve({ id: "ORD-SEC-001" }) });
      expect(res.status).toBe(403);

      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toContain("Valid guest tracking token required");
    });

    it("PERMITS invoice access and MASKS PII when valid guest token is provided (JSON format)", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(sampleOrder as any);
      vi.spyOn(auth, "getSessionUser").mockResolvedValue(null);

      const validToken = generateGuestTrackingToken("ORD-SEC-001", "alice.sharma@research.iit.ac.in");
      const req = new Request(
        `http://localhost/api/orders/ORD-SEC-001/invoice?email=alice.sharma@research.iit.ac.in&token=${validToken}&format=json`
      );
      const res = await getInvoice(req, { params: Promise.resolve({ id: "ORD-SEC-001" }) });
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.invoice.isGuestMasked).toBe(true);
      expect(data.invoice.email).toBe("a••••••@research.iit.ac.in");
      expect(data.invoice.phone).toBe("+91 ••••••210");
      expect(data.invoice.address).toContain("Protected for Guest Privacy");
      expect(data.invoice.customerName).toContain("••••");
    });

    it("MASKS PII in HTML invoice format when accessed by authorized guest", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(sampleOrder as any);
      vi.spyOn(auth, "getSessionUser").mockResolvedValue(null);

      const validToken = generateGuestTrackingToken("ORD-SEC-001", "alice.sharma@research.iit.ac.in");
      const req = new Request(
        `http://localhost/api/orders/ORD-SEC-001/invoice?email=alice.sharma@research.iit.ac.in&token=${validToken}&format=html`
      );
      const res = await getInvoice(req, { params: Promise.resolve({ id: "ORD-SEC-001" }) });
      expect(res.status).toBe(200);

      const html = await res.text();
      expect(html).toContain("a••••••@research.iit.ac.in");
      expect(html).toContain("+91 ••••••210");
      expect(html).toContain("Protected for Guest Privacy");
      expect(html).not.toContain("98765 43210");
    });

    it("PRESERVES full unmasked invoice access for authenticated account owners", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(sampleOrder as any);
      vi.spyOn(auth, "requireAuth").mockResolvedValue({
        session: {
          user: { id: "usr_alice_123", email: "alice.sharma@research.iit.ac.in" },
          isAdmin: false,
        },
        errorResponse: null,
      } as any);
      vi.spyOn(auth, "getSessionUser").mockResolvedValue({
        user: { id: "usr_alice_123", email: "alice.sharma@research.iit.ac.in" },
        isAdmin: false,
      } as any);

      const req = new Request("http://localhost/api/orders/ORD-SEC-001/invoice?format=json");
      const res = await getInvoice(req, { params: Promise.resolve({ id: "ORD-SEC-001" }) });
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.invoice.isGuestMasked).toBe(false);
      expect(data.invoice.email).toBe("alice.sharma@research.iit.ac.in");
      expect(data.invoice.phone).toBe("+91 98765 43210");
      expect(data.invoice.customerName).toBe("Dr. Alice Sharma");
    });

    it("REJECTS invoice access when guest token is revoked", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(sampleOrder as any);
      vi.spyOn(auth, "getSessionUser").mockResolvedValue(null);

      const validToken = generateGuestTrackingToken("ORD-SEC-001", "alice.sharma@research.iit.ac.in");
      revokeGuestTrackingToken("ORD-SEC-001", "Cancelled");

      const req = new Request(
        `http://localhost/api/orders/ORD-SEC-001/invoice?email=alice.sharma@research.iit.ac.in&token=${validToken}&format=json`
      );
      const res = await getInvoice(req, { params: Promise.resolve({ id: "ORD-SEC-001" }) });
      expect(res.status).toBe(403);
    });

    it("ENFORCES guest cancellation requires cryptographic token and revokes it on cancellation", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue({ ...sampleOrder, status: "PENDING_PAYMENT" } as any);
      vi.spyOn(neon, "cancelOrderInDB").mockResolvedValue({ id: "ORD-SEC-001", status: "CANCELLED" } as any);
      vi.spyOn(auth, "requireAuth").mockResolvedValue({ session: null as any, errorResponse: null as any });

      // 1. Cancellation attempt without token is rejected
      const badReq = new Request("http://localhost/api/orders/ORD-SEC-001/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "alice.sharma@research.iit.ac.in" }),
      });
      const badRes = await cancelOrder(badReq, { params: Promise.resolve({ id: "ORD-SEC-001" }) });
      expect(badRes.status).toBe(403);

      // 2. Cancellation with valid token succeeds and revokes token
      const validToken = generateGuestTrackingToken("ORD-SEC-001", "alice.sharma@research.iit.ac.in");
      const goodReq = new Request("http://localhost/api/orders/ORD-SEC-001/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "alice.sharma@research.iit.ac.in",
          token: validToken,
          reason: "Found alternative part",
        }),
      });
      const goodRes = await cancelOrder(goodReq, { params: Promise.resolve({ id: "ORD-SEC-001" }) });
      expect(goodRes.status).toBe(200);

      // 3. Post-cancellation: token is revoked and cannot be used
      const postCancelVerification = verifyGuestTrackingToken(validToken, "ORD-SEC-001", "alice.sharma@research.iit.ac.in");
      expect(postCancelVerification.valid).toBe(false);
      expect(postCancelVerification.revoked).toBe(true);
    });
  });
});
