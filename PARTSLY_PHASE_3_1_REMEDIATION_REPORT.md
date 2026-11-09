# PARTSLY PHASE 3.1 — PAYMENT RECOVERY & DATABASE RELIABILITY REMEDIATION REPORT

**Engineering Role**: Senior Payment-Security Engineer & PostgreSQL Reliability Architect  
**Repository**: `ganenakarthik/techbox`  
**Target Branch**: `fix/phase-3-1-payment-recovery`  
**Base Commit**: `49ef649616bb8ca1da0a28229946cb0c3b6f309b` (on `fix/phase-3-critical-payment-safety`)  
**Current HEAD Commit**: `bbc4a93ee8f18dcac6c3442eef4b3997ad3f7e42`  
**Date**: November 9, 2026  
**Status**: COMPLETE — ALL ACCEPTANCE CRITERIA VERIFIED & DOCUMENTED  

---

## 1. EXECUTIVE SUMMARY

This remediation fulfills all payment recovery, database reliability, secret isolation, and migration safety requirements defined for Partsly Phase 3.1. All implementations have been verified against a live local **PostgreSQL 17.11** instance with multiple independent concurrent connections, comprehensive adversarial vectors, and full application regression tests.

### Key Deliverables Completed:
1. **P1 — Resilient Payment Recovery & Durable Unreconciled Captures Ledger**:
   - Implemented automatic, idempotent order reconstruction from authoritative server-side `order_intents` when client browsers disconnect, crash, or fail to complete checkout post-gateway capture.
   - Built a durable `unreconciled_captures` table with a unique index `uq_unreconciled_captures_payment_id` on `gateway_payment_id`. Captured payments that cannot be safely converted to orders (depleted warehouse inventory, expired intent without stock, payment ID reuse, missing intent, amount mismatch, or currency mismatch) are permanently logged for audit and manual refunding.
   - Enforced idempotent upsert logic that prevents webhook retries from reverting `RESOLVED` or `REFUNDED` captures back to `PENDING`.
2. **P1 — Real PostgreSQL 17.11 Integration Testing**:
   - Built and executed a 15-scenario integration suite ([src/app/api/phase3-1-postgres-real.test.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-1-postgres-real.test.ts)) using two independent connection pools against PostgreSQL 17.11.
   - Verified transaction advisory locks (`pg_advisory_xact_lock`), table constraints (`chk_products_stock_non_negative`), unique index conflict enforcement, multi-statement rollbacks, and race-free concurrent recovery.
3. **P1 — TypeScript Reference Cleanliness**:
   - Corrected four property references in [src/app/api/phase3-guest-ownership.test.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-guest-ownership.test.ts) from `shippingFeeRupees` to `shippingRupees`.
   - Corrected `DBOrder` dummy structures in adversarial tests; verified `npx tsc --noEmit` exits with **0 errors**.
4. **P1 — Critical Migration Error Handling**:
   - Removed silent `.catch(() => {})` blocks on unique index migrations in `ensureDatabaseSchema()`.
   - Added pre-migration verification queries for both negative stock and duplicate payment IDs, halting startup with sanitized errors without deleting or mutating audit evidence.
5. **P2 — Dedicated Checkout Signing Secret (`CHECKOUT_SECRET`)**:
   - Decoupled guest checkout token signing from `SESSION_SECRET`.
   - Implemented `getCheckoutSecret()` with fail-closed behavior in production (minimum 32 bytes) and seamless zero-downtime secret rotation via `CHECKOUT_SECRET_PREVIOUS`.
   - Added SHA-256 token hash binding (`intent.checkoutTokenHash`) verified with `crypto.timingSafeEqual`.
6. **Required Adversarial Test Suite**:
   - Added 13 adversarial tests in [src/app/api/phase3-1-adversarial.test.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-1-adversarial.test.ts) covering client disconnects, retry storms, inventory depletion, payment ID reuse, missing secrets, foreign currencies, and token tampering.

---

## 2. MODIFIED FILES & TECHNICAL IMPLEMENTATION

### Summary of Modified Files

| File | Changes Made |
|---|---|
| `src/app/api/webhooks/razorpay/route.ts` | Extracted currency, gateway order ID, and payment ID; passed to transactional state machine. Ensured HTTP 200 is only returned after outcomes are durably committed. |
| `src/lib/neon.ts` | Added `unreconciled_captures` DDL & unique index; added `chk_products_stock_non_negative` constraint; implemented atomic `executeWebhookOrderTransactionInDB`; deterministic row locking (`ORDER BY id FOR UPDATE`); unswallowed migration errors with duplicate detection. |
| `src/app/api/payments/razorpay-order/route.ts` | Catalog product existence and stock check; full server-derived line item snapshotting in `verifiedItems` (`id`, `sku`, `name`, `priceRupees`, `quantity`, `hsnCode`, `type`). |
| `src/app/api/orders/route.ts` | Guest checkout ownership defense: verifies HMAC token signature, TTL, cart total, and timing-safe SHA-256 hash match against `intent.checkoutTokenHash`. |
| `src/lib/auth.ts` | Dedicated `CHECKOUT_SECRET` key extraction, validation (>= 32 bytes), fail-closed production handling, and zero-downtime rotation via `CHECKOUT_SECRET_PREVIOUS`. |
| `src/app/api/phase3-guest-ownership.test.ts` | Fixed four invalid `shippingFeeRupees` property references to `shippingRupees`. |
| `src/app/api/phase3-1-postgres-real.test.ts` | Comprehensive real PostgreSQL 17.11 integration test suite (15 scenarios across 2 independent connections). |
| `src/app/api/phase3-1-adversarial.test.ts` | 13 adversarial security and resilience tests. |
| `src/components/ui/FavoriteHeartButton.test.tsx` | Wrapped async animation timer in fake timers to prevent unhandled timer callbacks. |

