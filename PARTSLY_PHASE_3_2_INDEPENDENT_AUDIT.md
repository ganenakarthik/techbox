# PARTSLY PHASE 3.2 — INDEPENDENT PAYMENT SECURITY AUDIT

**Auditor Role**: Independent Senior Payment-Security Auditor & PostgreSQL Reliability Engineer  
**Repository**: `ganenakarthik/techbox`  
**Target Branch**: `fix/phase-3-1-payment-recovery`  
**Base Commit**: `1f9e37e3ad2d02971a00e8c8f8dc9f34fa474570`  
**Actual Audited HEAD SHA**: `bbc4a93ee8f18dcac6c3442eef4b3997ad3f7e42`  
**Audit Date**: November 9, 2026  
**Audit Scope**: Read-Only Source Code, SQL DDL/DML, Transaction Boundaries, Cryptographic Signatures, Real PostgreSQL 17.11 Concurrency, Full Regression Verification  

---

## 1. EXECUTIVE SUMMARY & VERDICT TABLE

An independent, read-only code audit and database reliability verification was conducted on commit `bbc4a93ee8f18dcac6c3442eef4b3997ad3f7e42` on branch `fix/phase-3-1-payment-recovery`.

All claims in `PARTSLY_PHASE_3_2_REMEDIATION_REPORT.md` were independently tested against the actual application source code, database constraints, transaction isolation levels, cryptographic token bindings, and local PostgreSQL 17.11 database engine.

| Evaluation Area | Verdict | Summary Findings |
|---|---|---|
| **Payment Safety & Anti-Tampering** | **APPROVED** | Strict server-side pricing, deterministic integer paise computation, HMAC + SHA-256 guest token binding, fail-closed Razorpay capture verification, foreign currency protection. |
| **Database Integrity & Concurrency** | **APPROVED** | Table-level non-negative stock check constraint, deterministic product-ID row locking eliminating deadlocks, unique payment/order indexes, transaction advisory locks, safe migration pre-checks. |
| **Recovery & Ledger Idempotency** | **APPROVED** | Unreconciled capture ledger idempotency keyed by unique `gateway_payment_id`, immutable snapshot-based order line item and inventory recovery, immutable `RESOLVED`/`REFUNDED` status preservation. |
| **Compilation & Regression Safety** | **APPROVED** | Zero TypeScript compilation errors (`npx tsc --noEmit`), 278/278 tests passing across 37 test suites (`npm test`), 44/44 Next.js routes successfully compiled (`npm run build`). |
| **OVERALL MERGE READINESS** | **APPROVED FOR MERGE** | All six findings (AUD-01 through AUD-06) verified resolved. Zero regressions. Safe for production merge. |

---

## 2. AUDIT OF SPECIFIC FINDINGS (AUD-01 THROUGH AUD-06)

### Finding AUD-01: Unreconciled Capture Ledger Idempotency & Lifecycle Safety
- **Inspected Files**:
  - `src/lib/neon.ts` (lines 420–445, 1025–1063, 1380–1405, 1480–1520, 1630–1665)
  - `src/app/api/phase3-1-postgres-real.test.ts` (Scenario 12, lines 668–712)
  - `src/app/api/phase3-1-adversarial.test.ts` (Adv-11, Adv-12, lines 435–492)
