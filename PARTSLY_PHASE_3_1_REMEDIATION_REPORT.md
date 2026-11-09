# PARTSLY PHASE 3.1 — PAYMENT RECOVERY & DATABASE RELIABILITY REMEDIATION REPORT

**Role**: Senior Payment-Security Engineer & PostgreSQL Architect  
**Target Branch**: `fix/phase-3-1-payment-recovery`  
**Base Commit**: `49ef649616bb8ca1da0a28229946cb0c3b6f309b`  
**Repository**: `ganenakarthik/techbox`  
**Verification Date**: 2026-11-09  

---

## 1. Executive Summary

This remediation completes the payment recovery, database reliability, and secret isolation requirements identified in the Phase 3 audit of Partsly. All modifications have been verified using a **real PostgreSQL 17.11 instance** with multi-connection concurrency, rigorous adversarial test vectors, and production Next.js builds.

### Key Milestones Achieved:
1. **P1 — Resilient Payment Recovery & Unreconciled Captures Ledger**: Implemented automatic order reconstruction from server-verified `order_intents` when client browsers disconnect, crash, or fail to call `/api/orders` post-capture. If safe reconstruction is not possible (insufficient warehouse inventory, missing intent, expired intent with stock depleted, amount mismatch, or duplicate payment ID), the capture is durably preserved in a new `unreconciled_captures` ledger for manual auditing and refunding, preventing lost funds or untracked payments.
2. **P1 — Real PostgreSQL 17.11 Multi-Connection Integration Suite**: Built and executed a 2-client concurrent test suite against an isolated PostgreSQL 17.11 database (`partsly_test_db`), verifying advisory lock serialization, partial unique constraints, transaction rollback integrity, and stock safety under race conditions.
3. **P1 — Strict Migration Error Handling**: Eliminated silent `.catch(() => {})` error swallowing on unique indexes (`uq_orders_gateway_payment_id` and `uq_orders_gateway_order_id`). Migration failures now surface explicitly without leaking connection strings or credentials.
4. **P1 — TypeScript Reference Cleanliness**: Corrected property references in `phase3-guest-ownership.test.ts` from `shippingFeeRupees` to `shippingRupees`, achieving 0 compilation errors across the entire codebase.
5. **P2 — Dedicated Checkout Signing Secret (`CHECKOUT_SECRET`)**: Decoupled guest/checkout token signing from `SESSION_SECRET`. Implemented `getCheckoutSecret()` with fail-closed behavior in production and seamless zero-downtime rotation via `CHECKOUT_SECRET_PREVIOUS`.

---

## 2. Technical Implementation Details

### 2.1 Captured Payment Recovery & `unreconciled_captures` Schema

#### Database Migration (`src/lib/neon.ts`):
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

#### State Machine & Recovery Logic (`executeWebhookOrderTransactionInDB` in [neon.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L1216-L1460)):
When a `payment.captured` or `order.paid` webhook arrives:
1. **Existing Order Flow**: If the order already exists in `orders`, it checks for status idempotency (`PAID`, `PROCESSING`, `DISPATCHED`, etc.) and amount matching before updating `orders.status = 'PAID'`.
2. **No Order Record Exists (Client Disconnect Recovery)**:
   - **Step A (Payment Reuse Check)**: Checks `SELECT id FROM orders WHERE gateway_payment_id = $1`. If already bound to another order, routes to `unreconciled_captures` (`reason: 'DUPLICATE_PAYMENT_ID'`).
   - **Step B (Intent Lookup)**: Acquires a row lock on `order_intents` via `FOR UPDATE`. If no intent exists, routes to `unreconciled_captures` (`reason: 'NO_INTENT'`).
   - **Step C (Amount Matching)**: Compares `params.grandTotalPaise` against `intent.grand_total_paise`. If mismatch detected, routes to `unreconciled_captures` (`reason: 'AMOUNT_MISMATCH'`).
   - **Step D (Warehouse Stock Verification)**: Checks real inventory in `products` for all intent items.
     - If stock is insufficient or depleted during intent expiration: routes to `unreconciled_captures` (`reason: 'INSUFFICIENT_STOCK'` or `'EXPIRED_INTENT_OUT_OF_STOCK'`).
   - **Step E (Atomic Order Reconstruction)**:
     - Atomically decrements `products.stock_quantity`.
     - Writes audit entries to `inventory_ledger` with `reference_type = 'ORDER_SALE'`.
     - Inserts the reconstructed order into `orders` with `status = 'PAID'`, `payment_method = 'ONLINE_PREPAID'`.
     - Inserts line items into relational `order_items`.
     - Updates `order_intents.status = 'PAID'`.
     - Commits the transaction and marks `webhook_events.status = 'PROCESSED'`.

---

### 2.2 Dedicated Checkout Signing Secret (`CHECKOUT_SECRET`)

