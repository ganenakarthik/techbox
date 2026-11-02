import { NextResponse } from "next/server";
import { sql, updateOrderStatusInDB } from "@/lib/neon";
import { recordSecurityEvent } from "@/lib/security";

/**
 * Computes HMAC-SHA256 signature for Razorpay Webhook verification
 */
async function computeHmacSha256(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signatureHeader = req.headers.get("x-razorpay-signature") || "";
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "PARTSLY_RAZORPAY_WEBHOOK_SECRET_2026_";

    if (!signatureHeader) {
      recordSecurityEvent("ADMIN_ACCESS_ATTEMPT", "webhook", "Missing Razorpay webhook signature", "HIGH");
      return NextResponse.json({ success: false, message: "Missing signature header" }, { status: 400 });
    }

    // Cryptographic signature verification
    const expectedSignature = await computeHmacSha256(rawBody, webhookSecret);
    if (signatureHeader !== expectedSignature) {
      recordSecurityEvent("ADMIN_ACCESS_ATTEMPT", "webhook", "Forged Razorpay webhook signature detected", "CRITICAL");
      return NextResponse.json({ success: false, message: "Invalid webhook signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const eventType = event.event;
    const paymentEntity = event?.payload?.payment?.entity;
    const orderId = paymentEntity?.notes?.order_id || paymentEntity?.order_id;
    const paymentId = paymentEntity?.id;
    const amount = paymentEntity?.amount ? paymentEntity.amount / 100 : 0;

    if (eventType === "payment.captured" || eventType === "order.paid") {
      if (orderId) {
        await updateOrderStatusInDB(orderId, "VERIFIED");

        // Record in payments table if Neon is connected
        if (sql) {
          try {
            await sql`
              INSERT INTO payments (id, order_id, gateway, gateway_payment_id, amount, status, raw_response)
              VALUES (${`pay_${paymentId || Date.now()}`}, ${orderId}, 'RAZORPAY', ${paymentId || ''}, ${amount}, 'SUCCESS', ${JSON.stringify(paymentEntity || {})})
            `;
          } catch (err) {
            console.warn("Neon payment insert note:", err);
          }
        }

        recordSecurityEvent(
          "ORDER_STATUS_MUTATION",
          paymentEntity?.email || "customer",
          `Order #${orderId} marked VERIFIED via Razorpay Webhook (${paymentId})`,
          "LOW"
        );
      }
    }

    return NextResponse.json({ success: true, received: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: "Webhook processing error", error: err.message }, { status: 500 });
  }
}
