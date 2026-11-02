import { describe, it, expect } from "vitest";
import {
  isSoleAdminEmail,
  isSoleAdminIdentifier,
  sanitizeInput,
  hashPassword,
  verifyPassword,
  recordSecurityEvent,
  createSignedBypassToken,
  verifySignedBypassToken,
  SOLE_ADMIN_EMAIL,
  SOLE_ADMIN_PHONE,
  securityLogsLedger,
} from "./security";

describe("Web Security Engine & Authorization (Partsly)", () => {
  describe("isSoleAdminIdentifier Policy Enforcement", () => {
    it("should strictly authorize configured admin email", () => {
      expect(isSoleAdminEmail(SOLE_ADMIN_EMAIL)).toBe(true);
      expect(isSoleAdminEmail(SOLE_ADMIN_EMAIL.toUpperCase())).toBe(true);
      expect(isSoleAdminEmail(`  ${SOLE_ADMIN_EMAIL}  `)).toBe(true);
    });

    it("should strictly authorize admin mobile phone number", () => {
      expect(isSoleAdminIdentifier(SOLE_ADMIN_PHONE)).toBe(true);
      expect(isSoleAdminIdentifier(`+91 ${SOLE_ADMIN_PHONE}`)).toBe(true);
      expect(isSoleAdminIdentifier(`+91${SOLE_ADMIN_PHONE}`)).toBe(true);
      expect(isSoleAdminIdentifier(`91${SOLE_ADMIN_PHONE}`)).toBe(true);
    });

    it("should reject any unauthorized email or phone number as non-admin", () => {
      expect(isSoleAdminEmail("hacker@malicious.com")).toBe(false);
      expect(isSoleAdminEmail("customer@techbox.com")).toBe(false);
      expect(isSoleAdminIdentifier("1234567890")).toBe(false);
      expect(isSoleAdminIdentifier("")).toBe(false);
      expect(isSoleAdminIdentifier(null)).toBe(false);
      expect(isSoleAdminIdentifier(undefined)).toBe(false);
    });
  });

  describe("sanitizeInput (XSS Protection)", () => {
    it("should sanitize dangerous HTML tags and script injections", () => {
      const malicious = '<script>alert("XSS")</script>';
      const sanitized = sanitizeInput(malicious);
      expect(sanitized).not.toContain("<script>");
      expect(sanitized).toBe("&lt;script&gt;alert(&quot;XSS&quot;)&lt;&#x2F;script&gt;");
    });

    it("should escape quotes and ampersands", () => {
      expect(sanitizeInput('Tom & "Jerry"')).toBe("Tom &amp; &quot;Jerry&quot;");
      expect(sanitizeInput("O'Reilly")).toBe("O&#x27;Reilly");
    });

    it("should handle empty or non-string inputs gracefully", () => {
      expect(sanitizeInput("")).toBe("");
      // @ts-expect-error test invalid type
      expect(sanitizeInput(null)).toBe("");
    });
  });

  describe("Password Hashing & Verification (SHA-256 with Salt)", () => {
    it("should produce consistent 64-character hex hash for the same password", async () => {
      const hash1 = await hashPassword("securePassword123!");
      const hash2 = await hashPassword("securePassword123!");
      expect(hash1).toBe(hash2);
      expect(hash1).toHaveLength(64);
    });

    it("should produce different hashes for different passwords", async () => {
      const hash1 = await hashPassword("passwordA");
      const hash2 = await hashPassword("passwordB");
      expect(hash1).not.toBe(hash2);
    });

    it("should correctly verify valid password against hash", async () => {
      const password = "myHardwareSecret99#";
      const hash = await hashPassword(password);
      const isMatch = await verifyPassword(password, hash);
      expect(isMatch).toBe(true);
    });

    it("should reject invalid password against hash", async () => {
      const hash = await hashPassword("correctPassword");
      const isMatch = await verifyPassword("wrongPassword", hash);
      expect(isMatch).toBe(false);
    });
  });

  describe("Security Event Auditing", () => {
    it("should record security events with severity and timestamp", () => {
      const initialCount = securityLogsLedger.length;
      const log = recordSecurityEvent(
        "ADMIN_ACCESS_ATTEMPT",
        SOLE_ADMIN_EMAIL,
        "Admin verified access",
        "HIGH",
        "192.168.1.1"
      );

      expect(log.id).toMatch(/^SEC-\d+$/);
      expect(log.eventType).toBe("ADMIN_ACCESS_ATTEMPT");
      expect(log.severity).toBe("HIGH");
      expect(log.ip).toBe("192.168.1.1");
      expect(securityLogsLedger.length).toBe(initialCount + 1);
    });
  });

  describe("HMAC Signed Maintenance Bypass Tokens (CWE-565 Hardening)", () => {
    it("should generate a valid signed token that successfully verifies", async () => {
      const token = await createSignedBypassToken();
      expect(token).toMatch(/^[0-9a-f]+\.[0-9a-f]{64}$/);
      const isValid = await verifySignedBypassToken(token);
      expect(isValid).toBe(true);
    });

    it("should reject unsigned static 'true' strings (blocking DevTools cookie spoofing)", async () => {
      const isValid = await verifySignedBypassToken("true");
      expect(isValid).toBe(false);
    });

    it("should reject tampered tokens with forged signatures", async () => {
      const token = await createSignedBypassToken();
      const [timestampHex] = token.split(".");
      const forgedToken = `${timestampHex}.0000000000000000000000000000000000000000000000000000000000000000`;
      const isValid = await verifySignedBypassToken(forgedToken);
      expect(isValid).toBe(false);
    });

    it("should reject malformed or empty tokens", async () => {
      expect(await verifySignedBypassToken("")).toBe(false);
      expect(await verifySignedBypassToken(null)).toBe(false);
      expect(await verifySignedBypassToken(undefined)).toBe(false);
      expect(await verifySignedBypassToken("random_string_without_dots")).toBe(false);
    });
  });
});
