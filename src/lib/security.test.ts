import { describe, it, expect } from "vitest";
import {
  isSoleAdminEmail,
  isSoleAdminIdentifier,
  sanitizeInput,
  hashPassword,
  verifyPassword,
  recordSecurityEvent,
  SOLE_ADMIN_EMAIL,
  SOLE_ADMIN_PHONE,
  securityLogsLedger,
} from "./security";

describe("Web Security Engine & Authorization (Partsly)", () => {
  describe("isSoleAdminIdentifier Policy Enforcement", () => {
    it("should strictly authorize ganenakartiks7@gmail.com", () => {
      expect(isSoleAdminEmail("ganenakartiks7@gmail.com")).toBe(true);
      expect(isSoleAdminEmail("ganenakartiks7@gmail.com".toUpperCase())).toBe(true);
      expect(isSoleAdminEmail("  ganenakartiks7@gmail.com  ")).toBe(true);
    });

    it("should strictly authorize admin mobile phone number 9014808515", () => {
      expect(isSoleAdminIdentifier("9014808515")).toBe(true);
      expect(isSoleAdminIdentifier("+91 9014808515")).toBe(true);
      expect(isSoleAdminIdentifier("+919014808515")).toBe(true);
      expect(isSoleAdminIdentifier("919014808515")).toBe(true);
      expect(isSoleAdminIdentifier("90148-08515")).toBe(true);
    });

    it("should reject any other email or phone number as non-admin", () => {
      expect(isSoleAdminEmail("admin@partsly.in")).toBe(false);
      expect(isSoleAdminEmail("hacker@malicious.com")).toBe(false);
      expect(isSoleAdminEmail("user@techbox.com")).toBe(false);
      expect(isSoleAdminIdentifier("9876543210")).toBe(false);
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
        "ganenakartiks7@gmail.com",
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
});