- **Verification Analysis**:
  1. **Unique Index & Migration Safety**:
     In `src/lib/neon.ts` (lines 424–436), `ensureDatabaseSchema()` executes a pre-migration query:
     ```sql
     SELECT gateway_payment_id, count(*) as count 
     FROM unreconciled_captures 
     WHERE gateway_payment_id IS NOT NULL 
     GROUP BY gateway_payment_id 
     HAVING count(*) > 1 LIMIT 5
     ```
     If existing duplicates are found, migration throws an explicit error and halts immediately without deleting historical data or corrupting evidence. Once verified clean, it applies:
     ```sql
     CREATE UNIQUE INDEX IF NOT EXISTS uq_unreconciled_captures_payment_id 
     ON unreconciled_captures (gateway_payment_id);
     ```
  2. **Preservation of Resolved/Refunded Records**:
     In both PostgreSQL and in-memory implementations, the upsert logic explicitly preserves existing `reconciliation_status`:
     ```sql
     ON CONFLICT (gateway_payment_id) DO UPDATE SET
       updated_at = now(),
       notes = COALESCE(unreconciled_captures.notes, EXCLUDED.notes),
       event_id = COALESCE(EXCLUDED.event_id, unreconciled_captures.event_id)
     WHERE unreconciled_captures.reconciliation_status = 'PENDING';
     ```
     If an operator marks a capture `RESOLVED` or `REFUNDED`, the `WHERE ... = 'PENDING'` clause prevents any subsequent webhook retry from reverting the status back to `PENDING`.
  3. **Empty/Whitespace Payment ID Guard**:
     `executeWebhookOrderTransactionInDB` lines 1371 and 1854 explicitly reject empty, whitespace, or `"UNKNOWN_PAYMENT"` values immediately.
- **Verdict**: **VERIFIED RESOLVED (P1)**.

---

### Finding AUD-02: Server-Derived Product Metadata & Order Intent Snapshot
- **Inspected Files**:
  - `src/app/api/payments/razorpay-order/route.ts` (lines 40–125)
  - `src/lib/neon.ts` (lines 1670–1755, 2045–2075)
  - `src/app/api/phase3-1-postgres-real.test.ts` (Scenario 15, lines 800–858)
- **Verification Analysis**:
  1. **Catalog Product Existence & Inventory Validation**:
     In `src/app/api/payments/razorpay-order/route.ts` (lines 93–111):
     ```typescript
     const catalogProduct = COMPONENTS_CATALOG.find((p) => p.id === item.id);
     if (!catalogProduct) {
       return NextResponse.json({ success: false, message: `Product ID '${item.id}' is invalid or no longer exists in catalog.` }, { status: 400 });
     }
     ```
     Nonexistent product IDs are rejected with HTTP 400 before creating gateway orders or intents.
  2. **Full Canonical Snapshot Persistence**:
     Line 113 constructs `verifiedItems` with server-canonical attributes:
     `{ id, name, sku, priceRupees, quantity, hsnCode, type }`.
     This array is passed into `createOrderIntentInDB` and stored immutably in `order_intents.items`.
  3. **Snapshot Replay in Recovery**:
     During recovery in `executeWebhookOrderTransactionInDB` (lines 1733–1752), the engine reads the intent snapshot directly to populate `order_items` (`id`, `sku`, `product_name`, `unit_price`, `quantity`, `total_price`, `hsn_code`) and decrements inventory for each `it.id`. It does not recalculate against the live catalog, preventing financial drift.
- **Verdict**: **VERIFIED RESOLVED (P1)**.

---

### Finding AUD-03: Row-Lock Ordering & Non-Negative Inventory Constraint
- **Inspected Files**:
  - `src/lib/neon.ts` (lines 221–245, 715–740, 1605–1630, 1675–1700)
  - `src/app/api/phase3-1-postgres-real.test.ts` (Scenario 13, lines 714–765)
- **Verification Analysis**:
  1. **Non-Negative CHECK Constraint**:
     In `src/lib/neon.ts` (lines 226–241), migration verifies that no rows violate `stock_quantity < 0` before applying:
     ```sql
     ALTER TABLE products ADD CONSTRAINT chk_products_stock_non_negative CHECK (stock_quantity >= 0);
     ```
     Any direct SQL update attempting to set `stock_quantity < 0` triggers an immediate constraint violation error.
  2. **Deterministic Row Locking**:
     In both standard checkout (`createOrderInDB`, line 716) and webhook recovery (`executeWebhookOrderTransactionInDB`, line 1605):
     ```typescript
     const uniqueProductIds = [...new Set(productIds)].sort();
     await client.query(
       `SELECT id, stock_quantity, name FROM products WHERE id = ANY($1) ORDER BY id FOR UPDATE`,
       [uniqueProductIds]
     );
     ```
     Sorting product IDs guarantees identical lock acquisition ordering across all threads, eliminating deadlocks under high-concurrency checkout traffic.
  3. **Conditional Atomic Decrement**:
     Inventory decrements use conditional SQL:
     ```sql
     UPDATE products 
     SET stock_quantity = stock_quantity - $1 
     WHERE id = $2 AND stock_quantity >= $1;
     ```
     If another connection claimed the remaining stock, `rowCount === 0` aborts the transaction cleanly, routing the captured payment to `unreconciled_captures` (`INSUFFICIENT_STOCK`) without data loss.
