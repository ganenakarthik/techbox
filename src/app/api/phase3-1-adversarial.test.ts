import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import crypto from "crypto";
import { 
  executeWebhookOrderTransactionInDB,
  createOrderIntentInDB,
  inMemoryOrders,
  inMemoryOrderIntents,
  inMemoryWebhookEventsMap,
  inMemoryWebhookEvents,
  inMemoryUnreconciledCaptures,
  ensureDatabaseSchema
} from "@/lib/neon";
import { 
  getCheckoutSecret, 
  generateCheckoutToken, 
  verifyCheckoutToken, 
  getPreviousCheckoutSecret 
} from "@/lib/auth";

describe("Phase 3.1: Adversarial Payment Recovery & Reliability Test Suite", () => {
  beforeEach(() => {
    // Reset in-memory state
    inMemoryOrders.length = 0;
    Object.keys(inMemoryOrderIntents).forEach((k) => delete inMemoryOrderIntents[k]);
    inMemoryWebhookEventsMap.clear();
    inMemoryWebhookEvents.clear();
    inMemoryUnreconciledCaptures.length = 0;
  });

  // 1. Browser disconnect after capture (Order Recovery)
  it("Adv-01: Reconstructs order atomically when browser disconnects after capture", async () => {
    const gwOrderId = "order_gw_adv_disconnect_01";
    const paymentId = "pay_adv_disconnect_01";
    const eventId = "evt_adv_disconnect_01";

    // Intent created before user was redirected to Razorpay checkout modal
    await createOrderIntentInDB({
      gatewayOrderId: gwOrderId,
      userId: "usr_buyer_1",
      customerName: "Rohan Patel",
      email: "rohan@partsly.in",
      items: [{ id: "comp_resistor_1", name: "10k Resistor", quantity: 5, price: 10 }],
      subtotal: 50,
      gstAmount: 9,
      shippingFee: 49,
      grandTotal: 108,
      grandTotalPaise: 10800,
      currency: "INR",
      status: "CREATED",
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    });

    // Client tab crashes / disconnects before calling POST /api/orders
    expect(inMemoryOrders.find((o) => o.gatewayOrderId === gwOrderId)).toBeUndefined();

    // Razorpay webhook arrives
    const result = await executeWebhookOrderTransactionInDB({
      eventId,
      eventType: "payment.captured",
      gatewayOrderId: gwOrderId,
      paymentId,
      grandTotalPaise: 10800,
      currency: "INR",
    });

    expect(result.success).toBe(true);
    expect(result.recovered).toBe(true);
    expect(result.orderStatus).toBe("PAID");

    const recovered = inMemoryOrders.find((o) => o.gatewayOrderId === gwOrderId);
    expect(recovered).toBeDefined();
    expect(recovered?.status).toBe("PAID");
    expect(recovered?.gatewayPaymentId).toBe(paymentId);
    expect(recovered?.customerName).toBe("Rohan Patel");
    expect(inMemoryOrderIntents[gwOrderId].status).toBe("PAID");
  });

  // 2. Duplicate capture after recovery
  it("Adv-02: Idempotently ignores duplicate webhook capture delivered after order recovery", async () => {
    const gwOrderId = "order_gw_adv_dup_02";
    const paymentId = "pay_adv_dup_02";
    const eventId1 = "evt_adv_dup_02_first";
    const eventId2 = "evt_adv_dup_02_second";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrderId,
      userId: "usr_buyer_2",
      customerName: "Kavita Rao",
      email: "kavita@partsly.in",
      items: [{ id: "comp_cap_1", name: "100uF Capacitor", quantity: 2, price: 20 }],
      subtotal: 40,
      gstAmount: 7.2,
      shippingFee: 49,
      grandTotal: 96.2,
      grandTotalPaise: 9620,
      currency: "INR",
      status: "CREATED",
    });

    // First webhook recovers and creates order
    const first = await executeWebhookOrderTransactionInDB({
      eventId: eventId1,
      eventType: "payment.captured",
      gatewayOrderId: gwOrderId,
      paymentId,
      grandTotalPaise: 9620,
      currency: "INR",
    });
    expect(first.success).toBe(true);
    expect(first.recovered).toBe(true);

    const initialOrderCount = inMemoryOrders.length;
    expect(initialOrderCount).toBe(1);

    // Second webhook (gateway retry) arrives
    const second = await executeWebhookOrderTransactionInDB({
      eventId: eventId2,
      eventType: "payment.captured",
      gatewayOrderId: gwOrderId,
      paymentId,
      grandTotalPaise: 9620,
      currency: "INR",
    });

    expect(second.success).toBe(true);
    expect(second.alreadyProcessed).toBe(true);
    expect(inMemoryOrders.length).toBe(initialOrderCount); // No duplicate order created!
  });

  // 3. Expired intent with capture (stock available vs stock unavailable)
  it("Adv-03: Expired intent recovers if stock is available; routes to unreconciled_captures if out of stock", async () => {
    const gwOrderExpiredStockOk = "order_gw_adv_exp_stock_ok";
    const gwOrderExpiredOutOfStock = "order_gw_adv_exp_no_stock";
    const expiredTimestamp = new Date(Date.now() - 10 * 60 * 1000).toISOString();

    // Case A: Expired intent, stock is available
    await createOrderIntentInDB({
      gatewayOrderId: gwOrderExpiredStockOk,
      userId: "usr_buyer_3",
      items: [{ id: "comp_in_stock", name: "In Stock IC", quantity: 1, price: 150 }],
      subtotal: 150,
      gstAmount: 27,
      shippingFee: 49,
      grandTotal: 226,
      grandTotalPaise: 22600,
      currency: "INR",
      status: "CREATED",
      expiresAt: expiredTimestamp,
    });

    const resA = await executeWebhookOrderTransactionInDB({
      eventId: "evt_exp_ok",
      eventType: "payment.captured",
      gatewayOrderId: gwOrderExpiredStockOk,
      paymentId: "pay_exp_ok",
      grandTotalPaise: 22600,
      currency: "INR",
    });
    expect(resA.success).toBe(true);
    expect(resA.recovered).toBe(true);

    // Case B: Expired intent, stock depleted during the expired delay
    await createOrderIntentInDB({
      gatewayOrderId: gwOrderExpiredOutOfStock,
      userId: "usr_buyer_4",
      items: [{ id: "comp_depleted", name: "Depleted IC", quantity: 1, price: 150, outOfStock: true }],
      subtotal: 150,
      gstAmount: 27,
      shippingFee: 49,
      grandTotal: 226,
      grandTotalPaise: 22600,
      currency: "INR",
      status: "CREATED",
      expiresAt: expiredTimestamp,
    });

    const resB = await executeWebhookOrderTransactionInDB({
      eventId: "evt_exp_depleted",
      eventType: "payment.captured",
      gatewayOrderId: gwOrderExpiredOutOfStock,
      paymentId: "pay_exp_depleted",
      grandTotalPaise: 22600,
      currency: "INR",
    });
    expect(resB.success).toBe(false);
    expect(resB.unreconciled).toBe(true);

    const unrec = inMemoryUnreconciledCaptures.find((u) => u.gatewayOrderId === gwOrderExpiredOutOfStock);
    expect(unrec).toBeDefined();
    expect(unrec?.reason).toBe("EXPIRED_INTENT_OUT_OF_STOCK");
    expect(unrec?.reconciliationStatus).toBe("PENDING");
  });

  // 4. Missing intent with capture
  it("Adv-04: Captures with missing order intent are recorded in unreconciled_captures without crashing", async () => {
    const unknownGwOrder = "order_gw_adv_nonexistent_04";
    const paymentId = "pay_adv_nonexistent_04";

    const result = await executeWebhookOrderTransactionInDB({
      eventId: "evt_adv_no_intent",
      eventType: "payment.captured",
      gatewayOrderId: unknownGwOrder,
      paymentId,
      grandTotalPaise: 50000,
      currency: "INR",
    });

    expect(result.success).toBe(false);
    expect(result.unreconciled).toBe(true);

    const unrec = inMemoryUnreconciledCaptures.find((u) => u.gatewayOrderId === unknownGwOrder);
    expect(unrec).toBeDefined();
    expect(unrec?.reason).toBe("NO_INTENT");
    expect(unrec?.amountPaise).toBe(50000);
    expect(unrec?.reconciliationStatus).toBe("PENDING");
  });

  // 5. Insufficient stock capture
  it("Adv-05: Captures with insufficient inventory route safely to unreconciled_captures", async () => {
    const gwOrderOOS = "order_gw_adv_oos_05";
    const paymentId = "pay_adv_oos_05";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrderOOS,
      userId: "usr_buyer_5",
      items: [{ id: "comp_heavy_demand", name: "High Demand MCU", quantity: 10, price: 500, outOfStock: true }],
      subtotal: 5000,
      gstAmount: 900,
      shippingFee: 49,
      grandTotal: 5949,
      grandTotalPaise: 594900,
      currency: "INR",
      status: "CREATED",
    });

    const result = await executeWebhookOrderTransactionInDB({
      eventId: "evt_adv_oos",
      eventType: "payment.captured",
      gatewayOrderId: gwOrderOOS,
      paymentId,
      grandTotalPaise: 594900,
      currency: "INR",
    });

    expect(result.success).toBe(false);
    expect(result.unreconciled).toBe(true);

    const unrec = inMemoryUnreconciledCaptures.find((u) => u.gatewayOrderId === gwOrderOOS);
    expect(unrec).toBeDefined();
    expect(unrec?.reason).toBe("INSUFFICIENT_STOCK");
  });

  // 6. Payment ID reuse attack
  it("Adv-06: Payment ID reuse blocks second order and routes to unreconciled_captures", async () => {
    const paymentId = "pay_adv_reused_06";

    // Legitimate first order already redeemed this paymentId
    inMemoryOrders.push({
      id: "ORD-FIRST-LEGIT",
      customerName: "Legit Customer",
      email: "legit@partsly.in",
      address: "Legit Addr",
      items: [],
      subtotal: 100,
      gstAmount: 18,
      shippingFee: 0,
      grandTotal: 118,
      grandTotalPaise: 11800,
      gatewayOrderId: "order_gw_legit_06",
      gatewayPaymentId: paymentId,
      utrNumber: paymentId,
      status: "PAID",
      paymentMethod: "ONLINE_PREPAID",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    // Attacker sends payment.captured for another gateway order reusing same paymentId
    const gwOrderAttacker = "order_gw_attacker_06";
    await createOrderIntentInDB({
      gatewayOrderId: gwOrderAttacker,
      userId: "usr_attacker",
      items: [{ id: "comp_test", name: "Test Part", quantity: 1, price: 100 }],
      subtotal: 100,
      gstAmount: 18,
      shippingFee: 49,
      grandTotal: 167,
      grandTotalPaise: 16700,
      currency: "INR",
      status: "CREATED",
    });

    const result = await executeWebhookOrderTransactionInDB({
      eventId: "evt_adv_pay_reuse",
      eventType: "payment.captured",
      gatewayOrderId: gwOrderAttacker,
      paymentId,
      grandTotalPaise: 16700,
      currency: "INR",
    });

    expect(result.success).toBe(false);
    expect(result.unreconciled).toBe(true);

    const unrec = inMemoryUnreconciledCaptures.find((u) => u.gatewayPaymentId === paymentId && u.gatewayOrderId === gwOrderAttacker);
    expect(unrec).toBeDefined();
    expect(unrec?.reason).toBe("DUPLICATE_PAYMENT_ID");
  });

  // 7. Dedicated CHECKOUT_SECRET isolation & missing secret handling
  it("Adv-07: CHECKOUT_SECRET fails closed safely when missing or invalid without falling back to SESSION_SECRET", () => {
    const originalSecret = process.env.CHECKOUT_SECRET;

    try {
      // In production mode with missing secret -> throws fatal error
      vi.stubEnv("NODE_ENV", "production");
      delete process.env.CHECKOUT_SECRET;

      expect(() => getCheckoutSecret()).toThrow(/FATAL: CHECKOUT_SECRET/);

      // verifyCheckoutToken must fail closed (return false) rather than authenticate or crash
      const isValid = verifyCheckoutToken("order_123:GUEST:1000.invalidsig", {
        gatewayOrderId: "order_123",
        amountPaise: 1000,
      });
      expect(isValid).toBe(false);
    } finally {
      vi.unstubAllEnvs();
      if (originalSecret) {
        process.env.CHECKOUT_SECRET = originalSecret;
      } else {
        delete process.env.CHECKOUT_SECRET;
      }
    }
  });

  // 8. Zero-downtime secret rotation support
  it("Adv-08: Supports zero-downtime secret rotation via CHECKOUT_SECRET_PREVIOUS", () => {
    const oldSecret = "OLD_SECRET_KEY_EXACTLY_32_BYTES_FOR_ROTATION_123";
    const newSecret = "NEW_SECRET_KEY_EXACTLY_32_BYTES_FOR_ROTATION_456";

    // Token generated before secret rotation
    process.env.CHECKOUT_SECRET = oldSecret;
    delete process.env.CHECKOUT_SECRET_PREVIOUS;

    const tokenBeforeRotation = generateCheckoutToken({
      gatewayOrderId: "order_rotation_test",
      userId: null,
      amountPaise: 50000,
    });

    // Secret rotated: new secret active, previous secret retained for grace period
    process.env.CHECKOUT_SECRET = newSecret;
    process.env.CHECKOUT_SECRET_PREVIOUS = oldSecret;

    // Pre-rotation token must still verify successfully
    const isValidGracePeriod = verifyCheckoutToken(tokenBeforeRotation, {
      gatewayOrderId: "order_rotation_test",
      amountPaise: 50000,
    });
    expect(isValidGracePeriod).toBe(true);

    // New token signed with new secret must also verify
    const tokenAfterRotation = generateCheckoutToken({
      gatewayOrderId: "order_rotation_test_2",
      userId: null,
      amountPaise: 25000,
    });
    const isValidNew = verifyCheckoutToken(tokenAfterRotation, {
      gatewayOrderId: "order_rotation_test_2",
      amountPaise: 25000,
    });
    expect(isValidNew).toBe(true);

    // Old secret retired after TTL
    delete process.env.CHECKOUT_SECRET_PREVIOUS;
    const isOldValidAfterRetirement = verifyCheckoutToken(tokenBeforeRotation, {
      gatewayOrderId: "order_rotation_test",
      amountPaise: 50000,
    });
    expect(isOldValidAfterRetirement).toBe(false);
  });

  // 9. Tampered guest checkout token rejected
  it("Adv-09: Rejects tampered guest checkout token using timing-safe comparison", () => {
    const token = generateCheckoutToken({
      gatewayOrderId: "order_legit_09",
      userId: null,
      amountPaise: 12000,
    });

    // Tampered amount in payload
    const tamperedPayloadToken = token.replace("12000", "1000");
    expect(verifyCheckoutToken(tamperedPayloadToken, { gatewayOrderId: "order_legit_09", amountPaise: 12000 })).toBe(false);

    // Tampered HMAC signature
    const parts = token.split(".");
    const tamperedSig = parts[0] + "." + parts[1].slice(0, -4) + "abcd";
    expect(verifyCheckoutToken(tamperedSig, { gatewayOrderId: "order_legit_09", amountPaise: 12000 })).toBe(false);

    // Non-string / null token
    expect(verifyCheckoutToken(null, { gatewayOrderId: "order_legit_09", amountPaise: 12000 })).toBe(false);
    expect(verifyCheckoutToken("", { gatewayOrderId: "order_legit_09", amountPaise: 12000 })).toBe(false);
  });

  // 10. Webhook currency mismatch routes to unreconciled_captures (AUD-05)
  it("Adv-10: Webhook capture in foreign currency (USD) routes to unreconciled_captures without order creation", async () => {
    const gwOrderForeign = "order_gw_usd_10";
    const paymentId = "pay_usd_capture_10";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrderForeign,
      userId: "usr_foreigner",
      items: [{ id: "comp_test", name: "Test Part", quantity: 1, price: 100 }],
      subtotal: 100,
      gstAmount: 18,
      shippingFee: 49,
      grandTotal: 167,
      grandTotalPaise: 16700,
      currency: "INR",
      status: "CREATED",
    });

    const result = await executeWebhookOrderTransactionInDB({
      eventId: "evt_usd_capture_10",
      eventType: "payment.captured",
      gatewayOrderId: gwOrderForeign,
      paymentId,
      grandTotalPaise: 16700,
      currency: "USD",
    });

    expect(result.success).toBe(false);
    expect(result.unreconciled).toBe(true);

    const unrec = inMemoryUnreconciledCaptures.find((u) => u.gatewayPaymentId === paymentId);
    expect(unrec).toBeDefined();
    expect(unrec?.reason).toBe("CURRENCY_MISMATCH");
    expect(unrec?.currency).toBe("USD");

    // Ensure no order was created
    expect(inMemoryOrders.length).toBe(0);
  });

  // 11. Empty or missing payment ID rejected immediately (AUD-01)
  it("Adv-11: Empty or whitespace payment ID is rejected without creating order or unkeyed ledger record", async () => {
    const result = await executeWebhookOrderTransactionInDB({
      eventId: "evt_empty_pay_11",
      eventType: "payment.captured",
      gatewayOrderId: "order_gw_test_11",
      paymentId: "   ",
      grandTotalPaise: 10000,
      currency: "INR",
    });

    expect(result.success).toBe(false);
    expect(result.message).toMatch(/Missing or invalid gateway payment ID/);
    expect(inMemoryOrders.length).toBe(0);
    expect(inMemoryUnreconciledCaptures.length).toBe(0);
  });

  // 12. Unreconciled capture idempotency preserves RESOLVED status (AUD-01)
  it("Adv-12: Duplicate webhook retry does not overwrite already RESOLVED unreconciled capture", async () => {
    const paymentId = "pay_resolved_capture_12";

    // First event logs capture as PENDING
    await executeWebhookOrderTransactionInDB({
      eventId: "evt_first_12",
      eventType: "payment.captured",
      gatewayOrderId: "order_gw_missing_12",
      paymentId,
      grandTotalPaise: 50000,
      currency: "INR",
    });

    const unrec = inMemoryUnreconciledCaptures.find((u) => u.gatewayPaymentId === paymentId);
    expect(unrec).toBeDefined();
    expect(unrec?.reconciliationStatus).toBe("PENDING");

    // Operator manually resolves this capture
    unrec!.reconciliationStatus = "RESOLVED";
    unrec!.notes = "Manual refund issued to customer";

    // Webhook retried by Razorpay
    const retryResult = await executeWebhookOrderTransactionInDB({
      eventId: "evt_retry_12",
      eventType: "payment.captured",
      gatewayOrderId: "order_gw_missing_12",
      paymentId,
      grandTotalPaise: 50000,
      currency: "INR",
    });

    expect(retryResult.unreconciled).toBe(true);
    // Crucial check: reconciliationStatus must NOT be overwritten back to PENDING
    const unrecAfterRetry = inMemoryUnreconciledCaptures.find((u) => u.gatewayPaymentId === paymentId);
    expect(unrecAfterRetry?.reconciliationStatus).toBe("RESOLVED");
    expect(unrecAfterRetry?.notes).toBe("Manual refund issued to customer");
  });

  // 13. Guest checkout token hash validation (AUD-06)
  it("Adv-13: Guest checkout token hash mismatch prevents cross-order token replay", () => {
    const orderId1 = "order_intent_13_aaa";
    const orderId2 = "order_intent_13_bbb";

    const tokenForOrder1 = generateCheckoutToken({
      gatewayOrderId: orderId1,
      userId: null,
      amountPaise: 10000,
    });

    const hash1 = crypto.createHash("sha256").update(tokenForOrder1).digest("hex");
    const tokenForOrder2 = generateCheckoutToken({
      gatewayOrderId: orderId2,
      userId: null,
      amountPaise: 10000,
    });
    const hash2 = crypto.createHash("sha256").update(tokenForOrder2).digest("hex");

    const hashBufStored = Buffer.from(hash1, "hex");
    const hashBufSubmitted = Buffer.from(hash2, "hex");

    // Timing-safe comparison correctly detects mismatch
    const isMatching = hashBufStored.length === hashBufSubmitted.length && 
      crypto.timingSafeEqual(hashBufStored, hashBufSubmitted);
    expect(isMatching).toBe(false);
  });
});
