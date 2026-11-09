# PARTSLY PHASE 3.1 — FINAL INDEPENDENT PAYMENT SECURITY AUDIT

**Audit Date**: 2026-11-09  
**Auditor**: Independent Senior Payment-Security Engineer, Financial Transaction Auditor & PostgreSQL Architect  
**Branch Audited**: `fix/phase-3-1-payment-recovery`  
**Inspected HEAD Commit**: `1f9e37e3ad2d02971a00e8c8f8dc9f34fa474570`  
**Expected Base Commit**: `49ef649616bb8ca1da0a28229946cb0c3b6f309b`  
**Repository**: `ganenakarthik/techbox`  
**Verification Scope**: Read-Only Audit of Phase 3.1 Payment Recovery, Database Reliability, Secret Isolation, and Concurrency Controls  

---

## EXECUTIVE VERDICT: CONDITIONAL — FIX REQUIRED

The Phase 3.1 remediation introduces substantial architectural progress:
1. An isolated, dedicated `CHECKOUT_SECRET` decoupled from `SESSION_SECRET` with zero-downtime rotation.
2. An automated captured payment recovery workflow for browser disconnects.
3. An audit ledger (`unreconciled_captures`) for orphaned and irreconcilable payments.
4. Comprehensive multi-connection PostgreSQL 17.11 integration tests verifying advisory locks and unique constraints.

However, independent forensic audit of the source code and compilation checks reveals **3 P1 issues and 3 P2 issues** that must be resolved prior to merging into production:
- **P1**: `unreconciled_captures` lacks database-level uniqueness on `gateway_payment_id`, allowing duplicate capture entries on repeated webhook deliveries.
- **P1**: The order intent creation endpoint (`/api/payments/razorpay-order`) omits product `id`, `sku`, and `name` from `verifiedItems`, causing webhook-recovered orders to bypass stock deduction and generate generic `SKU-GEN` line items.
- **P1**: Stock deduction during webhook recovery lacks pessimistic row locking (`FOR UPDATE`) on `products`, risking negative warehouse stock under concurrent checkout.
- **P2**: `npx tsc --noEmit` fails with 3 errors in `phase3-1-adversarial.test.ts`.
- **P2**: Razorpay webhook processing does not validate that `currency === "INR"`.
- **P2**: Stored `checkout_token_hash` in `order_intents` is not compared during guest checkout validation.

Live payment processing on Razorpay must **NOT** be enabled until these findings are resolved.

---

## 1. DETAILED AUDIT FINDINGS