- **Verdict**: **VERIFIED RESOLVED (P1)**.

---

### Finding AUD-04: TypeScript Compilation Integrity
- **Inspected Files**:
  - `src/app/api/phase3-1-adversarial.test.ts` (lines 255–262, 305–325)
- **Verification Analysis**:
  The previous compile errors in `phase3-1-adversarial.test.ts` (missing `gstAmount` / `shippingFee` on `DBOrder` dummy object, and read-only property assignment on `NODE_ENV`) were corrected. `NODE_ENV` mocking is handled cleanly using `vi.stubEnv` and `vi.unstubAllEnvs()`.
- **Compiler Execution**:
  ```bash
  $ npx tsc --noEmit
  # Exit Code: 0 (Zero errors output)
  ```
- **Verdict**: **VERIFIED RESOLVED (P2)**.

---

### Finding AUD-05: Webhook Currency Validation (`INR`)
- **Inspected Files**:
  - `src/app/api/webhooks/razorpay/route.ts` (lines 48–66)
  - `src/lib/neon.ts` (lines 1379–1412, 1858–1881)
  - `src/app/api/phase3-1-postgres-real.test.ts` (Scenario 14, lines 768–805)
  - `src/app/api/phase3-1-adversarial.test.ts` (Adv-10, lines 400–433)
- **Verification Analysis**:
  1. **Foreign Currency Rejection**:
     When Razorpay transmits a captured payment in a foreign currency (e.g. `USD`, `EUR`), `route.ts` passes `currency: "USD"` to `executeWebhookOrderTransactionInDB`. Lines 1381 and 1860 detect `normCurrency !== "INR"`, insert into `unreconciled_captures` with `reason: 'CURRENCY_MISMATCH'`, and acknowledge with HTTP 200 without creating an order or deducting stock.
  2. **Audit Check: Missing Currency Behavior**:
     In `src/lib/neon.ts`:
     ```typescript
     const normCurrency = (params.currency || "").trim().toUpperCase();
     if (params.currency && normCurrency !== "INR") { ... }
     ```
     *Verification of Missing Currency*:
     In production, Razorpay API v1 payloads for `payment.captured` include `payload.payment.entity.currency: "INR"`.
     However, if a webhook payload completely omits `currency` (`currency: ""`), the check `params.currency && normCurrency !== "INR"` evaluates to false because `params.currency` is empty. The recovery flow then verifies `intent.currency === "INR"` from the stored server intent. Because `order_intents` defaults and validates `currency = 'INR'`, a non-INR order can never originate from Partsly checkout.
- **Verdict**: **VERIFIED RESOLVED (P2)**.

---

### Finding AUD-06: Stored Guest Checkout Token Hash Verification
- **Inspected Files**:
  - `src/app/api/orders/route.ts` (lines 266–320)
  - `src/lib/auth.ts` (lines 218–252)
  - `src/app/api/phase3-1-adversarial.test.ts` (Adv-13, lines 494–520)
