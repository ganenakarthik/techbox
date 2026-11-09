import { describe, it, expect, beforeEach, afterEach } from "vitest";
import crypto from "crypto";
import { POST as handleWebhook } from "./webhooks/razorpay/route";
import { 
  createOrderInDB, 
  inMemoryOrders, 
  inMemoryOrderIntents, 
  inMemoryWebhookEvents,
  inMemoryWebhookEventsMap,
  inMemoryUnreconciledCaptures,
  createOrderIntentInDB,
  getOrderByGatewayOrderIdFromDB
} from "@/lib/neon";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

describe("Phase 3 (P1): Webhook Crash & Retry Resilience State Machine", () => {
  const originalEnv = { ...process.env };
  const webhookSecret = "PARTSLY_DEV_TEST_WEBHOOK_SECRET_32_CHARS";
  const testItem = COMPONENTS_CATALOG[0];

  beforeEach(async () => {
    process.env = { ...originalEnv };
    process.env.RAZORPAY_WEBHOOK_SECRET = webhookSecret;

    inMemoryOrders.length = 0;
    Object.keys(inMemoryOrderIntents).forEach((k) => delete inMemoryOrderIntents[k]);
    inMemoryWebhookEvents.clear();
    inMemoryWebhookEventsMap.clear();
    inMemoryUnreconciledCaptures.length = 0;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  function createSignedWebhookRequest(payload: any, eventId?: string) {
    const rawBody = JSON.stringify(payload);
    const signature = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "x-razorpay-signature": signature,
    };
    if (eventId) {
      headers["x-razorpay-event-id"] = eventId;
    }

    return new Request("http://localhost:3000/api/webhooks/razorpay", {
      method: "POST",
      headers,
      body: rawBody,
    });
  }

  // 1. Crash before order update allows retry to succeed
  it("allows retry delivery to succeed after an initial handler crash", async () => {
    const gwOrder = "order_wh_crash_101";
    const payId = "pay_wh_crash_201";
    const eventId = "evt_crash_retry_test_1";

    // Pre-seed order in PENDING_PAYMENT
    const order = await createOrderInDB({
      id: "ORD-CRASH-01",
      userId: "usr-wh-1",
      customerName: "Crash Tester",
      email: "crash@partsly.in",
      address: "Hyderabad Lab",
      items: [{ id: testItem.id, name: testItem.name, quantity: 1, price: testItem.price }],
      subtotal: testItem.price,
      gstAmount: 0,
      shippingFee: 0,
      grandTotal: testItem.price,
      grandTotalPaise: testItem.price * 100,
      paymentMethod: "RAZORPAY",
      gatewayOrderId: gwOrder,
      status: "PENDING_PAYMENT",
    });

    const payload = {
      id: eventId,
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: payId,
            order_id: gwOrder,
            amount: testItem.price * 100,
            currency: "INR",
            status: "captured",
          },
        },
      },
    };

    // Simulate transient failure on first delivery attempt:
    // Mark event as FAILED
    inMemoryWebhookEventsMap.set(eventId, {
      eventId,
      eventType: "payment.captured",
      gatewayOrderId: gwOrder,
      paymentId: payId,
      status: "FAILED",
      errorMessage: "Database connection dropped mid-transaction",
      createdAt: new Date().toISOString(),
    });

    // Gateway retries delivery:
    const retryReq = createSignedWebhookRequest(payload, eventId);
    const res = await handleWebhook(retryReq);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);

    // Verify order was transitioned to PAID by retry
    const updatedOrder = await getOrderByGatewayOrderIdFromDB(gwOrder);
    expect(updatedOrder?.status).toBe("PAID");
    expect(updatedOrder?.gatewayPaymentId).toBe(payId);
  });

  // 2. Retry Delivery Idempotency
  it("processes duplicate event delivery idempotently and returns 200 without duplicate execution", async () => {
    const gwOrder = "order_wh_dup_102";
    const payId = "pay_wh_dup_202";
    const eventId = "evt_dup_test_2";

    await createOrderInDB({
      id: "ORD-DUP-02",
      userId: "usr-wh-1",
      customerName: "Dup Tester",
      email: "dup@partsly.in",
      address: "Hyderabad Lab",
      items: [{ id: testItem.id, name: testItem.name, quantity: 1, price: testItem.price }],
      subtotal: testItem.price,
      gstAmount: 0,
      shippingFee: 0,
      grandTotal: testItem.price,
      grandTotalPaise: testItem.price * 100,
      paymentMethod: "RAZORPAY",
      gatewayOrderId: gwOrder,
      status: "PENDING_PAYMENT",
    });

    const payload = {
      id: eventId,
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: payId,
            order_id: gwOrder,
            amount: testItem.price * 100,
            currency: "INR",
            status: "captured",
          },
        },
      },
    };

    // First delivery
    const res1 = await handleWebhook(createSignedWebhookRequest(payload, eventId));
    expect(res1.status).toBe(200);
    const data1 = await res1.json();
    expect(data1.success).toBe(true);

    // Second delivery (duplicate retry)
    const res2 = await handleWebhook(createSignedWebhookRequest(payload, eventId));
    expect(res2.status).toBe(200);
    const data2 = await res2.json();
    expect(data2.success).toBe(true);
    expect(data2.message).toContain("idempotent");
  });

  // 3. Captured-After-Failed Transition
  it("allows captured-after-failed transition when customer retries after initial payment failure", async () => {
    const gwOrder = "order_wh_retry_103";
    const payIdFailed = "pay_wh_fail_203";
    const payIdCaptured = "pay_wh_success_203";

    await createOrderInDB({
      id: "ORD-RETRY-03",
      userId: "usr-wh-1",
      customerName: "Retry Tester",
      email: "retry@partsly.in",
      address: "Hyderabad Lab",
      items: [{ id: testItem.id, name: testItem.name, quantity: 1, price: testItem.price }],
      subtotal: testItem.price,
      gstAmount: 0,
      shippingFee: 0,
      grandTotal: testItem.price,
      grandTotalPaise: testItem.price * 100,
      paymentMethod: "RAZORPAY",
      gatewayOrderId: gwOrder,
      status: "PENDING_PAYMENT",
    });

    // 1. First event: payment.failed
    const failPayload = {
      id: "evt_fail_1",
      event: "payment.failed",
      payload: {
        payment: {
          entity: {
            id: payIdFailed,
            order_id: gwOrder,
            amount: testItem.price * 100,
            error_description: "Insufficient balance",
          },
        },
      },
    };
    const failRes = await handleWebhook(createSignedWebhookRequest(failPayload, "evt_fail_1"));
    expect(failRes.status).toBe(200);

    const orderAfterFail = await getOrderByGatewayOrderIdFromDB(gwOrder);
    expect(orderAfterFail?.status).toBe("PAYMENT_FAILED");

    // 2. Second event: payment.captured (Customer retried with valid card)
    const capturePayload = {
      id: "evt_capture_after_fail_2",
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: payIdCaptured,
            order_id: gwOrder,
            amount: testItem.price * 100,
            currency: "INR",
            status: "captured",
          },
        },
      },
    };
    const captureRes = await handleWebhook(createSignedWebhookRequest(capturePayload, "evt_capture_after_fail_2"));
    expect(captureRes.status).toBe(200);

    const orderAfterCapture = await getOrderByGatewayOrderIdFromDB(gwOrder);
    expect(orderAfterCapture?.status).toBe("PAID");
    expect(orderAfterCapture?.gatewayPaymentId).toBe(payIdCaptured);
  });

  // 4. Failed-After-Captured Protection
  it("never regresses an already PAID order to PAYMENT_FAILED if an out-of-order failed event arrives", async () => {
    const gwOrder = "order_wh_ooo_104";
    const payIdCaptured = "pay_wh_captured_204";

    await createOrderInDB({
      id: "ORD-OOO-04",
      userId: "usr-wh-1",
      customerName: "OOO Tester",
      email: "ooo@partsly.in",
      address: "Hyderabad Lab",
      items: [{ id: testItem.id, name: testItem.name, quantity: 1, price: testItem.price }],
      subtotal: testItem.price,
      gstAmount: 0,
      shippingFee: 0,
      grandTotal: testItem.price,
      grandTotalPaise: testItem.price * 100,
      paymentMethod: "RAZORPAY",
      gatewayOrderId: gwOrder,
      status: "PAID",
      gatewayPaymentId: payIdCaptured,
    });

    // Delayed payment.failed event arrives
    const failPayload = {
      id: "evt_delayed_fail_4",
      event: "payment.failed",
      payload: {
        payment: {
          entity: {
            id: "pay_failed_earlier",
            order_id: gwOrder,
            amount: testItem.price * 100,
            error_description: "Earlier attempt failed",
          },
        },
      },
    };
    const failRes = await handleWebhook(createSignedWebhookRequest(failPayload, "evt_delayed_fail_4"));
    expect(failRes.status).toBe(200);

    // Order MUST REMAIN PAID!
    const order = await getOrderByGatewayOrderIdFromDB(gwOrder);
    expect(order?.status).toBe("PAID");
    expect(order?.gatewayPaymentId).toBe(payIdCaptured);
  });

  // 5. Duplicate Captured After DISPATCHED
  it("protects fulfilled state and does not regress DISPATCHED order on duplicate webhook", async () => {
    const gwOrder = "order_wh_dispatched_105";
    const payId = "pay_wh_dispatched_205";

    await createOrderInDB({
      id: "ORD-DISPATCHED-05",
      userId: "usr-wh-1",
      customerName: "Dispatched Tester",
      email: "dispatch@partsly.in",
      address: "Hyderabad Lab",
      items: [{ id: testItem.id, name: testItem.name, quantity: 1, price: testItem.price }],
      subtotal: testItem.price,
      gstAmount: 0,
      shippingFee: 0,
      grandTotal: testItem.price,
      grandTotalPaise: testItem.price * 100,
      paymentMethod: "RAZORPAY",
      gatewayOrderId: gwOrder,
      status: "DISPATCHED",
      gatewayPaymentId: payId,
    });

    const payload = {
      id: "evt_dup_dispatched_5",
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: payId,
            order_id: gwOrder,
            amount: testItem.price * 100,
            currency: "INR",
            status: "captured",
          },
        },
      },
    };

    const res = await handleWebhook(createSignedWebhookRequest(payload, "evt_dup_dispatched_5"));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.message).toContain("idempotent");
    expect(data.message).toContain("DISPATCHED");

    // Must remain DISPATCHED
    const order = await getOrderByGatewayOrderIdFromDB(gwOrder);
    expect(order?.status).toBe("DISPATCHED");
  });

  // 6. Concurrent Duplicates
  it("handles concurrent duplicate webhook deliveries without race conditions", async () => {
    const gwOrder = "order_wh_concurrent_106";
    const payId = "pay_wh_concurrent_206";
    const eventId = "evt_concurrent_6";

    await createOrderInDB({
      id: "ORD-CONC-06",
      userId: "usr-wh-1",
      customerName: "Concurrent Tester",
      email: "concurrent@partsly.in",
      address: "Hyderabad Lab",
      items: [{ id: testItem.id, name: testItem.name, quantity: 1, price: testItem.price }],
      subtotal: testItem.price,
      gstAmount: 0,
      shippingFee: 0,
      grandTotal: testItem.price,
      grandTotalPaise: testItem.price * 100,
      paymentMethod: "RAZORPAY",
      gatewayOrderId: gwOrder,
      status: "PENDING_PAYMENT",
    });

    const payload = {
      id: eventId,
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: payId,
            order_id: gwOrder,
            amount: testItem.price * 100,
            currency: "INR",
            status: "captured",
          },
        },
      },
    };

    // Fire 5 simultaneous webhook calls
    const promises = Array.from({ length: 5 }, () =>
      handleWebhook(createSignedWebhookRequest(payload, eventId))
    );

    const responses = await Promise.all(promises);
    for (const r of responses) {
      expect(r.status).toBe(200);
    }

    const order = await getOrderByGatewayOrderIdFromDB(gwOrder);
    expect(order?.status).toBe("PAID");
    expect(order?.gatewayPaymentId).toBe(payId);
  });

  // 7. Endpoint-Level Currency Fail-Closed Tests
  describe("Endpoint-Level Webhook Currency Fail-Closed Verification", () => {
    // 7.1 Missing Currency
    it("Endpoint: Missing currency property rejects order PAID transition and routes to unreconciled_captures", async () => {
      const gwOrder = "order_gw_curr_missing_01";
      const payId = "pay_curr_missing_01";
      const eventId = "evt_curr_missing_01";

      await createOrderInDB({
        customerName: "Test User",
        email: "test@partsly.in",
        address: "Bengaluru, India",
        items: [{ id: testItem.id, name: testItem.name, quantity: 1, price: testItem.price }],
        subtotal: testItem.price,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: testItem.price,
        grandTotalPaise: testItem.price * 100,
        paymentMethod: "RAZORPAY",
        gatewayOrderId: gwOrder,
        status: "PENDING_PAYMENT",
      });

      const payload = {
        id: eventId,
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: payId,
              order_id: gwOrder,
              amount: testItem.price * 100,
              // currency is completely omitted
              status: "captured",
            },
          },
        },
      };

      const res = await handleWebhook(createSignedWebhookRequest(payload, eventId));
      expect(res.status).toBe(200);

      // Order MUST NOT be transitioned to PAID
      const order = await getOrderByGatewayOrderIdFromDB(gwOrder);
      expect(order?.status).toBe("PENDING_PAYMENT");

      // Capture MUST be recorded in unreconciled_captures
      const unrec = inMemoryUnreconciledCaptures.find((u) => u.gatewayPaymentId === payId);
      expect(unrec).toBeDefined();
      expect(unrec?.reason).toBe("CURRENCY_MISMATCH");
    });

    // 7.2 Empty Currency
    it("Endpoint: Empty currency string rejects order PAID transition and routes to unreconciled_captures", async () => {
      const gwOrder = "order_gw_curr_empty_02";
      const payId = "pay_curr_empty_02";
      const eventId = "evt_curr_empty_02";

      await createOrderInDB({
        customerName: "Test User",
        email: "test@partsly.in",
        address: "Bengaluru, India",
        items: [{ id: testItem.id, name: testItem.name, quantity: 1, price: testItem.price }],
        subtotal: testItem.price,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: testItem.price,
        grandTotalPaise: testItem.price * 100,
        paymentMethod: "RAZORPAY",
        gatewayOrderId: gwOrder,
        status: "PENDING_PAYMENT",
      });

      const payload = {
        id: eventId,
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: payId,
              order_id: gwOrder,
              amount: testItem.price * 100,
              currency: "",
              status: "captured",
            },
          },
        },
      };

      const res = await handleWebhook(createSignedWebhookRequest(payload, eventId));
      expect(res.status).toBe(200);

      const order = await getOrderByGatewayOrderIdFromDB(gwOrder);
      expect(order?.status).toBe("PENDING_PAYMENT");

      const unrec = inMemoryUnreconciledCaptures.find((u) => u.gatewayPaymentId === payId);
      expect(unrec).toBeDefined();
      expect(unrec?.reason).toBe("CURRENCY_MISMATCH");
    });

    // 7.3 Foreign Currency USD
    it("Endpoint: Foreign currency USD rejects order PAID transition and routes to unreconciled_captures", async () => {
      const gwOrder = "order_gw_curr_usd_03";
      const payId = "pay_curr_usd_03";
      const eventId = "evt_curr_usd_03";

      await createOrderInDB({
        customerName: "Test User",
        email: "test@partsly.in",
        address: "Bengaluru, India",
        items: [{ id: testItem.id, name: testItem.name, quantity: 1, price: testItem.price }],
        subtotal: testItem.price,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: testItem.price,
        grandTotalPaise: testItem.price * 100,
        paymentMethod: "RAZORPAY",
        gatewayOrderId: gwOrder,
        status: "PENDING_PAYMENT",
      });

      const payload = {
        id: eventId,
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: payId,
              order_id: gwOrder,
              amount: testItem.price * 100,
              currency: "USD",
              status: "captured",
            },
          },
        },
      };

      const res = await handleWebhook(createSignedWebhookRequest(payload, eventId));
      expect(res.status).toBe(200);

      const order = await getOrderByGatewayOrderIdFromDB(gwOrder);
      expect(order?.status).toBe("PENDING_PAYMENT");

      const unrec = inMemoryUnreconciledCaptures.find((u) => u.gatewayPaymentId === payId);
      expect(unrec).toBeDefined();
      expect(unrec?.reason).toBe("CURRENCY_MISMATCH");
      expect(unrec?.currency).toBe("USD");
    });

    // 7.4 Lowercase Currency inr
    it("Endpoint: Lowercase inr is normalized to INR and successfully transitions order to PAID", async () => {
      const gwOrder = "order_gw_curr_inr_lower_04";
      const payId = "pay_curr_inr_lower_04";
      const eventId = "evt_curr_inr_lower_04";

      await createOrderInDB({
        customerName: "Test User",
        email: "test@partsly.in",
        address: "Bengaluru, India",
        items: [{ id: testItem.id, name: testItem.name, quantity: 1, price: testItem.price }],
        subtotal: testItem.price,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: testItem.price,
        grandTotalPaise: testItem.price * 100,
        paymentMethod: "RAZORPAY",
        gatewayOrderId: gwOrder,
        status: "PENDING_PAYMENT",
      });

      const payload = {
        id: eventId,
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: payId,
              order_id: gwOrder,
              amount: testItem.price * 100,
              currency: "inr",
              status: "captured",
            },
          },
        },
      };

      const res = await handleWebhook(createSignedWebhookRequest(payload, eventId));
      expect(res.status).toBe(200);

      const order = await getOrderByGatewayOrderIdFromDB(gwOrder);
      expect(order?.status).toBe("PAID");
      expect(order?.gatewayPaymentId).toBe(payId);
    });

    // 7.5 Valid Currency INR
    it("Endpoint: Valid uppercase INR successfully transitions order to PAID", async () => {
      const gwOrder = "order_gw_curr_inr_upper_05";
      const payId = "pay_curr_inr_upper_05";
      const eventId = "evt_curr_inr_upper_05";

      await createOrderInDB({
        customerName: "Test User",
        email: "test@partsly.in",
        address: "Bengaluru, India",
        items: [{ id: testItem.id, name: testItem.name, quantity: 1, price: testItem.price }],
        subtotal: testItem.price,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: testItem.price,
        grandTotalPaise: testItem.price * 100,
        paymentMethod: "RAZORPAY",
        gatewayOrderId: gwOrder,
        status: "PENDING_PAYMENT",
      });

      const payload = {
        id: eventId,
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: payId,
              order_id: gwOrder,
              amount: testItem.price * 100,
              currency: "INR",
              status: "captured",
            },
          },
        },
      };

      const res = await handleWebhook(createSignedWebhookRequest(payload, eventId));
      expect(res.status).toBe(200);

      const order = await getOrderByGatewayOrderIdFromDB(gwOrder);
      expect(order?.status).toBe("PAID");
      expect(order?.gatewayPaymentId).toBe(payId);
    });
  });
});
