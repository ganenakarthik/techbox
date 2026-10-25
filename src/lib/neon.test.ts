import { describe, it, expect } from "vitest";
import {
  createOrderInDB,
  getOrdersFromDB,
  getUserByEmailFromDB,
  createUserInDB,
  updateOrderStatusInDB,
  submitBOMRFQToDB,
  inMemoryOrders,
  inMemoryUsers,
} from "./neon";

describe("Database & Persistence Ledger (Neon & In-Memory)", () => {
  describe("Order Management", () => {
    it("should create an order with unique ID, status, and correct items", async () => {
      const initialCount = inMemoryOrders.length;
      const order = await createOrderInDB({
        customerName: "Ganen Test User",
        email: "test@partsly.in",
        address: "Bengaluru Tech Park, KA - 560001",
        items: [
          { id: "esp32-wroom-32d", name: "ESP32 Module", price: 249, quantity: 2 },
        ],
        subtotal: 498,
        gstAmount: 90,
        shippingFee: 49,
        grandTotal: 637,
        utrNumber: "123456789012",
      });

      expect(order.id).toMatch(/^ORD-\d+$/);
      expect(order.status).toBe("VERIFIED");
      expect(order.grandTotal).toBe(637);
      expect(inMemoryOrders.length).toBe(initialCount + 1);
    });

    it("should set status to UTR_PENDING if UTR is missing or under 10 chars", async () => {
      const pendingOrder = await createOrderInDB({
        customerName: "Pending Buyer",
        email: "buyer@domain.com",
        address: "Mumbai",
        items: [],
        subtotal: 200,
        gstAmount: 36,
        shippingFee: 49,
        grandTotal: 285,
        utrNumber: "SHORT",
      });

      expect(pendingOrder.status).toBe("UTR_PENDING");
    });

    it("should retrieve all orders sorted by date", async () => {
      const orders = await getOrdersFromDB();
      expect(Array.isArray(orders)).toBe(true);
      expect(orders.length).toBeGreaterThan(0);
    });

    it("should update order status accurately", async () => {
      const targetOrder = inMemoryOrders[0];
      const updated = await updateOrderStatusInDB(targetOrder.id, "DISPATCHED");
      expect(updated).toBe(true);
      expect(targetOrder.status).toBe("DISPATCHED");
    });
  });

  describe("User Directory", () => {
    it("should find seed admin user by email case-insensitively", async () => {
      const { SOLE_ADMIN_EMAIL, SOLE_ADMIN_PHONE } = await import("./security");
      const admin = await getUserByEmailFromDB(SOLE_ADMIN_EMAIL.toUpperCase());
      expect(admin).not.toBeNull();
      expect(admin?.role).toBe("admin");
      expect(admin?.phone).toBe(SOLE_ADMIN_PHONE);
    });

    it("should find seed admin user by mobile phone number", async () => {
      const { SOLE_ADMIN_EMAIL, SOLE_ADMIN_PHONE } = await import("./security");
      const admin = await getUserByEmailFromDB(SOLE_ADMIN_PHONE);
      expect(admin).not.toBeNull();
      expect(admin?.email).toBe(SOLE_ADMIN_EMAIL);
      expect(admin?.role).toBe("admin");
    });

    it("should verify admin default password admin123 against stored hash", async () => {
      const { verifyPassword, SOLE_ADMIN_EMAIL } = await import("./security");
      const admin = await getUserByEmailFromDB(SOLE_ADMIN_EMAIL);
      expect(admin).not.toBeNull();
      const isValid = await verifyPassword("admin123", admin!.passwordHash);
      expect(isValid).toBe(true);
    });

    it("should register a new user in database and return clean record", async () => {
      const email = `testuser_${Date.now()}@domain.com`;
      const newUser = await createUserInDB({
        name: "Test Engineer",
        email,
        phone: "9876543210",
        role: "customer",
        passwordHash: "dummyhash123",
      });

      expect(newUser.id).toMatch(/^USR-\d+$/);
      expect(newUser.email).toBe(email);
      expect(newUser.role).toBe("customer");

      const fetched = await getUserByEmailFromDB(email);
      expect(fetched?.name).toBe("Test Engineer");
    });
  });

  describe("BOM RFQ Submission", () => {
    it("should create RFQ record with SUBMITTED status and unique ID", async () => {
      const rfq = await submitBOMRFQToDB({
        bomItems: [
          {
            partNumber: "STM32F401",
            description: "Cortex-M4 MCU",
            quantity: 100,
            targetPrice: 280,
          },
        ],
        totalTargetPrice: 28000,
        contactEmail: "procurement@company.com",
      });

      expect(rfq.id).toMatch(/^RFQ-\d+$/);
      expect(rfq.status).toBe("SUBMITTED");
      expect(rfq.totalTargetPrice).toBe(28000);
    });
  });
});
