/**
 * Transactional Outbox Worker Engine (Partsly)
 * Autonomous, idempotent processing of background events (Emails, Refunds, Manifestations)
 * Guarantees external API calls happen outside PostgreSQL transactions.
 */

import {
  claimOutboxEventsInDB,
  completeOutboxEventInDB,
  failOutboxEventInDB,
  DBOutboxEvent,
  getOrderByIdFromDB,
  updateRefundStatusInDB,
} from "@/lib/neon";
import { getEmailProvider, renderOrderConfirmationHtml, renderOrderPaidHtml } from "@/lib/email";

export interface OutboxProcessingResult {
  processedCount: number;
  succeededCount: number;
  failedCount: number;
  results: Array<{
    eventId: string;
    eventType: string;
    success: boolean;
    error?: string;
  }>;
}

/**
 * Process a batch of claimed outbox events
 */
export async function processOutboxBatch(
  batchSize: number = 10,
  leaseDurationSeconds: number = 120
): Promise<OutboxProcessingResult> {
  const events = await claimOutboxEventsInDB(batchSize, leaseDurationSeconds);
  const emailProvider = getEmailProvider();

  const results: OutboxProcessingResult["results"] = [];
  let succeededCount = 0;
  let failedCount = 0;

  for (const event of events) {
    try {
      let success = false;
      let errorDesc = "";

      switch (event.eventType) {
        case "ORDER_CONFIRMED_EMAIL": {
          const orderId = event.payload.orderId;
          const order = await getOrderByIdFromDB(orderId);
          if (!order) {
            throw new Error(`Order ${orderId} not found for outbox event ${event.id}`);
          }
          if (!order.email || !order.email.includes("@")) {
            throw new Error(`Invalid recipient email for order ${orderId}`);
          }

          const html = renderOrderConfirmationHtml(order);
          const sendRes = await emailProvider.sendEmail({
            to: order.email,
            subject: `Order Confirmed: ${order.id} [Partsly]`,
            html,
            idempotencyKey: event.idempotencyKey,
          });

          if (!sendRes.success) {
            throw new Error(sendRes.error || "Email provider dispatch failure");
          }
          success = true;
          break;
        }

        case "ORDER_PAID_RECEIPT": {
          const orderId = event.payload.orderId;
          const order = await getOrderByIdFromDB(orderId);
          if (!order) {
            throw new Error(`Order ${orderId} not found for outbox event ${event.id}`);
          }
          // Strict Guard: Never send payment receipt if order is unpaid
          if (order.status !== "PAID" && order.paymentStatus !== "CAPTURED") {
            throw new Error(`Refusing to send payment receipt: order ${orderId} is unpaid (status: ${order.status})`);
          }

          const html = renderOrderPaidHtml(order);
          const sendRes = await emailProvider.sendEmail({
            to: order.email,
            subject: `Payment Receipt: ${order.id} [Partsly]`,
            html,
            idempotencyKey: event.idempotencyKey,
          });

          if (!sendRes.success) {
            throw new Error(sendRes.error || "Email provider dispatch failure");
          }
          success = true;
          break;
        }

        case "GATEWAY_REFUND": {
          const { refundId, orderId, gatewayPaymentId, amountPaise } = event.payload;
          const keyId = process.env.RAZORPAY_KEY_ID;
          const keySecret = process.env.RAZORPAY_KEY_SECRET;

          if (
            keyId &&
            keySecret &&
            !keyId.includes("placeholder") &&
            !keySecret.includes("placeholder") &&
            process.env.NODE_ENV !== "test"
          ) {
            // Live Razorpay Refund Call (outside DB transaction)
            const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
            const rzpRes = await fetch(`https://api.razorpay.com/v1/payments/${gatewayPaymentId}/refund`, {
              method: "POST",
              headers: {
                Authorization: `Basic ${basicAuth}`,
                "Content-Type": "application/json",
                "X-Razorpay-Account": keyId,
              },
              body: JSON.stringify({
                amount: amountPaise,
                speed: "optimum",
                receipt: `REF-${orderId}`,
                notes: { orderId, refundId, idempotencyKey: event.idempotencyKey },
              }),
            });

            if (!rzpRes.ok) {
              const errBody = await rzpRes.json().catch(() => ({}));
              throw new Error(errBody.error?.description || `Razorpay refund failed with HTTP ${rzpRes.status}`);
            }

            const refundData = await rzpRes.json();
            await updateRefundStatusInDB(refundId, "PROCESSED", refundData.id);
            success = true;
          } else {
            if (process.env.NODE_ENV === "production") {
              throw new Error("Cannot execute gateway refund: Live payment gateway credentials (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are unconfigured in production.");
            }
            // Mock / Local Test Mode: safe recorded transition for development/test only
            const mockRefundId = `rfnd_mock_${Date.now()}`;
            await updateRefundStatusInDB(refundId, "PROCESSED", mockRefundId);
            success = true;
          }
          break;
        }

        default:
          throw new Error(`Unsupported outbox event type: ${event.eventType}`);
      }

      if (success) {
        await completeOutboxEventInDB(event.id);
        succeededCount++;
        results.push({ eventId: event.id, eventType: event.eventType, success: true });
      }
    } catch (err: any) {
      const errorMsg = err?.message || String(err);
      await failOutboxEventInDB(event.id, errorMsg);
      failedCount++;
      results.push({
        eventId: event.id,
        eventType: event.eventType,
        success: false,
        error: errorMsg,
      });
    }
  }

  return {
    processedCount: events.length,
    succeededCount,
    failedCount,
    results,
  };
}
