import { describe, it, expect, beforeEach, vi } from "vitest";
import { POST as handleForgotPassword } from "./forgot-password/route";
import { POST as handleResetPassword } from "./reset-password/route";
import { GET as handleVerifyEmailGet, POST as handleVerifyEmailPost } from "./verify-email/route";
import { POST as handleSignup } from "./signup/route";
import {
  createUserInDB,
  getUserByEmailFromDB,
  createPasswordResetTokenInDB,
  inMemoryPasswordResetTokens,
  inMemoryUsers,
  inMemoryEmailVerificationTokens,
} from "@/lib/neon";
import { hashPassword, verifyPassword } from "@/lib/security";
import { getMockSentEmails, clearMockSentEmails } from "@/lib/email";

describe("Item 3: Forgot-Password (30-Minute Expiry) & Email Verification on Signup", () => {
  beforeEach(() => {
    clearMockSentEmails();
    inMemoryPasswordResetTokens.length = 0;
    inMemoryEmailVerificationTokens.length = 0;
  });

  it("1. Forgot Password generates a 30-minute token and dispatches reset instructions", async () => {
    const testEmail = `hardware.lead.${Date.now()}@partsly.in`;
    const passwordHash = await hashPassword("OldStrongPassword123!");
    const user = await createUserInDB({
      name: "Hardware Lead",
      email: testEmail,
      phone: "9876543210",
      role: "customer",
      passwordHash,
    });

    const req = new Request("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testEmail }),
    });

    const res = await handleForgotPassword(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.message).toContain("If an account exists with this email");

    // Email dispatch verification
    const sentEmails = getMockSentEmails();
    expect(sentEmails.length).toBe(1);
    expect(sentEmails[0].to).toBe(testEmail);
    expect(sentEmails[0].subject).toContain("Reset your Partsly password");
    expect(sentEmails[0].html).toContain("30 minutes");

    // Verify token stored in DB has strict 30-minute expiry
    expect(inMemoryPasswordResetTokens.length).toBe(1);
    const storedToken = inMemoryPasswordResetTokens[0];
    expect(storedToken.userId).toBe(user.id);
    const timeDeltaMs = storedToken.expiresAt.getTime() - storedToken.createdAt.getTime();
    expect(Math.abs(timeDeltaMs - 30 * 60 * 1000)).toBeLessThanOrEqual(50); // Strictly 30 minutes (1,800,000 ms)
  });

  it("2. Returns generic response for nonexistent email to prevent user enumeration", async () => {
    const nonExistentEmail = "ghost.maker@nonexistentdomain.com";

    const req = new Request("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: nonExistentEmail }),
    });

    const res = await handleForgotPassword(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.message).toContain("If an account exists with this email");

    // No email should be sent
    const sentEmails = getMockSentEmails();
    expect(sentEmails.length).toBe(0);
  });

  it("3. Resets password successfully with valid unexpired token and invalidates old password", async () => {
    const testEmail = `circuit.eng.${Date.now()}@partsly.in`;
    const oldPasswordHash = await hashPassword("OldPassword123!");
    const user = await createUserInDB({
      name: "Circuit Engineer",
      email: testEmail,
      phone: "9876543211",
      role: "customer",
      passwordHash: oldPasswordHash,
    });

    // Generate 30-min reset token
    const { token } = await createPasswordResetTokenInDB(user.id);

    // Reset password via API
    const newPassword = "BrandNewSuperSecurePass2026!";
    const resetReq = new Request("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        password: newPassword,
      }),
    });

    const resetRes = await handleResetPassword(resetReq);
    expect(resetRes.status).toBe(200);
    const resetJson = await resetRes.json();
    expect(resetJson.success).toBe(true);
    expect(resetJson.message).toContain("Your password has been reset successfully");

    // Verify user record updated in database
    const updatedUser = await getUserByEmailFromDB(testEmail);
    expect(updatedUser).toBeDefined();

    // Old password must fail; new password must succeed
    const oldMatches = await verifyPassword("OldPassword123!", updatedUser!.passwordHash);
    expect(oldMatches).toBe(false);

    const newMatches = await verifyPassword(newPassword, updatedUser!.passwordHash);
    expect(newMatches).toBe(true);

    // Single-use guarantee: Re-using the same token MUST be rejected
    const reuseReq = new Request("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        password: "YetAnotherPassword123!",
      }),
    });

    const reuseRes = await handleResetPassword(reuseReq);
    expect(reuseRes.status).toBe(400);
    const reuseJson = await reuseRes.json();
    expect(reuseJson.success).toBe(false);
    expect(reuseJson.message).toContain("already been used");
  });

  it("4. Rejects expired reset token (> 30 minutes)", async () => {
    const testEmail = `timeout.user.${Date.now()}@partsly.in`;
    const user = await createUserInDB({
      name: "Timeout User",
      email: testEmail,
      phone: "9876543212",
      role: "customer",
      passwordHash: await hashPassword("InitialPass123!"),
    });

    const { token } = await createPasswordResetTokenInDB(user.id);

    // Artificially expire the token by setting expiresAt 31 minutes in the past
    const stored = inMemoryPasswordResetTokens.find((t) => t.userId === user.id);
    expect(stored).toBeDefined();
    stored!.expiresAt = new Date(Date.now() - 31 * 60 * 1000);

    const resetReq = new Request("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        password: "ShouldNeverBeSet123!",
      }),
    });

    const res = await handleResetPassword(resetReq);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.message).toContain("expired");
  });

  it("5. Dispatches email verification on signup and successfully verifies customer", async () => {
    const signupEmail = `newmaker.${Date.now()}@lab.partsly.in`;

    const signupReq = new Request("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Avinash Robotics",
        email: signupEmail,
        password: "StrongSecurePass123!",
      }),
    });

    const signupRes = await handleSignup(signupReq);
    expect(signupRes.status).toBe(200);
    const signupJson = await signupRes.json();
    expect(signupJson.success).toBe(true);

    // Verify verification email dispatched
    const sentEmails = getMockSentEmails();
    const verifyEmail = sentEmails.find((e) => e.to === signupEmail);
    expect(verifyEmail).toBeDefined();
    expect(verifyEmail?.subject).toContain("Verify your email address");

    // Extract token from verification link or memory token ledger
    expect(inMemoryEmailVerificationTokens.length).toBeGreaterThanOrEqual(1);
    const storedVerify = inMemoryEmailVerificationTokens[inMemoryEmailVerificationTokens.length - 1];

    // Verify user initially isVerified === false or undefined
    const createdUser = inMemoryUsers.find((u) => u.email === signupEmail);
    expect(createdUser?.isVerified).toBeFalsy();

    // Verify email via GET endpoint
    const urlMatch = verifyEmail?.html.match(/token=([a-f0-9]+)/);
    const rawVerifyToken = urlMatch ? urlMatch[1] : null;
    expect(rawVerifyToken).toBeTruthy();

    const verifyReq = new Request(
      `http://localhost:3000/api/auth/verify-email?token=${rawVerifyToken}`,
      { method: "GET" }
    );
    const verifyRes = await handleVerifyEmailGet(verifyReq);
    expect(verifyRes.status).toBe(200);
    const verifyJson = await verifyRes.json();
    expect(verifyJson.success).toBe(true);
    expect(verifyJson.message).toContain("verified successfully");

    // Customer record in DB must now be isVerified === true
    expect(createdUser?.isVerified).toBe(true);

    // Consumed token cannot be reused
    const reVerifyRes = await handleVerifyEmailGet(verifyReq);
    expect(reVerifyRes.status).toBe(400);
    const reVerifyJson = await reVerifyRes.json();
    expect(reVerifyJson.success).toBe(false);
    expect(reVerifyJson.message).toContain("already been used");
  });
});
