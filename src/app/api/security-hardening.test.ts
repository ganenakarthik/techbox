import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST as expireUnpaidPOST } from "./orders/expire-unpaid/route";
import { POST as bypassPOST } from "./bypass/route";
import { PUT as cartPUT } from "./cart/route";
import { POST as bomPOST } from "./sourcing/bom/route";
import { saveUserAddressToDB, inMemoryAddresses } from "@/lib/neon";
import * as auth from "@/lib/auth";

describe("Partsly Security Hardening & Vulnerability Remediation Suite", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("1. Fail-Closed CRON Authorization (/api/orders/expire-unpaid)", () => {
    it("fails closed with 503 if CRON_SECRET is unconfigured", async () => {
      const origSecret = process.env.CRON_SECRET;
      delete process.env.CRON_SECRET;

      try {
        const req = new Request("http://localhost:3000/api/orders/expire-unpaid", {
          method: "POST",
          headers: { Authorization: "Bearer some-token" },
        });

        const res = await expireUnpaidPOST(req);
        expect(res.status).toBe(503);
        const data = await res.json();
        expect(data.error).toContain("unconfigured CRON_SECRET");
      } finally {
        process.env.CRON_SECRET = origSecret;
      }
    });

    it("rejects unauthorized calls with 401 when CRON_SECRET is configured", async () => {
      const origSecret = process.env.CRON_SECRET;
      process.env.CRON_SECRET = "super_secure_cron_secret_32_chars";

      try {
        const req = new Request("http://localhost:3000/api/orders/expire-unpaid", {
          method: "POST",
          headers: { Authorization: "Bearer wrong-secret" },
        });

        const res = await expireUnpaidPOST(req);
        expect(res.status).toBe(401);
      } finally {
        process.env.CRON_SECRET = origSecret;
      }
    });
  });

  describe("2. IDOR Prevention in Address Updating", () => {
    it("prevents User A from overwriting an address belonging to User B", async () => {
      // Seed victim address belonging to user_victim
      inMemoryAddresses.length = 0;
      inMemoryAddresses.push({
        id: "ADDR-VICTIM-1",
        userId: "user_victim",
        name: "Victim User",
        phone: "9876543210",
        addressLine1: "123 Secure St",
        city: "Hyderabad",
        state: "Telangana",
        pincode: "500081",
        addressType: "HOME",
        isDefault: true,
        createdAt: new Date().toISOString(),
      });

      // Attacker attempts to modify ADDR-VICTIM-1
      await expect(
        saveUserAddressToDB("user_attacker", {
          id: "ADDR-VICTIM-1",
          name: "Attacker Hijack",
          phone: "9999999999",
          addressLine1: "Hacked Address",
          city: "Attacker City",
          state: "Attacker State",
          pincode: "111111",
        })
      ).rejects.toThrow(/Unauthorized/);

      // Verify victim address remains intact
      const victimAddr = inMemoryAddresses.find((a) => a.id === "ADDR-VICTIM-1");
      expect(victimAddr?.name).toBe("Victim User");
      expect(victimAddr?.userId).toBe("user_victim");
    });
  });

  describe("3. Input Bounding & DoS Prevention in Cart API (/api/cart)", () => {
    it("rejects cart updates exceeding 50 items with 400", async () => {
      vi.spyOn(auth, "getSessionUser").mockResolvedValue({
        user: { id: "user_123", email: "test@partsly.in", role: "customer" },
      } as any);

      const massiveItems = Array.from({ length: 51 }, (_, i) => ({
        id: `item_${i}`,
        name: `Component ${i}`,
        price: 100,
        quantity: 1,
      }));

      const req = new Request("http://localhost:3000/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: massiveItems }),
      });

      const res = await cartPUT(req as any);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.message).toContain("Cart item count exceeds maximum permitted limit");
    });
  });

  describe("4. Maintenance Passkey Rate Limiting & Validation (/api/bypass)", () => {
    it("rejects invalid passkeys with 403", async () => {
      const req = new Request("http://localhost:3000/api/bypass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: "wrong_passkey_123" }),
      });

      const res = await bypassPOST(req as any);
      expect(res.status).toBe(403);
    });
  });

  describe("5. Sourcing Desk Input Validation (/api/sourcing/bom)", () => {
    it("rejects invalid email formats with 400", async () => {
      const req = new Request("http://localhost:3000/api/sourcing/bom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactEmail: "invalid-email-format",
          projectName: "IoT Sensor",
          bomItems: [{ partNumber: "ESP32", quantity: 5, targetPrice: 200 }],
        }),
      });

      const res = await bomPOST(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.error).toContain("valid contact email");
    });
  });
});
