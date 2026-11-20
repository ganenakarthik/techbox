import { describe, it, expect } from "vitest";
import {
  sanitizeInput,
  decodeHtmlEntities,
  hashPassword,
  verifyPassword,
  recordSecurityEvent,
  securityLogsLedger,
} from "./security";
import { createSignedBypassToken, verifySignedBypassToken } from "./bypass";

describe("Web Security Engine & Authorization (Partsly)", () => {
  describe("sanitizeInput (XSS Protection)", () => {
    it("should sanitize dangerous HTML tags and script injections", () => {
      const malicious = '<script>alert("XSS")</script>';
      const sanitized = sanitizeInput(malicious);
      expect(sanitized).not.toContain("<script>");
      expect(sanitized).toBe("&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;");
    });

    it("should escape quotes and ampersands", () => {
      expect(sanitizeInput('Tom & "Jerry"')).toBe("Tom &amp; &quot;Jerry&quot;");
      expect(sanitizeInput("'Single'")).toBe("&#x27;Single&#x27;");
    });

    it("should decode html entities back into readable product characters", () => {
      expect(decodeHtmlEntities("PIC16F877A &#x2F; PIC18F4550")).toBe("PIC16F877A / PIC18F4550");
      expect(decodeHtmlEntities("Tom &amp; Jerry")).toBe("Tom & Jerry");
      expect(decodeHtmlEntities("&#x27;Quoted&#x27;")).toBe("'Quoted'");
    });

    it("should handle empty or falsy values gracefully", () => {
      expect(sanitizeInput("")).toBe("");
      // @ts-expect-error test invalid type
      expect(sanitizeInput(null)).toBe("");
    });
  });

  describe("Password Hashing & Verification (scrypt with per-user random salt)", () => {
    it("should produce different hashes with unique salts for the same password", async () => {
      const hash1 = await hashPassword("securePassword123!");
      const hash2 = await hashPassword("securePassword123!");
      expect(hash1).not.toBe(hash2); // Unique 16-byte random salt per hash
      expect(hash1).toMatch(/^scrypt\$32768\$8\$1\$/);
      expect(hash2).toMatch(/^scrypt\$32768\$8\$1\$/);
    });

    it("should correctly verify valid password against modular scrypt hash", async () => {
      const password = "myHardwareSecret99#";
      const hash = await hashPassword(password);
      const isMatch = await verifyPassword(password, hash);
      expect(isMatch).toBe(true);
    });

    it("should reject invalid password against scrypt hash", async () => {
      const hash = await hashPassword("correctPassword");
      const isMatch = await verifyPassword("wrongPassword", hash);
      expect(isMatch).toBe(false);
    });
  });

  describe("Security Event Auditing", () => {
    it("should record security events with severity and timestamp using typed structured input", async () => {
      const initialCount = securityLogsLedger.length;
      const log = await recordSecurityEvent({
        eventType: "ADMIN_ACCESS_ATTEMPT",
        actorEmail: "admin@partsly.in",
        details: "Admin verified access",
        severity: "HIGH",
        ip: "192.168.1.1",
      });

      expect(log.id).toMatch(/^SEC-\d+/);
      expect(log.eventType).toBe("ADMIN_ACCESS_ATTEMPT");
      expect(log.severity).toBe("HIGH");
      expect(log.ip).toBe("192.168.1.1");
      expect(securityLogsLedger.length).toBe(initialCount + 1);
    });

    it("should record security events using typed structured input and await persistence", async () => {
      const initialCount = securityLogsLedger.length;
      const log = await recordSecurityEvent({
        eventType: "AUTH_LOGIN_SUCCESS",
        actorEmail: "engineer@partsly.in",
        actorId: "USR-0042",
        ip: "10.0.0.5",
        details: "Maker logged in via verified credentials",
        severity: "LOW",
        correlationId: "CORR-999",
        metadata: {
          browser: "Chrome",
          password: "mySecretPassword123", // should be redacted in DB
        },
      });

      expect(log.id).toMatch(/^SEC-\d+/);
      expect(log.eventType).toBe("AUTH_LOGIN_SUCCESS");
      expect(log.email).toBe("engineer@partsly.in");
      expect(log.actorEmail).toBe("engineer@partsly.in");
      expect(log.actorId).toBe("USR-0042");
      expect(log.correlationId).toBe("CORR-999");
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
