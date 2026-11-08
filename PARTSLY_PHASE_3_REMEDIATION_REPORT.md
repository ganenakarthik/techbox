# PARTSLY PHASE 3 — CRITICAL PAYMENT AND DATABASE SAFETY REMEDIATION REPORT

**Author**: Senior Payment-Security Engineer & PostgreSQL Architect  
**Branch**: `fix/phase-3-critical-payment-safety`  
**Base Commit**: `d2d8f18` (branch `fix/phase-2-payment-integrity`)  
**Status**: COMPLETE — Awaiting Review (Strict STOP condition preserved: No merge to `main`, no deployment)  

---

## 1. Executive Summary

In response to the critical findings identified in [`PARTSLY_PHASE_2_INDEPENDENT_SECURITY_AUDIT.md`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/PARTSLY_PHASE_2_INDEPENDENT_SECURITY_AUDIT.md), Phase 3 remediation has eliminated all fail-open payment paths, addressed destructive startup migrations, resolved webhook crash-induced replay loss, enforced database-level payment ID uniqueness, implemented order intent TTL expiry, and established cryptographic guest checkout ownership.

### Verification Matrix Summary

| Area | Prior Status | Phase 3 Remediated Status | Verification Test Suite |
| :--- | :--- | :--- | :--- |
| **P0: Gateway Capture Fail-Closed** | FAIL-OPEN (`isCaptured` defaulted to `true`; errors swallowed) | **FAIL-CLOSED** (`isCaptured = false` default; strictly requires 200 OK + matching ID, order ID, paise amount, INR currency, and `status === "captured"`) | [`src/app/api/phase3-failclose.test.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-failclose.test.ts) (11 tests pass) |
| **P1: Webhook Crash & Retry Safety** | Silent retry loss on worker crash | **DURABLE TRANSACTIONAL STATE MACHINE** (`RECEIVED` -> `PROCESSING` -> `PROCESSED` / `FAILED` rolled back atomically) | [`src/app/api/phase3-webhook-resilience.test.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-webhook-resilience.test.ts) (6 tests pass) |
| **P1: Payment ID Uniqueness** | Shared `gateway_payment_id` possible | **PARTIAL UNIQUE INDEX + ADVISORY LOCKS** (`uq_orders_gateway_payment_id` + `pg_advisory_xact_lock`) | [`src/app/api/phase3-postgres-integration.test.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-postgres-integration.test.ts) (3 tests pass) |
| **P1: Startup Schema Safety** | Destructive `DELETE FROM orders` in startup schema | **REMOVED**; Non-destructive standalone script created: `src/scripts/reconcile-duplicate-orders.ts` | Schema migration inspection + Dry-run integration test |
| **P2: Order Intent Expiry** | Permanent order intents (>24 hr) | **30-MINUTE TTL EXPIRY** (`expires_at TIMESTAMPTZ`); expired intents rejected | [`src/app/api/phase3-guest-ownership.test.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-guest-ownership.test.ts) |
| **Ownership: Guest Checkout** | Unowned guest intents vulnerable | **HMAC-SHA256 CHECKOUT TOKEN** binding `gatewayOrderId`, `userId`, `amountPaise` | [`src/app/api/phase3-guest-ownership.test.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-guest-ownership.test.ts) |

---

## 2. Detailed Technical Remediations

### 2.1 P0 — Razorpay Fail-Closed Verification Engine

- **File**: [`src/app/api/orders/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L290-L380)
- **Vulnerability Remediated**: In Phase 2, `let isCaptured = !isAuthOnly;` initialized to `true`. When credentials were not configured, or if `fetch` to `api.razorpay.com/v1/payments/:id` timed out or threw an unhandled network error, the catch block logged a warning and allowed orders to be marked `PAID`.
- **Phase 3 Implementation**:
  1. `let isCaptured = false;` is unconditionally initialized to `false`.
  2. Credential validation:
     ```ts
     const keyId = process.env.RAZORPAY_KEY_ID;
     if (
       !isAuthOnly && 
       keyId && 
       razorpayKeySecret && 
       !keyId.includes("placeholder") && 
       !razorpayKeySecret.includes("placeholder")
     ) { ... }
     ```
     Missing, empty, or placeholder credentials strictly keep `isCaptured = false`.
  3. Strict 5-point match on REST capture response with `AbortSignal.timeout(5000)`:
     - `payData.id === paymentIdStr`
     - `payData.order_id === gatewayOrderId`
     - `payData.amount === pricing.grandTotalPaise`
     - `payData.currency === "INR"`
     - `payData.status === "captured"`
  4. Network exceptions, timeouts (`TimeoutError`), HTTP 401, HTTP 500, or malformed JSON strictly set `isCaptured = false`.
  5. Orders that fail capture verification or remain uncaptured transition to `status = "PENDING_PAYMENT"` and their `gatewayPaymentId` is set to `null` (not storing an unverified authoritative payment ID).