Implemented in [auth.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/auth.ts#L166-L235):
- **Isolation**: Does NOT read or fall back to `SESSION_SECRET`.
- **Fail-Closed in Production**: If `CHECKOUT_SECRET` is unset or `< 32` characters in production, throws a fatal error immediately during startup/token generation and returns `false` during token verification.
- **Zero-Downtime Rotation Procedure**:
  - `verifyCheckoutToken` accepts tokens signed by either `CHECKOUT_SECRET` or `CHECKOUT_SECRET_PREVIOUS`.
  - **SOP**:
    1. Generate a new 32+ byte cryptographic secret: `openssl rand -hex 32`.
    2. Set `CHECKOUT_SECRET_PREVIOUS` to the current secret.
    3. Update `CHECKOUT_SECRET` to the newly generated secret.
    4. Wait 30 minutes (the maximum TTL of order intents and checkout tokens).
    5. Remove `CHECKOUT_SECRET_PREVIOUS` from environment configuration.

---

### 2.3 Migration Error Handling

In `ensureDatabaseSchema()` ([neon.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L291-L325)):
- Replaced silent `.catch(() => {})` blocks on `uq_orders_gateway_order_id` and `uq_orders_gateway_payment_id` with structured `try/catch` handlers.
- Fails fast and throws a sanitized descriptive error if existing duplicate records prevent index creation, prompting operators to run `src/scripts/reconcile-duplicate-orders.ts` before startup.

---

## 3. Real PostgreSQL Integration Test Results

Executed against **PostgreSQL 17.11** running on `localhost:5432/partsly_test_db` with `pg.Pool` utilizing two concurrent connections (`client1`, `client2`).

| Scenario | Test Description | Mechanism Tested | Result |
|---|---|---|---|
| **Scenario 1** | Concurrent Payment ID Submission | Partial Unique Index `uq_orders_gateway_payment_id` | **PASSED** (1 succeeded, 1 blocked with unique constraint violation) |
| **Scenario 2** | Concurrent Captured Webhooks | PostgreSQL Advisory Locks (`pg_advisory_xact_lock`) | **PASSED** (1 transition, 1 idempotent skip) |
| **Scenario 3** | Duplicate Event Delivery | Webhook Events Ledger (`status = 'PROCESSED'`) | **PASSED** (Zero duplicate mutations) |
| **Scenario 4** | Out-of-Order Events (`payment.failed` after `PAID`) | State Machine Terminal State Protection | **PASSED** (`PAID` preserved) |
| **Scenario 5** | Mid-Transaction Insertion Failure | Multi-statement Transaction Rollback | **PASSED** (Zero orphaned records) |
| **Scenario 6** | Stock Deduction Rollback | Warehouse Inventory Guard & Rollback | **PASSED** (Stock quantity preserved) |
| **Scenario 7** | Missing Order with Valid Intent | Automatic Order & Line Items Reconstruction | **PASSED** (Reconstructed with `PAID` & stock decremented) |
| **Scenario 8** | Missing Order with Expired Intent | Stock Availability Check on Expired TTL | **PASSED** (Routes to `unreconciled_captures` if out of stock) |
| **Scenario 9** | Missing Order with Missing Intent | Orphaned Gateway Capture Handling | **PASSED** (Saved to `unreconciled_captures` as `NO_INTENT`) |
| **Scenario 10** | Concurrent Recovery of Same Payment | Advisory Lock on Gateway Order Recovery | **PASSED** (Exactly 1 order created) |
| **Scenario 11** | Unique Index Enforcement & Migration Safety | Unswallowed Index Migration Error Handling | **PASSED** (Surfaces explicit error on duplicate records) |

---

## 4. Adversarial Test Suite Results

Test file: [phase3-1-adversarial.test.ts](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-1-adversarial.test.ts)

- `Adv-01`: Reconstructs order atomically when browser disconnects after capture — **PASSED**
- `Adv-02`: Idempotently ignores duplicate webhook capture delivered after order recovery — **PASSED**
- `Adv-03`: Expired intent recovers if stock is available; routes to unreconciled_captures if out of stock — **PASSED**
- `Adv-04`: Captures with missing order intent are recorded in unreconciled_captures without crashing — **PASSED**
- `Adv-05`: Captures with insufficient inventory route safely to unreconciled_captures — **PASSED**
- `Adv-06`: Payment ID reuse blocks second order and routes to unreconciled_captures — **PASSED**
- `Adv-07`: CHECKOUT_SECRET fails closed safely when missing or invalid without falling back to SESSION_SECRET — **PASSED**
- `Adv-08`: Supports zero-downtime secret rotation via CHECKOUT_SECRET_PREVIOUS — **PASSED**
- `Adv-09`: Rejects tampered guest checkout token using timing-safe comparison — **PASSED**

---

## 5. Build & Verification Matrix

| Verification Check | Tool / Command | Target / Scope | Status | Notes |
|---|---|---|---|---|
| **Type Check** | `npx tsc --noEmit` | Full Project | **PASS** | 0 errors |
| **Unit & Adversarial Tests** | `npm test` | 37 test files | **PASS** | **270/270 tests passing** |
| **PostgreSQL Integration** | `npx vitest run src/app/api/phase3-1-postgres-real.test.ts` | Real PostgreSQL 17.11 | **PASS** | **11/11 scenarios passing** |
| **Next.js Production Build** | `npm run build` | Next.js 15.5.29 | **PASS** | **44/44 routes compiled** |

---

## 6. Production Deployment Requirements

Before deploying branch `fix/phase-3-1-payment-recovery` to production, set the following environment variables:

| Variable | Description | Requirement |
|---|---|---|
| `CHECKOUT_SECRET` | Dedicated signing key for order intents and guest tokens | Must be at least 32 characters long (`openssl rand -hex 32`) |
| `CHECKOUT_SECRET_PREVIOUS` | Optional previous secret during zero-downtime rotation | Unset except during secret rotation window (30 min) |
| `RAZORPAY_WEBHOOK_SECRET` | Secret configured in Razorpay Webhooks dashboard | Must match Razorpay dashboard |

---

## 7. Mandatory STOP Notification

In accordance with strict safety instructions:
- **No changes have been pushed to remote branches or merged to `main`.**
- **No production database credentials or real payment endpoints were touched.**
- **All changes remain committed/staged on branch `fix/phase-3-1-payment-recovery`.**
- Standing by for stakeholder code review.
