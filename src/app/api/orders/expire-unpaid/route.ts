import { NextResponse } from "next/server";
import { pool, sql } from "@/lib/neon";
import { recordSecurityEvent } from "@/lib/security";
import { getClientIp } from "@/lib/rateLimit";

/**
 * Cron / Automation Endpoint: Cancels PENDING_PAYMENT orders older than 15 minutes
 * and restores inventory stock atomically.
 */
export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const cronSecret = process.env.CRON_SECRET;

    // Verify CRON authorization if configured
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      const clientIp = getClientIp(req);
      await recordSecurityEvent({
        eventType: "ADMIN_ACCESS_ATTEMPT",
        actorEmail: null,
        ip: clientIp,
        details: "Unauthorized CRON request to expire-unpaid",
        severity: "HIGH",
      });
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
                   SET stock_quantity = stock_quantity + $1, updated_at = now()
                   WHERE id = $2`,
                  [qty, item.id]
                );

                await client.query(
                  `INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes, created_at)
                   VALUES ($1, $2, $3, 'ORDER_CANCELLED', $4, 'Restored stock from expired unpaid order', now())`,
                  [`LEDGER-${crypto.randomUUID()}`, item.id, qty, ord.id]
                ).catch(() => {});
              }
            }
          }

          // 3. Roll back coupon usage if applicable
          if (ord.coupon_code) {
            await client.query(
              `UPDATE coupons 
               SET used_count = GREATEST(0, used_count - 1)
               WHERE UPPER(code) = UPPER($1)`,
              [ord.coupon_code]
            ).catch(() => {});
          }

          // 4. Set order status to CANCELLED
          await client.query(
            `UPDATE orders 
             SET status = 'CANCELLED', updated_at = now()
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
      expiredCount: expiredOrders.length,
      expiredOrders,
    });
  } catch (err: any) {
    console.error("Expire Unpaid Orders Error:", err);
    return NextResponse.json({ error: err?.message || "Failed to expire unpaid orders" }, { status: 500 });
  }
}
