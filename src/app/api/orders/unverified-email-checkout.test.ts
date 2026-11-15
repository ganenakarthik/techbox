import { describe, it, expect, beforeEach } from "vitest";
import { POST as handleRazorpayOrder } from "@/app/api/payments/razorpay-order/route";
import { POST as handleCreateOrder } from "@/app/api/orders/route";
import { GET as handleVerifyEmail } from "@/app/api/auth/verify-email/route";
import {
  createUserInDB,
  createEmailVerificationTokenInDB,
  inMemoryUsers,
  inMemoryProductStock,
  setInMemoryProductStock,
} from "@/lib/neon";
import { hashPassword } from "@/lib/security";
import { createSessionToken } from "@/lib/auth";

describe("Check 1: Email Verification Policy (Allow Browsing, Require Verification Before Checkout)", () => {
  beforeEach(() => {
    setInMemoryProductStock("prt-001-arduino-uno-r3", 100);
  });

  it("1. Unverified registered user CAN browse & add to cart, but is BLOCKED at checkout with HTTP 403", async () => {
    const unverifiedEmail = `unverified.student.${Date.now()}@college.edu`;
    const user = await createUserInDB({
      name: "Unverified Student",
      email: unverifiedEmail,
      phone: "9876543299",
      role: "customer",
      passwordHash: await hashPassword("StudentPass123!"),
    });

    // Ensure isVerified is false
    user.isVerified = false;
    const memUser = inMemoryUsers.find((u) => u.id === user.id);
    if (memUser) memUser.isVerified = false;

    // Issue session token for unverified user
    const sessionToken = await createSessionToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    const cartItems = [
      { id: "prt-001-arduino-uno-r3", name: "Arduino Uno R3", price: 549, quantity: 1 },
    ];

    // Attempt 1: Initiate Razorpay payment intent as unverified user
    const rzpReq = new Request("http://localhost:3000/api/payments/razorpay-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `partsly_session=${sessionToken}`,
      },
      body: JSON.stringify({ items: cartItems }),
    });

    const rzpRes = await handleRazorpayOrder(rzpReq);
    expect(rzpRes.status).toBe(403);
    const rzpJson = await rzpRes.json();
    expect(rzpJson.success).toBe(false);
    expect(rzpJson.code).toBe("EMAIL_VERIFICATION_REQUIRED");
    expect(rzpJson.error).toContain("Email verification required before checkout");

    // Attempt 2: Direct order placement as unverified user
    const orderReq = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `partsly_session=${sessionToken}`,
      },
      body: JSON.stringify({
        customerName: user.name,
        email: user.email,
        phone: user.phone,
        address: "Robotics Club, Engineering Block B, Hyderabad - 500081",
        items: cartItems,
      }),
    });

    const orderRes = await handleCreateOrder(orderReq);
    expect(orderRes.status).toBe(403);
    const orderJson = await orderRes.json();
    expect(orderJson.success).toBe(false);
    expect(orderJson.code).toBe("EMAIL_VERIFICATION_REQUIRED");
  });

  it("2. Once user verifies their email address, checkout is PERMITTED and succeeds", async () => {
    const emailToVerify = `verified.maker.${Date.now()}@innovator.in`;
    const user = await createUserInDB({
      name: "Verified Maker",
      email: emailToVerify,
      phone: "9876543288",
      role: "customer",
      passwordHash: await hashPassword("VerifiedMaker123!"),
    });

    // Generate verification token and verify email
    const { token: verifyToken } = await createEmailVerificationTokenInDB(user.id);
    const verifyReq = new Request(
      `http://localhost:3000/api/auth/verify-email?token=${verifyToken}`,
      { method: "GET" }
    );
    const verifyRes = await handleVerifyEmail(verifyReq);
    expect(verifyRes.status).toBe(200);

    const memUser = inMemoryUsers.find((u) => u.id === user.id);
    expect(memUser?.isVerified).toBe(true);

    const sessionToken = await createSessionToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    const cartItems = [
      { id: "prt-001-arduino-uno-r3", name: "Arduino Uno R3", price: 549, quantity: 1 },
    ];

    // Attempt payment order as newly verified user
    const rzpReq = new Request("http://localhost:3000/api/payments/razorpay-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `partsly_session=${sessionToken}`,
      },
      body: JSON.stringify({ items: cartItems }),
    });

    const rzpRes = await handleRazorpayOrder(rzpReq);
    expect(rzpRes.status).toBe(200);
    const rzpJson = await rzpRes.json();
    expect(rzpJson.success).toBe(true);
    expect(rzpJson.orderId).toBeDefined();
    expect(rzpJson.checkoutToken).toBeDefined();
  });
});
