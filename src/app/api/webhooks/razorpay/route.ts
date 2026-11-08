import crypto from "crypto";
import { NextResponse } from "next/server";
import { 
  pool, 
  sql, 
  updateOrderStatusInDB, 
  getOrderByGatewayOrderIdFromDB,
  recordWebhookEventInDB,
  updateOrderIntentStatusInDB
} from "@/lib/neon";
import { recordSecurityEvent } from "@/lib/security";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signatureHeader = req.headers.get("x-razorpay-signature") || "";
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      if (process.env.NODE_ENV === "production") {
        console.error("FATAL: RAZORPAY_WEBHOOK_SECRET is not configured in production");
        return new Response("Webhook secret unconfigured", { status: 500 });
      }
    }

    const secretToUse = webhookSecret || "PARTSLY_DEV_TEST_WEBHOOK_SECRET_32_CHARS";

    if (!signatureHeader) {
      recordSecurityEvent("WEBHOOK_SIGNATURE_FORGERY", "webhook", "Missing Razorpay webhook signature header", "HIGH");
      return NextResponse.json({ success: false, message: "Missing signature header" }, { status: 400 });
    }

    // Cryptographic HMAC-SHA256 signature calculation
    const expectedSignature = crypto
      .createHmac("sha256", secretToUse)
      .update(rawBody)
      .digest("hex");

    // Timing-safe comparison to prevent side-channel timing attacks
    const sigBuffer = Buffer.from(signatureHeader, "utf-8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf-8");

    const isValid =
      sigBuffer.length === expectedBuffer.length &&
      crypto.timingSafeEqual(sigBuffer, expectedBuffer);

    if (!isValid) {
      recordSecurityEvent("WEBHOOK_SIGNATURE_FORGERY", "webhook", "Forged Razorpay webhook signature rejected", "CRITICAL");
      return NextResponse.json({ success: false, message: "Invalid webhook signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const eventType = event.event;
    const paymentEntity = event?.payload?.payment?.entity;
    const paymentId: string = paymentEntity?.id || event?.payload?.refund?.entity?.payment_id || "";
    const gatewayOrderId: string = paymentEntity?.order_id || "";
    const eventId: string = 
      event.id || 
      req.headers.get("x-razorpay-event-id") || 
      `evt_${eventType}_${gatewayOrderId || paymentId}_${event.created_at || Date.now()}`;

    // 0. Strict Webhook Event Deduplication (At-Most-Once Delivery Guarantee)
    const isNewEvent = await recordWebhookEventInDB(eventId, eventType, gatewayOrderId, paymentId);
    if (!isNewEvent) {
      return NextResponse.json({
        success: true,
        message: "Webhook event already processed (idempotent).",
        eventId,
      }, { status: 200 });
    }

    const PAID_OR_FULFILLED_STATES = ["PAID", "PROCESSING", "PACKING", "DISPATCHED", "DELIVERED"];

    // 1. PAYMENT CAPTURED / ORDER PAID (Strict amount matching, only on gateway_order_id)
    if (eventType === "payment.captured" || eventType === "order.paid") {
      if (!paymentEntity) {
        return NextResponse.json({ success: false, message: "Missing payment entity in payload" }, { status: 400 });
      }

      const grandTotalPaise: number = paymentEntity.amount;
      const customerEmail: string = paymentEntity.email || "customer";

      // Idempotency & Fulfilment Protection: If order already paid or fulfilled, return 200 immediately
      const existingOrder = await getOrderByGatewayOrderIdFromDB(gatewayOrderId);
      if (existingOrder && PAID_OR_FULFILLED_STATES.includes(existingOrder.status)) {
        return NextResponse.json({
          success: true,
          message: `Webhook event already processed (idempotent - Order is in ${existingOrder.status}).`,
          orderId: existingOrder.id,
        }, { status: 200 });
      }

      let rowsUpdated = 0;

      if (pool) {
        const client = await pool.connect();
        try {
          // Allows transition from PENDING_PAYMENT or retried PAYMENT_FAILED / UTR_PENDING
          const res = await client.query(
            `UPDATE orders 
             SET status = 'PAID', 
                 gateway_payment_id = $1, 
                 updated_at = now()
             WHERE gateway_order_id = $2
               AND status IN ('PENDING_PAYMENT', 'PAYMENT_FAILED', 'UTR_PENDING')
               AND grand_total_paise = $3
             RETURNING id, grand_total_paise, status`,
            [paymentId, gatewayOrderId, grandTotalPaise]
          );

          rowsUpdated = res.rowCount || 0;

          if (rowsUpdated > 0) {
            recordSecurityEvent(
              "WEBHOOK_PAYMENT_CAPTURED",
              customerEmail,
              `Order [${res.rows[0].id}] marked PAID (Razorpay PayID: ${paymentId}, GatewayOrderID: ${gatewayOrderId}, Amount: ₹${grandTotalPaise / 100})`,
              "LOW"
            );
          } else {
            // Check if order is already fulfilled or if this was an amount mismatch
            const chkOrder = await getOrderByGatewayOrderIdFromDB(gatewayOrderId);
            if (!chkOrder || !PAID_OR_FULFILLED_STATES.includes(chkOrder.status)) {
              recordSecurityEvent(
                "WEBHOOK_PAYMENT_MISMATCH",
                customerEmail,
                `Payment capture anomaly: Gateway order [${gatewayOrderId}] could not transition to PAID with amount [${grandTotalPaise} paise]. Possible expired order or amount mismatch.`,
                "CRITICAL"
              );
            }
          }
        } finally {
          client.release();
        }
      } else if (sql) {
        try {
          const res = await sql`
            UPDATE orders 
            SET status = 'PAID', 
                gateway_payment_id = ${paymentId}, 
                updated_at = now()
            WHERE gateway_order_id = ${gatewayOrderId}
              AND status IN ('PENDING_PAYMENT', 'PAYMENT_FAILED', 'UTR_PENDING')
              AND grand_total_paise = ${grandTotalPaise}
            RETURNING id, grand_total_paise, status
          `;
          rowsUpdated = res.length;
        } catch (err) {
          console.warn("Neon SQL webhook update note:", err);
        }
      }

      // Authoritatively update Order Intent status
      await updateOrderIntentStatusInDB(gatewayOrderId, "PAID", paymentId);

      // Memory fallback for tests / local dev
      if (existingOrder && !PAID_OR_FULFILLED_STATES.includes(existingOrder.status)) {
        existingOrder.status = "PAID";
        existingOrder.gatewayPaymentId = paymentId;
      } else if (gatewayOrderId && !existingOrder) {
        await updateOrderStatusInDB(gatewayOrderId, "PAID");
      }
    }

    // 2. PAYMENT FAILED
    else if (eventType === "payment.failed") {
      const paymentEntity = event?.payload?.payment?.entity;
      const gatewayOrderId: string = paymentEntity?.order_id || "";
      const customerEmail: string = paymentEntity?.email || "customer";

      if (pool && gatewayOrderId) {
        const client = await pool.connect();
        try {
          await client.query(
            `UPDATE orders 
             SET status = 'PAYMENT_FAILED', updated_at = now()
             WHERE gateway_order_id = $1 AND status = 'PENDING_PAYMENT'`,
            [gatewayOrderId]
          );
        } finally {
          client.release();
        }
      }

      recordSecurityEvent(
        "WEBHOOK_PAYMENT_FAILED",
        customerEmail,
        `Payment failed for Gateway Order [${gatewayOrderId}]: ${paymentEntity?.error_description || "Unknown failure"}`,
        "MEDIUM"
      );
    }

    // 3. REFUND PROCESSED
    else if (eventType === "refund.processed") {
      const refundEntity = event?.payload?.refund?.entity;
      const paymentId: string = refundEntity?.payment_id || "";

      if (pool && paymentId) {
        const client = await pool.connect();
        try {
          await client.query(
            `UPDATE orders 
             SET status = 'REFUNDED', updated_at = now()
             WHERE gateway_payment_id = $1`,
            [paymentId]
          );
        } finally {
          client.release();
        }
      }

      recordSecurityEvent(
        "ORDER_STATUS_MUTATION",
        "system",
        `Refund processed for Payment [${paymentId}], amount: ₹${(refundEntity?.amount || 0) / 100}`,
        "LOW"
      );
    }

    return NextResponse.json({ success: true, received: true });
  } catch (err: any) {
    console.error("Razorpay Webhook Handler Error:", err);
    return NextResponse.json({ success: false, error: err?.message || "Internal Webhook Error" }, { status: 500 });
  }
}
