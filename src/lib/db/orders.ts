import crypto from "crypto";
import { d1All, d1Batch, d1First, d1Run, getD1, type D1BindValue } from "./d1";
import {
  getInMemoryProductStock,
  inMemoryOrderIntents,
  inMemoryOrders,
  inMemoryRefunds,
  inMemoryUnreconciledCaptures,
  inMemoryWebhookEvents,
  inMemoryWebhookEventsMap,
  setInMemoryProductStock,
  upsertInMemoryUnreconciledCapture,
  usedQuoteIds,
} from "./state";
import {
  mapDBRowToOrder,
  parseJsonSafe,
  VALID_ORDER_STATUSES,
  type DBOrder,
  type DBOrderIntent,
  type DBRefund,
  type DBUnreconciledCapture,
} from "./types";

const inMemoryOrderCreationLocks = new Map<string, Promise<DBOrder>>();

export async function getOrdersFromDB(userId?: string, userEmail?: string): Promise<DBOrder[]> {
  const db = await getD1();
  if (db) {
    if (userId) {
      const rows = await d1All<Record<string, unknown>>(
        `SELECT * FROM orders
         WHERE user_id = ? OR (? IS NOT NULL AND lower(email) = lower(?))
         ORDER BY created_at DESC`,
        [userId, userEmail || null, userEmail || null]
      );
      return rows.map(mapDBRowToOrder);
    }
    if (userEmail) {
      const rows = await d1All<Record<string, unknown>>(
        `SELECT * FROM orders WHERE lower(email) = lower(?) ORDER BY created_at DESC`,
        [userEmail]
      );
      return rows.map(mapDBRowToOrder);
    }
    const rows = await d1All<Record<string, unknown>>(
      `SELECT * FROM orders ORDER BY created_at DESC LIMIT 100`
    );
    return rows.map(mapDBRowToOrder);
  }

  if (userId) {
    return inMemoryOrders
      .filter(
        (o) =>
          o.userId === userId ||
          (userEmail && o.email.toLowerCase() === userEmail.toLowerCase())
      )
      .map(mapDBRowToOrder);
  }
  if (userEmail) {
    const target = userEmail.toLowerCase();
    return inMemoryOrders
      .filter((o) => o.email.toLowerCase() === target)
      .map(mapDBRowToOrder);
  }
  return inMemoryOrders.map(mapDBRowToOrder);
}

export async function getOrderByIdFromDB(orderId: string): Promise<DBOrder | null> {
  if (!orderId) return null;
  const db = await getD1();
  if (db) {
    const row = await d1First<Record<string, unknown>>(
      `SELECT * FROM orders WHERE id = ? LIMIT 1`,
      [orderId]
    );
    return row ? mapDBRowToOrder(row) : null;
  }
  const found = inMemoryOrders.find((o) => o.id === orderId);
  return found ? mapDBRowToOrder(found) : null;
}

export async function getOrderByGatewayOrderIdFromDB(
  gatewayOrderId: string
): Promise<DBOrder | null> {
  if (!gatewayOrderId) return null;
  const db = await getD1();
  if (db) {
    const row = await d1First<Record<string, unknown>>(
      `SELECT * FROM orders WHERE gateway_order_id = ? LIMIT 1`,
      [gatewayOrderId]
    );
    return row ? mapDBRowToOrder(row) : null;
  }
  const found = inMemoryOrders.find((o) => o.gatewayOrderId === gatewayOrderId);
  return found ? mapDBRowToOrder(found) : null;
}

export async function getOrderByIdempotencyKeyFromDB(key: string): Promise<DBOrder | null> {
  if (!key) return null;
  const db = await getD1();
  if (db) {
    const row = await d1First<Record<string, unknown>>(
      `SELECT * FROM orders
       WHERE (idempotency_key IS NOT NULL AND idempotency_key = ?)
          OR (gateway_order_id IS NOT NULL AND gateway_order_id = ?)
       LIMIT 1`,
      [key, key]
    );
    return row ? mapDBRowToOrder(row) : null;
  }
  const found = inMemoryOrders.find(
    (o) =>
      (o.idempotencyKey && o.idempotencyKey === key) ||
      (o.gatewayOrderId && o.gatewayOrderId === key)
  );
  return found ? mapDBRowToOrder(found) : null;
}

