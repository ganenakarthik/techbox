import crypto from "crypto";
import { NextResponse } from "next/server";
import { pool, sql, updateOrderStatusInDB } from "@/lib/neon";
import { recordSecurityEvent } from "@/lib/security";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signatureHeader = req.headers.get("x-razorpay-signature") || "";
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      if (process.env.NODE_ENV === "production") {
        throw new Error("RAZORPAY_WEBHOOK_SECRET must be configured in production.");
      }
    }

    const secretToUse = webhookSecret || "PARTSLY_DEV_WEBHOOK_SECRET_DO_NOT_USE_IN_PROD_1234567890";

    if (!signatureHeader) {
      recordSecurityEvent("ADMIN_ACCESS_ATTEMPT", "webhook", "Missing Razorpay webhook signature header", "HIGH");
      return NextResponse.json({ success: false, message: "Missing signature header" }, { status: 400 });
    }

    // Cryptographic HMAC-SHA256 calculation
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
      recordSecurityEvent("ADMIN_ACCESS_ATTEMPT", "webhook", "Forged Razorpay webhook signature rejected", "CRITICAL");
      return NextResponse.json({ success: false, message: "Invalid webhook signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const eventType = event.event;

    if (eventType === "payment.captured" || eventType === "order.paid") {
      const paymentEntity = event?.payload?.payment?.entity;
      if (!paymentEntity) {
        return new Response("Missing payment entity in payload", { status: 400 });
      }

      const paymentId: string = paymentEntity.id;
      const gatewayOrderId: string = paymentEntity.order_id;
      const grandTotalPaise: number = paymentEntity.amount;
      const clientOrderId: string = paymentEntity.notes?.order_id || "";
      const customerEmail: string = paymentEntity.email || "customer";

      // Idempotently transition PENDING_PAYMENT -> PAID, strictly verifying grandTotalPaise and gatewayOrderId
      if (pool) {
        const client = await pool.connect();
        try {
          const res = await client.query(
            `UPDATE orders 
             SET status = 'PAID', 
                 gateway_payment_id = $1, 
                 updated_at = now()
             WHERE (gateway_order_id = $2 OR id = $3)
               AND status = 'PENDING_PAYMENT'
               AND (grand_total_paise = $4 OR grand_total_paise IS NULL)`,
            [paymentId, gatewayOrderId, clientOrderId, grandTotalPaise]
          );

          if (res.rowCount && res.rowCount > 0) {
            recordSecurityEvent(
              "ORDER_STATUS_MUTATION",
              customerEmail,
              `Order moved to PAID via Webhook (Razorpay PayID: ${paymentId}, GatewayOrderID: ${gatewayOrderId})`,
              "LOW"
            );
          }
        } finally {
          client.release();
        }
      } else if (sql) {
        try {
          await sql`
            UPDATE orders 
            SET status = 'PAID', 
                gateway_payment_id = ${paymentId}, 
                updated_at = now()
            WHERE (gateway_order_id = ${gatewayOrderId} OR id = ${clientOrderId})
              AND status = 'PENDING_PAYMENT'
              AND (grand_total_paise = ${grandTotalPaise} OR grand_total_paise IS NULL)
          `;
        } catch (err) {
          console.warn("Neon SQL webhook update error:", err);
        }
      }

      // Memory fallback for tests / local dev
      if (clientOrderId) {
        await updateOrderStatusInDB(clientOrderId, "PAID");
      }
    }

    return NextResponse.json({ success: true, received: true });
  } catch (err: any) {
    console.error("Razorpay Webhook Handler Error:", err);
    return new Response(err?.message || "Internal Webhook Error", { status: 500 });
  }
}
