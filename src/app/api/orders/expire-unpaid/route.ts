import crypto from "crypto";
import { NextResponse } from "next/server";
import { expireUnpaidOrdersInDB } from "@/lib/neon";
import { recordSecurityEvent } from "@/lib/security";
import { getClientIp } from "@/lib/rateLimit";

/**
 * Cron / Automation Endpoint: Cancels PENDING_PAYMENT orders older than 15 minutes
 * and restores inventory stock atomically with ledger auditing.
 * STRICT SECURITY: Fails closed if CRON_SECRET is not configured or if token does not match.
 */
export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const cronSecret = process.env.CRON_SECRET;
    const clientIp = getClientIp(req);

    // Fail closed if CRON_SECRET is unconfigured or insecurely short
    if (!cronSecret || cronSecret.length < 16) {
      await recordSecurityEvent({
        eventType: "ADMIN_ACCESS_ATTEMPT",
        actorEmail: null,
        ip: clientIp,
        details: "Blocked expire-unpaid CRON invocation: CRON_SECRET unconfigured",
        severity: "HIGH",
      }).catch(() => {});
      return NextResponse.json(
        { error: "Endpoint disabled due to unconfigured CRON_SECRET in server environment." },
        { status: 503 }
      );
    }

    const expectedAuth = `Bearer ${cronSecret}`;
    const authBuf = Buffer.from(authHeader, "utf-8");
    const expectedBuf = Buffer.from(expectedAuth, "utf-8");

    const isAuthorized =
      authBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(authBuf, expectedBuf);

    if (!isAuthorized) {
      await recordSecurityEvent({
        eventType: "ADMIN_ACCESS_ATTEMPT",
        actorEmail: null,
        ip: clientIp,
        details: "Unauthorized CRON request to expire-unpaid",
        severity: "HIGH",
      }).catch(() => {});
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const batchParam = url.searchParams.get("batch");
    const batchLimit = batchParam ? Math.min(100, Math.max(1, parseInt(batchParam, 10))) : 50;

    const result = await expireUnpaidOrdersInDB(15, batchLimit);

    if (result.expiredCount > 0) {
      await recordSecurityEvent({
        eventType: "ORDER_STATUS_MUTATION",
        actorEmail: null,
        ip: clientIp,
        details: `Expired ${result.expiredCount} unpaid abandoned order(s): ${result.expiredOrderIds.join(", ")}`,
        severity: "LOW",
        metadata: { expiredCount: result.expiredCount, orderIds: result.expiredOrderIds },
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message: `Expired ${result.expiredCount} unpaid orders.`,
      cancelledOrderIds: result.expiredOrderIds,
    });
  } catch (error: any) {
    console.error("Expire unpaid orders cron error:", error);
    return NextResponse.json({ error: error?.message || "Internal server error" }, { status: 500 });
  }
}

/**
 * Support Vercel Cron GET invocation with same timing-safe bearer token authentication
 */
export async function GET(req: Request) {
  return POST(req);
}