export async function createOrderInDB(
  orderData: Omit<DBOrder, "id" | "status" | "createdAt" | "gstAmount" | "shippingFee"> & {
    id?: string;
    status?: DBOrder["status"];
    userId?: string | null;
    phone?: string | null;
    gatewayOrderId?: string | null;
    idempotencyKey?: string | null;
    discountAmount?: number;
    couponCode?: string | null;
    gstAmount?: number;
    shippingFee?: number;
    grandTotalPaise?: number;
    createdAt?: string;
  }
): Promise<DBOrder> {
  const lockKey = orderData.idempotencyKey || orderData.gatewayOrderId || null;
  if (lockKey) {
    const activeLock = inMemoryOrderCreationLocks.get(lockKey);
    if (activeLock) return activeLock;
  }

  const doCreate = async (): Promise<DBOrder> => {
    const isValidUtr = Boolean(orderData.utrNumber && orderData.utrNumber.trim().length >= 10);
    const defaultStatus =
      orderData.status ||
      (orderData.paymentMethod === "COD"
        ? "COD_PENDING"
        : isValidUtr
        ? "VERIFIED"
        : "UTR_PENDING");

    const orderId = orderData.id || `ORD-${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
    const grandTotalPaise = orderData.grandTotalPaise || Math.round(orderData.grandTotal * 100);

    if (lockKey) {
      const existing = await getOrderByIdempotencyKeyFromDB(lockKey);
      if (existing) return existing;
    }

    const now = orderData.createdAt || new Date().toISOString();
    const newOrder: DBOrder = {
      ...orderData,
      id: orderId,
      status: defaultStatus,
      grandTotalPaise,
      gstAmount: orderData.gstAmount !== undefined && orderData.gstAmount !== null ? orderData.gstAmount : 0,
      shippingFee: orderData.shippingFee !== undefined && orderData.shippingFee !== null ? orderData.shippingFee : 0,
      createdAt: now,
    };

    const isPaymentConfirmed = [
      "PAID",
      "PLACED",
      "COD_PENDING",
      "VERIFIED",
      "PROCESSING",
      "PACKING",
      "PACKED",
      "DISPATCHED",
      "SHIPPED",
    ].includes(newOrder.status);

    const db = await getD1();
    if (db) {
      if (lockKey) {
        const existingRow = await d1First<Record<string, unknown>>(
          `SELECT * FROM orders
           WHERE (idempotency_key IS NOT NULL AND idempotency_key = ?)
              OR (gateway_order_id IS NOT NULL AND gateway_order_id = ?)
           LIMIT 1`,
          [lockKey, lockKey]
        );
        if (existingRow) return mapDBRowToOrder(existingRow);
      }

      if (newOrder.gatewayPaymentId) {
        const existingPay = await d1First<{ id: string }>(
          `SELECT id FROM orders WHERE gateway_payment_id = ? LIMIT 1`,
          [newOrder.gatewayPaymentId]
        );
        if (existingPay) {
          throw new Error(
            `Payment ID '${newOrder.gatewayPaymentId}' has already been redeemed in order ${existingPay.id}.`
          );
        }
      }

      const deductedItems: Array<{ id: string; qty: number }> = [];
      const statements: Array<{ sql: string; params: D1BindValue[] }> = [];

      if (isPaymentConfirmed) {
        for (const it of newOrder.items) {
          if (!it.id) continue;
          const qty = Math.max(1, Math.floor(it.quantity || 1));
          const upd = await d1Run(
            `UPDATE products
             SET stock_quantity = stock_quantity - ?,
                 stock_status = CASE WHEN stock_quantity - ? <= 0 THEN 'Out of Stock' ELSE stock_status END,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = ? AND stock_quantity >= ?`,
            [qty, qty, it.id, qty]
          );
          if (upd.changes === 0) {
            const check = await d1First<{ stock_quantity: number; name: string }>(
              `SELECT stock_quantity, name FROM products WHERE id = ? LIMIT 1`,
              [it.id]
            );
            if (check) {
              // Compensate any earlier deductions in this request
              for (const d of deductedItems) {
                await d1Run(
                  `UPDATE products SET stock_quantity = stock_quantity + ?, stock_status = 'In Stock', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
                  [d.qty, d.id]
                ).catch(() => {});
              }
              throw new Error(
                `Insufficient warehouse stock for '${check.name}'. Available: ${check.stock_quantity}`
              );
            }
          } else {
            deductedItems.push({ id: it.id, qty });
            statements.push({
              sql: `INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes, created_at)
                    VALUES (?, ?, ?, 'ORDER_SALE', ?, ?, ?)`,
              params: [`LEDGER-${crypto.randomUUID()}`, it.id, -qty, orderId, `Stock deducted for Order ${orderId}`, now],
            });
          }
        }
        newOrder.inventoryStatus = "COMMITTED";
      } else {
        const productIds = [...new Set(newOrder.items.map((it) => it.id).filter(Boolean))];
        if (productIds.length > 0) {
          const placeholders = productIds.map(() => "?").join(", ");
          const rows = await d1All<{ id: string; stock_quantity: number; name: string }>(
            `SELECT id, stock_quantity, name FROM products WHERE id IN (${placeholders})`,
            productIds
          );
          const stockMap = new Map(rows.map((r) => [r.id, { qty: Number(r.stock_quantity), name: r.name }]));
          for (const it of newOrder.items) {
            if (!it.id) continue;
            const prod = stockMap.get(it.id);
            const qty = Math.max(1, Math.floor(it.quantity || 1));
            if (prod && prod.qty < qty) {
              throw new Error(
                `Insufficient warehouse stock for '${prod.name}'. Available: ${prod.qty}, requested: ${qty}`
              );
            }
          }
        }
        newOrder.inventoryStatus = "RESERVED";
      }

      newOrder.paymentStatus =
        newOrder.status === "PAID" || newOrder.status === "VERIFIED"
          ? "CAPTURED"
          : newOrder.status === "PAYMENT_FAILED"
          ? "FAILED"
          : "PENDING";
      newOrder.fulfillmentStatus =
        newOrder.status === "CANCELLED"
          ? "CANCELLED"
          : newOrder.status === "DELIVERED"
          ? "DELIVERED"
          : newOrder.status === "DISPATCHED"
          ? "SHIPPED"
          : "UNFULFILLED";
      newOrder.refundStatus = "NONE";

      statements.unshift({
        sql: `INSERT INTO orders (
          id, user_id, customer_name, email, phone, address, items,
          subtotal, discount_amount, coupon_code, gst_amount, shipping_fee,
          grand_total, grand_total_paise, payment_method, gateway_order_id, gateway_payment_id,
          idempotency_key, utr_number, status, payment_status, fulfillment_status, refund_status, inventory_status,
          delivery_paid_at, product_payment_unlock_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        params: [
          newOrder.id,
          newOrder.userId || null,
          newOrder.customerName,
          newOrder.email,
          newOrder.phone || null,
          newOrder.address,
          JSON.stringify(newOrder.items),
          newOrder.subtotal,
          newOrder.discountAmount || 0,
          newOrder.couponCode || null,
          newOrder.gstAmount,
          newOrder.shippingFee,
          newOrder.grandTotal,
          grandTotalPaise,
          newOrder.paymentMethod || "UPI_MANUAL",
          newOrder.gatewayOrderId || null,
          newOrder.gatewayPaymentId || null,
          newOrder.idempotencyKey || null,
          newOrder.utrNumber || null,
          newOrder.status,
          newOrder.paymentStatus,
          newOrder.fulfillmentStatus,
          newOrder.refundStatus,
          newOrder.inventoryStatus,
          newOrder.deliveryPaidAt || null,
          newOrder.productPaymentUnlockAt || null,
          now,
          now,
        ],
      });

      for (const it of newOrder.items) {
        const qty = Math.max(1, Math.floor(it.quantity || 1));
        statements.push({
          sql: `INSERT INTO order_items (id, order_id, product_id, sku, product_name, unit_price, quantity, total_price, hsn_code, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          params: [
            `OI-${crypto.randomUUID()}`,
            orderId,
            it.id && !String(it.id).startsWith("quote_") && !String(it.id).startsWith("pcb_") && !String(it.id).startsWith("print3d_")
              ? it.id
              : null,
            it.sku || it.id || "CUSTOM",
            it.name,
            it.price,
            qty,
            it.price * qty,
            it.hsnCode || "85423100",
            now,
          ],
        });
        if (it.quoteId) {
          usedQuoteIds.add(it.quoteId);
          statements.push({
            sql: `INSERT OR IGNORE INTO used_quotes (quote_id, order_id, used_at) VALUES (?, ?, ?)`,
            params: [it.quoteId, orderId, now],
          });
        }
      }

      if (newOrder.couponCode) {
        statements.push({
          sql: `UPDATE coupons SET used_count = used_count + 1 WHERE upper(code) = upper(?)`,
          params: [newOrder.couponCode],
        });
      }

      await d1Batch(statements);
      inMemoryOrders.unshift(newOrder);
      return newOrder;
    }

    // Offline unit-test fallback (no D1 binding)
    if (newOrder.gatewayPaymentId) {
      const dup = inMemoryOrders.find((o) => o.gatewayPaymentId === newOrder.gatewayPaymentId);
      if (dup) {
        throw new Error(
          `Payment ID '${newOrder.gatewayPaymentId}' has already been redeemed in order ${dup.id}.`
        );
      }
    }
    if (isPaymentConfirmed) {
      const deducted: Array<{ id: string; qty: number }> = [];
      for (const it of newOrder.items) {
        if (!it.id) continue;
        const qty = Math.max(1, Math.floor(it.quantity || 1));
        const current = getInMemoryProductStock(it.id);
        if (current < qty) {
          for (const d of deducted) setInMemoryProductStock(d.id, getInMemoryProductStock(d.id) + d.qty);
          throw new Error(`Insufficient warehouse stock for '${it.name}'. Available: ${current}`);
        }
        setInMemoryProductStock(it.id, current - qty);
        deducted.push({ id: it.id, qty });
      }
      newOrder.inventoryStatus = "COMMITTED";
    } else {
      newOrder.inventoryStatus = "UNCONFIRMED";
    }

    for (const it of newOrder.items) {
      if (it.quoteId) usedQuoteIds.add(it.quoteId);
    }
    inMemoryOrders.unshift(newOrder);
    return newOrder;
  };

  if (lockKey) {
    const promise = doCreate().finally(() => {
      inMemoryOrderCreationLocks.delete(lockKey);
    });
    inMemoryOrderCreationLocks.set(lockKey, promise);
    return promise;
  }
  return doCreate();
}