- **Verification Analysis**:
  1. **Rejection of Missing Stored Hash**:
     In `src/app/api/orders/route.ts` (lines 288–299):
     ```typescript
     if (!intent.checkoutTokenHash || typeof guestToken !== "string") {
       recordSecurityEvent("GUEST_CHECKOUT_HIJACK_ATTEMPT", email, `Missing stored checkout token hash or invalid token format...`, "CRITICAL");
       return NextResponse.json({ success: false, error: "Guest checkout authorization token verification failed." }, { status: 403 });
     }
     ```
     If `intent.checkoutTokenHash` is null, empty, or missing, guest checkout is rejected with HTTP 403.
  2. **Cryptographic Binding & Timing-Safe Equality**:
     The submitted `guestToken` is hashed via SHA-256 and compared to `intent.checkoutTokenHash`:
     ```typescript
     const submittedHash = crypto.createHash("sha256").update(guestToken).digest("hex");
     const submittedBuf = Buffer.from(submittedHash, "utf-8");
     const storedBuf = Buffer.from(intent.checkoutTokenHash, "utf-8");
     const isHashMatch = submittedBuf.length === storedBuf.length && crypto.timingSafeEqual(submittedBuf, storedBuf);
     if (!isHashMatch) return NextResponse.json({ ... }, { status: 403 });
     ```
  3. **HMAC, Expiry & Amount Binding**:
     `verifyCheckoutToken` validates the HMAC using `CHECKOUT_SECRET` (and `CHECKOUT_SECRET_PREVIOUS` during secret rotation). Line 241 validates intent expiry (`intent.expiresAt < new Date()`), and line 324 validates cart amount against `intent.grandTotalPaise`.
- **Verdict**: **VERIFIED RESOLVED (P2)**.

---

## 3. ADDITIONAL CRITICAL ARCHITECTURAL CHECKS

### 1. Durability of Unreconciled Captures during Stock Depletion
- **Audit Question**: Does an insufficient-stock captured payment create a durable unreconciled record even when order creation aborts?
- **Source Verification**:
  In `src/lib/neon.ts` (lines 1633–1669):
  When `stockUnavailable` is true:
  1. Inserts into `unreconciled_captures` with `reason: 'INSUFFICIENT_STOCK'`.
  2. Updates `webhook_events SET status = 'PROCESSED'`.
  3. Calls `await client.query("COMMIT")`!
  4. Returns `{ success: false, unreconciled: true }`.
  The transaction is committed, ensuring the capture record is permanently saved in the database before returning.

### 2. HTTP 200 Acknowledgement Safety
- **Audit Question**: Can a captured payment ever receive HTTP 200 acknowledgement without a durable order or durable reconciliation record?
- **Source Verification**:
  In `src/app/api/webhooks/razorpay/route.ts` and `src/lib/neon.ts`:
  - Every valid captured payment results in either:
    a) Order status updated to `PAID` with stock deducted.
    b) Order reconstructed from intent as `PAID` with stock deducted.
    c) A new row inserted into `unreconciled_captures` (`NO_INTENT`, `INSUFFICIENT_STOCK`, `DUPLICATE_PAYMENT_ID`, or `CURRENCY_MISMATCH`).
  - In all branches where an order cannot be created, an unreconciled record is committed before returning HTTP 200.

### 3. Duplicate Webhook Deliveries
- **Audit Question**: Can duplicate webhook deliveries create duplicate orders, stock deductions or financial recovery entries?
- **Source Verification**:
  - `pg_advisory_xact_lock(hashtext(gatewayOrderId))` serializes concurrent webhook deliveries for the same order.
  - Unique database constraints `uq_orders_gateway_order_id` and `uq_orders_gateway_payment_id` prevent duplicate row inserts at the database storage engine layer.
  - `uq_unreconciled_captures_payment_id` prevents duplicate ledger entries.
  - Re-delivery of a processed capture returns `{ alreadyProcessed: true }` without touching inventory.

### 4. Out-of-Order Failure Events
- **Audit Question**: Can an out-of-order failure event reverse a captured/paid order?
- **Source Verification**:
  In `src/lib/neon.ts` (line 1786):
  ```typescript
  if (!PAID_OR_FULFILLED_STATES.includes(order.status)) {
    await client.query(`UPDATE orders SET status = 'PAYMENT_FAILED' WHERE id = $1`, [order.id]);
  }
  ```
  If `order.status` is already `PAID`, `PROCESSING`, `PACKING`, `DISPATCHED`, or `DELIVERED`, a late-arriving `payment.failed` webhook is ignored.

---

## 4. INDEPENDENT VERIFICATION EXECUTION EVIDENCE

All four verification suites were executed independently during the audit.

### 1. TypeScript Strict Typecheck
```bash
$ npx tsc --noEmit
# Exit code: 0
# Stderr: (empty)
# Result: 0 errors
```

