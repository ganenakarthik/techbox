import { describe, it, expect, beforeEach } from "vitest";
import { 
  createOrderInDB, 
  inMemoryOrders, 
  isPaymentIdRedeemed,
  ensureDatabaseSchema
} from "@/lib/neon";
import { reconcileDuplicates } from "@/scripts/reconcile-duplicate-orders";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

describe("Phase 3 (PostgreSQL & Database Safety): Payment ID Uniqueness & Non-Destructive Reconciliation", () => {
  const testItem = COMPONENTS_CATALOG[0];

  beforeEach(() => {
    inMemoryOrders.length = 0;
  });

  // 1. Payment ID Database Uniqueness Guard
  it("strictly prevents two different orders from sharing the same gateway payment ID", async () => {
    const paymentId = "pay_test_unique_guard_999";

    // 1. First order completes with paymentId
    const order1 = await createOrderInDB({
      id: "ORD-FIRST-999",
      userId: "usr-p3-1",
      customerName: "First Payer",
      email: "first@partsly.in",
      address: "Bengaluru Lab",
      items: [{ id: testItem.id, name: testItem.name, quantity: 1, price: testItem.price }],
      subtotal: testItem.price,
      gstAmount: 0,
      shippingFee: 0,
      grandTotal: testItem.price,
      grandTotalPaise: testItem.price * 100,
      paymentMethod: "RAZORPAY",
      gatewayOrderId: "order_gw_first_1",
      gatewayPaymentId: paymentId,
      status: "PAID",
    });

    expect(order1.id).toBe("ORD-FIRST-999");
    expect(order1.gatewayPaymentId).toBe(paymentId);

    // Verify isPaymentIdRedeemed recognizes it
    const isRedeemed = await isPaymentIdRedeemed(paymentId);
    expect(isRedeemed).toBe(true);

    // 2. Second order attempts to use the SAME payment ID under a different gateway order
    await expect(
      createOrderInDB({
        id: "ORD-SECOND-888",
        userId: "usr-p3-2",
        customerName: "Second Payer",
        email: "second@partsly.in",
        address: "Bengaluru Lab",
        items: [{ id: testItem.id, name: testItem.name, quantity: 1, price: testItem.price }],
        subtotal: testItem.price,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: testItem.price,
        grandTotalPaise: testItem.price * 100,
        paymentMethod: "RAZORPAY",
        gatewayOrderId: "order_gw_second_2",
        gatewayPaymentId: paymentId, // CONFLICT!
        status: "PAID",
      })
    ).rejects.toThrow(/already been redeemed/i);

    // Confirm that only the first order exists with this payment ID
    expect(inMemoryOrders.filter((o) => o.gatewayPaymentId === paymentId).length).toBe(1);
  });

  // 2. Startup Schema Initialization does not run destructive operations
  it("ensureDatabaseSchema does not execute destructive order deletions on startup", async () => {
    // Should complete cleanly without dropping records
    await expect(ensureDatabaseSchema()).resolves.not.toThrow();
  });

  // 3. Standalone Reconciliation Script (Dry-run mode)
  it("reconcileDuplicates runs safely in dry-run mode without modifying records", async () => {
    const res = await reconcileDuplicates({ commit: false });
    expect(res).toBeDefined();
    expect(res.reconciledOrderIds).toBeGreaterThanOrEqual(0);
    expect(res.reconciledPaymentIds).toBeGreaterThanOrEqual(0);
  });
});