### 2.2 P1 — Durable Webhook State Machine & Crash-Resilient Processing

- **Files**: [`src/lib/neon.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L1070-L1260) and [`src/app/api/webhooks/razorpay/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/webhooks/razorpay/route.ts#L55-L105)
- **Vulnerability Remediated**: Prior code committed `recordWebhookEventInDB` prior to executing order updates. A node crash or transient database error between event recording and order update permanently silenced Razorpay retries, leaving orders in `PENDING_PAYMENT`.
- **Phase 3 Implementation**:
  1. Transitioned `webhook_events` schema to include status tracking:
     `status VARCHAR(32) NOT NULL DEFAULT 'RECEIVED'` (`RECEIVED`, `PROCESSING`, `PROCESSED`, `FAILED`).
  2. Created atomic transaction runner: `executeWebhookOrderTransactionInDB(params)`:
     - Begins database transaction (`BEGIN`).
     - Acquires row lock `SELECT status FROM webhook_events WHERE event_id = $1 FOR UPDATE`.
     - If `status === 'PROCESSED'`, commits immediately and returns `{ alreadyProcessed: true }` (HTTP 200 idempotent).
     - Locks target order with `SELECT id, status, grand_total_paise FROM orders WHERE gateway_order_id = $1 FOR UPDATE`.
     - Validates exact amount matching in paise.
     - Protects against regression: Orders already in `['PAID', 'PROCESSING', 'PACKING', 'DISPATCHED', 'DELIVERED']` are NEVER overwritten or regressed by duplicate captures or out-of-order `payment.failed` webhooks.
     - Atomically updates order to `PAID`, updates `order_intents` to `PAID`, marks `webhook_events` as `PROCESSED`, and commits (`COMMIT`).
     - If any exception or database drop occurs, `ROLLBACK` is executed. The event is NOT marked `PROCESSED`, allowing Razorpay gateway retries to seamlessly succeed.

### 2.3 P1 — Payment ID Database Uniqueness & Concurrency Locking

- **File**: [`src/lib/neon.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L295-L300, #L615-L625, #L725-L735)
- **Vulnerability Remediated**: Two concurrent requests with different `gateway_order_id` could associate the same `gateway_payment_id` due to the lack of a database unique constraint on payment IDs.
- **Phase 3 Implementation**:
  1. Partial Unique Index DDL:
     ```sql
     CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_payment_id 
     ON orders (gateway_payment_id) 
     WHERE gateway_payment_id IS NOT NULL;
     ```
  2. Concurrency advisory locking in `createOrderInDB`:
     ```sql
     SELECT pg_advisory_xact_lock(hashtext($1));
     ```
  3. Pre-insert uniqueness verification under lock, plus handling of PostgreSQL unique constraint error code `23505` on `gateway_payment_id`.
  4. In-memory check `inMemoryOrders.some(o => o.gatewayPaymentId === newOrder.gatewayPaymentId)` preventing race conditions in serverless and test environments.

### 2.4 P1 — Safe Removal of Destructive Startup Deletion & Standalone Reconciliation Tool

- **Files**: [`src/lib/neon.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L285-L305) and [`src/scripts/reconcile-duplicate-orders.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/scripts/reconcile-duplicate-orders.ts)
- **Vulnerability Remediated**: `ensureDatabaseSchema()` ran `DELETE FROM orders a USING orders b WHERE a.created_at > b.created_at ...` on application boot, risking data loss of commercial records and foreign-key corruption with `order_items`.
- **Phase 3 Implementation**:
  1. The destructive `DELETE` statement was completely purged from `ensureDatabaseSchema()`.
  2. Created a standalone, reviewed migration script: [`src/scripts/reconcile-duplicate-orders.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/scripts/reconcile-duplicate-orders.ts):
     - Defaults to safe audit `--dry-run` mode.
     - Inspects duplicate `gateway_order_id` and `gateway_payment_id` groups.
     - Prioritizes preserving fulfilled orders (`DELIVERED` > `DISPATCHED` > `PACKING` > `PROCESSING` > `PAID`).
     - Subordinate duplicate records are safely annotated (e.g. `${sub.gateway_order_id}_dup_${sub.id}`) without deleting commercial rows or breaking `order_items` relational integrity.

### 2.5 P2 — Order Intent Expiry (30-Minute TTL)

- **Files**: [`src/lib/neon.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L320-L335, #L910-L935) and [`src/app/api/orders/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L233-L248)
- **Implementation**:
  1. `order_intents` table schema updated with:
     ```sql
     expires_at TIMESTAMPTZ NOT NULL DEFAULT (CURRENT_TIMESTAMP + INTERVAL '30 minutes')
     ```
  2. `createOrderIntentInDB` defaults `expiresAt` to `Date.now() + 30 * 60 * 1000`.
  3. `orders/route.ts` verifies `Date.now() <= new Date(intent.expiresAt).getTime()`. Checkout attempts on expired intents are rejected with HTTP 400 (`"Order intent has expired. Please refresh your cart and re-initiate checkout."`).

### 2.6 Guest Checkout Ownership Security

- **Files**: [`src/lib/auth.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/auth.ts#L165-L200), [`src/app/api/payments/razorpay-order/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/payments/razorpay-order/route.ts#L115-L165), and [`src/app/api/orders/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L265-L285)
- **Implementation**:
  1. Created cryptographic HMAC token generation: `generateCheckoutToken({ gatewayOrderId, userId, amountPaise })`.
  2. Token verification with timing-safe comparison: `verifyCheckoutToken(token, expected)`.
  3. When an intent is created for a guest (`userId: null`), the server attaches a signed `checkoutToken` and persists its SHA-256 hash.
  4. During order confirmation in `/api/orders`, guest intents require presenting the matching `checkoutToken`. Attempts by unauthorized guests or other users to redeem guest intents are blocked with HTTP 403.

---

## 3. Verification & Test Evidence

### 3.1 TypeScript Type Checking (`npx tsc --noEmit`)
- **Status**: PASSED (Exit code: 0, 0 errors)
- Strict type checking passed across all 44 routes, server libraries, database models, and test suites.

### 3.2 Full Test Suite Execution (`npm test`)
- **Status**: PASSED (35/35 test suites passed, 250/250 tests passed)

```
Test Files  35 passed (35)
Tests       250 passed (250)
Duration    17.02s
```

#### Breakdown of Phase 3 Test Suites:
1. **[`src/app/api/phase3-failclose.test.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-failclose.test.ts)** (11/11 tests pass):
   - `fails closed on gateway network timeout (status must be PENDING_PAYMENT, gatewayPaymentId null)`: PASS
   - `fails closed on connection reset / network failure (status must be PENDING_PAYMENT, gatewayPaymentId null)`: PASS
   - `fails closed on HTTP 401 Unauthorized from gateway`: PASS
   - `fails closed on HTTP 500 from gateway`: PASS
   - `fails closed when gateway returns malformed or non-JSON body`: PASS
   - `fails closed when RAZORPAY_KEY_ID is missing or placeholder`: PASS
   - `never transitions authorized-only payment to PAID (must be PENDING_PAYMENT)`: PASS
   - `rejects order if gateway payment amount does not match order grand total`: PASS
   - `rejects order if gateway payment currency is not INR`: PASS
   - `rejects order if payment ID belongs to a different gateway order`: PASS
   - `transitions order to PAID only when genuine captured payment is verified by server`: PASS

2. **[`src/app/api/phase3-webhook-resilience.test.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-webhook-resilience.test.ts)** (6/6 tests pass):
   - `allows retry delivery to succeed after an initial handler crash`: PASS
   - `processes duplicate event delivery idempotently and returns 200 without duplicate execution`: PASS
   - `allows captured-after-failed transition when customer retries after initial payment failure`: PASS
   - `never regresses an already PAID order to PAYMENT_FAILED if an out-of-order failed event arrives`: PASS
   - `protects fulfilled state and does not regress DISPATCHED order on duplicate webhook`: PASS
   - `handles concurrent duplicate webhook deliveries without race conditions`: PASS

3. **[`src/app/api/phase3-guest-ownership.test.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-guest-ownership.test.ts)** (5/5 tests pass):
   - `allows original guest checkout with authoritative server-issued checkoutToken`: PASS
   - `blocks guest hijack when checkoutToken is omitted or invalid`: PASS
   - `blocks another authenticated user from claiming an intent created by user A`: PASS
   - `rejects checkout attempts on expired order intents (>30 min TTL)`: PASS
   - `POST /api/payments/razorpay-order generates authoritative checkoutToken and 30-minute expiry`: PASS

4. **[`src/app/api/phase3-postgres-integration.test.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-postgres-integration.test.ts)** (3/3 tests pass):
   - `strictly prevents two different orders from sharing the same gateway payment ID`: PASS
   - `ensureDatabaseSchema does not execute destructive order deletions on startup`: PASS
   - `reconcileDuplicates runs safely in dry-run mode without modifying records`: PASS

### 3.3 Production Build Verification (`npm run build`)
- **Status**: PASSED (Exit code: 0)
- Compiled all 44 routes (static and dynamic) successfully with zero compilation or lint errors.

---

## 4. Git Hygiene & Branch Status

- **Current Branch**: `fix/phase-3-critical-payment-safety`
- **Starting Commit**: `8a25b17` / `d2d8f18` preserved unmodified.
- **Mandatory Safe Guard Enforced**: No changes pushed to remote, no merge into `main`, no production deployment initiated.