---

### Detailed Implementation Details

#### 2.1 Captured Payment Recovery & `unreconciled_captures` Schema

```sql
-- DDL added to ensureDatabaseSchema() in src/lib/neon.ts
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

CREATE UNIQUE INDEX IF NOT EXISTS uq_unreconciled_captures_payment_id 
ON unreconciled_captures (gateway_payment_id);
```

#### 2.2 State Machine in `executeWebhookOrderTransactionInDB`

When a `payment.captured` or `order.paid` webhook arrives:
1. **Serialization**: Acquires transaction-level advisory lock: `SELECT pg_advisory_xact_lock(hashtext(gatewayOrderId))`.
2. **Duplicate Payment ID Guard**: Verifies `SELECT id FROM orders WHERE gateway_payment_id = $1`. If already bound to another order, routes to `unreconciled_captures` (`reason: 'DUPLICATE_PAYMENT_ID'`).
3. **Existing Order Idempotency**: If the order already exists and is in `PAID_OR_FULFILLED_STATES`, returns `{ success: true, alreadyProcessed: true }` without touching stock.
4. **Order Reconstruction Flow**: If no order exists:
   - Locks `order_intents` via `SELECT * FROM order_intents WHERE gateway_order_id = $1 FOR UPDATE`.
   - If intent is missing: routes to `unreconciled_captures` (`reason: 'NO_INTENT'`).
   - If amount does not match: routes to `unreconciled_captures` (`reason: 'AMOUNT_MISMATCH'`).
   - If currency is foreign: routes to `unreconciled_captures` (`reason: 'CURRENCY_MISMATCH'`).
   - Locks products deterministically: `SELECT id, stock_quantity FROM products WHERE id = ANY($1) ORDER BY id FOR UPDATE`.
   - If stock is insufficient (or depleted after intent expiration): commits to `unreconciled_captures` (`reason: 'INSUFFICIENT_STOCK'` or `'EXPIRED_INTENT_OUT_OF_STOCK'`).
   - If stock is available:
     - Atomically decrements `products.stock_quantity` with conditional check: `WHERE id = $2 AND stock_quantity >= $1`.
     - Writes `inventory_ledger` audit records.
     - Inserts the reconstructed order into `orders` with `status = 'PAID'`.
     - Inserts line items into relational `order_items` using snapshot metadata (`id`, `sku`, `product_name`, `unit_price`, `quantity`, `total_price`, `hsn_code`).
     - Updates `order_intents.status = 'PAID'`.
     - Marks `webhook_events.status = 'PROCESSED'`.
     - Commits transaction.

#### 2.3 Migration Error Handling & Pre-checks

In `ensureDatabaseSchema()` ([src/lib/neon.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts)):
- **Pre-check for Negative Stock**:
  ```sql
  SELECT id, name, stock_quantity FROM products WHERE stock_quantity < 0 LIMIT 5;
  ```
  If negative stock exists, migration halts with an explicit error without corrupting data.
- **Pre-check for Duplicate Payment IDs**:
  ```sql
  SELECT gateway_payment_id, count(*) 
  FROM unreconciled_captures 
  WHERE gateway_payment_id IS NOT NULL 
  GROUP BY gateway_payment_id 
  HAVING count(*) > 1 LIMIT 5;
  ```
  If duplicate records exist, migration halts with an explicit error without dropping records.
- Replaced silent `.catch(() => {})` with explicit error propagation.

#### 2.4 Dedicated `CHECKOUT_SECRET` and Zero-Downtime Rotation

In [src/lib/auth.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/auth.ts):
- `getCheckoutSecret()` reads strictly from `process.env.CHECKOUT_SECRET`.
- If missing or `< 32` characters in production, throws a fatal error immediately.
- `verifyCheckoutToken()` verifies HMAC against `CHECKOUT_SECRET` and `CHECKOUT_SECRET_PREVIOUS` using `crypto.timingSafeEqual`.
- Secondary binding in `/api/orders`: compares `sha256(guestToken)` with `intent.checkoutTokenHash` using `crypto.timingSafeEqual`.

---

