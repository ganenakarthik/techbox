import crypto from "crypto";
import { NextResponse } from "next/server";
import { pool, sql } from "@/lib/neon";
import { recordSecurityEvent } from "@/lib/security";
import { getClientIp } from "@/lib/rateLimit";

/**
 * Cron / Automation Endpoint: Cancels PENDING_PAYMENT orders older than 15 minutes
 * and restores inventory stock atomically.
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

    const expiredOrders: string[] = [];

    if (pool) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");

        // 1. Find orders stuck in PENDING_PAYMENT for > 15 minutes
        const ordersRes = await client.query(
          `SELECT id, items, coupon_code 
           FROM orders 
           WHERE status = 'PENDING_PAYMENT' 
             AND created_at < (now() - INTERVAL '15 minutes')
           FOR UPDATE`
        );

        for (const ord of ordersRes.rows) {
          const items = typeof ord.items === "string" ? JSON.parse(ord.items) : ord.items;

          // 2. Return inventory stock
          if (Array.isArray(items)) {
            for (const item of items) {
              const qty = Number(item.quantity) || 1;
              if (item.id) {
                await client.query(
                  `UPDATE products 
                   SET stock_quantity = stock_quantity + $1,
                       stock_status = 'In Stock'
                   WHERE id = $2`,
                  [qty, item.id]
                );
              }
            }
          }

          // 3. Restore coupon usage if applied
          if (ord.coupon_code) {
            await client.query(
              `UPDATE coupons 
               SET used_count = GREATEST(0, used_count - 1) 
               WHERE code = $1`,
              [ord.coupon_code]
            );
          }

          // 4. Update status to CANCELLED
          await client.query(
            `UPDATE orders 
             SET status = 'CANCELLED', 
                 updated_at = now() 
             WHERE id = $1`,
            [ord.id]
          );

          expiredOrders.push(ord.id);
        }

        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    }

    return NextResponse.json({
      success: true,
      message: `Expired ${expiredOrders.length} unpaid orders.`,
      cancelledOrderIds: expiredOrders,
    });
  } catch (error: any) {
    console.error("Expire unpaid orders cron error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