export async function createOrderIntentInDB(
  intent: Omit<DBOrderIntent, "createdAt" | "updatedAt" | "expiresAt"> & { expiresAt?: string },
  options: { skipStockCheck?: boolean } = {}
): Promise<DBOrderIntent> {
  const expiresAt = intent.expiresAt || new Date(Date.now() + 30 * 60 * 1000).toISOString();
  const now = new Date().toISOString();
  const fullIntent: DBOrderIntent = {
    ...intent,
    expiresAt,
    createdAt: now,
    updatedAt: now,
  };
  inMemoryOrderIntents[intent.gatewayOrderId] = fullIntent;

  const db = await getD1();
  if (db) {
    if (!options.skipStockCheck) {
      const items = Array.isArray(intent.items) ? intent.items : [];
      const catalogIds = [...new Set(items.map((it: any) => it.id).filter(Boolean))].filter(
        (id) => !String(id).startsWith("quote_") && !String(id).startsWith("pcb_") && !String(id).startsWith("print3d_")
      );
      if (catalogIds.length > 0) {
        const placeholders = catalogIds.map(() => "?").join(", ");
        const rows = await d1All<{ id: string; name: string; stock_quantity: number }>(
          `SELECT id, name, stock_quantity FROM products WHERE id IN (${placeholders})`,
          catalogIds
        );
        const stockMap = new Map(rows.map((r) => [r.id, { qty: Number(r.stock_quantity), name: r.name }]));
        for (const it of items) {
          if (!it.id || String(it.id).startsWith("quote_") || String(it.id).startsWith("pcb_") || String(it.id).startsWith("print3d_")) continue;
          const prod = stockMap.get(it.id);
          const reqQty = Math.max(1, Math.floor(it.quantity || 1));
          if (prod && prod.qty < reqQty) {
            throw new Error(`Insufficient warehouse stock for '${prod.name}'. Available: ${prod.qty}, requested: ${reqQty}.`);
          }
        }
      }
    }

    await d1Run(
      `INSERT INTO order_intents (
        gateway_order_id, user_id, customer_name, email, phone, address, items,
        subtotal, discount_amount, coupon_code, gst_amount, shipping_fee,
        grand_total, grand_total_paise, currency, status, checkout_token_hash, expires_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (gateway_order_id) DO UPDATE SET
        items = excluded.items,
        grand_total = excluded.grand_total,
        grand_total_paise = excluded.grand_total_paise,
        checkout_token_hash = COALESCE(excluded.checkout_token_hash, order_intents.checkout_token_hash),
        expires_at = COALESCE(excluded.expires_at, order_intents.expires_at),
        updated_at = excluded.updated_at`,
      [
        intent.gatewayOrderId,
        intent.userId || null,
        intent.customerName || null,
        intent.email || null,
        intent.phone || null,
        intent.address || null,
        JSON.stringify(intent.items),
        intent.subtotal,
        intent.discountAmount || 0,
        intent.couponCode || null,
        intent.gstAmount,
        intent.shippingFee,
        intent.grandTotal,
        intent.grandTotalPaise,
        intent.currency || "INR",
        intent.status || "CREATED",
        intent.checkoutTokenHash || null,
        expiresAt,
        now,
        now,
      ]
    );
  }
  return fullIntent;
}

export async function getOrderIntentFromDB(gatewayOrderId: string): Promise<DBOrderIntent | null> {
  if (!gatewayOrderId) return null;
  const db = await getD1();
  if (db) {
    const row = await d1First<Record<string, unknown>>(
      `SELECT * FROM order_intents WHERE gateway_order_id = ? LIMIT 1`,
      [gatewayOrderId]
    );
    if (row) {
      return {
        gatewayOrderId: String(row.gateway_order_id),
        userId: row.user_id ? String(row.user_id) : null,
        customerName: row.customer_name ? String(row.customer_name) : null,
        email: row.email ? String(row.email) : null,
        phone: row.phone ? String(row.phone) : null,
        address: row.address ? String(row.address) : null,
        items: parseJsonSafe<any[]>(row.items, []),
        subtotal: Number(row.subtotal),
        discountAmount: Number(row.discount_amount || 0),
        couponCode: row.coupon_code ? String(row.coupon_code) : null,
        gstAmount: Number(row.gst_amount || 0),
        shippingFee: Number(row.shipping_fee || 0),
        grandTotal: Number(row.grand_total || 0),
        grandTotalPaise: Number(row.grand_total_paise || 0),
        currency: String(row.currency || "INR"),
        status: String(row.status || "CREATED") as DBOrderIntent["status"],
        gatewayPaymentId: row.gateway_payment_id ? String(row.gateway_payment_id) : null,
        checkoutTokenHash: row.checkout_token_hash ? String(row.checkout_token_hash) : null,
        expiresAt: row.expires_at
          ? new Date(String(row.expires_at)).toISOString()
          : new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        createdAt: String(row.created_at),
        updatedAt: String(row.updated_at),
      };
    }
  }
  return inMemoryOrderIntents[gatewayOrderId] || null;
}

