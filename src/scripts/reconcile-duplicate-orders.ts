/**
 * PARTSLY — Production Reconciliation Script for Historical Duplicate Gateway IDs
 *
 * SAFELY reconciles duplicate gateway_order_id and gateway_payment_id records in PostgreSQL
 * WITHOUT deleting commercial records or violating foreign key integrity with order_items.
 *
 * Usage:
 *   npx ts-node src/scripts/reconcile-duplicate-orders.ts --dry-run
 *   npx ts-node src/scripts/reconcile-duplicate-orders.ts --commit
 */

import { Pool } from "@neondatabase/serverless";

interface DuplicateGroup {
  id: string;
  gateway_order_id: string | null;
  gateway_payment_id: string | null;
  status: string;
  grand_total: number;
  created_at: string;
}

const PAID_FULFILLED_PRIORITY: Record<string, number> = {
  DELIVERED: 100,
  DISPATCHED: 90,
  PACKING: 80,
  PROCESSING: 70,
  PAID: 60,
  UTR_PENDING: 30,
  PENDING_PAYMENT: 20,
  PAYMENT_FAILED: 10,
  CANCELLED: 0,
};

export async function reconcileDuplicates(options: { commit?: boolean } = {}) {
  const isCommit = options.commit === true;
  const databaseUrl = process.env.DATABASE_URL;

  console.log(`\n======================================================`);
  console.log(`PARTSLY GATEWAY DUPLICATE RECONCILIATION ENGINE`);
  console.log(`MODE: ${isCommit ? "COMMIT (LIVE UPDATES)" : "DRY RUN (AUDIT ONLY)"}`);
  console.log(`======================================================\n`);

  if (!databaseUrl) {
    console.warn("DATABASE_URL is not set. In-memory environment detected. Nothing to reconcile.");
    return { reconciledOrderIds: 0, reconciledPaymentIds: 0 };
  }

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: { rejectUnauthorized: false },
  });

  const client = await pool.connect();

  try {
    // 1. Audit duplicate gateway_order_id
    const dupOrdersRes = await client.query(`
      SELECT gateway_order_id, COUNT(*) as count
      FROM orders
      WHERE gateway_order_id IS NOT NULL
      GROUP BY gateway_order_id
      HAVING COUNT(*) > 1;
    `);

    console.log(`Found ${dupOrdersRes.rowCount || 0} duplicate gateway_order_id groups.`);

    let reconciledOrderIds = 0;

    for (const row of dupOrdersRes.rows) {
      const gwOrderId = row.gateway_order_id;
      const recordsRes = await client.query(
        `SELECT id, gateway_order_id, gateway_payment_id, status, grand_total, created_at 
         FROM orders 
         WHERE gateway_order_id = $1 
         ORDER BY created_at ASC`,
        [gwOrderId]
      );

      const records: DuplicateGroup[] = recordsRes.rows;

      // Sort by priority (higher priority state wins; if equal, older created_at wins)
      records.sort((a, b) => {
        const pA = PAID_FULFILLED_PRIORITY[a.status] || 0;
        const pB = PAID_FULFILLED_PRIORITY[b.status] || 0;
        if (pA !== pB) return pB - pA;
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      });

      const winner = records[0];
      const subordinates = records.slice(1);

      console.log(`\n[gateway_order_id: ${gwOrderId}]`);
      console.log(`  -> Preserving primary: Order ${winner.id} (${winner.status}, ₹${winner.grand_total}, ${winner.created_at})`);

      for (const sub of subordinates) {
        const annotatedId = `${sub.gateway_order_id}_dup_${sub.id}`;
        console.log(`  -> Subordinate duplicate: Order ${sub.id} (${sub.status}, ₹${sub.grand_total}) => rename to ${annotatedId}`);

        if (isCommit) {
          await client.query(
            `UPDATE orders 
             SET gateway_order_id = $1, 
                 updated_at = now() 
             WHERE id = $2`,
            [annotatedId, sub.id]
          );
        }
        reconciledOrderIds++;
      }
    }

    // 2. Audit duplicate gateway_payment_id
    const dupPaymentsRes = await client.query(`
      SELECT gateway_payment_id, COUNT(*) as count
      FROM orders
      WHERE gateway_payment_id IS NOT NULL
      GROUP BY gateway_payment_id
      HAVING COUNT(*) > 1;
    `);

    console.log(`\nFound ${dupPaymentsRes.rowCount || 0} duplicate gateway_payment_id groups.`);

    let reconciledPaymentIds = 0;

    for (const row of dupPaymentsRes.rows) {
      const gwPayId = row.gateway_payment_id;
      const recordsRes = await client.query(
        `SELECT id, gateway_order_id, gateway_payment_id, status, grand_total, created_at 
         FROM orders 
         WHERE gateway_payment_id = $1 
         ORDER BY created_at ASC`,
        [gwPayId]
      );

      const records: DuplicateGroup[] = recordsRes.rows;
      records.sort((a, b) => {
        const pA = PAID_FULFILLED_PRIORITY[a.status] || 0;
        const pB = PAID_FULFILLED_PRIORITY[b.status] || 0;
        if (pA !== pB) return pB - pA;
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      });

      const winner = records[0];
      const subordinates = records.slice(1);

      console.log(`\n[gateway_payment_id: ${gwPayId}]`);
      console.log(`  -> Preserving primary: Order ${winner.id} (${winner.status}, ₹${winner.grand_total}, ${winner.created_at})`);

      for (const sub of subordinates) {
        const annotatedPayId = `${sub.gateway_payment_id}_dup_${sub.id}`;
        console.log(`  -> Subordinate duplicate: Order ${sub.id} (${sub.status}) => rename to ${annotatedPayId}`);

        if (isCommit) {
          await client.query(
            `UPDATE orders 
             SET gateway_payment_id = $1, 
                 updated_at = now() 
             WHERE id = $2`,
            [annotatedPayId, sub.id]
          );
        }
        reconciledPaymentIds++;
      }
    }

    console.log(`\n======================================================`);
    console.log(`RECONCILIATION SUMMARY:`);
    console.log(`  Duplicate Gateway Orders Reconciled: ${reconciledOrderIds}`);
    console.log(`  Duplicate Gateway Payments Reconciled: ${reconciledPaymentIds}`);
    console.log(`  Commercial records deleted: 0 (Foreign keys & order items 100% preserved)`);
    console.log(`======================================================\n`);

    return { reconciledOrderIds, reconciledPaymentIds };
  } finally {
    client.release();
    await pool.end();
  }
}

if (require.main === module) {
  const commit = process.argv.includes("--commit");
  reconcileDuplicates({ commit }).catch((err) => {
    console.error("Reconciliation error:", err);
    process.exit(1);
  });
}