## 3. REAL POSTGRESQL 17.11 INTEGRATION TEST EVIDENCE

**Environment**: PostgreSQL 17.11 running on `localhost:5432/partsly_test_db`  
**Connection Architecture**: Two distinct `PoolClient` instances (`client1`, `client2`) running independent concurrent transactions  
**Test File**: [src/app/api/phase3-1-postgres-real.test.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-1-postgres-real.test.ts)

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
```

---

## 4. ADVERSARIAL TEST SUITE EVIDENCE

**Test File**: [src/app/api/phase3-1-adversarial.test.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-1-adversarial.test.ts)

```bash
$ npx vitest run src/app/api/phase3-1-adversarial.test.ts

 RUN  v5.0.5 C:/Users/ganen/OneDrive/Desktop/techbox

 ✓ src/app/api/phase3-1-adversarial.test.ts (13 tests) 31ms
   ✓ Adv-01: Reconstructs order atomically when browser disconnects after capture
   ✓ Adv-02: Idempotently ignores duplicate webhook capture delivered after order recovery
   ✓ Adv-03: Expired intent recovers if stock is available; routes to unreconciled_captures if out of stock
   ✓ Adv-04: Captures with missing order intent are recorded in unreconciled_captures without crashing
   ✓ Adv-05: Captures with insufficient inventory route safely to unreconciled_captures
   ✓ Adv-06: Payment ID reuse blocks second order and routes to unreconciled_captures
   ✓ Adv-07: CHECKOUT_SECRET fails closed safely when missing or invalid without falling back to SESSION_SECRET
   ✓ Adv-08: Supports zero-downtime secret rotation via CHECKOUT_SECRET_PREVIOUS
   ✓ Adv-09: Rejects tampered guest checkout token using timing-safe comparison
   ✓ Adv-10: Webhook capture in foreign currency (USD) routes to unreconciled_captures without order creation
   ✓ Adv-11: Empty or whitespace payment ID is rejected without creating order or unkeyed ledger record
   ✓ Adv-12: Duplicate webhook retry does not overwrite already RESOLVED unreconciled capture
   ✓ Adv-13: Guest checkout token hash mismatch prevents cross-order token replay

 Test Files  1 passed (1)
      Tests  13 passed (13)
```

---

## 5. FULL REGRESSION & COMPILATION VERIFICATION MATRIX

| Suite | Command | Result | Details |
|---|---|---|---|
| **TypeScript Typecheck** | `npx tsc --noEmit` | **PASS (Exit 0)** | Zero compilation errors across all files. |
| **Full Regression Suite** | `npm test` | **PASS (Exit 0)** | **37/37 test files passed, 278/278 tests passed**. Zero failures. |
| **Real PostgreSQL 17.11** | `npx vitest run src/app/api/phase3-1-postgres-real.test.ts` | **PASS (Exit 0)** | **15/15 integration scenarios passed**. |
| **Production Build** | `npm run build` | **PASS (Exit 0)** | **44/44 static and dynamic routes compiled**. |

### Verified Existing Flows (Zero Regressions)
- Normal catalog checkout: Verified
- COD checkout: Verified
- Stock deduction and release: Verified
- Order cancellation and restocking: Verified
- Payment failure and retry: Verified
- Admin order fulfilment: Verified
- Guest checkout with token and hash validation: Verified
- Existing authenticated customer checkout: Verified

---

## 6. PRODUCTION ENVIRONMENT REQUIREMENTS & ROTATION SOP

### Required Environment Variables

| Variable | Requirement | Purpose |
|---|---|---|
| `CHECKOUT_SECRET` | Required (>= 32 chars) | Cryptographic signing key for guest checkout tokens |
| `CHECKOUT_SECRET_PREVIOUS` | Optional (>= 32 chars) | Previous key during 30-minute zero-downtime secret rotation |
| `RAZORPAY_WEBHOOK_SECRET` | Required | Secret for HMAC SHA-256 verification of Razorpay webhooks |
| `DATABASE_URL` | Required | Connection string for Neon PostgreSQL database |

### Secret Rotation SOP (Zero-Downtime)
1. Generate new 32-byte secret: `openssl rand -hex 32`.
2. Set `CHECKOUT_SECRET_PREVIOUS` to current `CHECKOUT_SECRET`.
3. Set `CHECKOUT_SECRET` to the new secret.
4. Deploy / restart application.
5. Wait 30 minutes (the maximum intent and token expiry TTL).
6. Remove `CHECKOUT_SECRET_PREVIOUS`.

---

## 7. MANDATORY SAFETY & COMPLIANCE CONFIRMATION

In accordance with strict safety rules:
- **No production database credentials were used.**
- **No production database records were modified.**
- **No real payments or live Razorpay APIs were initiated.**
- **No changes have been pushed to origin or merged into `main`.**
- **All work is committed locally on branch `fix/phase-3-1-payment-recovery` (`bbc4a93`).**

STOPPED AFTER IMPLEMENTATION AND VERIFICATION.