export async function updateOrderIntentStatusInDB(
  gatewayOrderId: string,
  status: DBOrderIntent["status"],
  paymentId?: string
): Promise<boolean> {
  if (!gatewayOrderId) return false;
  const db = await getD1();
  if (db) {
    const res = await d1Run(
      `UPDATE order_intents SET status = ?, gateway_payment_id = COALESCE(?, gateway_payment_id), updated_at = CURRENT_TIMESTAMP WHERE gateway_order_id = ?`,
      [status, paymentId || null, gatewayOrderId]
    );
    if (inMemoryOrderIntents[gatewayOrderId]) {
      inMemoryOrderIntents[gatewayOrderId].status = status;
      if (paymentId) inMemoryOrderIntents[gatewayOrderId].gatewayPaymentId = paymentId;
    }
    return res.changes > 0;
  }
  if (inMemoryOrderIntents[gatewayOrderId]) {
    inMemoryOrderIntents[gatewayOrderId].status = status;
    if (paymentId) inMemoryOrderIntents[gatewayOrderId].gatewayPaymentId = paymentId;
    inMemoryOrderIntents[gatewayOrderId].updatedAt = new Date().toISOString();
    return true;
  }
  return false;
}

export async function isPaymentIdRedeemed(paymentId: string): Promise<boolean> {
  if (!paymentId) return false;
  if (inMemoryOrders.some((o) => o.gatewayPaymentId === paymentId)) return true;
  const db = await getD1();
  if (db) {
    const row = await d1First<{ id: string }>(
      `SELECT id FROM orders WHERE gateway_payment_id = ? LIMIT 1`,
      [paymentId]
    );
    return Boolean(row);
  }
  return false;
}

export async function recordWebhookEventInDB(
  eventId: string,
  eventType: string,
  gatewayOrderId?: string,
  paymentId?: string
): Promise<boolean> {
  if (!eventId) return true;
  const inMem = inMemoryWebhookEventsMap.get(eventId);
  if ((inMem && inMem.status === "PROCESSED") || inMemoryWebhookEvents.has(eventId)) {
    return false;
  }
  inMemoryWebhookEvents.add(eventId);

  const db = await getD1();
  if (db) {
    const res = await d1Run(
      `INSERT OR IGNORE INTO webhook_events (event_id, event_type, gateway_order_id, payment_id, status, processed_at)
       VALUES (?, ?, ?, ?, 'PROCESSED', CURRENT_TIMESTAMP)`,
      [eventId, eventType, gatewayOrderId || null, paymentId || null]
    );
    return res.changes > 0;
  }
  return true;
}