### Finding AUD-01 (P1): Unreconciled Capture Ledger Lacks Database-Level Uniqueness on `gateway_payment_id`
- **Severity**: P1 (High — Financial Ledger Integrity)
- **Location**: [src/lib/neon.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L374-L391) & lines 1346, 1380, 1410, 1460
- **Evidence**:
  In `ensureDatabaseSchema()`:
  ```sql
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
  CREATE INDEX IF NOT EXISTS idx_unreconciled_captures_payment_id ON unreconciled_captures (gateway_payment_id);
  ```
  `idx_unreconciled_captures_payment_id` is an index, **not a unique index**.
  In `executeWebhookOrderTransactionInDB`:
  ```ts
  const unrecId = `UNREC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
  await client.query(
    `INSERT INTO unreconciled_captures (
      id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, 'INR', 'NO_INTENT', $6, 'PENDING', now(), now())`,
    [unrecId, params.gatewayOrderId || null, params.paymentId || "UNKNOWN_PAYMENT", params.eventId, ...]
  );
  ```
- **Reproduction Scenario**: Razorpay delivers a webhook retry with a different `event_id` (or the timestamp-based fallback event ID generates a distinct ID on delayed delivery). Both deliveries encounter a missing intent. Because `INSERT INTO unreconciled_captures` generates a new random `unrecId` and lacks `ON CONFLICT (gateway_payment_id)`, two distinct unreconciled capture rows are created for the identical payment.
- **Business/Customer Impact**: Administrative and customer service dashboards will show duplicate uncredited payments. Operators may issue duplicate refunds or double-fulfill manual replacement orders, incurring direct financial losses.
- **Required Correction**:
  1. Add a unique index: `CREATE UNIQUE INDEX IF NOT EXISTS uq_unreconciled_captures_payment_id ON unreconciled_captures (gateway_payment_id);`
  2. Update the query to be idempotent:
     ```sql
     INSERT INTO unreconciled_captures (...) VALUES (...)
     ON CONFLICT (gateway_payment_id) DO UPDATE SET
       updated_at = now(),
       notes = EXCLUDED.notes;
     ```

---

### Finding AUD-02 (P1): Reconstructed Order Items Omit Product Metadata Due to Truncated Intent Creation
- **Severity**: P1 (High — Order Reconstruction & Fulfillment)
- **Location**: [src/app/api/payments/razorpay-order/route.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/payments/razorpay-order/route.ts#L38-L78) & line 131; [src/lib/neon.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L1441-L1505) & lines 1541-1559
- **Evidence**:
  In `src/app/api/payments/razorpay-order/route.ts`:
  ```ts
  const verifiedItems: Array<{ priceRupees: number; quantity: number }> = [];
  ...
  const unitPrice = catalogProduct ? catalogProduct.price : Number(item.price) || 0;
  verifiedItems.push({ priceRupees: unitPrice, quantity: qty });
  ...
  await createOrderIntentInDB({
    gatewayOrderId: rzpOrder.id,
    userId,
    items: verifiedItems, // <--- Only priceRupees and quantity!
    ...
  });
  ```
  `verifiedItems` strips `item.id`, `item.name`, and `item.sku`.
  During webhook recovery in `executeWebhookOrderTransactionInDB`:
  ```ts
  for (const it of items) {
    if (!it.id) continue; // <--- it.id is undefined! SKIPPED!
    ...
    await client.query(`UPDATE products SET stock_quantity = stock_quantity - $2 ...`);
  }
  ...
  for (const it of items) {
    await client.query(
      `INSERT INTO order_items (id, order_id, product_id, sku, product_name, unit_price, quantity, total_price, hsn_code, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())`,
      [
        `ITEM-${crypto.randomUUID()}`,
        reconstructedOrderId,
        it.id || null, // NULL
        it.sku || it.id || "SKU-GEN", // Falls back to "SKU-GEN"
        it.name || it.title || "Electronic Component", // Falls back to "Electronic Component"
        ...
      ]
    );
  }
  ```
- **Reproduction Scenario**: A user adds an ESP32 board to the cart. `/api/payments/razorpay-order` verifies the price and creates the intent with items `[{ priceRupees: 349, quantity: 1 }]`. The customer completes payment on Razorpay and immediately closes their tab before `/api/orders` executes. The webhook recovers the order:
  - Inventory check is skipped (`if (!it.id) continue;`).
  - Stock is not decremented in `products`.
  - The created `order_items` record has `sku = "SKU-GEN"`, `product_name = "Electronic Component"`, and `product_id = null`.
- **Business/Customer Impact**: Warehouse staff cannot pick or pack the order because the line item does not identify which component was purchased. Warehouse stock is not decremented, creating inventory drift and phantom stock.
- **Required Correction**: In `src/app/api/payments/razorpay-order/route.ts`, preserve item metadata in `verifiedItems`:
  ```ts
  verifiedItems.push({
    id: item.id,
    name: catalogProduct?.name || item.name || "Electronic Component",
    sku: catalogProduct?.sku || item.sku || item.id,
    priceRupees: unitPrice,
    quantity: qty,
    hsnCode: catalogProduct?.hsnCode || "85423100",
  });
  ```

---

### Finding AUD-03 (P1): Stock Deduction During Webhook Recovery Lacks Row Locks and Non-Negative Guard
- **Severity**: P1 (High — Inventory Overselling)
- **Location**: [src/lib/neon.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L1443-L1454) & lines 1492-1497
- **Evidence**:
  In `executeWebhookOrderTransactionInDB`:
  ```ts
  const check = await client.query(
    `SELECT stock_quantity, name FROM products WHERE id = $1`, // <--- No FOR UPDATE!
    [it.id]
  );
  ...
  await client.query(
    `UPDATE products 
     SET stock_quantity = stock_quantity - $2,
         stock_status = CASE WHEN stock_quantity - $2 <= 0 THEN 'Out of Stock' ELSE stock_status END,
         updated_at = now()
     WHERE id = $1`, // <--- Missing "AND stock_quantity >= $2"!
    [it.id, qty]
  );
  ```
  In contrast, `createOrderInDB` (line 638) explicitly guards:
  `WHERE id = $1 AND stock_quantity >= $2`.
  Furthermore, the `products` table does not have a database-level `CHECK (stock_quantity >= 0)` constraint.
- **Reproduction Scenario**: Product has 1 unit remaining. Two customers initiate orders for this item. Customer A's browser disconnects after payment, triggering webhook recovery. Concurrently, Customer B completes checkout via `/api/orders`. Both transactions read `stock_quantity = 1` concurrently. Both proceed to decrement, reducing `stock_quantity` to `-1`.
- **Business/Customer Impact**: Partsly sells non-existent inventory, leading to unfulfillable orders, customer complaints, and manual refund overhead.
- **Required Correction**:
  1. Use `SELECT stock_quantity, name FROM products WHERE id = $1 FOR UPDATE`.
  2. Use `WHERE id = $1 AND stock_quantity >= $2` and check `res.rowCount === 0`.
  3. Add `ALTER TABLE products ADD CONSTRAINT chk_products_stock_non_negative CHECK (stock_quantity >= 0);`.

---

### Finding AUD-04 (P2): TypeScript Compiler Errors in Adversarial Test Suite
- **Severity**: P2 (Medium — CI/CD Pipeline Integrity)
- **Location**: [src/app/api/phase3-1-adversarial.test.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-1-adversarial.test.ts#L251) & lines 307, 319
- **Evidence**:
  Executing `npx tsc --noEmit` yields:
  ```
  src/app/api/phase3-1-adversarial.test.ts(251,25): error TS2345: Argument of type '...' is not assignable to parameter of type 'DBOrder'.
    Type '...' is missing the following properties from type 'DBOrder': gstAmount, shippingFee
  src/app/api/phase3-1-adversarial.test.ts(307,19): error TS2540: Cannot assign to 'NODE_ENV' because it is a read-only property.
  src/app/api/phase3-1-adversarial.test.ts(319,19): error TS2540: Cannot assign to 'NODE_ENV' because it is a read-only property.
  ```
- **Reproduction Scenario**: Run `npx tsc --noEmit` in a standard TypeScript CI check.
- **Business/Customer Impact**: The claim of "0 TypeScript errors" is inaccurate. Automated CI/CD gates running type verification will reject PRs and break deployments.
- **Required Correction**: Provide `gstAmount: 0`, `shippingFee: 0` to dummy order in `phase3-1-adversarial.test.ts`, and cast `(process.env as any).NODE_ENV = "production"`.

---

### Finding AUD-05 (P2): Razorpay Webhook Processing Does Not Verify Currency (`INR`)
- **Severity**: P2 (Medium — Foreign Currency Arbitrage Protection)
- **Location**: [src/app/api/webhooks/razorpay/route.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/webhooks/razorpay/route.ts#L49-L65); [src/lib/neon.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L1216)
- **Evidence**:
  The webhook handler parses:
  `grandTotalPaise: paymentEntity?.amount`
  However, `paymentEntity?.currency` is neither checked in `route.ts` nor passed to `executeWebhookOrderTransactionInDB`.
- **Reproduction Scenario**: If an international customer pays USD 50.00 (5,000 cents) on a compromised or misconfigured gateway order expecting ₹5,000 (500,000 paise), the numerical amount comparison will fail or behave unpredictably because the currency denomination is not enforced as INR.
- **Business/Customer Impact**: Foreign currency arbitrage or currency mismatch errors during gateway capture reconciliation.
- **Required Correction**: Enforce `if (paymentEntity?.currency && paymentEntity.currency !== "INR")` in `POST /api/webhooks/razorpay` and route to `unreconciled_captures` (`reason: 'CURRENCY_MISMATCH'`).

---

### Finding AUD-06 (P2): Stored `checkout_token_hash` in `order_intents` Is Never Validated
- **Severity**: P2 (Low/Medium — Defense in Depth)
- **Location**: [src/app/api/payments/razorpay-order/route.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/payments/razorpay-order/route.ts#L125); [src/app/api/orders/route.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L268-L272)
- **Evidence**:
  `/api/payments/razorpay-order` calculates:
  `const checkoutTokenHash = crypto.createHash("sha256").update(checkoutToken).digest("hex");`
  and stores it in `order_intents.checkout_token_hash`.
  However, in `/api/orders`:
  ```ts
  const isGuestAuthorized = verifyCheckoutToken(guestToken, {
    gatewayOrderId,
    userId: null,
    amountPaise: intent.grandTotalPaise,
  });
  ```
  `verifyCheckoutToken` validates the HMAC signature, but never checks if `crypto.createHash("sha256").update(guestToken).digest("hex") === intent.checkoutTokenHash`.
- **Reproduction Scenario**: If an attacker intercepts or generates another valid checkout token for the same amount, it passes HMAC verification without checking if the token matches the specific hash stored in that order intent row.
- **Business/Customer Impact**: Lack of secondary binding defense between the submitted token and the database record.
- **Required Correction**: In `/api/orders`, verify both `verifyCheckoutToken()` AND `intent.checkoutTokenHash === crypto.createHash("sha256").update(guestToken).digest("hex")`.

---

## 2. RECONSTRUCTED ORDER INTEGRITY EVALUATION

### Snapshot Storage vs. Dynamic Catalogue Recalculation
- **Audit Findings**:
  `order_intents` persists a server-calculated snapshot of `subtotal`, `discount_amount`, `gst_amount`, `shipping_fee`, `grand_total`, and `grand_total_paise`.
  During recovery in `executeWebhookOrderTransactionInDB`, these stored values are used directly to populate `orders` and `order_items`. It does **not** query current catalog pricing at the time of webhook delivery.
- **Implications**:
  - **Financial Correctness**: This architecture is correct. Because the customer already authorized and Razorpay captured the exact amount recorded in `grand_total_paise`, recalculating pricing against current catalog data at webhook time would introduce price drift if prices changed or discounts expired between intent creation and webhook arrival.
  - **Identified Gap**: As noted in **AUD-02**, while the financial amounts are stored as a snapshot, the component metadata (`id`, `sku`, `name`) was omitted when creating the intent in `/api/payments/razorpay-order`, impairing line item reconstruction.

---

## 3. CHECKOUT_SECRET AUDIT EVALUATION

| Audit Criterion | Verification Result | Evidence |
|---|---|---|
| **No Fallback to `SESSION_SECRET`** | **VERIFIED** | `getCheckoutSecret()` ([src/lib/auth.ts:178](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/auth.ts#L178)) reads only `process.env.CHECKOUT_SECRET`. |
| **Secret Length Validation** | **VERIFIED** | Requires `secret.length >= 32`, throwing fatal error if shorter. |
| **Timing-Safe HMAC Verification** | **VERIFIED** | Uses `crypto.timingSafeEqual(a, b)` with matching buffer length checks ([src/lib/auth.ts:246](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/auth.ts#L246)). |
| **Zero-Downtime Secret Rotation** | **VERIFIED** | Supports `CHECKOUT_SECRET_PREVIOUS` via `getPreviousCheckoutSecret()`. Pre-rotation tokens remain valid during grace period. |
| **Fail-Closed in Production** | **VERIFIED** | In production, throws error if missing or `< 32` chars; `verifyCheckoutToken` catches and returns `false`. |
| **Token Logging** | **VERIFIED** | No tokens, secrets, or raw payloads printed to console or logs. |

---

## 4. REAL POSTGRESQL INTEGRATION TEST EVALUATION

Forensic verification executed against an isolated PostgreSQL database:

- **Database Engine**: PostgreSQL 17.11 on x86_64-windows (compiled by msvc-19.44.35228, 64-bit)
- **Database Name**: `partsly_test_db` (Port: 5432)
- **Independent Connections**: 2 concurrent connections (`client1`, `client2`) via `pg.Pool`
- **Execution Command**: `npx vitest run src/app/api/phase3-1-postgres-real.test.ts`
- **Results**: **11/11 Scenarios Passed (437ms)**

### Test Execution Matrix

| Test Suite / Category | Real Database | In-Memory / Mock | Test Count | Result |
|---|---|---|---|---|
| `phase3-1-postgres-real.test.ts` | **PostgreSQL 17.11** | No | 11 | **11 Passed** |
| `phase3-1-adversarial.test.ts` | No | In-Memory | 9 | **9 Passed** |
| `phase3-failclose.test.ts` | No | Mocked Fetch | 11 | **11 Passed** |
| `phase3-guest-ownership.test.ts` | No | In-Memory | 5 | **5 Passed** |
| `phase3-webhook-resilience.test.ts` | No | In-Memory | 6 | **6 Passed** |
| Full Test Suite (`npm test`) | Hybrid | Hybrid | 270 | **270 Passed (37 files)** |

---

## 5. MIGRATION & STARTUP SAFETY EVALUATION

1. **Surfacing Migration Errors**:
   `ensureDatabaseSchema()` now wraps `CREATE UNIQUE INDEX` for both `uq_orders_gateway_order_id` and `uq_orders_gateway_payment_id` in explicit `try/catch` blocks ([src/lib/neon.ts:293-313](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L293-L313)). If duplicate historical rows prevent index creation, it throws an error prompting the operator to run `reconcile-duplicate-orders.ts`.
2. **Preservation of Commercial Data**:
   No `DROP TABLE` or destructive DDL exists in the codebase. All table alterations use `IF NOT EXISTS` or `ADD COLUMN IF NOT EXISTS`.
3. **Safe Production Constraints**:
   A standalone reconciliation engine (`src/scripts/reconcile-duplicate-orders.ts`) provides dry-run auditing before enforcing unique indexes on production datasets.

---

## 6. REQUIRED REMEDIATION CHECKLIST PRIOR TO MERGE

To advance from `CONDITIONAL — FIX REQUIRED` to `APPROVED FOR MERGE`:

- [ ] **Fix AUD-01**: Add unique index on `unreconciled_captures (gateway_payment_id)` and use `ON CONFLICT (gateway_payment_id) DO UPDATE`.
- [ ] **Fix AUD-02**: In `src/app/api/payments/razorpay-order/route.ts`, include `id`, `sku`, `name`, and `hsnCode` in `verifiedItems` so `order_intents` holds complete component data for recovery.
- [ ] **Fix AUD-03**: In `executeWebhookOrderTransactionInDB`, add `FOR UPDATE` to `SELECT ... FROM products` and add `AND stock_quantity >= $2` to the stock deduction update query.
- [ ] **Fix AUD-04**: Fix TypeScript errors in `src/app/api/phase3-1-adversarial.test.ts` (`gstAmount`, `shippingFee`, and `NODE_ENV` type casting) to ensure `npx tsc --noEmit` exits with 0 errors.
- [ ] **Fix AUD-05**: Validate `paymentEntity.currency === 'INR'` in `POST /api/webhooks/razorpay`.
- [ ] **Fix AUD-06**: Verify `intent.checkoutTokenHash` against `crypto.createHash('sha256').update(guestToken).digest('hex')` in `/api/orders`.

---

## 7. MANDATORY AUDIT STOP

In accordance with strict audit instructions:
- **No application code was edited or formatted.**
- **No commits or branches were merged, pushed, or deployed.**
- **No production databases or payment credentials were accessed.**
- The repository remains unmodified at commit `1f9e37e3ad2d02971a00e8c8f8dc9f34fa474570`.
- Standing by for engineering team remediation of Findings AUD-01 through AUD-06.