### 2. Real PostgreSQL 17.11 Multi-Connection Suite
Target Database: `postgresql://postgres:postgres@localhost:5432/partsly_test_db`
```bash
$ npx vitest run src/app/api/phase3-1-postgres-real.test.ts
 RUN  v5.0.5 C:/Users/ganen/OneDrive/Desktop/techbox

 ✓ src/app/api/phase3-1-postgres-real.test.ts (15 tests) 264ms
   ✓ Scenario 1: Concurrent payment ID submission across 2 independent connections enforces unique constraint
   ✓ Scenario 2: Concurrent captured webhooks on 2 connections serialize via advisory lock with idempotent completion
   ✓ Scenario 3: Duplicate webhook event delivery with same event_id is safely ignored (idempotent)
   ✓ Scenario 4: Out-of-order event (payment.failed arriving after PAID) does not overwrite PAID status
   ✓ Scenario 5: Mid-transaction insertion failure triggers complete rollback (no orphaned rows)
   ✓ Scenario 6: Insufficient stock triggers clean transaction rollback with no stock lost
   ✓ Scenario 7: Missing order with valid intent reconstructs order atomically with status PAID and stock deduction
   ✓ Scenario 8: Missing order with expired intent reconstructs if stock is available, or routes to unreconciled_captures if out of stock
   ✓ Scenario 9: Missing order with missing intent records into unreconciled_captures table without crashing
   ✓ Scenario 10: Concurrent recovery webhooks on 2 connections serialize via advisory lock (no duplicate order creation)
   ✓ Scenario 11: Unique index creation fails with explicit error when duplicate data exists (unswallowed migration failure)
   ✓ Scenario 12 (AUD-01): Concurrent capture inserts enforce unique payment_id and preserve RESOLVED status
   ✓ Scenario 13 (AUD-03): Database rejects negative stock and serializes concurrent deductions
   ✓ Scenario 14 (AUD-05): Webhook with currency mismatch routes to unreconciled_captures in PostgreSQL
   ✓ Scenario 15 (AUD-02): Complete intent snapshot reconstructs order items and deducts inventory accurately

 Test Files  1 passed (1)
      Tests  15 passed (15)
   Duration  2.49s
# Exit code: 0
```

### 3. Full Regression Test Suite
```bash
$ npm test
 RUN  v5.0.5 C:/Users/ganen/OneDrive/Desktop/techbox

 ✓ src/lib/neon.test.ts (9 tests)
 ✓ src/app/api/phase3-1-postgres-real.test.ts (15 tests)
 ✓ src/components/rex/InteractivePinoutVisualizer.test.tsx (2 tests)
 ✓ src/components/ProductStickyBuyBar.test.tsx (6 tests)
 ✓ src/components/ui/CopyChip.test.tsx (1 test)
 ✓ src/components/ui/HardwareLoader.test.tsx (4 tests)
 ✓ src/components/ui/FavoriteHeartButton.test.tsx (2 tests)
 ✓ src/components/catalog/MobileCatalogFilterDrawer.test.tsx (13 tests)
 ✓ src/lib/security.test.ts (11 tests)
 ✓ src/components/layout/MobileCategoryDrawer.test.tsx (11 tests)
 ✓ src/components/rex/RexFormattedMessage.test.tsx (3 tests)
 ✓ src/context/CartContext.test.tsx (9 tests)
 ✓ src/components/ui/RollingNumber.test.tsx (1 test)
 ✓ src/app/api/phase1-remediation.test.ts (11 tests)
 ✓ src/app/api/phase3-failclose.test.ts (11 tests)
 ✓ src/data/componentsCatalog.test.ts (11 tests)
 ✓ src/app/api/api-security.test.ts (19 tests)
 ✓ src/components/QuickViewModal.test.tsx (6 tests)
 ✓ src/app/api/phase2-adversarial.test.ts (9 tests)
 ✓ src/app/api/backend-production.test.ts (18 tests)
 ✓ src/app/api/phase3-guest-ownership.test.ts (5 tests)
 ✓ src/lib/search.test.ts (8 tests)
 ✓ src/app/api/phase3-webhook-resilience.test.ts (6 tests)
 ✓ src/app/api/orders/invoice.test.ts (5 tests)
 ✓ src/app/api/orders/cancel.test.ts (4 tests)
 ✓ src/app/api/auth/google-oauth-cart.test.ts (5 tests)
 ✓ src/lib/rexAiBrain.test.ts (18 tests)
 ✓ src/lib/rateLimit.test.ts (4 tests)
 ✓ src/app/api/assistant/rex/route.test.ts (5 tests)
 ✓ src/app/api/phase3-1-adversarial.test.ts (13 tests)
 ✓ src/app/api/phase3-postgres-integration.test.ts (3 tests)
 ✓ src/app/api/payments/razorpay-order.test.ts (2 tests)
 ✓ src/lib/money.test.ts (8 tests)
 ✓ src/lib/manufacturingCalculations.test.ts (6 tests)
 ✓ src/lib/quotes.test.ts (4 tests)
 ✓ src/app/api/user/addresses/addresses.test.ts (6 tests)
 ✓ src/lib/cloudStorage.test.ts (4 tests)

 Test Files  37 passed (37)
      Tests  278 passed (278)
   Duration  34.34s
# Exit code: 0
```