export async function deductOrderStockInDB(
  orderId: string
): Promise<{ success: boolean; error?: string }> {
  const db = await getD1();
  if (db) {
    const orderRow = await d1First<{ id: string; items: string; inventory_status: string }>(
      `SELECT id, items, inventory_status FROM orders WHERE id = ? LIMIT 1`,
      [orderId]
    );
    if (!orderRow) return { success: false, error: "Order not found" };
    if (orderRow.inventory_status === "COMMITTED" || orderRow.inventory_status === "DEDUCTED") {
      return { success: true };
    }

    const items = parseJsonSafe<any[]>(orderRow.items, []);
    const deducted: Array<{ id: string; qty: number }> = [];
    const ledgerBatch: Array<{ sql: string; params: D1BindValue[] }> = [];

    for (const it of items) {
      if (!it.id) continue;
      const qty = Math.max(1, Math.floor(it.quantity || 1));
      const upd = await d1Run(
        `UPDATE products
         SET stock_quantity = stock_quantity - ?,
             stock_status = CASE WHEN stock_quantity - ? <= 0 THEN 'Out of Stock' ELSE stock_status END,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND stock_quantity >= ?`,
        [qty, qty, it.id, qty]
      );
      if (upd.changes === 0) {
        const check = await d1First<{ stock_quantity: number; name: string }>(
          `SELECT stock_quantity, name FROM products WHERE id = ? LIMIT 1`,
          [it.id]
        );
        if (check) {
          for (const d of deducted) {
            await d1Run(
              `UPDATE products SET stock_quantity = stock_quantity + ?, stock_status = 'In Stock', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
              [d.qty, d.id]
            ).catch(() => {});
          }
          return {
            success: false,
            error: `Insufficient warehouse stock for '${check.name}'. Available: ${check.stock_quantity}, requested: ${qty}.`,
          };
        }
      } else {
        deducted.push({ id: it.id, qty });
        ledgerBatch.push({
          sql: `INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes, created_at)
                VALUES (?, ?, ?, 'ORDER_SALE', ?, ?, CURRENT_TIMESTAMP)`,
          params: [`LEDGER-${crypto.randomUUID()}`, it.id, -qty, orderId, `Stock deducted for Order ${orderId}`],
        });
      }
    }

    ledgerBatch.push({
      sql: `UPDATE orders SET inventory_status = 'COMMITTED', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      params: [orderId],
    });
    await d1Batch(ledgerBatch);

    const mem = inMemoryOrders.find((o) => o.id === orderId);
    if (mem) mem.inventoryStatus = "COMMITTED";
    return { success: true };
  }

  const order = inMemoryOrders.find((o) => o.id === orderId);
  if (!order) return { success: false, error: "Order not found" };
  if (order.inventoryStatus === "COMMITTED" || order.inventoryStatus === "DEDUCTED") {
    return { success: true };
  }
  const deducted: Array<{ id: string; qty: number }> = [];
  for (const it of order.items) {
    if (!it.id) continue;
    const qty = Math.max(1, Math.floor(it.quantity || 1));
    const current = getInMemoryProductStock(it.id);
    if (current < qty) {
      for (const d of deducted) setInMemoryProductStock(d.id, getInMemoryProductStock(d.id) + d.qty);
      return {
        success: false,
        error: `Insufficient warehouse stock for '${it.name}'. Available: ${current}, requested: ${qty}.`,
      };
    }
    setInMemoryProductStock(it.id, current - qty);
    deducted.push({ id: it.id, qty });
  }
  order.inventoryStatus = "COMMITTED";
  return { success: true };
}

export async function restoreOrderStockInDB(orderId: string): Promise<{ success: boolean }> {
  const db = await getD1();
  if (db) {
    const order = await d1First<{ id: string; items: string; inventory_status: string }>(
      `SELECT id, items, inventory_status FROM orders WHERE id = ? LIMIT 1`,
      [orderId]
    );
    if (!order) return { success: false };
    if (order.inventory_status !== "COMMITTED" && order.inventory_status !== "DEDUCTED") {
      return { success: true };
    }
    const upd = await d1Run(
      `UPDATE orders SET inventory_status = 'RESTOCKED', updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND inventory_status IN ('COMMITTED', 'DEDUCTED')`,
      [orderId]
    );
    if (upd.changes === 0) return { success: true };

    const items = parseJsonSafe<any[]>(order.items, []);
    const stmts: Array<{ sql: string; params: D1BindValue[] }> = [];
    for (const it of items) {
      if (!it.id) continue;
      const qty = Math.max(1, Math.floor(it.quantity || 1));
      stmts.push({
        sql: `UPDATE products SET stock_quantity = stock_quantity + ?, stock_status = 'In Stock', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        params: [qty, it.id],
      });
      stmts.push({
        sql: `INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes)
              VALUES (?, ?, ?, 'ORDER_CANCEL_RESTOCK', ?, ?)`,
        params: [`LEDGER-${crypto.randomUUID()}`, it.id, qty, orderId, `Restocked from order ${orderId}`],
      });
    }
    if (stmts.length > 0) await d1Batch(stmts);
    return { success: true };
  }

  const mem = inMemoryOrders.find((o) => o.id === orderId);
  if (!mem) return { success: false };
  if (mem.inventoryStatus === "COMMITTED" || mem.inventoryStatus === "DEDUCTED") {
    for (const it of mem.items) {
      if (!it.id) continue;
      const qty = Math.max(1, Math.floor(it.quantity || 1));
      setInMemoryProductStock(it.id, getInMemoryProductStock(it.id) + qty);
    }
    mem.inventoryStatus = "RESTOCKED";
  }
  return { success: true };
}

export async function cancelOrderInDB(orderId: string, reason?: string): Promise<boolean> {
  const db = await getD1();
  if (db) {
    const existing = await d1First<{ id: string; items: string; inventory_status: string; status: string }>(
      `SELECT id, items, inventory_status, status FROM orders WHERE id = ? LIMIT 1`,
      [orderId]
    );
    if (!existing || existing.status === "CANCELLED") return false;

    const res = await d1Run(
      `UPDATE orders
       SET status = 'CANCELLED',
           fulfillment_status = 'CANCELLED',
           inventory_status = CASE WHEN inventory_status IN ('COMMITTED', 'DEDUCTED') THEN 'RESTOCKED' ELSE 'RELEASED' END,
           refund_status = CASE WHEN payment_status = 'CAPTURED' THEN 'REQUESTED' ELSE refund_status END,
           cancellation_reason = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND status != 'CANCELLED'`,
      [reason || null, orderId]
    );
    if (res.changes === 0) return false;

    if (existing.inventory_status === "COMMITTED" || existing.inventory_status === "DEDUCTED") {
      const items = parseJsonSafe<any[]>(existing.items, []);
      const stmts: Array<{ sql: string; params: D1BindValue[] }> = [];
      for (const it of items) {
        if (!it.id) continue;
        const qty = Math.max(1, Math.floor(it.quantity || 1));
        stmts.push({
          sql: `UPDATE products SET stock_quantity = stock_quantity + ?, stock_status = 'In Stock', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
          params: [qty, it.id],
        });
        stmts.push({
          sql: `INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes)
                VALUES (?, ?, ?, 'ORDER_CANCEL_RESTOCK', ?, ?)`,
          params: [`LEDGER-${crypto.randomUUID()}`, it.id, qty, orderId, `Restocked from cancelled order ${orderId}`],
        });
      }
      if (stmts.length > 0) await d1Batch(stmts);
    }
    return true;
  }

  const order = inMemoryOrders.find((o) => o.id === orderId);
  if (order) {
    if (order.status === "CANCELLED") return false;
    order.status = "CANCELLED";
    order.fulfillmentStatus = "CANCELLED";
    if (order.inventoryStatus === "COMMITTED" || order.inventoryStatus === "DEDUCTED") {
      for (const it of order.items) {
        if (!it.id) continue;
        const qty = Math.max(1, Math.floor(it.quantity || 1));
        setInMemoryProductStock(it.id, getInMemoryProductStock(it.id) + qty);
      }
      order.inventoryStatus = "RESTOCKED";
    } else {
      order.inventoryStatus = "RELEASED";
    }
    if (reason) order.cancellationReason = reason;
    return true;
  }
  return false;
}

export async function updateOrderStatusInDB(
  orderId: string,
  status: DBOrder["status"],
  fulfillment?: { trackingNumber?: string | null; courierPartner?: string | null }
): Promise<boolean> {
  if (!VALID_ORDER_STATUSES.has(status)) {
    throw new Error(`Cannot update order: invalid order status '${status}'`);
  }

  const existingOrder = await getOrderByIdFromDB(orderId);
  if (existingOrder && (existingOrder.status === "CANCELLED" || existingOrder.status === "REFUNDED")) {
    if (status !== existingOrder.status) {
      throw new Error(
        `Invalid state transition: order '${orderId}' is ${existingOrder.status} and cannot be transitioned to '${status}'.`
      );
    }
  }

  const setClauses: string[] = ["status = ?", "updated_at = CURRENT_TIMESTAMP"];
  const params: D1BindValue[] = [status];

  if (fulfillment && Object.prototype.hasOwnProperty.call(fulfillment, "trackingNumber") && fulfillment.trackingNumber !== undefined) {
    const trimmed = fulfillment.trackingNumber !== null ? String(fulfillment.trackingNumber).trim() : null;
    setClauses.push("tracking_number = ?");
    params.push(trimmed === "" ? null : trimmed);
  }
  if (fulfillment && Object.prototype.hasOwnProperty.call(fulfillment, "courierPartner") && fulfillment.courierPartner !== undefined) {
    const trimmed = fulfillment.courierPartner !== null ? String(fulfillment.courierPartner).trim() : null;
    setClauses.push("courier_partner = ?");
    params.push(trimmed === "" ? null : trimmed);
  }
  params.push(orderId);

  const db = await getD1();
  if (db) {
    const res = await d1Run(`UPDATE orders SET ${setClauses.join(", ")} WHERE id = ?`, params);
    if (res.changes > 0) {
      if (status === "REJECTED" || status === "CANCELLED") {
        await restoreOrderStockInDB(orderId).catch(() => {});
      }
      const memoryOrder = inMemoryOrders.find((o) => o.id === orderId);
      if (memoryOrder) memoryOrder.status = status;
      return true;
    }
    return false;
  }

  const memoryOrder = inMemoryOrders.find((o) => o.id === orderId);
  if (memoryOrder) {
    memoryOrder.status = status;
    if (status === "REJECTED" || status === "CANCELLED") {
      await restoreOrderStockInDB(orderId).catch(() => {});
    }
    if (fulfillment && Object.prototype.hasOwnProperty.call(fulfillment, "trackingNumber") && fulfillment.trackingNumber !== undefined) {
      memoryOrder.trackingNumber = fulfillment.trackingNumber?.trim() || undefined;
    }
    if (fulfillment && Object.prototype.hasOwnProperty.call(fulfillment, "courierPartner") && fulfillment.courierPartner !== undefined) {
      memoryOrder.courierPartner = fulfillment.courierPartner?.trim() || undefined;
    }
    return true;
  }
  return false;
}

