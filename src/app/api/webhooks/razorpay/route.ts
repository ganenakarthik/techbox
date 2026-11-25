import crypto from "crypto";
import { NextResponse } from "next/server";
import { 
  executeWebhookOrderTransactionInDB,
  createOutboxEventInDB,
  processRefundWebhookInDB
} from "@/lib/neon";
import { recordSecurityEvent } from "@/lib/security";
import { getClientIp } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const clientIp = getClientIp(req);
  try {
    const rawBody = await req.text();
    const signatureHeader = req.headers.get("x-razorpay-signature") || "";

    if (!signatureHeader) {
      await recordSecurityEvent({
        eventType: "WEBHOOK_SIGNATURE_FORGERY",
        actorEmail: null,
        ip: clientIp,
        details: "Missing Razorpay webhook signature header",
        severity: "HIGH",
      });
      return NextResponse.json({ success: false, message: "Missing signature header" }, { status: 400 });
    }

    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret && process.env.NODE_ENV !== "test") {
      console.error("FATAL: RAZORPAY_WEBHOOK_SECRET is not configured.");
      return new Response("Webhook secret unconfigured", { status: 500 });
    }

    const secretToUse = webhookSecret || "PARTSLY_DEV_TEST_WEBHOOK_SECRET_32_CHARS";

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
      await recordSecurityEvent({
        eventType: "WEBHOOK_SIGNATURE_FORGERY",
        actorEmail: null,
        ip: clientIp,
        details: "Forged Razorpay webhook signature rejected",
        severity: "CRITICAL",
      });
      return NextResponse.json({ success: false, message: "Invalid webhook signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const eventType = event.event;
    const paymentEntity = event?.payload?.payment?.entity;
    const paymentId: string = paymentEntity?.id || event?.payload?.refund?.entity?.payment_id || "";
    const gatewayOrderId: string = paymentEntity?.order_id || event?.payload?.order?.entity?.id || "";
    const currency: string = paymentEntity?.currency || event?.payload?.refund?.entity?.currency || "";
    const eventId: string = 
      event.id || 
      req.headers.get("x-razorpay-event-id") || 
      `evt_${eventType}_${gatewayOrderId || paymentId}_${event.created_at || Date.now()}`;

    // Atomic, durable webhook processing & order state transition
    const txResult = await executeWebhookOrderTransactionInDB({
      eventId,
      eventType,
      gatewayOrderId,
      paymentId,
      currency,
      grandTotalPaise: paymentEntity?.amount,
      errorDescription: paymentEntity?.error_description,
    });

    if (txResult.alreadyProcessed) {
      return NextResponse.json({
        success: true,
        message: txResult.message || "Webhook event already processed (idempotent).",
        eventId,
        orderId: txResult.orderId,
      }, { status: 200 });
    }

    if (eventType === "payment.captured" || eventType === "order.paid") {
      const customerEmail: string = paymentEntity?.email || "customer";
      await recordSecurityEvent({
        eventType: "WEBHOOK_PAYMENT_CAPTURED",
        actorEmail: customerEmail.includes("@") ? customerEmail : null,
        ip: clientIp,
        details: `Order marked PAID via webhook (Razorpay PayID: ${paymentId}, GatewayOrderID: ${gatewayOrderId})`,
        severity: "LOW",
        correlationId: gatewayOrderId || paymentId,
        metadata: { paymentId, gatewayOrderId, eventId },
      });

      // Transactional Outbox: Enqueue verified payment receipt if an order exists
      if (txResult.orderId) {
        await createOutboxEventInDB({
          eventType: "ORDER_PAID_RECEIPT",
          idempotencyKey: `email_paid_${txResult.orderId}`,
          payload: { orderId: txResult.orderId },
        }).catch((err) => console.warn("Failed to enqueue payment receipt outbox event from webhook:", err));
      }
    } else if (eventType === "payment.failed") {
      const customerEmail: string = paymentEntity?.email || "customer";
      await recordSecurityEvent({
        eventType: "WEBHOOK_PAYMENT_FAILED",
        actorEmail: customerEmail.includes("@") ? customerEmail : null,
        ip: clientIp,
        details: `Payment failed for Gateway Order [${gatewayOrderId}]: ${paymentEntity?.error_description || "Unknown failure"}`,
        severity: "MEDIUM",
        correlationId: gatewayOrderId || paymentId,
        metadata: { paymentId, gatewayOrderId, eventId, errorDescription: paymentEntity?.error_description },
      });
    } else if (eventType === "refund.processed" || eventType === "refund.failed") {
      const refundEntity = event?.payload?.refund?.entity;
      const refundGatewayId = refundEntity?.id;
      const refundAmount = refundEntity?.amount !== undefined ? Number(refundEntity.amount) : undefined;
      const refundCurrency = refundEntity?.currency || currency;
      const errorDesc = refundEntity?.error_description || (eventType === "refund.failed" ? "Gateway refund processing failed" : undefined);

      const refundResult = await processRefundWebhookInDB({
        eventId,
        eventType,
        paymentId,
        gatewayRefundId: refundGatewayId,
        amountPaise: refundAmount,
        currency: refundCurrency,
        errorDescription: errorDesc,
        reason: refundEntity?.notes?.reason || undefined,
      });

      await recordSecurityEvent({
        eventType: "ORDER_STATUS_MUTATION",
        actorEmail: null,
        ip: clientIp,
        details: `Refund ${eventType === "refund.processed" ? "processed" : "failed"} for Payment [${paymentId}], Refund [${refundGatewayId || "N/A"}]`,
        severity: eventType === "refund.failed" ? "HIGH" : "LOW",
        correlationId: paymentId,
        metadata: { paymentId, eventId, refundGatewayId, refundStatus: refundResult.refundStatus, orderId: refundResult.orderId },
      });

      return NextResponse.json({
        success: true,
        received: true,
        eventId,
        refundId: refundResult.refundId,
        orderId: refundResult.orderId,
        refundStatus: refundResult.refundStatus,
      });
    }

    return NextResponse.json({ 
      success: true, 
      received: true, 
      eventId, 
      orderId: txResult.orderId 
    });
  } catch (err: any) {
    console.error("Razorpay Webhook Handler Error:", err);
    return NextResponse.json({ success: false, error: err?.message || "Internal Webhook Error" }, { status: 500 });
  }
}
