import crypto from "crypto";
import { NextResponse } from "next/server";
import { processOutboxBatch } from "@/lib/outboxWorker";
import { recordSecurityEvent } from "@/lib/security";
import { getClientIp } from "@/lib/rateLimit";

/**
 * Transactional Outbox Background Processing Route
 * Invoked by external cron / cloud scheduler (e.g. Vercel Cron, GitHub Actions, AWS EventBridge)
 * STRICT SECURITY: Fails closed if CRON_SECRET is unconfigured or mismatch.
 */
export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const cronSecret = process.env.CRON_SECRET;
    const clientIp = getClientIp(req);

    if (!cronSecret || cronSecret.length < 16) {
      await recordSecurityEvent({
        eventType: "ADMIN_ACCESS_ATTEMPT",
        actorEmail: null,
        ip: clientIp,
        details: "Blocked outbox worker invocation: CRON_SECRET unconfigured",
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
        details: "Unauthorized request to outbox worker endpoint",
        severity: "HIGH",
      }).catch(() => {});
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await processOutboxBatch(20);

    return NextResponse.json({
      success: true,
      processed: result.processedCount,
      succeeded: result.succeededCount,
      failed: result.failedCount,
      results: result.results,
    });
  } catch (error: any) {
    console.error("Outbox worker processing error:", error);
    return NextResponse.json({ error: error?.message || "Internal server error" }, { status: 500 });
  }
}

/**
 * Support Vercel Cron GET requests as well as standard scheduler POSTs
 */
export async function GET(req: Request) {
  return POST(req);
}