export async function executeWebhookOrderTransactionInDB(params: {
  eventId: string;
  eventType: string;
  gatewayOrderId: string;
  paymentId?: string;
  currency?: string;
  grandTotalPaise?: number;
  errorDescription?: string;
}): Promise<{
  success: boolean;
  alreadyProcessed?: boolean;
  orderId?: string;
  orderStatus?: string;
  message?: string;
  recovered?: boolean;
  unreconciled?: boolean;
}> {
  const PAID_OR_FULFILLED_STATES = ["PAID", "PROCESSING", "PACKING", "DISPATCHED", "DELIVERED"];
  const now = new Date().toISOString();

  const db = await getD1();
  if (db) {
    const existingEvt = await d1First<{ status: string }>(
      `SELECT status FROM webhook_events WHERE event_id = ? LIMIT 1`,
      [params.eventId]
    );
    if (existingEvt && existingEvt.status === "PROCESSED") {
      return { success: true, alreadyProcessed: true, message: "Webhook event already processed." };
    }

    await d1Run(
      `INSERT INTO webhook_events (event_id, event_type, gateway_order_id, payment_id, status, created_at)
       VALUES (?, ?, ?, ?, 'PROCESSING', ?)
       ON CONFLICT (event_id) DO UPDATE SET status = 'PROCESSING', gateway_order_id = excluded.gateway_order_id, payment_id = excluded.payment_id`,
      [params.eventId, params.eventType, params.gatewayOrderId || null, params.paymentId || null, now]
    );

    const order = await d1First<Record<string, unknown>>(
      `SELECT * FROM orders WHERE gateway_order_id = ? LIMIT 1`,
      [params.gatewayOrderId]
    );

    if (params.eventType === "payment.captured" || params.eventType === "order.paid") {
      if (order) {
        const orderId = String(order.id);
        if (PAID_OR_FULFILLED_STATES.includes(String(order.status))) {
          await d1Run(
            `UPDATE webhook_events SET status = 'PROCESSED', processed_at = ? WHERE event_id = ?`,
            [now, params.eventId]
          );
          return { success: true, orderId, orderStatus: String(order.status) };
        }
        await d1Run(
          `UPDATE orders SET status = 'PAID', payment_status = 'CAPTURED', gateway_payment_id = COALESCE(?, gateway_payment_id), updated_at = ? WHERE id = ?`,
          [params.paymentId || null, now, orderId]
        );
        await deductOrderStockInDB(orderId).catch(() => {});
        await d1Run(
          `UPDATE webhook_events SET status = 'PROCESSED', processed_at = ? WHERE event_id = ?`,
          [now, params.eventId]
        );
        return { success: true, orderId, orderStatus: "PAID" };
      }

      const captureId = `UNREC-${crypto.randomUUID()}`;
      await d1Run(
        `INSERT INTO unreconciled_captures (id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, reconciliation_status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 'MISSING_ORDER_AND_INTENT', 'PENDING', ?, ?)
         ON CONFLICT (gateway_payment_id) DO UPDATE SET updated_at = excluded.updated_at`,
        [captureId, params.gatewayOrderId, params.paymentId || "unknown", params.eventId, params.grandTotalPaise || 0, params.currency || "INR", now, now]
      );
      await d1Run(`UPDATE webhook_events SET status = 'PROCESSED', processed_at = ? WHERE event_id = ?`, [now, params.eventId]);
      return { success: true, unreconciled: true, message: "Unreconciled payment logged." };
    }

    await d1Run(`UPDATE webhook_events SET status = 'PROCESSED', processed_at = ? WHERE event_id = ?`, [now, params.eventId]);
    return { success: true };
  }

  // Offline memory fallback
  const existingMem = inMemoryWebhookEventsMap.get(params.eventId);
  if (existingMem && existingMem.status === "PROCESSED") {
    return { success: true, alreadyProcessed: true, message: "Webhook event already processed." };
  }
  inMemoryWebhookEventsMap.set(params.eventId, {
    eventId: params.eventId,
    eventType: params.eventType,
    gatewayOrderId: params.gatewayOrderId,
    paymentId: params.paymentId || null,
    status: "PROCESSED",
    processedAt: now,
    createdAt: now,
  });

  const memOrder = inMemoryOrders.find((o) => o.gatewayOrderId === params.gatewayOrderId);
  if (memOrder && (params.eventType === "payment.captured" || params.eventType === "order.paid")) {
    if (!PAID_OR_FULFILLED_STATES.includes(memOrder.status)) {
      memOrder.status = "PAID";
      memOrder.paymentStatus = "CAPTURED";
      if (params.paymentId) memOrder.gatewayPaymentId = params.paymentId;
      await deductOrderStockInDB(memOrder.id);
    }
    return { success: true, orderId: memOrder.id, orderStatus: memOrder.status };
  }

  if (!memOrder && (params.eventType === "payment.captured" || params.eventType === "order.paid") && params.paymentId) {
    upsertInMemoryUnreconciledCapture({
      id: `UNREC-${Date.now()}`,
      gatewayOrderId: params.gatewayOrderId,
      gatewayPaymentId: params.paymentId,
      eventId: params.eventId,
      amountPaise: params.grandTotalPaise || 0,
      currency: params.currency || "INR",
      reason: "MISSING_ORDER_AND_INTENT",
      reconciliationStatus: "PENDING",
      createdAt: now,
      updatedAt: now,
    });
    return { success: true, unreconciled: true };
  }
  return { success: true };
}

