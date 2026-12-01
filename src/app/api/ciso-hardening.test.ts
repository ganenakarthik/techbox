import { describe, it, expect, beforeEach } from "vitest";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as resetPasswordPost } from "@/app/api/auth/reset-password/route";
import { DELETE as profileDelete } from "@/app/api/auth/profile/route";
import {
  createUserInDB,
  getUserByEmailFromDB,
  createPasswordResetTokenInDB,
  inMemoryUsers,
  inMemoryOrders,
  anonymizeUserAccountInDB,
} from "@/lib/neon";
import { hashPassword } from "@/lib/security";
import { createSessionToken, getSessionUser } from "@/lib/auth";
import { generateCspWithNonce } from "@/middleware";

describe("CISO Security Hardening Verification Suite", () => {
  const testEmail = "test-ciso-audit@partsly.in";
  const testPassword = "ValidCisoAuditPassword2026!";

  beforeEach(async () => {
    // Clear test user
    const idx = inMemoryUsers.findIndex((u) => u.email === testEmail);
    if (idx !== -1) inMemoryUsers.splice(idx, 1);

    const hash = await hashPassword(testPassword);
    await createUserInDB({
      name: "CISO Auditor",
      email: testEmail,
      phone: "9876543210",
      passwordHash: hash,
      role: "customer",
    });
  });

  describe("1. User Account Enumeration Defense (OWASP WSTG-IDENT-04)", () => {
    it("returns identical 401 error message for unregistered identifier and incorrect password", async () => {
      // 1. Attempt login with completely nonexistent email
      const nonexistentReq = new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: "nonexistent-user-audit-999@partsly.in",
          password: "RandomPassword123!",
        }),
      });

      const res1 = await loginPost(nonexistentReq);
      const data1 = await res1.json();

      expect(res1.status).toBe(401);
      expect(data1.success).toBe(false);

      // 2. Attempt login with real email but incorrect password
      const wrongPassReq = new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: testEmail,
          password: "WrongPassword999!",
        }),
      });

      const res2 = await loginPost(wrongPassReq);
      const data2 = await res2.json();

      expect(res2.status).toBe(401);
      expect(data2.success).toBe(false);

      // CRITICAL: Responses must be 100% indistinguishable to prevent account enumeration
      expect(data1.message).toBe(data2.message);
      expect(data1.message).toBe("Incorrect password or unregistered account. Please try again.");
    });
  });

  describe("2. Session Revocation Upon Password Reset (OWASP ASVS 3.3.1)", () => {
    it("invalidates pre-existing active session tokens immediately after password reset", async () => {
      const user = await getUserByEmailFromDB(testEmail);
      expect(user).toBeDefined();

      // 1. Issue an active session token before password reset
      const preResetToken = await createSessionToken({
        id: user!.id,
        email: user!.email,
        role: user!.role,
      });

      // Verify session is initially valid
      const initialReq = new Request("http://localhost:3000/api/account", {
        headers: { Authorization: `Bearer ${preResetToken}` },
      });
      const initialSession = await getSessionUser(initialReq);
      expect(initialSession).not.toBeNull();
      expect(initialSession?.user.email).toBe(testEmail);

      // 2. Trigger password reset with unexpired token
      const { token: resetToken } = await createPasswordResetTokenInDB(user!.id);

      // Small delay to ensure timestamp difference
      await new Promise((r) => setTimeout(r, 20));

      const resetReq = new Request("http://localhost:3000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: resetToken,
          password: "BrandNewSecurePassword2026!",
        }),
      });

      const resetRes = await resetPasswordPost(resetReq);
      const resetData = await resetRes.json();
      expect(resetRes.status).toBe(200);
      expect(resetData.success).toBe(true);

      // 3. Test the OLD pre-reset session token: MUST BE REVOKED!
      const postResetReq = new Request("http://localhost:3000/api/account", {
        headers: { Authorization: `Bearer ${preResetToken}` },
      });
      const revokedSession = await getSessionUser(postResetReq);
      expect(revokedSession).toBeNull(); // Session zombie prevented!

      // 4. Test a NEW login session token: MUST BE VALID!
      const newLoginToken = await createSessionToken({
        id: user!.id,
        email: user!.email,
        role: user!.role,
      });
      const validReq = new Request("http://localhost:3000/api/account", {
        headers: { Authorization: `Bearer ${newLoginToken}` },
      });
      const validSession = await getSessionUser(validReq);
      expect(validSession).not.toBeNull();
      expect(validSession?.user.email).toBe(testEmail);
    });
  });

  describe("3. Content Security Policy (CSP) Data Exfiltration Defense", () => {
    it("restricts img-src to trusted origins and eliminates wildcard https:", () => {
      const { csp } = generateCspWithNonce();
      // Ensure img-src does not contain open wildcard 'https:'
      const imgSrcMatch = csp.match(/img-src ([^;]+);/);
      expect(imgSrcMatch).not.toBeNull();

      const imgSrcValue = imgSrcMatch![1];
      // Must NOT contain bare 'https:'
      const tokens = imgSrcValue.split(/\s+/);
      expect(tokens).not.toContain("https:");

      // Must allow self, data, blob, and specific trusted CDNs
      expect(imgSrcValue).toContain("'self'");
      expect(imgSrcValue).toContain("data:");
      expect(imgSrcValue).toContain("blob:");
      expect(imgSrcValue).toContain("lh3.googleusercontent.com");
      expect(imgSrcValue).toContain("checkout.razorpay.com");
    });
  });

  describe("4. DPDP Act (India, 2023) Right to Erasure Pipeline", () => {
    it("anonymizes personal identifiers on user record while maintaining audit integrity", async () => {
      const user = await getUserByEmailFromDB(testEmail);
      expect(user).toBeDefined();

      // Seed an order for this user to test order anonymization
      inMemoryOrders.push({
        id: "ORD-DPDP-TEST-001",
        userId: user!.id,
        customerName: "CISO Auditor",
        email: testEmail,
        phone: "9876543210",
        address: "Flat 402, High Security Tower, Bengaluru, 560001",
        items: [{ id: "prt-001-arduino-uno-r3", name: "Arduino Uno R3", price: 450, quantity: 1 }],
        subtotal: 450,
        discountAmount: 0,
        gstAmount: 81,
        shippingFee: 0,
        grandTotal: 531,
        grandTotalPaise: 53100,
        status: "DELIVERED",
        paymentMethod: "RAZORPAY",
        createdAt: new Date().toISOString(),
      });

      // Issue active session token
      const sessionToken = await createSessionToken({
        id: user!.id,
        email: user!.email,
        role: "customer",
      });

      // Call DELETE /api/auth/profile
      const deleteReq = new Request("http://localhost:3000/api/auth/profile", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${sessionToken}`,
          Cookie: `partsly_session=${sessionToken}`,
        },
      });

      const deleteRes = await profileDelete(deleteReq);
      const deleteData = await deleteRes.json();

      expect(deleteRes.status).toBe(200);
      expect(deleteData.success).toBe(true);
      expect(deleteData.message).toContain("anonymized in compliance with DPDP");

      // Verify user PII is scrubbed
      const scrubbedUser = inMemoryUsers.find((u) => u.id === user!.id);
      expect(scrubbedUser?.name).toBe("Redacted Customer");
      expect(scrubbedUser?.email).toContain("anonymized.partsly.in");
      expect(scrubbedUser?.phone).toBeUndefined();
      expect(scrubbedUser?.passwordHash).toBe("anonymized_account_locked");

      // Verify associated order contact info is scrubbed
      const scrubbedOrder = inMemoryOrders.find((o) => o.id === "ORD-DPDP-TEST-001");
      expect(scrubbedOrder?.customerName).toBe("Redacted Customer");
      expect(scrubbedOrder?.phone).toBeNull();
      expect(scrubbedOrder?.address).toBe("Redacted per DPDP Right to Erasure");
      // Tax / audit total remains intact for mandatory 7-year GST audit retention
      expect(scrubbedOrder?.grandTotal).toBe(531);
    });
  });
});
