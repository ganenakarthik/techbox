import { Pool } from "pg";

export interface DuplicateGroup {
  id: string;
  gateway_order_id: string | null;
  gateway_payment_id: string | null;
  status: string;
  grand_total: number;
  created_at: string;
}

/**
 * Authoritative reconciliation comparator:
 * 1. Payment gateway ledger capture rank: Valid gateway_payment_id or confirmed payment status outranks uncaptured orders.
 * 2. Fulfillment progress rank: DELIVERED > SHIPPED/DISPATCHED > PACKING > PROCESSING > UNFULFILLED.
 * 3. Immutable creation timestamp: Earliest created order wins.
 */
export function rankDuplicateRecord(r: DuplicateGroup): { payRank: number; fulfillRank: number } {
  const isPaid = r.status === "PAID" || Boolean(r.gateway_payment_id && !r.gateway_payment_id.includes("_dup_"));
  const payRank = isPaid ? 2 : (r.status === "UTR_PENDING" || r.status === "PENDING_PAYMENT" ? 1 : 0);

  const fulfillmentProgression: Record<string, number> = {
    DELIVERED: 5,
    DISPATCHED: 4,
    PACKING: 3,
    PROCESSING: 2,
    PAID: 1,
    UTR_PENDING: 1,
    PENDING_PAYMENT: 1,
    PAYMENT_FAILED: 0,
    CANCELLED: -1,
  };
  const fulfillRank = fulfillmentProgression[r.status] ?? 0;
  return { payRank, fulfillRank };
}

export function compareDuplicateRecords(a: DuplicateGroup, b: DuplicateGroup): number {
  const rankA = rankDuplicateRecord(a);
  const rankB = rankDuplicateRecord(b);

  if (rankA.payRank !== rankB.payRank) {
    return rankB.payRank - rankA.payRank;
  }
  if (rankA.fulfillRank !== rankB.fulfillRank) {
    return rankB.fulfillRank - rankA.fulfillRank;
  }
  return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
}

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
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: true } : { rejectUnauthorized: false },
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

      // Sort by authoritative payment capture, fulfillment progress, and timestamp
      records.sort(compareDuplicateRecords);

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
                 cancellation_reason = COALESCE(cancellation_reason, 'RECONCILED_DUPLICATE_GATEWAY_ORDER'),
                 updated_at = now() 
             WHERE id = $2`,
            [annotatedId, sub.id]
          );
          reconciledOrderIds++;
        }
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
      records.sort(compareDuplicateRecords);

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
                 cancellation_reason = COALESCE(cancellation_reason, 'RECONCILED_DUPLICATE_GATEWAY_PAYMENT'),
                 updated_at = now() 
             WHERE id = $2`,
            [annotatedPayId, sub.id]
          );
          reconciledPaymentIds++;
        }
      }
    }

    console.log(`\n======================================================`);
    console.log(`RECONCILIATION COMPLETE`);
    console.log(`Gateway Orders Reconciled: ${reconciledOrderIds}`);
    console.log(`Gateway Payments Reconciled: ${reconciledPaymentIds}`);
    console.log(`======================================================\n`);

    return { reconciledOrderIds, reconciledPaymentIds };
  } finally {
    client.release();
    await pool.end();
  }
}

// Allow direct CLI execution: tsx src/scripts/reconcile-duplicate-orders.ts [--commit]
if (require.main === module) {
  const isCommit = process.argv.includes("--commit");
  reconcileDuplicates({ commit: isCommit }).catch((err) => {
    console.error("Reconciliation error:", err);
    process.exit(1);
  });
}