export async function getUnreconciledCapturesFromDB(): Promise<DBUnreconciledCapture[]> {
  const db = await getD1();
  if (db) {
    const rows = await d1All<Record<string, unknown>>(
      `SELECT * FROM unreconciled_captures ORDER BY created_at DESC LIMIT 100`
    );
    return rows.map((r) => ({
      id: String(r.id),
      gatewayOrderId: r.gateway_order_id ? String(r.gateway_order_id) : null,
      gatewayPaymentId: String(r.gateway_payment_id),
      eventId: r.event_id ? String(r.event_id) : null,
      amountPaise: Number(r.amount_paise || 0),
      currency: String(r.currency || "INR"),
      reason: String(r.reason),
      notes: r.notes ? String(r.notes) : null,
      reconciliationStatus: String(r.reconciliation_status || "PENDING") as DBUnreconciledCapture["reconciliationStatus"],
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    }));
  }
  return inMemoryUnreconciledCaptures;
}

export async function createRefundInDB(params: {
  orderId: string;
  gatewayPaymentId: string;
  amountPaise: number;
  reason?: string;
  idempotencyKey: string;
  gatewayRefundId?: string;
}): Promise<DBRefund> {
  const id = `ref_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date().toISOString();
  const refund: DBRefund = {
    id,
    orderId: params.orderId,
    gatewayPaymentId: params.gatewayPaymentId,
    gatewayRefundId: params.gatewayRefundId || null,
    idempotencyKey: params.idempotencyKey,
    amountPaise: params.amountPaise,
    currency: "INR",
    reason: params.reason || null,
    status: "PENDING",
    errorDescription: null,
    createdAt: now,
    updatedAt: now,
  };

  const db = await getD1();
  if (db) {
    await d1Run(
      `INSERT INTO refunds (id, order_id, gateway_payment_id, gateway_refund_id, idempotency_key, amount_paise, currency, reason, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'INR', ?, 'PENDING', ?, ?)
       ON CONFLICT (idempotency_key) DO UPDATE SET updated_at = excluded.updated_at`,
      [id, params.orderId, params.gatewayPaymentId, params.gatewayRefundId || null, params.idempotencyKey, params.amountPaise, params.reason || null, now, now]
    );
    const row = await d1First<Record<string, unknown>>(
      `SELECT * FROM refunds WHERE idempotency_key = ? LIMIT 1`,
      [params.idempotencyKey]
    );
    if (row) {
      return {
        id: String(row.id),
        orderId: row.order_id ? String(row.order_id) : null,
        gatewayPaymentId: String(row.gateway_payment_id),
        gatewayRefundId: row.gateway_refund_id ? String(row.gateway_refund_id) : null,
        idempotencyKey: row.idempotency_key ? String(row.idempotency_key) : null,
        amountPaise: Number(row.amount_paise),
        currency: String(row.currency),
        reason: row.reason ? String(row.reason) : null,
        status: String(row.status) as DBRefund["status"],
        errorDescription: row.error_description ? String(row.error_description) : null,
        createdAt: String(row.created_at),
        updatedAt: String(row.updated_at),
      };
    }
  }

  const existingIdx = inMemoryRefunds.findIndex((r) => r.idempotencyKey === params.idempotencyKey);
  if (existingIdx !== -1) return inMemoryRefunds[existingIdx];
  inMemoryRefunds.push(refund);
  return refund;
}

export async function updateRefundStatusInDB(
  refundId: string,
  status: "PROCESSED" | "FAILED",
  gatewayRefundId?: string,
  errorDescription?: string
): Promise<boolean> {
  const now = new Date().toISOString();
  const db = await getD1();
  if (db) {
    const res = await d1Run(
      `UPDATE refunds
       SET status = ?, gateway_refund_id = COALESCE(?, gateway_refund_id), error_description = ?, updated_at = ?
       WHERE id = ? OR gateway_refund_id = ? OR gateway_payment_id = ?`,
      [status, gatewayRefundId || null, errorDescription || null, now, refundId, gatewayRefundId || null, refundId]
    );
    if (res.changes > 0) return true;
  }

  const memRefund = inMemoryRefunds.find(
    (r) => r.id === refundId || (gatewayRefundId && r.gatewayRefundId === gatewayRefundId)
  );
  if (memRefund) {
    memRefund.status = status;
    if (gatewayRefundId) memRefund.gatewayRefundId = gatewayRefundId;
    if (errorDescription) memRefund.errorDescription = errorDescription;
    memRefund.updatedAt = now;
    return true;
  }
  return false;
}

export async function processRefundWebhookInDB(params: {
  eventId: string;
  eventType: string;
  paymentId: string;
  gatewayRefundId?: string;
  amountPaise?: number;
  currency?: string;
  errorDescription?: string;
  reason?: string;
}): Promise<{
  success: boolean;
  alreadyProcessed?: boolean;
  orderId?: string;
  refundId?: string;
  refundStatus?: string;
  unlinkedPayment?: boolean;
  outOfOrder?: boolean;
}> {
  const db = await getD1();
  const targetStatus = params.eventType === "refund.failed" ? "FAILED" : "PROCESSED";
  if (db) {
    const dup = await d1First<{ status: string }>(
      `SELECT status FROM webhook_events WHERE event_id = ? LIMIT 1`,
      [params.eventId]
    );
    if (dup && dup.status === "PROCESSED") {
      return { success: true, alreadyProcessed: true, refundStatus: targetStatus };
    }
    await d1Run(
      `INSERT OR IGNORE INTO webhook_events (event_id, event_type, payment_id, status, processed_at)
       VALUES (?, ?, ?, 'PROCESSED', CURRENT_TIMESTAMP)`,
      [params.eventId, params.eventType, params.paymentId]
    );
    await updateRefundStatusInDB(params.paymentId, targetStatus, params.gatewayRefundId, params.errorDescription);
    const ord = await d1First<{ id: string }>(
      `SELECT id FROM orders WHERE gateway_payment_id = ? LIMIT 1`,
      [params.paymentId]
    );
    const refRow = await d1First<{ id: string }>(
      `SELECT id FROM refunds WHERE gateway_refund_id = ? OR gateway_payment_id = ? LIMIT 1`,
      [params.gatewayRefundId || null, params.paymentId]
    );
    if (targetStatus === "PROCESSED" && ord?.id) {
      await d1Run(
        `UPDATE orders SET status = 'REFUNDED', payment_status = 'REFUNDED', refund_status = 'SUCCEEDED', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [ord.id]
      );
    }
    return {
      success: true,
      orderId: ord?.id,
      refundId: refRow?.id || params.gatewayRefundId,
      refundStatus: targetStatus,
      unlinkedPayment: !ord,
    };
  }
  await updateRefundStatusInDB(params.paymentId, targetStatus, params.gatewayRefundId, params.errorDescription);
  const memOrd = inMemoryOrders.find((o) => o.gatewayPaymentId === params.paymentId);
  const memRef = inMemoryRefunds.find(
    (r) => (params.gatewayRefundId && r.gatewayRefundId === params.gatewayRefundId) || r.gatewayPaymentId === params.paymentId
  );
  return {
    success: true,
    orderId: memOrd?.id,
    refundId: memRef?.id || params.gatewayRefundId,
    refundStatus: targetStatus,
    unlinkedPayment: !memOrd,
  };
}

