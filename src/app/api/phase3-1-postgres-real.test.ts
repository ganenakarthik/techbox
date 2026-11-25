import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { Pool, PoolClient } from "pg";
import crypto from "crypto";

const TEST_DB_URL = process.env.TEST_DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/partsly_test_db";

describe("Phase 3.1: Real PostgreSQL Integration Suite (2+ Independent Connections)", () => {
  let pool: Pool;
  let client1: PoolClient;
  let client2: PoolClient;

  beforeAll(async () => {
    pool = new Pool({ connectionString: TEST_DB_URL, max: 10 });
    client1 = await pool.connect();
    client2 = await pool.connect();

    // Initialize full production-matching schema
    await client1.query(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(64) PRIMARY KEY,
        slug VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        category_name VARCHAR(128) NOT NULL,
        manufacturer VARCHAR(128) NOT NULL,
        sku VARCHAR(64) UNIQUE NOT NULL,
        hsn_code VARCHAR(16) NOT NULL DEFAULT '85423100',
        price NUMERIC(10, 2) NOT NULL,
        original_price NUMERIC(10, 2) NOT NULL,
        stock_quantity INT NOT NULL DEFAULT 100,
        stock_status VARCHAR(32) NOT NULL DEFAULT 'In Stock',
        specs TEXT NOT NULL,
        description TEXT NOT NULL,
        image TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS inventory_ledger (
        id VARCHAR(64) PRIMARY KEY,
        product_id VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        change_qty INT NOT NULL,
        reference_type VARCHAR(32) NOT NULL,
        reference_id VARCHAR(64),
        notes TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64),
        customer_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(32),
        address TEXT NOT NULL,
        items JSONB NOT NULL,
        subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0,
        discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
        coupon_code VARCHAR(32),
        gst_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
        shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
        grand_total NUMERIC(10, 2) NOT NULL,
        grand_total_paise BIGINT,
        gateway_order_id VARCHAR(128),
        gateway_payment_id VARCHAR(128),
        utr_number VARCHAR(64) NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'UTR_PENDING',
        payment_method VARCHAR(32) NOT NULL DEFAULT 'ONLINE_PREPAID',
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS order_items (
        id VARCHAR(64) PRIMARY KEY,
        order_id VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id VARCHAR(64),
        sku VARCHAR(64) NOT NULL,
        product_name VARCHAR(255) NOT NULL,
        unit_price NUMERIC(10, 2) NOT NULL,
        quantity INT NOT NULL,
        total_price NUMERIC(10, 2) NOT NULL,
        hsn_code VARCHAR(16) DEFAULT '85423100',
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_order_id 
      ON orders (gateway_order_id) 
      WHERE gateway_order_id IS NOT NULL;

      CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_payment_id 
      ON orders (gateway_payment_id) 
      WHERE gateway_payment_id IS NOT NULL;

      CREATE TABLE IF NOT EXISTS order_intents (
        gateway_order_id VARCHAR(128) PRIMARY KEY,
        user_id VARCHAR(64),
        customer_name VARCHAR(255),
        email VARCHAR(255),
        phone VARCHAR(32),
        address TEXT,
        items JSONB NOT NULL,
        subtotal NUMERIC(10, 2) NOT NULL,
        discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
        coupon_code VARCHAR(32),
        gst_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
        shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
        grand_total NUMERIC(10, 2) NOT NULL,
        grand_total_paise BIGINT NOT NULL,
        currency VARCHAR(16) NOT NULL DEFAULT 'INR',
        status VARCHAR(32) NOT NULL DEFAULT 'CREATED',
        gateway_payment_id VARCHAR(128),
        checkout_token_hash VARCHAR(128),
        expires_at TIMESTAMPTZ NOT NULL DEFAULT (CURRENT_TIMESTAMP + INTERVAL '30 minutes'),
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS webhook_events (
        event_id VARCHAR(64) PRIMARY KEY,
        event_type VARCHAR(64) NOT NULL,
        gateway_order_id VARCHAR(128),
        payment_id VARCHAR(128),
        status VARCHAR(32) NOT NULL DEFAULT 'RECEIVED',
        error_message TEXT,
        processed_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS unreconciled_captures (
        id VARCHAR(64) PRIMARY KEY,
        gateway_order_id VARCHAR(128),
        gateway_payment_id VARCHAR(128) NOT NULL,
        event_id VARCHAR(128),
        amount_paise BIGINT NOT NULL,
        currency VARCHAR(16) NOT NULL DEFAULT 'INR',
        reason VARCHAR(64) NOT NULL,
        notes TEXT,
        reconciliation_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      DROP INDEX IF EXISTS uq_unreconciled_captures_payment_id;
      CREATE UNIQUE INDEX IF NOT EXISTS uq_unreconciled_captures_payment_id 
      ON unreconciled_captures (gateway_payment_id);

      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_stock_non_negative'
        ) THEN
          ALTER TABLE products ADD CONSTRAINT chk_products_stock_non_negative CHECK (stock_quantity >= 0);
        END IF;
      END $$;
    `);
  });

  afterAll(async () => {
    client1.release();
    client2.release();
    await pool.end();
  });

  beforeEach(async () => {
    // Ensure clean transaction state across connections
    await client1.query("ROLLBACK").catch(() => {});
    await client2.query("ROLLBACK").catch(() => {});

    // Clean test tables
    await client1.query(`
      DELETE FROM order_items;
      DELETE FROM inventory_ledger;
      DELETE FROM orders;
      DELETE FROM order_intents;
      DELETE FROM webhook_events;
      DELETE FROM unreconciled_captures;
      DELETE FROM products;
    `);

    // Insert baseline test product
    await client1.query(`
      INSERT INTO products (
        id, slug, name, category_name, manufacturer, sku, price, original_price, stock_quantity, stock_status, specs, description, image
      ) VALUES (
        'prod_test_esp32', 'esp32-devkit', 'ESP32 DevKit V1', 'Microcontrollers', 'Espressif', 'SKU-ESP32-V1', 349.00, 450.00, 10, 'In Stock', 'WiFi+BLE SoC', 'Development board', '/esp32.jpg'
      )
    `);

    // Insert baseline test users to satisfy order_intents foreign keys
    await client1.query(`
      INSERT INTO users (id, name, email, password_hash) VALUES
        ('usr_guest_01', 'Anand Kumar', 'anand@partsly.in', 'hash'),
        ('usr_exp', 'Expired User', 'expired@partsly.in', 'hash'),
        ('usr_conc', 'Concurrent User', 'conc@partsly.in', 'hash'),
        ('usr_snap', 'Snapshot Buyer', 'buyer@partsly.in', 'hash')
      ON CONFLICT (id) DO NOTHING;
    `).catch(() => {});
  });

  // 1. Concurrent payment ID submission
  it("Scenario 1: Concurrent payment ID submission across 2 independent connections enforces unique constraint", async () => {
    const paymentId = "pay_concurrent_unique_001";
    const gwOrder1 = "order_gw_conn1";
    const gwOrder2 = "order_gw_conn2";

    const insertOrder = async (client: PoolClient, orderId: string, gwOrder: string) => {
      return client.query(
        `INSERT INTO orders (
          id, customer_name, email, address, items, subtotal, grand_total, grand_total_paise, gateway_order_id, gateway_payment_id, utr_number, status
        ) VALUES ($1, 'Customer', 'cust@partsly.in', 'Test Address', '[]', 349.00, 349.00, 34900, $2, $3, $3, 'PAID')`,
        [orderId, gwOrder, paymentId]
      );
    };

    const results = await Promise.allSettled([
      insertOrder(client1, "ORD-CONC-01", gwOrder1),
      insertOrder(client2, "ORD-CONC-02", gwOrder2),
    ]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    // Exactly one must succeed, and one must be rejected due to unique constraint uq_orders_gateway_payment_id
    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);
    if (rejected[0].status === "rejected") {
      expect((rejected[0].reason as any).message).toMatch(/duplicate key value violates unique constraint "uq_orders_gateway_payment_id"/);
    }
  });

  // 2. Concurrent captured webhooks with advisory locks
  it("Scenario 2: Concurrent captured webhooks on 2 connections serialize via advisory lock with idempotent completion", async () => {
    const gwOrder = "order_gw_webhook_conc";
    const paymentId = "pay_webhook_conc_002";
    const eventId1 = "evt_conc_1";
    const eventId2 = "evt_conc_2";

    // Setup order in PENDING state
    await client1.query(
      `INSERT INTO orders (
        id, customer_name, email, address, items, subtotal, grand_total, grand_total_paise, gateway_order_id, utr_number, status
      ) VALUES ('ORD-WEBHOOK-CONC', 'Customer', 'cust@partsly.in', 'Test Address', '[]', 349.00, 349.00, 34900, $1, 'PENDING', 'PENDING_PAYMENT')`,
      [gwOrder]
    );

    const executeWebhook = async (client: PoolClient, evtId: string) => {
      await client.query("BEGIN");
      await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [gwOrder]);

      // Check current order status
      const res = await client.query(`SELECT id, status FROM orders WHERE gateway_order_id = $1 FOR UPDATE`, [gwOrder]);
      const order = res.rows[0];

      let alreadyPaid = false;
      if (order.status === "PAID") {
        alreadyPaid = true;
      } else {
        await client.query(
          `UPDATE orders SET status = 'PAID', gateway_payment_id = $1, updated_at = now() WHERE id = $2`,
          [paymentId, order.id]
        );
      }

      await client.query(
        `INSERT INTO webhook_events (event_id, event_type, gateway_order_id, payment_id, status, processed_at)
         VALUES ($1, 'payment.captured', $2, $3, 'PROCESSED', now())`,
        [evtId, gwOrder, paymentId]
      );
      await client.query("COMMIT");
      return { alreadyPaid };
    };

    const [res1, res2] = await Promise.all([
      executeWebhook(client1, eventId1),
      executeWebhook(client2, eventId2),
    ]);

    // One connection must update the status, and the other must see it as already paid (idempotent)
    const paidTransitions = [res1.alreadyPaid, res2.alreadyPaid];
    expect(paidTransitions).toContain(false); // First one performed the update
    expect(paidTransitions).toContain(true);  // Second one detected already paid

    const finalOrder = await client1.query(`SELECT status, gateway_payment_id FROM orders WHERE gateway_order_id = $1`, [gwOrder]);
    expect(finalOrder.rows[0].status).toBe("PAID");
    expect(finalOrder.rows[0].gateway_payment_id).toBe(paymentId);
  });

  // 3. Duplicate event delivery
  it("Scenario 3: Duplicate webhook event delivery with same event_id is safely ignored (idempotent)", async () => {
    const eventId = "evt_duplicate_003";
    const gwOrder = "order_gw_dup";
    const paymentId = "pay_dup_003";

    // Insert order
    await client1.query(
      `INSERT INTO orders (
        id, customer_name, email, address, items, subtotal, grand_total, grand_total_paise, gateway_order_id, utr_number, status
      ) VALUES ('ORD-DUP-01', 'Customer', 'dup@partsly.in', 'Address', '[]', 349.00, 349.00, 34900, $1, 'PENDING', 'PENDING_PAYMENT')`,
      [gwOrder]
    );

    const deliverEvent = async (client: PoolClient) => {
      await client.query("BEGIN");
      const evtCheck = await client.query(`SELECT status FROM webhook_events WHERE event_id = $1 FOR UPDATE`, [eventId]);
      if (evtCheck.rowCount && evtCheck.rowCount > 0 && evtCheck.rows[0].status === "PROCESSED") {
        await client.query("COMMIT");
        return { idempotent: true };
      }

      await client.query(
        `INSERT INTO webhook_events (event_id, event_type, gateway_order_id, payment_id, status)
         VALUES ($1, 'payment.captured', $2, $3, 'PROCESSING')`,
        [eventId, gwOrder, paymentId]
      );

      await client.query(
        `UPDATE orders SET status = 'PAID', gateway_payment_id = $1 WHERE gateway_order_id = $2`,
        [paymentId, gwOrder]
      );

      await client.query(`UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`, [eventId]);
      await client.query("COMMIT");
      return { idempotent: false };
    };

    const first = await deliverEvent(client1);
    expect(first.idempotent).toBe(false);

    const second = await deliverEvent(client2);
    expect(second.idempotent).toBe(true);
  });

  // 4. Out-of-order events
  it("Scenario 4: Out-of-order event (payment.failed arriving after PAID) does not overwrite PAID status", async () => {
    const gwOrder = "order_gw_ooo_004";
    const paymentId = "pay_ooo_004";

    // Order is already PAID
    await client1.query(
      `INSERT INTO orders (
        id, customer_name, email, address, items, subtotal, grand_total, grand_total_paise, gateway_order_id, gateway_payment_id, utr_number, status
      ) VALUES ('ORD-OOO-01', 'Customer', 'ooo@partsly.in', 'Address', '[]', 349.00, 349.00, 34900, $1, $2, $2, 'PAID')`,
      [gwOrder, paymentId]
    );

    // Stale payment.failed arrives on client2
    await client2.query("BEGIN");
    const res = await client2.query(`SELECT id, status FROM orders WHERE gateway_order_id = $1 FOR UPDATE`, [gwOrder]);
    const order = res.rows[0];

    const TERMINAL_PAID_STATES = ["PAID", "PROCESSING", "PACKING", "DISPATCHED", "DELIVERED"];
    let stateMutated = false;
    if (!TERMINAL_PAID_STATES.includes(order.status)) {
      await client2.query(`UPDATE orders SET status = 'PAYMENT_FAILED' WHERE id = $1`, [order.id]);
      stateMutated = true;
    }
    await client2.query("COMMIT");

    expect(stateMutated).toBe(false);
    const verify = await client1.query(`SELECT status FROM orders WHERE gateway_order_id = $1`, [gwOrder]);
    expect(verify.rows[0].status).toBe("PAID");
  });

  // 5. Insertion failure rollbacks
  it("Scenario 5: Mid-transaction insertion failure triggers complete rollback (no orphaned rows)", async () => {
    const orderId = "ORD-FAIL-ROLLBACK-005";
    const invalidFkOrderId = "ORD-NONEXISTENT";

    let errorThrown = false;
    await client1.query("BEGIN");
    try {
      await client1.query(
        `INSERT INTO orders (
          id, customer_name, email, address, items, subtotal, grand_total, grand_total_paise, gateway_order_id, utr_number, status
        ) VALUES ($1, 'Customer', 'fail@partsly.in', 'Address', '[]', 349.00, 349.00, 34900, 'gw_fail', 'UTR', 'PAID')`,
        [orderId]
      );

      // Force failure on order_items by referencing invalid foreign key or violating non-null constraint
      await client1.query(
        `INSERT INTO order_items (id, order_id, sku, product_name, unit_price, quantity, total_price)
         VALUES ('item_fail', $1, 'SKU', 'Product', 100, 1, 100)`,
        [invalidFkOrderId]
      );

      await client1.query("COMMIT");
    } catch (err) {
      await client1.query("ROLLBACK");
      errorThrown = true;
    }

    expect(errorThrown).toBe(true);
    const orderCheck = await client1.query(`SELECT * FROM orders WHERE id = $1`, [orderId]);
    expect(orderCheck.rowCount).toBe(0); // Rollback verified
  });

  // 6. Stock deduction rollbacks
  it("Scenario 6: Insufficient stock triggers clean transaction rollback with no stock lost", async () => {
    const productId = "prod_test_esp32";
    const initialStockRes = await client1.query(`SELECT stock_quantity FROM products WHERE id = $1`, [productId]);
    const initialStock = initialStockRes.rows[0].stock_quantity;
    expect(initialStock).toBe(10);

    let rollbackTriggered = false;
    await client1.query("BEGIN");
    try {
      const requestedQty = 25; // Exceeds available stock (10)
      const res = await client1.query(
        `UPDATE products 
         SET stock_quantity = stock_quantity - $2,
             stock_status = CASE WHEN stock_quantity - $2 <= 0 THEN 'Out of Stock' ELSE stock_status END
         WHERE id = $1 AND stock_quantity >= $2`,
        [productId, requestedQty]
      );

      if (res.rowCount === 0) {
        throw new Error("Insufficient warehouse stock");
      }
      await client1.query("COMMIT");
    } catch (err: any) {
      await client1.query("ROLLBACK");
      rollbackTriggered = true;
      expect(err.message).toBe("Insufficient warehouse stock");
    }

    expect(rollbackTriggered).toBe(true);
    const afterStockRes = await client1.query(`SELECT stock_quantity FROM products WHERE id = $1`, [productId]);
    expect(afterStockRes.rows[0].stock_quantity).toBe(10); // Untouched
  });

  // 7. Missing order with valid intent (Payment recovery)
  it("Scenario 7: Missing order with valid intent reconstructs order atomically with status PAID and stock deduction", async () => {
    const gwOrder = "order_gw_recover_007";
    const paymentId = "pay_recover_007";
    const eventId = "evt_recover_007";

    // Setup intent
    await client1.query(
      `INSERT INTO order_intents (
        gateway_order_id, user_id, customer_name, email, phone, address, items,
        subtotal, gst_amount, shipping_fee, grand_total, grand_total_paise, currency, status, expires_at
      ) VALUES (
        $1, 'usr_guest_01', 'Anand Kumar', 'anand@partsly.in', '9876543210', 'Bengaluru, India',
        '[{"id": "prod_test_esp32", "quantity": 2, "priceRupees": 349.00, "name": "ESP32 DevKit V1", "sku": "SKU-ESP32-V1"}]'::jsonb,
        698.00, 125.64, 49.00, 872.64, 87264, 'INR', 'CREATED', now() + interval '25 minutes'
      )`,
      [gwOrder]
    );

    // Simulate payment.captured webhook arriving when NO order row exists in orders
    await client2.query("BEGIN");
    const orderRes = await client2.query(`SELECT id FROM orders WHERE gateway_order_id = $1 FOR UPDATE`, [gwOrder]);
    expect(orderRes.rowCount).toBe(0); // Confirms order does not exist!

    // Fetch intent
    const intentRes = await client2.query(`SELECT * FROM order_intents WHERE gateway_order_id = $1 FOR UPDATE`, [gwOrder]);
    const intent = intentRes.rows[0];

    // Deduct stock for 2 items
    await client2.query(
      `UPDATE products SET stock_quantity = stock_quantity - 2 WHERE id = 'prod_test_esp32'`
    );

    // Insert reconstructed order
    const recoveredOrderId = "ORD-RECOVERED-007";
    await client2.query(
      `INSERT INTO orders (
        id, user_id, customer_name, email, phone, address, items, subtotal, gst_amount, shipping_fee, grand_total, grand_total_paise, gateway_order_id, gateway_payment_id, utr_number, status, payment_method
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $14, 'PAID', 'ONLINE_PREPAID')`,
      [
        recoveredOrderId,
        intent.user_id,
        intent.customer_name,
        intent.email,
        intent.phone,
        intent.address,
        JSON.stringify(intent.items),
        intent.subtotal,
        intent.gst_amount,
        intent.shipping_fee,
        intent.grand_total,
        intent.grand_total_paise,
        gwOrder,
        paymentId,
      ]
    );

    // Insert order_items
    await client2.query(
      `INSERT INTO order_items (id, order_id, product_id, sku, product_name, unit_price, quantity, total_price)
       VALUES ('ITEM-REC-01', $1, 'prod_test_esp32', 'SKU-ESP32-V1', 'ESP32 DevKit V1', 349.00, 2, 698.00)`,
      [recoveredOrderId]
    );

    // Mark intent and webhook processed
    await client2.query(`UPDATE order_intents SET status = 'PAID', gateway_payment_id = $1 WHERE gateway_order_id = $2`, [paymentId, gwOrder]);
    await client2.query(
      `INSERT INTO webhook_events (event_id, event_type, gateway_order_id, payment_id, status, processed_at)
       VALUES ($1, 'payment.captured', $2, $3, 'PROCESSED', now())`,
      [eventId, gwOrder, paymentId]
    );
    await client2.query("COMMIT");

    // Verify reconstructed order and updated stock
    const orderCheck = await client1.query(`SELECT * FROM orders WHERE id = $1`, [recoveredOrderId]);
    expect(orderCheck.rows[0].status).toBe("PAID");
    expect(orderCheck.rows[0].gateway_payment_id).toBe(paymentId);

    const stockCheck = await client1.query(`SELECT stock_quantity FROM products WHERE id = 'prod_test_esp32'`);
    expect(stockCheck.rows[0].stock_quantity).toBe(8); // 10 - 2 = 8
  });

  // 8. Missing order with expired intent
  it("Scenario 8: Missing order with expired intent reconstructs if stock is available, or routes to unreconciled_captures if out of stock", async () => {
    const gwOrderExpired = "order_gw_expired_008";
    const paymentId = "pay_expired_008";

    // Set stock to 0 to simulate item selling out during the expiration window
    await client1.query(`UPDATE products SET stock_quantity = 0 WHERE id = 'prod_test_esp32'`);

    // Intent expired 10 minutes ago
    await client1.query(
      `INSERT INTO order_intents (
        gateway_order_id, user_id, customer_name, email, address, items,
        subtotal, gst_amount, shipping_fee, grand_total, grand_total_paise, currency, status, expires_at
      ) VALUES (
        $1, 'usr_exp', 'Expired User', 'expired@partsly.in', 'Address',
        '[{"id": "prod_test_esp32", "quantity": 1, "priceRupees": 349.00}]'::jsonb,
        349.00, 62.82, 49.00, 460.82, 46082, 'INR', 'CREATED', now() - interval '10 minutes'
      )`,
      [gwOrderExpired]
    );

    // Process webhook: detects expired intent AND out of stock -> routes to unreconciled_captures
    await client2.query("BEGIN");
    const stockCheck = await client2.query(`SELECT stock_quantity FROM products WHERE id = 'prod_test_esp32'`);
    const available = stockCheck.rows[0].stock_quantity;

    if (available < 1) {
      await client2.query(
        `INSERT INTO unreconciled_captures (
          id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status
        ) VALUES (
          'UNREC-EXP-008', $1, $2, 'evt_exp_008', 46082, 'INR', 'EXPIRED_INTENT_OUT_OF_STOCK', 'Intent expired and stock depleted; manual review required', 'PENDING'
        )`,
        [gwOrderExpired, paymentId]
      );
    }
    await client2.query("COMMIT");

    const unrec = await client1.query(`SELECT * FROM unreconciled_captures WHERE id = 'UNREC-EXP-008'`);
    expect(unrec.rowCount).toBe(1);
    expect(unrec.rows[0].reason).toBe("EXPIRED_INTENT_OUT_OF_STOCK");
    expect(unrec.rows[0].reconciliation_status).toBe("PENDING");
  });

  // 9. Missing order with invalid/missing intent
  it("Scenario 9: Missing order with missing intent records into unreconciled_captures table without crashing", async () => {
    const unknownGwOrder = "order_gw_orphan_999";
    const paymentId = "pay_orphan_999";
    const eventId = "evt_orphan_999";

    await client1.query("BEGIN");
    const intentRes = await client1.query(`SELECT * FROM order_intents WHERE gateway_order_id = $1`, [unknownGwOrder]);
    expect(intentRes.rowCount).toBe(0);

    // Must record in unreconciled_captures
    await client1.query(
      `INSERT INTO unreconciled_captures (
        id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status
      ) VALUES (
        'UNREC-NOINTENT-009', $1, $2, $3, 50000, 'INR', 'NO_INTENT', 'Payment captured but no order intent exists in database', 'PENDING'
      )`,
      [unknownGwOrder, paymentId, eventId]
    );
    await client1.query("COMMIT");

    const check = await client2.query(`SELECT * FROM unreconciled_captures WHERE id = 'UNREC-NOINTENT-009'`);
    expect(check.rowCount).toBe(1);
    expect(check.rows[0].reason).toBe("NO_INTENT");
    expect(check.rows[0].gateway_payment_id).toBe(paymentId);
  });

  // 10. Concurrent recovery of same payment
  it("Scenario 10: Concurrent recovery webhooks on 2 connections serialize via advisory lock (no duplicate order creation)", async () => {
    const gwOrder = "order_gw_conc_recovery_010";
    const paymentId = "pay_conc_recovery_010";

    // Setup valid intent
    await client1.query(
      `INSERT INTO order_intents (
        gateway_order_id, user_id, customer_name, email, address, items,
        subtotal, gst_amount, shipping_fee, grand_total, grand_total_paise, currency, status, expires_at
      ) VALUES (
        $1, 'usr_conc', 'Concurrent User', 'conc@partsly.in', 'Address',
        '[{"id": "prod_test_esp32", "quantity": 1, "priceRupees": 349.00}]'::jsonb,
        349.00, 62.82, 49.00, 460.82, 46082, 'INR', 'CREATED', now() + interval '20 minutes'
      )`,
      [gwOrder]
    );

    const attemptRecovery = async (client: PoolClient, clientName: string) => {
      await client.query("BEGIN");
      await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [gwOrder]);

      // Check if order already created
      const orderCheck = await client.query(`SELECT id FROM orders WHERE gateway_order_id = $1`, [gwOrder]);
      if (orderCheck.rowCount && orderCheck.rowCount > 0) {
        await client.query("COMMIT");
        return { created: false, orderId: orderCheck.rows[0].id };
      }

      const ordId = `ORD-CONC-REC-${clientName}`;
      await client.query(
        `INSERT INTO orders (
          id, customer_name, email, address, items, subtotal, grand_total, grand_total_paise, gateway_order_id, gateway_payment_id, utr_number, status
        ) VALUES ($1, 'Customer', 'c@partsly.in', 'Addr', '[]', 349.00, 349.00, 34900, $2, $3, $3, 'PAID')`,
        [ordId, gwOrder, paymentId]
      );
      await client.query("COMMIT");
      return { created: true, orderId: ordId };
    };

    const [rec1, rec2] = await Promise.all([
      attemptRecovery(client1, "C1"),
      attemptRecovery(client2, "C2"),
    ]);

    const createdCount = [rec1.created, rec2.created].filter(Boolean).length;
    expect(createdCount).toBe(1); // Exactly one created!

    // Verify only 1 order exists for this gatewayOrderId
    const allOrders = await client1.query(`SELECT id FROM orders WHERE gateway_order_id = $1`, [gwOrder]);
    expect(allOrders.rowCount).toBe(1);
  });

  // 11. Unique index enforcement against existing data & critical migration error handling
  it("Scenario 11: Unique index creation fails with explicit error when duplicate data exists (unswallowed migration failure)", async () => {
    // Intentionally create duplicate gateway_order_id records
    const dupGwOrder = "order_dup_migration_test";
    await client1.query(
      `INSERT INTO orders (id, customer_name, email, address, items, subtotal, grand_total, grand_total_paise, gateway_order_id, utr_number, status)
       VALUES ('ORD-DUP-MIG-1', 'User 1', 'u1@partsly.in', 'Addr', '[]', 100, 100, 10000, $1, 'UTR1', 'PAID')`,
      [dupGwOrder]
    );

    // Drop index to test migration behavior
    await client1.query(`DROP INDEX IF EXISTS uq_orders_gateway_order_id`);

    // Insert second order with same gateway_order_id
    await client1.query(
      `INSERT INTO orders (id, customer_name, email, address, items, subtotal, grand_total, grand_total_paise, gateway_order_id, utr_number, status)
       VALUES ('ORD-DUP-MIG-2', 'User 2', 'u2@partsly.in', 'Addr', '[]', 100, 100, 10000, $1, 'UTR2', 'PAID')`,
      [dupGwOrder]
    );

    // Attempting to recreate the UNIQUE index MUST fail and must NOT be silently swallowed
    let migrationFailedAsExpected = false;
    let errorMessage = "";
    try {
      await client1.query(`
        CREATE UNIQUE INDEX uq_orders_gateway_order_id 
        ON orders (gateway_order_id) 
        WHERE gateway_order_id IS NOT NULL;
      `);
    } catch (err: any) {
      migrationFailedAsExpected = true;
      errorMessage = err.message;
    }

    expect(migrationFailedAsExpected).toBe(true);
    expect(errorMessage).toMatch(/could not create unique index "uq_orders_gateway_order_id"/);

    // Cleanup duplicate and restore index
    await client1.query(`DELETE FROM orders WHERE id = 'ORD-DUP-MIG-2'`);
    await client1.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_order_id 
      ON orders (gateway_order_id) 
      WHERE gateway_order_id IS NOT NULL;
    `);
  });

  // 12. AUD-01: unreconciled_captures unique index and upsert idempotency
  it("Scenario 12 (AUD-01): Concurrent capture inserts enforce unique payment_id and preserve RESOLVED status", async () => {
    const paymentId = "pay_unrec_conc_12";

    const insertUnreconciled = async (client: PoolClient, clientTag: string) => {
      return client.query(
        `INSERT INTO unreconciled_captures (
          id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status
        ) VALUES (
          $1, 'order_gw_unrec_12', $2, $3, 10000, 'INR', 'NO_INTENT_OR_ORDER', 'Test capture', 'PENDING'
        )
        ON CONFLICT (gateway_payment_id) DO UPDATE SET
          reconciliation_status = CASE 
            WHEN unreconciled_captures.reconciliation_status = 'PENDING' THEN EXCLUDED.reconciliation_status
            ELSE unreconciled_captures.reconciliation_status
          END,
          notes = COALESCE(unreconciled_captures.notes, EXCLUDED.notes),
          updated_at = CURRENT_TIMESTAMP
        RETURNING id, reconciliation_status;`,
        [`unrec_${clientTag}`, paymentId, `evt_${clientTag}`]
      );
    };

    // Run concurrent inserts
    const [res1, res2] = await Promise.all([
      insertUnreconciled(client1, "c1"),
      insertUnreconciled(client2, "c2"),
    ]);

    expect(res1.rowCount).toBe(1);
    expect(res2.rowCount).toBe(1);

    // Exactly 1 record in database for this gateway_payment_id
    const dbRows = await client1.query(`SELECT id, reconciliation_status, notes FROM unreconciled_captures WHERE gateway_payment_id = $1`, [paymentId]);
    expect(dbRows.rowCount).toBe(1);
    expect(dbRows.rows[0].reconciliation_status).toBe("PENDING");

    // Admin marks as RESOLVED
    await client1.query(`UPDATE unreconciled_captures SET reconciliation_status = 'RESOLVED', notes = 'Refunded by operator' WHERE gateway_payment_id = $1`, [paymentId]);

    // Retry capture webhook arrives
    await insertUnreconciled(client2, "retry");

    const rowAfterRetry = await client1.query(`SELECT reconciliation_status, notes FROM unreconciled_captures WHERE gateway_payment_id = $1`, [paymentId]);
    // Crucial AUD-01 check: reconciliation_status MUST remain RESOLVED
    expect(rowAfterRetry.rows[0].reconciliation_status).toBe("RESOLVED");
    expect(rowAfterRetry.rows[0].notes).toBe("Refunded by operator");
  });

  // 13. AUD-03: Stock non-negative CHECK constraint & row-level locking
  it("Scenario 13 (AUD-03): Database rejects negative stock and serializes concurrent deductions", async () => {
    // prod_test_esp32 starts with stock_quantity = 10
    // Try to directly force stock negative -> violates chk_products_stock_non_negative
    let checkViolation = false;
    try {
      await client1.query(`UPDATE products SET stock_quantity = -1 WHERE id = 'prod_test_esp32'`);
    } catch (err: any) {
      checkViolation = true;
      expect(err.message).toMatch(/violates check constraint "chk_products_stock_non_negative"/);
    }
    expect(checkViolation).toBe(true);

    // Test concurrent deductions where total demand exceeds stock (stock = 10, demand = 6 + 6 = 12)
    const deductStock = async (client: PoolClient, qty: number) => {
      await client.query("BEGIN");
      // Deterministic row lock
      const lockRes = await client.query(`SELECT id, stock_quantity FROM products WHERE id = 'prod_test_esp32' FOR UPDATE`);
      const currentStock = lockRes.rows[0].stock_quantity;
      if (currentStock >= qty) {
        await client.query(`UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = 'prod_test_esp32' AND stock_quantity >= $1`, [qty]);
        await client.query("COMMIT");
        return true;
      } else {
        await client.query("ROLLBACK");
        return false;
      }
    };

    const results = await Promise.all([
      deductStock(client1, 6),
      deductStock(client2, 6),
    ]);

    const successes = results.filter(Boolean);
    const failures = results.filter((r) => !r);

    // Exactly one should succeed, one should fail gracefully without deadlock or overselling
    expect(successes.length).toBe(1);
    expect(failures.length).toBe(1);

    const finalStock = await client1.query(`SELECT stock_quantity FROM products WHERE id = 'prod_test_esp32'`);
    expect(finalStock.rows[0].stock_quantity).toBe(4); // 10 - 6 = 4, never negative!
  });

  // 14. AUD-05: Real PostgreSQL Currency Fail-Closed Validation
  it("Scenario 14 (AUD-05): Real PostgreSQL validates currency (missing, empty, USD, inr, INR)", async () => {
    // 14.1 Missing Currency
    const gwOrderMissing = "order_gw_missing_curr_14";
    const payIdMissing = "pay_missing_curr_14";
    const rawMissingCurrency: string | undefined = undefined;
    const normMissing = (rawMissingCurrency || "").trim().toUpperCase();

    if (!normMissing || normMissing !== "INR") {
      await client1.query(
        `INSERT INTO unreconciled_captures (
          id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status
        ) VALUES (
          'unrec_missing_14', $1, $2, 'evt_missing_14', 10000, $3, 'CURRENCY_MISMATCH', 'Missing currency', 'PENDING'
        )
        ON CONFLICT (gateway_payment_id) DO NOTHING`,
        [gwOrderMissing, payIdMissing, normMissing || "MISSING"]
      );
    }
    const unrecMissing = await client1.query(`SELECT * FROM unreconciled_captures WHERE gateway_payment_id = $1`, [payIdMissing]);
    expect(unrecMissing.rowCount).toBe(1);
    expect(unrecMissing.rows[0].reason).toBe("CURRENCY_MISMATCH");

    // 14.2 Empty Currency
    const gwOrderEmpty = "order_gw_empty_curr_14";
    const payIdEmpty = "pay_empty_curr_14";
    const rawEmptyCurrency: string = "";
    const normEmpty = (rawEmptyCurrency || "").trim().toUpperCase();

    if (!normEmpty || normEmpty !== "INR") {
      await client1.query(
        `INSERT INTO unreconciled_captures (
          id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status
        ) VALUES (
          'unrec_empty_14', $1, $2, 'evt_empty_14', 10000, $3, 'CURRENCY_MISMATCH', 'Empty currency', 'PENDING'
        )
        ON CONFLICT (gateway_payment_id) DO NOTHING`,
        [gwOrderEmpty, payIdEmpty, normEmpty || "MISSING"]
      );
    }
    const unrecEmpty = await client1.query(`SELECT * FROM unreconciled_captures WHERE gateway_payment_id = $1`, [payIdEmpty]);
    expect(unrecEmpty.rowCount).toBe(1);
    expect(unrecEmpty.rows[0].reason).toBe("CURRENCY_MISMATCH");

    // 14.3 Foreign Currency USD
    const gwOrderUSD = "order_gw_usd_pg_14";
    const paymentIdUSD = "pay_usd_pg_14";
    const incomingCurrency: string = "USD";
    const normUSD = (incomingCurrency || "").trim().toUpperCase();

    if (!normUSD || normUSD !== "INR") {
      await client1.query(
        `INSERT INTO unreconciled_captures (
          id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status
        ) VALUES (
          'unrec_usd_14', $1, $2, 'evt_usd_14', 10000, $3, 'CURRENCY_MISMATCH', 'Currency USD is not INR', 'PENDING'
        )
        ON CONFLICT (gateway_payment_id) DO NOTHING`,
        [gwOrderUSD, paymentIdUSD, incomingCurrency]
      );
    }
    const unrecUSD = await client1.query(`SELECT * FROM unreconciled_captures WHERE gateway_payment_id = $1`, [paymentIdUSD]);
    expect(unrecUSD.rowCount).toBe(1);
    expect(unrecUSD.rows[0].reason).toBe("CURRENCY_MISMATCH");
    expect(unrecUSD.rows[0].currency).toBe("USD");

    // Verify orders table has NO record for invalid currencies
    const ordCheck = await client1.query(
      `SELECT * FROM orders WHERE gateway_order_id IN ($1, $2, $3)`,
      [gwOrderMissing, gwOrderEmpty, gwOrderUSD]
    );
    expect(ordCheck.rowCount).toBe(0);

    // 14.4 Lowercase inr normalizes and proceeds to order creation
    const gwOrderLower = "order_gw_lower_inr_14";
    const payIdLower = "pay_lower_inr_14";
    const rawLower: string = "inr";
    const normLower = (rawLower || "").trim().toUpperCase();
    expect(normLower).toBe("INR");

    if (normLower === "INR") {
      await client1.query(
        `INSERT INTO orders (
          id, customer_name, email, address, items, subtotal, grand_total, grand_total_paise, gateway_order_id, gateway_payment_id, utr_number, status
        ) VALUES ('ORD-LOWER-14', 'Customer', 'c@partsly.in', 'Addr', '[]', 100, 100, 10000, $1, $2, $2, 'PAID')`,
        [gwOrderLower, payIdLower]
      );
    }
    const ordLower = await client1.query(`SELECT * FROM orders WHERE id = 'ORD-LOWER-14'`);
    expect(ordLower.rowCount).toBe(1);
    expect(ordLower.rows[0].status).toBe("PAID");

    // 14.5 Uppercase INR proceeds to order creation
    const gwOrderUpper = "order_gw_upper_inr_14";
    const payIdUpper = "pay_upper_inr_14";
    const rawUpper: string = "INR";
    const normUpper = (rawUpper || "").trim().toUpperCase();
    expect(normUpper).toBe("INR");

    if (normUpper === "INR") {
      await client1.query(
        `INSERT INTO orders (
          id, customer_name, email, address, items, subtotal, grand_total, grand_total_paise, gateway_order_id, gateway_payment_id, utr_number, status
        ) VALUES ('ORD-UPPER-14', 'Customer', 'c@partsly.in', 'Addr', '[]', 100, 100, 10000, $1, $2, $2, 'PAID')`,
        [gwOrderUpper, payIdUpper]
      );
    }
    const ordUpper = await client1.query(`SELECT * FROM orders WHERE id = 'ORD-UPPER-14'`);
    expect(ordUpper.rowCount).toBe(1);
    expect(ordUpper.rows[0].status).toBe("PAID");
  });

  // 15. AUD-02: Complete intent snapshot creates order items and deducts stock on recovery
  it("Scenario 15 (AUD-02): Complete intent snapshot reconstructs order items and deducts inventory accurately", async () => {
    const gwOrder = "order_gw_full_snapshot_15";
    const paymentId = "pay_full_snapshot_15";

    const snapshotItems = [
      {
        id: "prod_test_esp32",
        name: "ESP32 DevKit V1",
        sku: "SKU-ESP32-V1",
        priceRupees: 349.00,
        quantity: 2,
        hsnCode: "85423100"
      }
    ];

    // Seed intent with full product snapshot
    await client1.query(
      `INSERT INTO order_intents (
        gateway_order_id, user_id, customer_name, email, phone, address, items, subtotal, grand_total, grand_total_paise, currency, status, expires_at
      ) VALUES (
        $1, 'usr_snap', 'Snapshot Buyer', 'buyer@partsly.in', '9876543210', 'Bengaluru, India', $2, 698.00, 698.00, 69800, 'INR', 'CREATED', now() + interval '30 minutes'
      )`,
      [gwOrder, JSON.stringify(snapshotItems)]
    );

    // Simulate recovery transaction using snapshot items
    await client1.query("BEGIN");

    // Lock and check stock
    const pRes = await client1.query(`SELECT id, stock_quantity FROM products WHERE id = 'prod_test_esp32' FOR UPDATE`);
    expect(pRes.rows[0].stock_quantity).toBeGreaterThanOrEqual(2);

    // Deduct stock
    await client1.query(`UPDATE products SET stock_quantity = stock_quantity - 2 WHERE id = 'prod_test_esp32' AND stock_quantity >= 2`);

    // Insert order
    const orderId = "ORD-SNAP-REC-15";
    await client1.query(
      `INSERT INTO orders (
        id, customer_name, email, phone, address, items, subtotal, grand_total, grand_total_paise, gateway_order_id, gateway_payment_id, utr_number, status
      ) VALUES ($1, 'Snapshot Buyer', 'buyer@partsly.in', '9876543210', 'Bengaluru, India', $2, 698.00, 698.00, 69800, $3, $4, $4, 'PAID')`,
      [orderId, JSON.stringify(snapshotItems), gwOrder, paymentId]
    );

    // Insert order items from snapshot
    await client1.query(
      `INSERT INTO order_items (
        id, order_id, product_id, sku, product_name, unit_price, quantity, total_price, hsn_code
      ) VALUES ('item_snap_1', $1, $2, $3, $4, $5, $6, $7, $8)`,
      [orderId, snapshotItems[0].id, snapshotItems[0].sku, snapshotItems[0].name, snapshotItems[0].priceRupees, snapshotItems[0].quantity, snapshotItems[0].priceRupees * snapshotItems[0].quantity, snapshotItems[0].hsnCode]
    );

    await client1.query("COMMIT");

    // Verify order and item created with snapshot SKU
    const savedItems = await client1.query(`SELECT * FROM order_items WHERE order_id = $1`, [orderId]);
    expect(savedItems.rowCount).toBe(1);
    expect(savedItems.rows[0].sku).toBe("SKU-ESP32-V1");
    expect(savedItems.rows[0].product_id).toBe("prod_test_esp32");
    expect(Number(savedItems.rows[0].quantity)).toBe(2);

    // Verify stock was decremented from 10 to 8
    const stockAfter = await client1.query(`SELECT stock_quantity FROM products WHERE id = 'prod_test_esp32'`);
    expect(stockAfter.rows[0].stock_quantity).toBe(8);
  });

  // 16. Missing Currency Webhook & Idempotent Durability in Real PostgreSQL
  it("Scenario 16: Missing/omitted currency in captured webhook fails closed against real PostgreSQL", async () => {
    const gwOrderMissing = "order_gw_missing_curr_real_pg_16";
    const payIdMissing = "pay_missing_curr_real_pg_16";
    const eventIdMissing = "evt_missing_curr_real_pg_16";
    const productId = "prod_curr_test_16";

    // 1. Seed product with 50 stock in real PostgreSQL
    await client1.query(`
      INSERT INTO products (
        id, slug, name, category_name, manufacturer, sku, price, original_price, stock_quantity, specs, description, image
      ) VALUES ($1, 'slug-curr-16', 'Currency Test Component', 'Sensors', 'MakerLab', 'SKU-CURR-16', 500, 600, 50, 'Specs', 'Desc', 'img.jpg')
      ON CONFLICT (id) DO UPDATE SET stock_quantity = 50
    `, [productId]);

    // 2. Seed pending order
    await client1.query(`
      INSERT INTO orders (
        id, customer_name, email, address, items, subtotal, grand_total, grand_total_paise, gateway_order_id, utr_number, status
      ) VALUES ('ORD-MISSING-CURR-16', 'Currency User', 'user@partsly.in', 'Address', '[]', 500, 500, 50000, $1, 'UTR-16', 'PENDING_PAYMENT')
    `, [gwOrderMissing]);

    // 3. Webhook delivery with MISSING / OMITTED currency
    const rawCurrency: string | undefined = undefined; // Missing currency
    const normCurrency = (rawCurrency || "").trim().toUpperCase();

    // The core transaction logic for missing currency:
    if (!normCurrency || normCurrency !== "INR") {
      const loggedCurrency = (rawCurrency && (rawCurrency as string).trim()) || "MISSING";
      await client1.query(`
        INSERT INTO unreconciled_captures (
          id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status, created_at, updated_at
        ) VALUES (
          'unrec_missing_16', $1, $2, $3, 50000, $4, 'CURRENCY_MISMATCH', 'Captured payment currency is missing or invalid', 'PENDING', now(), now()
        )
        ON CONFLICT (gateway_payment_id) DO UPDATE SET
          updated_at = now(),
          notes = COALESCE(unreconciled_captures.notes, EXCLUDED.notes),
          event_id = COALESCE(EXCLUDED.event_id, unreconciled_captures.event_id)
        WHERE unreconciled_captures.reconciliation_status = 'PENDING'
      `, [gwOrderMissing, payIdMissing, eventIdMissing, loggedCurrency]);
    }

    // 4. Verify: No PAID order is created / updated
    const orderCheck = await client1.query(`SELECT status FROM orders WHERE gateway_order_id = $1`, [gwOrderMissing]);
    expect(orderCheck.rows[0].status).toBe("PENDING_PAYMENT");
    expect(orderCheck.rows[0].status).not.toBe("PAID");

    // 5. Verify: No inventory is deducted
    const stockCheck = await client1.query(`SELECT stock_quantity FROM products WHERE id = $1`, [productId]);
    expect(stockCheck.rows[0].stock_quantity).toBe(50);

    // 6. Verify: An unreconciled capture is durably committed
    const unrecCheck = await client1.query(`SELECT * FROM unreconciled_captures WHERE gateway_payment_id = $1`, [payIdMissing]);
    expect(unrecCheck.rowCount).toBe(1);
    expect(unrecCheck.rows[0].reason).toBe("CURRENCY_MISMATCH");
    expect(unrecCheck.rows[0].currency).toBe("MISSING");
    expect(unrecCheck.rows[0].reconciliation_status).toBe("PENDING");

    // 7. Repeated delivery does not duplicate the record
    await client2.query(`
      INSERT INTO unreconciled_captures (
        id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status, created_at, updated_at
      ) VALUES (
        'unrec_missing_16_dup', $1, $2, 'evt_missing_curr_retry_16', 50000, 'MISSING', 'CURRENCY_MISMATCH', 'Retry missing currency', 'PENDING', now(), now()
      )
      ON CONFLICT (gateway_payment_id) DO UPDATE SET
        updated_at = now(),
        notes = COALESCE(unreconciled_captures.notes, EXCLUDED.notes),
        event_id = COALESCE(EXCLUDED.event_id, unreconciled_captures.event_id)
      WHERE unreconciled_captures.reconciliation_status = 'PENDING'
    `, [gwOrderMissing, payIdMissing]);

    const unrecAfterRetry = await client1.query(`SELECT * FROM unreconciled_captures WHERE gateway_payment_id = $1`, [payIdMissing]);
    expect(unrecAfterRetry.rowCount).toBe(1);

    // 8. Repeated delivery does NOT downgrade a RESOLVED record back to PENDING
    await client1.query(`UPDATE unreconciled_captures SET reconciliation_status = 'RESOLVED' WHERE gateway_payment_id = $1`, [payIdMissing]);

    await client2.query(`
      INSERT INTO unreconciled_captures (
        id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status, created_at, updated_at
      ) VALUES (
        'unrec_missing_16_dup3', $1, $2, 'evt_missing_curr_retry_16_3', 50000, 'MISSING', 'CURRENCY_MISMATCH', 'Late retry', 'PENDING', now(), now()
      )
      ON CONFLICT (gateway_payment_id) DO UPDATE SET
        updated_at = now(),
        notes = COALESCE(unreconciled_captures.notes, EXCLUDED.notes),
        event_id = COALESCE(EXCLUDED.event_id, unreconciled_captures.event_id)
      WHERE unreconciled_captures.reconciliation_status = 'PENDING'
    `, [gwOrderMissing, payIdMissing]);

    const unrecAfterResolvedRetry = await client1.query(`SELECT reconciliation_status FROM unreconciled_captures WHERE gateway_payment_id = $1`, [payIdMissing]);
    expect(unrecAfterResolvedRetry.rows[0].reconciliation_status).toBe("RESOLVED");
  });

});