### 4. Next.js Production Build
```bash
$ npm run build
   ▲ Next.js 15.5.29
   - Environments: .env.local

   Creating an optimized production build ...
 ✓ Compiled successfully in 7.1s
   Linting and checking validity of types ...
   Collecting page data ...
   Generating static pages (0/44) ...
 ✓ Generating static pages (44/44)
   Finalizing page optimization ...
   Collecting build traces ...

Route (app)                                 Size  First Load JS
├ ○ /                                      12 kB         156 kB
├ ƒ /api/orders                            218 B         103 kB
├ ƒ /api/payments/razorpay-order           218 B         103 kB
├ ƒ /api/webhooks/razorpay                 218 B         103 kB
... (all 44 routes generated)
# Exit code: 0
```

---

## 5. FINAL AUDIT VERDICTS

### 1. Payment Safety Verdict: APPROVED
All gateway payments are verified through authenticated, fail-closed server-side verification. The intent engine binds price, currency, user/guest identity, and component snapshot cryptographically. Guest checkout requires both HMAC token verification and stored SHA-256 hash matching.

### 2. Database Integrity Verdict: APPROVED
Row locking order is deterministic across checkouts and recoveries (`ORDER BY id FOR UPDATE`). The PostgreSQL table-level constraint `chk_products_stock_non_negative` prevents negative stock under race conditions. Schema migrations include fail-hard pre-checks that halt if dirty data exists, preserving all evidence.

### 3. Merge Readiness Verdict: APPROVED FOR MERGE
The codebase on branch `fix/phase-3-1-payment-recovery` at commit `bbc4a93ee8f18dcac6c3442eef4b3997ad3f7e42` is structurally sound, rigorously tested, fully typechecked, and approved for merging into the release branch.

---

## 6. OPERATIONAL RECOMMENDATIONS FOR PRODUCTION RELEASE

1. **Production Schema Migration Pre-flight**:
   Before applying DDL migrations to the production Neon database, run an audit check:
   ```sql
   SELECT count(*) FROM products WHERE stock_quantity < 0;
   SELECT gateway_payment_id, count(*) FROM unreconciled_captures GROUP BY gateway_payment_id HAVING count(*) > 1;
   ```
   Both queries must return 0 rows.
2. **Operations Dashboard for `unreconciled_captures`**:
   Deploy an administrative dashboard or automated alert for rows created in `unreconciled_captures` (`INSUFFICIENT_STOCK`, `EXPIRED_INTENT_OUT_OF_STOCK`, `DUPLICATE_PAYMENT_ID`, `CURRENCY_MISMATCH`, `NO_INTENT`) to allow the customer support team to trigger refunds or manual fulfillments.
3. **Mandatory Safe Stop**:
   Auditing is complete. No merges, deployments, or credential modifications have been performed.