export async function expireUnpaidOrdersInDB(
  olderThanMinutes: number = 15,
  batchLimit: number = 50
): Promise<{ expiredCount: number; expiredOrderIds: string[] }> {
  const expiredOrderIds: string[] = [];
  const cutoffIso = new Date(Date.now() - olderThanMinutes * 60 * 1000).toISOString();

  const db = await getD1();
  if (db) {
    const selectRows = await d1All<{ id: string; items: string; coupon_code: string | null; inventory_status: string }>(
      `SELECT id, items, coupon_code, inventory_status
       FROM orders
       WHERE status = 'PENDING_PAYMENT'
         AND (payment_status IS NULL OR payment_status NOT IN ('CAPTURED', 'REFUNDED'))
         AND status NOT IN ('PAID', 'PROCESSING', 'PACKING', 'DISPATCHED', 'DELIVERED')
         AND created_at < ?
       ORDER BY created_at ASC
       LIMIT ?`,
      [cutoffIso, batchLimit]
    );

    const stmts: Array<{ sql: string; params: D1BindValue[] }> = [];
    for (const ord of selectRows) {
      if (ord.inventory_status === "COMMITTED" || ord.inventory_status === "DEDUCTED") {
        const items = parseJsonSafe<any[]>(ord.items, []);
        for (const item of items) {
          const qty = Number(item.quantity) || 1;
          if (item.id) {
            stmts.push({
              sql: `UPDATE products SET stock_quantity = stock_quantity + ?, stock_status = 'In Stock', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
              params: [qty, item.id],
            });
            stmts.push({
              sql: `INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes, created_at)
                    VALUES (?, ?, ?, 'ORDER_EXPIRE_RESTOCK', ?, ?, CURRENT_TIMESTAMP)`,
              params: [`LEDGER-${crypto.randomUUID()}`, item.id, qty, ord.id, `Restocked from expired unpaid order ${ord.id}`],
            });
          }
        }
      }
      if (ord.coupon_code) {
        stmts.push({
          sql: `UPDATE coupons SET used_count = MAX(0, used_count - 1) WHERE code = ?`,
          params: [ord.coupon_code],
        });
      }
      stmts.push({
        sql: `UPDATE orders
              SET status = 'CANCELLED',
                  fulfillment_status = 'CANCELLED',
                  inventory_status = 'RELEASED',
                  cancellation_reason = 'Automatic expiry: payment not completed within 15 minutes',
                  updated_at = CURRENT_TIMESTAMP
              WHERE id = ? AND status = 'PENDING_PAYMENT'`,
        params: [ord.id],
      });
      expiredOrderIds.push(ord.id);
    }
    if (stmts.length > 0) await d1Batch(stmts);
    return { expiredCount: expiredOrderIds.length, expiredOrderIds };
  }

  const cutoff = Date.now() - olderThanMinutes * 60 * 1000;
  for (const order of inMemoryOrders) {
    if (order.status === "PENDING_PAYMENT" && new Date(order.createdAt).getTime() < cutoff) {
      if (order.inventoryStatus === "COMMITTED" || order.inventoryStatus === "DEDUCTED") {
        for (const item of order.items) {
          const prodId = (item as any).productId || item.id;
          const qty = Number(item.quantity) || 1;
          if (prodId) setInMemoryProductStock(prodId, getInMemoryProductStock(prodId) + qty);
        }
      }
      order.status = "CANCELLED";
      order.fulfillmentStatus = "CANCELLED";
      order.inventoryStatus = "RELEASED";
      order.cancellationReason = "Automatic expiry: payment not completed within 15 minutes";
      order.updatedAt = new Date().toISOString();
      expiredOrderIds.push(order.id);
    }
  }
  return { expiredCount: expiredOrderIds.length, expiredOrderIds };
}

export async function getOrderProductPaymentUnlockAtFromDB(orderId: string): Promise<string | null> {
  const db = await getD1();
  if (db) {
    const row = await d1First<{ product_payment_unlock_at: string | null }>(
      `SELECT product_payment_unlock_at FROM orders WHERE id = ? LIMIT 1`,
      [orderId]
    ).catch(() => null);
    return row?.product_payment_unlock_at ?? null;
  }
  const order = inMemoryOrders.find((o) => o.id === orderId);
  return order?.productPaymentUnlockAt ?? null;
}

export async function isQuoteUsedInDB(quoteId: string): Promise<boolean> {
  if (usedQuoteIds.has(quoteId)) return true;
  const db = await getD1();
  if (!db) return false;
  const row = await d1First<{ quote_id: string }>(
    `SELECT quote_id FROM used_quotes WHERE quote_id = ? LIMIT 1`,
    [quoteId]
  ).catch(() => null);
  if (row) {
    usedQuoteIds.add(quoteId);
    return true;
  }
  return false;
}

export async function markQuoteAsUsedInDB(quoteId: string, orderId: string): Promise<boolean> {
  if (usedQuoteIds.has(quoteId)) return false;
  usedQuoteIds.add(quoteId);
  const db = await getD1();
  if (!db) return true;
  const res = await d1Run(
    `INSERT OR IGNORE INTO used_quotes (quote_id, order_id, used_at) VALUES (?, ?, CURRENT_TIMESTAMP)`,
    [quoteId, orderId]
  ).catch(() => null);
  return res ? res.changes > 0 : true;
}

export async function getCouponRuleFromDB(code: string): Promise<{
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  isActive: boolean;
} | null> {
  const db = await getD1();
  if (!db) return null;
  const r = await d1First<Record<string, unknown>>(
    `SELECT * FROM coupons WHERE upper(code) = upper(?) AND is_active = 1 LIMIT 1`,
    [code]
  );
  if (!r) return null;
  return {
    code: String(r.code),
    discountType: (String(r.discount_type || r.discountType) === "FIXED" ? "FIXED" : "PERCENTAGE"),
    discountValue: Number(r.discount_value || r.discountValue || 0),
    minOrderAmount: Number(r.min_order_amount || r.minOrderAmount || 0),
    maxDiscountAmount: r.max_discount_amount ? Number(r.max_discount_amount) : undefined,
    isActive: Boolean(Number(r.is_active ?? 1)),
  };
}
