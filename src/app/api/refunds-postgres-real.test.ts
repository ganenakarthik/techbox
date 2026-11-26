import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { Pool, PoolClient } from "pg";
import { 
  processRefundWebhookInDB, 
  createRefundInDB, 
  updateRefundStatusInDB,
  __setDatabaseDriversForTesting
} from "@/lib/neon";

const TEST_DB_URL = process.env.TEST_DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/partsly_staging_test";

describe("Task 2: Real PostgreSQL Refund Integration Suite (Multi-Connection & Advisory Locks)", () => {
  let pool: Pool;
  let client1: PoolClient;
  let client2: PoolClient;

  beforeAll(async () => {
    pool = new Pool({ connectionString: TEST_DB_URL, max: 10 });
    client1 = await pool.connect();
    client2 = await pool.connect();

    // Inject active PostgreSQL pool into application neon module
    __setDatabaseDriversForTesting({ pool });
  });

  afterAll(async () => {
    client1?.release();
    client2?.release();
    await pool?.end();
  });

  beforeEach(async () => {
    // Clean test tables
    await client1.query("DELETE FROM refunds WHERE order_id LIKE 'ord_ref_%' OR id LIKE 'ref_%' OR id LIKE 'rfnd_%' OR gateway_payment_id LIKE 'pay_unlinked_%';");
    await client1.query("DELETE FROM webhook_events WHERE event_id LIKE 'evt_ref_%';");
    await client1.query("DELETE FROM order_items WHERE order_id LIKE 'ord_ref_%';");
    await client1.query("DELETE FROM orders WHERE id LIKE 'ord_ref_%';");
  });

  // 1. Successful refund event
  it("Scenario 1: Successfully processes refund.processed and updates order refund_status to SUCCEEDED", async () => {
    const orderId = "ord_ref_001";
    const paymentId = "pay_ref_001";
    const refundGwId = "rfnd_gw_001";

    await client1.query(`
      INSERT INTO orders (
        id, customer_name, email, phone, address, items, grand_total, grand_total_paise,
        gateway_payment_id, status, payment_status, refund_status, utr_number
      ) VALUES (
        $1, 'Arjun Mehta', 'arjun@partsly.in', '9876543210', 'Bengaluru, India',
        '[]'::jsonb, 698.00, 69800, $2, 'PAID', 'CAPTURED', 'NONE', 'UTR-001'
      )
    `, [orderId, paymentId]);

    // Create local pending refund record
    const localRefund = await createRefundInDB({
      orderId,
      gatewayPaymentId: paymentId,
      idempotencyKey: "idemp_ref_001",
      amountPaise: 69800,
      reason: "Customer requested cancellation prior to packing",
    });

    expect(localRefund.status).toBe("PENDING");

    // Webhook delivers refund.processed
    const result = await processRefundWebhookInDB({
      eventId: "evt_ref_001",
      eventType: "refund.processed",
      paymentId,
      gatewayRefundId: refundGwId,
      amountPaise: 69800,
      currency: "INR",
    });

    expect(result.success).toBe(true);
    expect(result.refundStatus).toBe("PROCESSED");
    expect(result.orderId).toBe(orderId);

    // Verify direct PostgreSQL persistence
    const refRes = await client2.query("SELECT * FROM refunds WHERE id = $1", [localRefund.id]);
    expect(refRes.rows[0].status).toBe("PROCESSED");
    expect(refRes.rows[0].gateway_refund_id).toBe(refundGwId);
    expect(refRes.rows[0].gateway_event_id).toBe("evt_ref_001");

    const ordRes = await client2.query("SELECT status, payment_status, refund_status FROM orders WHERE id = $1", [orderId]);
    expect(ordRes.rows[0].refund_status).toBe("SUCCEEDED");
    expect(ordRes.rows[0].payment_status).toBe("REFUNDED");
  });

  // 2. Duplicate refund webhook
  it("Scenario 2: Handles duplicate refund webhook idempotently without duplicate mutations", async () => {
    const orderId = "ord_ref_002";
    const paymentId = "pay_ref_002";
    const refundGwId = "rfnd_gw_002";

    await client1.query(`
      INSERT INTO orders (
        id, customer_name, email, phone, address, items, grand_total, grand_total_paise,
        gateway_payment_id, status, payment_status, refund_status, utr_number
      ) VALUES (
        $1, 'Meera Nair', 'meera@partsly.in', '9876543210', 'Hyderabad, India',
        '[]'::jsonb, 500.00, 50000, $2, 'PAID', 'CAPTURED', 'NONE', 'UTR-002'
      )
    `, [orderId, paymentId]);

    // First delivery
    const res1 = await processRefundWebhookInDB({
      eventId: "evt_ref_dup_002",
      eventType: "refund.processed",
      paymentId,
      gatewayRefundId: refundGwId,
      amountPaise: 50000,
      currency: "INR",
    });
    expect(res1.success).toBe(true);
    expect(res1.alreadyProcessed).toBeFalsy();

    // Duplicate delivery with same event ID
    const res2 = await processRefundWebhookInDB({
      eventId: "evt_ref_dup_002",
      eventType: "refund.processed",
      paymentId,
      gatewayRefundId: refundGwId,
      amountPaise: 50000,
      currency: "INR",
    });
    expect(res2.success).toBe(true);
    expect(res2.alreadyProcessed).toBe(true);

    // Verify exactly 1 refund row exists in database
    const countRes = await client2.query("SELECT count(*)::int as count FROM refunds WHERE gateway_refund_id = $1", [refundGwId]);
    expect(countRes.rows[0].count).toBe(1);
  });

  // 3. Concurrent duplicate events
  it("Scenario 3: Serializes concurrent duplicate refund webhooks via advisory locks without deadlocks", async () => {
    const orderId = "ord_ref_003";
    const paymentId = "pay_ref_003";
    const refundGwId = "rfnd_gw_003";

    await client1.query(`
      INSERT INTO orders (
        id, customer_name, email, phone, address, items, grand_total, grand_total_paise,
        gateway_payment_id, status, payment_status, refund_status, utr_number
      ) VALUES (
        $1, 'Rohan Verma', 'rohan@partsly.in', '9876543210', 'Pune, India',
        '[]'::jsonb, 1200.00, 120000, $2, 'PAID', 'CAPTURED', 'NONE', 'UTR-003'
      )
    `, [orderId, paymentId]);

    // Launch 5 simultaneous webhook attempts
    const concurrentDeliveries = Array.from({ length: 5 }, (_, i) =>
      processRefundWebhookInDB({
        eventId: `evt_ref_conc_${i}_003`,
        eventType: "refund.processed",
        paymentId,
        gatewayRefundId: refundGwId,
        amountPaise: 120000,
        currency: "INR",
      })
    );

    const results = await Promise.all(concurrentDeliveries);
    expect(results.every((r) => r.success)).toBe(true);

    // Exactly 1 refund record created
    const refCount = await client2.query("SELECT count(*)::int as count FROM refunds WHERE gateway_payment_id = $1", [paymentId]);
    expect(refCount.rows[0].count).toBe(1);

    const ordRes = await client2.query("SELECT refund_status, payment_status FROM orders WHERE id = $1", [orderId]);
    expect(ordRes.rows[0].refund_status).toBe("SUCCEEDED");
  });

  // 4. Refund failure event
  it("Scenario 4: Correctly updates refund status to FAILED and records gateway error description", async () => {
    const orderId = "ord_ref_004";
    const paymentId = "pay_ref_004";
    const refundGwId = "rfnd_gw_004";

    await client1.query(`
      INSERT INTO orders (
        id, customer_name, email, phone, address, items, grand_total, grand_total_paise,
        gateway_payment_id, status, payment_status, refund_status, utr_number
      ) VALUES (
        $1, 'Kavita Roy', 'kavita@partsly.in', '9876543210', 'Chennai, India',
        '[]'::jsonb, 450.00, 45000, $2, 'PAID', 'CAPTURED', 'REQUESTED', 'UTR-004'
      )
    `, [orderId, paymentId]);

    const res = await processRefundWebhookInDB({
      eventId: "evt_ref_004",
      eventType: "refund.failed",
      paymentId,
      gatewayRefundId: refundGwId,
      amountPaise: 45000,
      currency: "INR",
      errorDescription: "Beneficiary bank account invalid or frozen",
    });

    expect(res.success).toBe(true);
    expect(res.refundStatus).toBe("FAILED");

    const refCheck = await client2.query("SELECT status, error_description FROM refunds WHERE gateway_refund_id = $1", [refundGwId]);
    expect(refCheck.rows[0].status).toBe("FAILED");
    expect(refCheck.rows[0].error_description).toBe("Beneficiary bank account invalid or frozen");

    const ordCheck = await client2.query("SELECT refund_status FROM orders WHERE id = $1", [orderId]);
    expect(ordCheck.rows[0].refund_status).toBe("FAILED");
  });

  // 5. Out-of-order events
  it("Scenario 5: Prevents a late refund.failed event from overwriting an already PROCESSED refund", async () => {
    const orderId = "ord_ref_005";
    const paymentId = "pay_ref_005";
    const refundGwId = "rfnd_gw_005";

    await client1.query(`
      INSERT INTO orders (
        id, customer_name, email, phone, address, items, grand_total, grand_total_paise,
        gateway_payment_id, status, payment_status, refund_status, utr_number
      ) VALUES (
        $1, 'Suresh Reddy', 'suresh@partsly.in', '9876543210', 'Hyderabad, India',
        '[]'::jsonb, 350.00, 35000, $2, 'PAID', 'CAPTURED', 'NONE', 'UTR-005'
      )
    `, [orderId, paymentId]);

    // Step 1: refund.processed arrives first
    const resProcessed = await processRefundWebhookInDB({
      eventId: "evt_ref_order_005a",
      eventType: "refund.processed",
      paymentId,
      gatewayRefundId: refundGwId,
      amountPaise: 35000,
      currency: "INR",
    });
    expect(resProcessed.refundStatus).toBe("PROCESSED");

    // Step 2: Late/out-of-order refund.failed arrives with different event ID
    const resLateFailed = await processRefundWebhookInDB({
      eventId: "evt_ref_order_005b",
      eventType: "refund.failed",
      paymentId,
      gatewayRefundId: refundGwId,
      amountPaise: 35000,
      currency: "INR",
      errorDescription: "Out of order network retry",
    });

    expect(resLateFailed.outOfOrder).toBe(true);
    expect(resLateFailed.refundStatus).toBe("PROCESSED");

    // Verify refund in PostgreSQL remains PROCESSED
    const refRes = await client2.query("SELECT status FROM refunds WHERE gateway_refund_id = $1", [refundGwId]);
    expect(refRes.rows[0].status).toBe("PROCESSED");

    const ordRes = await client2.query("SELECT refund_status FROM orders WHERE id = $1", [orderId]);
    expect(ordRes.rows[0].refund_status).toBe("SUCCEEDED");
  });

  // 6. Missing local refund record (Safe Recovery)
  it("Scenario 6: Safely recovers and creates persistent refund when webhook arrives before local record", async () => {
    const orderId = "ord_ref_006";
    const paymentId = "pay_ref_006";
    const refundGwId = "rfnd_gw_006";

    // Seed order without any local refund record
    await client1.query(`
      INSERT INTO orders (
        id, customer_name, email, phone, address, items, grand_total, grand_total_paise,
        gateway_payment_id, status, payment_status, refund_status, utr_number
      ) VALUES (
        $1, 'Ananya Sen', 'ananya@partsly.in', '9876543210', 'Kolkata, India',
        '[]'::jsonb, 850.00, 85000, $2, 'PAID', 'CAPTURED', 'NONE', 'UTR-006'
      )
    `, [orderId, paymentId]);

    const result = await processRefundWebhookInDB({
      eventId: "evt_ref_006",
      eventType: "refund.processed",
      paymentId,
      gatewayRefundId: refundGwId,
      amountPaise: 85000,
      currency: "INR",
    });

    expect(result.success).toBe(true);
    expect(result.orderId).toBe(orderId);

    // Verify refund row was created and linked to order
    const refRes = await client2.query("SELECT order_id, status, amount_paise FROM refunds WHERE gateway_refund_id = $1", [refundGwId]);
    expect(refRes.rows[0].order_id).toBe(orderId);
    expect(refRes.rows[0].status).toBe("PROCESSED");
    expect(Number(refRes.rows[0].amount_paise)).toBe(85000);
  });

  // 7. Transaction rollback
  it("Scenario 7: Ensures full transaction rollback when database error occurs during refund processing", async () => {
    const paymentId = "pay_ref_007";
    const refundGwId = "rfnd_gw_007";

    // Attempt refund with amount exceeding order total to trigger deliberate rollback
    const orderId = "ord_ref_007";
    await client1.query(`
      INSERT INTO orders (
        id, customer_name, email, phone, address, items, grand_total, grand_total_paise,
        gateway_payment_id, status, payment_status, refund_status, utr_number
      ) VALUES (
        $1, 'Vikram Das', 'vikram@partsly.in', '9876543210', 'Mumbai, India',
        '[]'::jsonb, 200.00, 20000, $2, 'PAID', 'CAPTURED', 'NONE', 'UTR-007'
      )
    `, [orderId, paymentId]);

    await expect(
      processRefundWebhookInDB({
        eventId: "evt_ref_007_fail",
        eventType: "refund.processed",
        paymentId,
        gatewayRefundId: refundGwId,
        amountPaise: 999999, // Exceeds 20,000 paise
        currency: "INR",
      })
    ).rejects.toThrow(/exceeds order grand total/);

    // Verify nothing committed to refunds or webhook_events
    const refRes = await client2.query("SELECT count(*)::int as count FROM refunds WHERE gateway_refund_id = $1", [refundGwId]);
    expect(refRes.rows[0].count).toBe(0);

    const evtRes = await client2.query("SELECT count(*)::int as count FROM webhook_events WHERE event_id = $1", ["evt_ref_007_fail"]);
    expect(evtRes.rows[0].count).toBe(0);
  });

  // 8. Server restart / reconnection persistence
  it("Scenario 8: Persists refund state across independent database client disconnections and reconnections", async () => {
    const orderId = "ord_ref_008";
    const paymentId = "pay_ref_008";
    const refundGwId = "rfnd_gw_008";

    await client1.query(`
      INSERT INTO orders (
        id, customer_name, email, phone, address, items, grand_total, grand_total_paise,
        gateway_payment_id, status, payment_status, refund_status, utr_number
      ) VALUES (
        $1, 'Naveen Rao', 'naveen@partsly.in', '9876543210', 'Visakhapatnam, India',
        '[]'::jsonb, 300.00, 30000, $2, 'PAID', 'CAPTURED', 'NONE', 'UTR-008'
      )
    `, [orderId, paymentId]);

    await processRefundWebhookInDB({
      eventId: "evt_ref_008",
      eventType: "refund.processed",
      paymentId,
      gatewayRefundId: refundGwId,
      amountPaise: 30000,
      currency: "INR",
    });

    // Disconnect clients to simulate server cycle
    client1.release();
    client2.release();

    // Reconnect new client
    const freshClient = await pool.connect();
    try {
      const persistedRes = await freshClient.query("SELECT * FROM refunds WHERE gateway_refund_id = $1", [refundGwId]);
      expect(persistedRes.rowCount).toBe(1);
      expect(persistedRes.rows[0].status).toBe("PROCESSED");
      expect(persistedRes.rows[0].currency).toBe("INR");
    } finally {
      freshClient.release();
      // Reacquire client1 & client2 for teardown
      client1 = await pool.connect();
      client2 = await pool.connect();
    }
  });

  // 9. Invalid payment/refund association (Unlinked payment)
  it("Scenario 9: Persists refund record safely with order_id NULL when payment has no matching order", async () => {
    const unlinkedPaymentId = "pay_unlinked_999";
    const refundGwId = "rfnd_unlinked_999";

    const result = await processRefundWebhookInDB({
      eventId: "evt_ref_009_unlinked",
      eventType: "refund.processed",
      paymentId: unlinkedPaymentId,
      gatewayRefundId: refundGwId,
      amountPaise: 25000,
      currency: "INR",
    });

    expect(result.success).toBe(true);
    expect(result.unlinkedPayment).toBe(true);

    const refRes = await client2.query("SELECT order_id, gateway_payment_id, status FROM refunds WHERE gateway_refund_id = $1", [refundGwId]);
    expect(refRes.rows[0].order_id).toBeNull();
    expect(refRes.rows[0].gateway_payment_id).toBe(unlinkedPaymentId);
    expect(refRes.rows[0].status).toBe("PROCESSED");
  });

  // 10. Amount and currency mismatch
  it("Scenario 10: Fails closed on currency mismatch (rejects non-INR currencies)", async () => {
    const paymentId = "pay_ref_010";
    const refundGwId = "rfnd_gw_010";

    await expect(
      processRefundWebhookInDB({
        eventId: "evt_ref_010_usd",
        eventType: "refund.processed",
        paymentId,
        gatewayRefundId: refundGwId,
        amountPaise: 50000,
        currency: "USD",
      })
    ).rejects.toThrow(/Currency mismatch: expected INR/);

    // Verify constraint in DB also rejects non-INR if directly attempted
    await expect(
      client1.query(
        "INSERT INTO refunds (id, gateway_payment_id, amount_paise, currency, status) VALUES ('rf_usd', 'pay_usd', 1000, 'USD', 'PENDING')"
      )
    ).rejects.toThrow();
  });
});
