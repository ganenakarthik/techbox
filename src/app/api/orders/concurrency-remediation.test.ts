import { describe, it, expect, beforeEach } from "vitest";
import {
  createOrderInDB,
  deductOrderStockInDB,
  expireUnpaidOrdersInDB,
  inMemoryOrders,
  usedQuoteIds,
  getInMemoryProductStock,
  setInMemoryProductStock,
} from "@/lib/neon";
import { isQuoteUsed, markQuoteAsUsed } from "@/lib/quotes";

describe("Partsly Production Concurrency & Race-Condition Audit Remediation", () => {
  beforeEach(() => {
    inMemoryOrders.length = 0;
    usedQuoteIds.clear();
    setInMemoryProductStock("prt-007-esp32-devkit-v1-wroom-32", 10);
  });

  it("prevents quote double-spending under concurrent checkouts", async () => {
    const testQuoteId = `quote_custom_pcb_${Date.now()}`;

    // Worker 1 and Worker 2 try to place orders with the exact same custom fabrication quote simultaneously
    const worker1Promise = createOrderInDB({
      id: `ORD-Q1-${Date.now()}`,
      customerName: "Buyer Alpha",
      email: "buyer_alpha@partsly.in",
      address: "Bangalore",
      items: [
        {
          id: `item_${testQuoteId}`,
          quoteId: testQuoteId,
          name: "Custom 4-Layer High-Frequency PCB",
          price: 1850,
          quantity: 1,
        },
      ],
      subtotal: 1850,
      grandTotal: 2183,
      status: "PAID",
      paymentMethod: "RAZORPAY",
      createdAt: new Date().toISOString(),
    });

    const worker2Promise = createOrderInDB({
      id: `ORD-Q2-${Date.now()}`,
      customerName: "Buyer Beta",
      email: "buyer_beta@partsly.in",
      address: "Hyderabad",
      items: [
        {
          id: `item_${testQuoteId}`,
          quoteId: testQuoteId,
          name: "Custom 4-Layer High-Frequency PCB",
          price: 1850,
          quantity: 1,
        },
      ],
      subtotal: 1850,
      grandTotal: 2183,
      status: "PAID",
      paymentMethod: "RAZORPAY",
      createdAt: new Date().toISOString(),
    });

    const results = await Promise.allSettled([worker1Promise, worker2Promise]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    // Exactly ONE order must succeed; the duplicate quote redemption must be rejected!
    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);
    await expect(isQuoteUsed(testQuoteId)).resolves.toBe(true);
  });

  it("does not restore inventory for expired unpaid orders if stock was never deducted (zero phantom stock)", async () => {
    const productId = "prt-007-esp32-devkit-v1-wroom-32";
    setInMemoryProductStock(productId, 10);

    // Create an unconfirmed pending payment order 30 minutes in the past
    const pastDate = new Date(Date.now() - 30 * 60 * 1000).toISOString();
    await createOrderInDB({
      id: `ORD-EXPIRE-UNPAID-${Date.now()}`,
      customerName: "Abandoned Cart Customer",
      email: "abandoned@partsly.in",
      address: "Delhi",
      items: [
        {
          id: productId,
          name: "ESP32 DevKit",
          price: 349,
          quantity: 4,
        },
      ],
      subtotal: 1396,
      grandTotal: 1647,
      status: "PENDING_PAYMENT",
      paymentMethod: "RAZORPAY",
      createdAt: pastDate,
    });

    // Stock was not deducted because order is unconfirmed
    expect(getInMemoryProductStock(productId)).toBe(10);

    // Run order expiry
    const result = await expireUnpaidOrdersInDB(15);
    expect(result.expiredCount).toBe(1);

    // Stock must remain 10 (NOT inflated to 14!)
    expect(getInMemoryProductStock(productId)).toBe(10);
  });

  it("prevents double-deduction on idempotent repeated deductOrderStockInDB calls", async () => {
    const productId = "prt-007-esp32-devkit-v1-wroom-32";
    setInMemoryProductStock(productId, 10);

    const order = await createOrderInDB({
      id: `ORD-DEDUCT-IDEMPOTENT-${Date.now()}`,
      customerName: "Buyer Gamma",
      email: "gamma@partsly.in",
      address: "Pune",
      items: [
        {
          id: productId,
          name: "ESP32 DevKit",
          price: 349,
          quantity: 3,
        },
      ],
      subtotal: 1047,
      grandTotal: 1235,
      status: "PENDING_PAYMENT",
      paymentMethod: "RAZORPAY",
      createdAt: new Date().toISOString(),
    });

    // First payment confirmation deducts 3 items (10 -> 7)
    const firstDeduct = await deductOrderStockInDB(order.id);
    expect(firstDeduct.success).toBe(true);
    expect(getInMemoryProductStock(productId)).toBe(7);

    // Concurrent / duplicate webhook retry must be idempotent and NOT deduct again
    const secondDeduct = await deductOrderStockInDB(order.id);
    expect(secondDeduct.success).toBe(true);
    expect(getInMemoryProductStock(productId)).toBe(7);
  });
});
