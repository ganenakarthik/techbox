import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { 
  createOrderInDB,
  getOrderByIdFromDB,
  inMemoryOrders,
  inMemoryUsers,
  getInMemoryProductStock,
  setInMemoryProductStock,
  deductOrderStockInDB,
  restoreOrderStockInDB
} from "@/lib/neon";
import { PATCH as updateAdminOrder } from "../admin/orders/route";
import { GET as getCustomerOrder } from "./route";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { createSessionToken } from "@/lib/auth";
import { clearRateLimitStore } from "@/lib/rateLimit";

describe("Real-Time Inventory Tracking & Order Status Lifecycle", () => {
  const originalEnv = { ...process.env };
  const testProduct = COMPONENTS_CATALOG[0]; // e.g. Arduino Uno or ESP32
  let adminCookie = "";

  beforeEach(async () => {
    process.env = { ...originalEnv };
    (process.env as any).NODE_ENV = "test";
    inMemoryOrders.length = 0;
    clearRateLimitStore();

    adminCookie = await createSessionToken({
      id: "admin-1",
      email: "admin@partsly.in",
      role: "admin",
    });

    // Ensure admin user exists in in-memory DB
    if (!inMemoryUsers.find((u) => u.email === "admin@partsly.in")) {
      inMemoryUsers.push({
        id: "admin-1",
        name: "System Administrator",
        email: "admin@partsly.in",
        role: "admin",
        passwordHash: "hash123",
        createdAt: new Date().toISOString(),
      });
    }

    // Reset test product stock to 10
    setInMemoryProductStock(testProduct.id, 10);
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  // =========================================================================
  // 1. INVENTORY TRACKING: STOCK REDUCES ONLY AFTER PAYMENT IS CONFIRMED
  // =========================================================================
  describe("1. Stock Reduction Only After Payment Confirmation", () => {
    it("does NOT reduce stock when an order is created with status PENDING_PAYMENT", async () => {
      const initialStock = getInMemoryProductStock(testProduct.id);

      const order = await createOrderInDB({
        id: "ORD-PENDING-01",
        userId: "usr-01",
        customerName: "Pending Buyer",
        email: "pending@partsly.in",
        address: "Hyderabad",
        items: [{ id: testProduct.id, name: testProduct.name, quantity: 2, price: testProduct.price }],
        subtotal: testProduct.price * 2,
        shippingFee: 0,
        gstAmount: 0,
        grandTotal: testProduct.price * 2,
        paymentMethod: "RAZORPAY",
        status: "PENDING_PAYMENT",
      });

      // Stock must NOT be reduced while payment is unconfirmed
      const currentStock = getInMemoryProductStock(testProduct.id);
      expect(currentStock).toBe(initialStock);
      expect(order.inventoryStatus).toBe("UNCONFIRMED");
    });

    it("reduces stock when payment is confirmed (PAID or PLACED)", async () => {
      const initialStock = getInMemoryProductStock(testProduct.id);

      // Create pending order
      const order = await createOrderInDB({
        id: "ORD-CONFIRM-01",
        userId: "usr-02",
        customerName: "Confirmed Buyer",
        email: "confirmed@partsly.in",
        address: "Hyderabad",
        items: [{ id: testProduct.id, name: testProduct.name, quantity: 3, price: testProduct.price }],
        subtotal: testProduct.price * 3,
        shippingFee: 0,
        gstAmount: 0,
        grandTotal: testProduct.price * 3,
        paymentMethod: "RAZORPAY",
        status: "PENDING_PAYMENT",
      });

      expect(getInMemoryProductStock(testProduct.id)).toBe(initialStock);

      // Confirm payment
      order.status = "PAID";
      const deductRes = await deductOrderStockInDB(order.id);
      expect(deductRes.success).toBe(true);

      // Stock must now be reduced by 3
      const updatedStock = getInMemoryProductStock(testProduct.id);
      expect(updatedStock).toBe(initialStock - 3);

      const savedOrder = await getOrderByIdFromDB(order.id);
      expect(savedOrder?.inventoryStatus).toBe("COMMITTED");
    });
  });

  // =========================================================================
  // 2. CONCURRENCY: TWO PEOPLE CANNOT BUY THE LAST ITEM AT THE SAME TIME
  // =========================================================================
  describe("2. Concurrency Control (Zero Overselling Guarantee)", () => {
    it("guarantees that when 1 item is left, exactly one buyer succeeds and the second is rejected", async () => {
      // Set warehouse stock to exactly 1
      setInMemoryProductStock(testProduct.id, 1);
      expect(getInMemoryProductStock(testProduct.id)).toBe(1);

      // Buyer A and Buyer B both initiate checkout for 1 unit
      const orderA = await createOrderInDB({
        id: "ORD-BUYER-A",
        userId: "usr-a",
        customerName: "Buyer Alice",
        email: "alice@partsly.in",
        address: "Hyderabad",
        items: [{ id: testProduct.id, name: testProduct.name, quantity: 1, price: testProduct.price }],
        subtotal: testProduct.price,
        shippingFee: 0,
        gstAmount: 0,
        grandTotal: testProduct.price,
        paymentMethod: "RAZORPAY",
        status: "PENDING_PAYMENT",
      });

      const orderB = await createOrderInDB({
        id: "ORD-BUYER-B",
        userId: "usr-b",
        customerName: "Buyer Bob",
        email: "bob@partsly.in",
        address: "Bangalore",
        items: [{ id: testProduct.id, name: testProduct.name, quantity: 1, price: testProduct.price }],
        subtotal: testProduct.price,
        shippingFee: 0,
        gstAmount: 0,
        grandTotal: testProduct.price,
        paymentMethod: "RAZORPAY",
        status: "PENDING_PAYMENT",
      });

      // Alice and Bob attempt to confirm payment at the exact same instant
      const [resA, resB] = await Promise.all([
        deductOrderStockInDB(orderA.id),
        deductOrderStockInDB(orderB.id),
      ]);

      const successCount = [resA, resB].filter((r) => r.success).length;
      const failCount = [resA, resB].filter((r) => !r.success).length;

      // Exactly ONE succeeds, exactly ONE fails
      expect(successCount).toBe(1);
      expect(failCount).toBe(1);

      // Remaining stock must be 0, NEVER negative
      expect(getInMemoryProductStock(testProduct.id)).toBe(0);

      const failedResult = [resA, resB].find((r) => !r.success);
      expect(failedResult?.error).toMatch(/insufficient warehouse stock/i);
    });
  });

  // =========================================================================
  // 3. ADMIN STATUS UPDATES (PLACED, PACKED, SHIPPED, DELIVERED, CANCELLED)
  // =========================================================================
  describe("3. Admin Order Status Updates & Stock Restoration", () => {
    it("allows admin to advance status through Placed -> Packed -> Shipped -> Delivered", async () => {
      // 1. Initial order placed
      const order = await createOrderInDB({
        id: "ORD-LIFECYCLE-01",
        userId: "usr-lifecycle",
        customerName: "Lifecycle Customer",
        email: "customer@partsly.in",
        address: "Hyderabad",
        items: [{ id: testProduct.id, name: testProduct.name, quantity: 1, price: testProduct.price }],
        subtotal: testProduct.price,
        shippingFee: 0,
        gstAmount: 0,
        grandTotal: testProduct.price,
        paymentMethod: "RAZORPAY",
        status: "PLACED",
      });

      // 2. Admin marks order as PACKED
      const reqPack = new Request("http://localhost:3000/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `partsly_session=${adminCookie}`,
        },
        body: JSON.stringify({
          orderId: order.id,
          newStatus: "PACKED",
        }),
      });
      const resPack = await updateAdminOrder(reqPack);
      expect(resPack.status).toBe(200);

      let saved = await getOrderByIdFromDB(order.id);
      expect(saved?.status).toBe("PACKED");

      // 3. Admin marks order as SHIPPED with Tracking Details
      const reqShip = new Request("http://localhost:3000/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `partsly_session=${adminCookie}`,
        },
        body: JSON.stringify({
          orderId: order.id,
          newStatus: "SHIPPED",
          courierPartner: "Delhivery Express",
          trackingNumber: "DEL-9922118833",
        }),
      });
      const resShip = await updateAdminOrder(reqShip);
      expect(resShip.status).toBe(200);

      saved = await getOrderByIdFromDB(order.id);
      expect(saved?.status).toBe("SHIPPED");
      expect(saved?.courierPartner).toBe("Delhivery Express");
      expect(saved?.trackingNumber).toBe("DEL-9922118833");

      // 4. Admin marks order as DELIVERED
      const reqDeliver = new Request("http://localhost:3000/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `partsly_session=${adminCookie}`,
        },
        body: JSON.stringify({
          orderId: order.id,
          newStatus: "DELIVERED",
        }),
      });
      const resDeliver = await updateAdminOrder(reqDeliver);
      expect(resDeliver.status).toBe(200);

      saved = await getOrderByIdFromDB(order.id);
      expect(saved?.status).toBe("DELIVERED");
    });

    it("restores stock automatically when an admin cancels an order whose stock was committed", async () => {
      const initialStock = getInMemoryProductStock(testProduct.id);

      const order = await createOrderInDB({
        id: "ORD-CANCEL-RESTOCK-01",
        userId: "usr-cancel",
        customerName: "Cancel Customer",
        email: "cancel@partsly.in",
        address: "Hyderabad",
        items: [{ id: testProduct.id, name: testProduct.name, quantity: 2, price: testProduct.price }],
        subtotal: testProduct.price * 2,
        shippingFee: 0,
        gstAmount: 0,
        grandTotal: testProduct.price * 2,
        paymentMethod: "RAZORPAY",
        status: "PLACED", // Stock committed upon placement
      });

      // Stock was reduced by 2
      expect(getInMemoryProductStock(testProduct.id)).toBe(initialStock - 2);

      // Admin cancels the order
      const reqCancel = new Request("http://localhost:3000/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `partsly_session=${adminCookie}`,
        },
        body: JSON.stringify({
          orderId: order.id,
          newStatus: "CANCELLED",
        }),
      });

      const resCancel = await updateAdminOrder(reqCancel);
      expect(resCancel.status).toBe(200);

      // Verify status is CANCELLED and stock is RESTORED
      const saved = await getOrderByIdFromDB(order.id);
      expect(saved?.status).toBe("CANCELLED");
      expect(saved?.inventoryStatus).toBe("RESTOCKED");
      expect(getInMemoryProductStock(testProduct.id)).toBe(initialStock);
    });
  });

  // =========================================================================
  // 4. CUSTOMER ORDER VISIBILITY
  // =========================================================================
  describe("4. Customer Order Visibility (/api/orders)", () => {
    it("allows customer to track order status and tracking details using guest lookup", async () => {
      const order = await createOrderInDB({
        id: "ORD-GUEST-TRACK-01",
        customerName: "Guest Tracker",
        email: "guest.track@partsly.in",
        address: "Hyderabad",
        items: [{ id: testProduct.id, name: testProduct.name, quantity: 1, price: testProduct.price }],
        subtotal: testProduct.price,
        shippingFee: 0,
        gstAmount: 0,
        grandTotal: testProduct.price,
        paymentMethod: "RAZORPAY",
        status: "SHIPPED",
        courierPartner: "BlueDart Aviation",
        trackingNumber: "BLU-882299",
      });

      // Customer fetches order via guest tracking
      const req = new Request(
        `http://localhost:3000/api/orders?orderId=${order.id}&email=guest.track@partsly.in`
      );
      const res = await getCustomerOrder(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.order.status).toBe("SHIPPED");
      expect(data.order.trackingNumber).toBe("BLU-882299");
      expect(data.order.courierPartner).toBe("BlueDart Aviation");
    });
  });
});
