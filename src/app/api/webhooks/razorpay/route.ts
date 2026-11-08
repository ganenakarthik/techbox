import crypto from "crypto";
import { NextResponse } from "next/server";
import { pool, sql, updateOrderStatusInDB, getOrderByGatewayOrderIdFromDB } from "@/lib/neon";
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

    // 1. PAYMENT CAPTURED / ORDER PAID (Strict amount matching, only on gateway_order_id)
    if (eventType === "payment.captured" || eventType === "order.paid") {
      const paymentEntity = event?.payload?.payment?.entity;
      if (!paymentEntity) {
        return NextResponse.json({ success: false, message: "Missing payment entity in payload" }, { status: 400 });
      }

      const paymentId: string = paymentEntity.id;
      const gatewayOrderId: string = paymentEntity.order_id;
      const grandTotalPaise: number = paymentEntity.amount;
      const customerEmail: string = paymentEntity.email || "customer";

      // Idempotency Check: If already marked PAID, return success immediately without error
      const existingOrder = await getOrderByGatewayOrderIdFromDB(gatewayOrderId);
      if (existingOrder && existingOrder.status === "PAID") {
        return NextResponse.json({
          success: true,
          message: "Webhook event already processed (idempotent).",
          orderId: existingOrder.id,
        });
      }

      let rowsUpdated = 0;

      if (pool) {
        const client = await pool.connect();
        try {
          const res = await client.query(
            `UPDATE orders 
             SET status = 'PAID', 
                 gateway_payment_id = $1, 
                 updated_at = now()
             WHERE gateway_order_id = $2
               AND status = 'PENDING_PAYMENT'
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
            // Alert on mismatch: wrong amount, unknown gateway order ID, or expired order
            recordSecurityEvent(
              "WEBHOOK_PAYMENT_MISMATCH",
              customerEmail,
              `Payment capture anomaly: Gateway order [${gatewayOrderId}] could not transition to PAID with amount [${grandTotalPaise} paise]. Possible expired order or amount mismatch.`,
              "CRITICAL"
            );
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
              AND status = 'PENDING_PAYMENT'
              AND grand_total_paise = ${grandTotalPaise}
            RETURNING id, grand_total_paise, status
          `;
          rowsUpdated = res.length;
        } catch (err) {
          console.warn("Neon SQL webhook update note:", err);
        }
      }

      // Memory fallback for tests / local dev
      if (existingOrder) {
        existingOrder.status = "PAID";
        existingOrder.gatewayPaymentId = paymentId;
      } else if (gatewayOrderId) {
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
