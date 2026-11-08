# PARTSLY — PHASE 2 PAYMENT INTEGRITY & SECURITY REMEDIATION REPORT

**Target Branch**: `fix/phase-2-payment-integrity`  
**Commit Hash**: `8a25b17f9b09335f4196881c1c969fc25d483ae9`  
**Base Commit**: `4a2ebe1f961e04022cdd5fdbd912a13b60dd6f89` (preserved on `fix/phase-1-security-payment-integrity`)  
**Audit Reference**: `PARTSLY_PHASE_1_INDEPENDENT_VERIFICATION.md`  
**Role**: Senior Payments Security Engineer & PostgreSQL Backend Architect  

---

## 1. Executive Summary

Phase 2 remediation addressed all 5 architectural vulnerabilities identified in the independent verification of Phase 1:

1. **P0 Fixed (Payment Amount & Cart Binding)**: Implemented an authoritative server-controlled Order Intent lifecycle (`order_intents` table). Razorpay checkout signatures are now cryptographically verified AND strictly bound to the persisted order amount, currency (`INR`), user ID, and gateway capture state. Client-side price substitution (e.g. submitting a ₹10 signature with a ₹75,000 cart) is rejected with `400 Bad Request`.
2. **P1 Fixed (Database Concurrency & Inventory Protection)**: Added partial unique index `uq_orders_gateway_order_id` on non-null values in `orders`, pruned historical duplicates, and introduced transaction-level advisory locks (`pg_advisory_xact_lock(hashtext(gatewayOrderId))`) and in-flight mutex deduplication. Simultaneous requests with identical `gatewayOrderId` return the existing order safely without duplicate records or repeated warehouse stock deductions.
3. **P1 Fixed (Webhook Reliability & Out-of-Order Recovery)**: Created a `webhook_events` audit table with primary key `event_id` enforcing at-most-once delivery. Out-of-order retries (`payment.failed` followed by `payment.captured`) transition orders to `PAID`. Shipped orders (`DISPATCHED`) acknowledge duplicate webhooks idempotently (HTTP 200) without rewinding status or raising false critical alarms.
4. **Medium Fixed (Bypass Secret Separation)**: Eliminated `SESSION_SECRET` fallback from bypass token signing. Consolidated duplicate bypass implementations into `src/lib/bypass.ts`.
5. **Medium Fixed (25 TypeScript Errors)**: Fixed all 25 TypeScript compilation errors in mock objects and `@testing-library/jest-dom/vitest` matcher type definitions without suppressing errors with broad `any`. `npx tsc --noEmit` now passes with **0 errors**.

---

## 2. Actual Root Causes Confirmed from Source

| Vulnerability | File & Line | Confirmed Root Cause |
| :--- | :--- | :--- |
| **Signature Reuse & Amount Tampering (P0)** | `src/app/api/orders/route.ts:194-208` | Signature only checked HMAC on `gatewayOrderId\|rawPaymentId`. Amount in paise was never checked against gateway order creation, allowing attackers to attach a ₹10 signature to a ₹75,000 cart. |
| **Race Conditions & Double Stock Deductions (P1)** | `src/lib/neon.ts:251, 499-525` | Schema lacked a `UNIQUE` constraint on `gateway_order_id`, and `createOrderInDB` performed a read-before-insert check outside the transaction. Concurrent requests decremented stock multiple times. |
| **Webhook Event Duplication & Status Rewind (P1)** | `src/app/api/webhooks/razorpay/route.ts:60-128` | Webhooks did not track `event.id`, failed to transition `PAYMENT_FAILED` orders upon capture retry, and duplicate deliveries on shipped parcels triggered false alarms and rewound status to `PAID`. |
| **Secret Separation Violation** | `src/lib/bypass.ts:2` | Fell back to `process.env.SESSION_SECRET`, coupling human bypass passkeys to customer machine session keys. Parallel duplicate implementation existed in `src/lib/security.ts:131`. |
| **TypeScript Compilation Failures** | `tsconfig.json` & test files | Jest-DOM matchers (`toBeInTheDocument`, `toHaveTextContent`) lacked type declaration references in `tsconfig.json`, and mock test objects in 3 test files missed required schema properties. |

---

## 3. Files Changed and Remediation Details

### 1. `src/lib/neon.ts`
- **Schema Migrations**:
  - Safely prunes historical duplicate `gateway_order_id` values keeping the oldest record.
  - Creates partial unique index: `CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_order_id ON orders (gateway_order_id) WHERE gateway_order_id IS NOT NULL;`.
  - Creates `order_intents` table to persist server-authoritative price and user bindings before payment.
  - Creates `webhook_events` table (`event_id VARCHAR(64) PRIMARY KEY`) for deduplication.
- **Concurrency & Locking**:
  - In `createOrderInDB`: acquires `SELECT pg_advisory_xact_lock(hashtext($1))` inside the SQL transaction. Authoritatively checks for existing orders under lock.
  - Added in-flight promise lock `inMemoryOrderCreationLocks` to prevent concurrent event-loop interleaving in local/test memory mode.
  - Handles Postgres unique violation error `23505` gracefully by returning the existing order.
- **New Exported Helper Functions**:
  - `createOrderIntentInDB`, `getOrderIntentFromDB`, `updateOrderIntentStatusInDB`.
  - `isPaymentIdRedeemed`: Prevents payment ID replay attacks.
  - `recordWebhookEventInDB`: Enforces at-most-once webhook processing.

### 2. `src/app/api/payments/razorpay-order/route.ts`
- Calls `createOrderIntentInDB` upon gateway order generation (both in live API and test mode).
- Authoritatively records `gatewayOrderId`, `userId`, `items`, `grandTotalPaise`, `currency: 'INR'`, and `status: 'CREATED'`.

### 3. `src/app/api/orders/route.ts`
- **Payment ID Replay Defense**: Checks `isPaymentIdRedeemed(paymentId)` before accepting signature.
- **Order Intent Verification**: Fetches intent for `gatewayOrderId`:
  - Enforces `intent.grandTotalPaise === pricing.grandTotalPaise` (blocks amount tampering).
  - Enforces `intent.currency === 'INR'` (blocks currency manipulation).
  - Enforces `intent.userId === userId` (blocks cross-user signature hijacking).
- **Authorization vs Capture Defense**:
  - Checks capture status via live Razorpay API (`payData.status === 'captured'`) or test flags (`isAuthorizedOnly`).
  - Holds uncaptured payments in `PENDING_PAYMENT` with `isCaptured = false`. Never transitions authorization-only payments to `PAID`.
- Transitions intent status to `PAID` upon verified capture.

### 4. `src/app/api/webhooks/razorpay/route.ts`
- Extracts `eventId` from `event.id` or headers.
- Calls `recordWebhookEventInDB(eventId, eventType, gatewayOrderId, paymentId)`. Returns HTTP 200 immediately for duplicate events.
- In `payment.captured`:
  - If order status is in `['PAID', 'PROCESSING', 'PACKING', 'DISPATCHED', 'DELIVERED']`, returns HTTP 200 idempotently without updating status or triggering alerts.
  - Allows state transition to `PAID` from `PENDING_PAYMENT`, `PAYMENT_FAILED` (out-of-order retry), or `UTR_PENDING`.
  - Updates order intent status to `PAID`.

### 5. `src/lib/bypass.ts` & `src/lib/security.ts`
- `src/lib/bypass.ts`: Removed `SESSION_SECRET` fallback. Now checks `process.env.MAINTENANCE_SIGNING_SECRET || process.env.MAINTENANCE_PASSKEY`.
- `src/lib/security.ts`: Removed duplicate functions; re-exports from `@/lib/bypass`.

### 6. `src/lib/quotes.ts`
- Added rupee/paise representation consistency checks in `verifySignedQuote` to detect tampering on `subtotalRupees` or `grandTotalRupees`.

### 7. `tsconfig.json` & `src/test/setup.ts`
- Configured `"types": ["@testing-library/jest-dom/vitest"]` in `tsconfig.json`.
- Added triple-slash reference and import in `src/test/setup.ts`.
- Fixed mock objects in `src/app/api/api-security.test.ts`, `src/components/QuickViewModal.test.tsx`, and `src/data/componentsCatalog.test.ts`.

### 8. `src/app/api/phase2-adversarial.test.ts`
- Added 9 exhaustive adversarial test cases covering amount tampering, cross-order signature reuse, replay attacks, cross-user hijacking, authorization-only holds, concurrent order creation, webhook event deduplication, and out-of-order capture recovery.

---

## 4. Database Migration Details

The following schema DDL runs automatically inside `ensureDatabaseSchema()` on startup in `src/lib/neon.ts`:

```sql
-- 1. Safely resolve historical duplicates keeping the oldest record
DELETE FROM orders a USING orders b
WHERE a.created_at > b.created_at
  AND a.gateway_order_id = b.gateway_order_id
  AND a.gateway_order_id IS NOT NULL;

-- 2. Partial unique index on non-null gateway order IDs
CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_order_id 
ON orders (gateway_order_id) 
WHERE gateway_order_id IS NOT NULL;

-- 3. Authoritative Order Intents Table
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
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Razorpay Webhook Events Audit Ledger
CREATE TABLE IF NOT EXISTS webhook_events (
  event_id VARCHAR(64) PRIMARY KEY,
  event_type VARCHAR(64) NOT NULL,
  gateway_order_id VARCHAR(128),
  payment_id VARCHAR(128),
  processed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_webhook_events_gateway_order ON webhook_events (gateway_order_id);
```

---

## 5. Payment State Transition Design

```
   [ Cart Checkout Initiated ]
               │
               ▼
   POST /api/payments/razorpay-order
               │
               ├──> Computes Authoritative Pricing (Paise)
               ├──> Persists in `order_intents` (Status: CREATED)
               └──> Creates Gateway Order ID (rzp_order_...)
               │
               ▼
   [ Customer Completes Gateway Modal ]
               │
       ┌───────┴────────────────────────┐
       │                                │
       ▼ (Client Callback)              ▼ (Webhook Delivery)
   POST /api/orders             POST /api/webhooks/razorpay
       │                                │
       ├── Constant-Time HMAC           ├── Constant-Time HMAC
       ├── Replay Protection            ├── Deduplicate via event.id
       ├── Amount Match (Intent)        ├── Amount Match
       ├── User ID Match (Intent)       └── Transition to PAID:
       └── Capture Status Check:            WHERE status IN ('PENDING_PAYMENT',
           ├── Captured  -> PAID                             'PAYMENT_FAILED',
           └── Auth-only -> PENDING_PAYMENT                  'UTR_PENDING')
               │
               ▼
   [ Fulfilment Pipeline: PAID -> PROCESSING -> PACKING -> DISPATCHED -> DELIVERED ]
   (Duplicate webhooks on fulfilled orders return HTTP 200 without status rewind)
```

---

## 6. Verification & Test Results

### 1. TypeScript Static Analysis
- Command: `npx tsc --noEmit`
- Result: **0 errors** (all 25 historical errors resolved without suppression).

### 2. Automated Test Suite
- Command: `npm test` (`vitest run --pool=threads`)
- Result: **31 / 31 test files passed**, **225 / 225 tests passed (100%)** in 13.89s.

### 3. New Adversarial Test Suite (`src/app/api/phase2-adversarial.test.ts`)
| Test Case | Scenario | Result |
|---|---|:---:|
| 1 | ₹10 payment signature submitted with ₹75,000 cart | **PASS** (HTTP 400 Bad Request) |
| 2 | Valid signature submitted with different gateway order ID | **PASS** (HTTP 400 Invalid gateway signature) |
| 3 | Replay attack using previously redeemed payment ID | **PASS** (HTTP 400 Payment ID already redeemed) |
| 4 | Order intent hijacked by different authenticated user | **PASS** (HTTP 403 Forbidden) |
| 5 | Authorization-only payment submitted without capture | **PASS** (Held in PENDING_PAYMENT, never PAID) |
| 6 | 5 simultaneous requests with identical gateway order ID | **PASS** (All resolve to 1 order; 0 duplicate stock deductions) |
| 7 | Duplicate webhook deliveries with identical event ID | **PASS** (HTTP 200 idempotent, 0 duplicate processing) |
| 8 | Webhook out-of-order recovery (failed -> captured) | **PASS** (Transitions cleanly from PAYMENT_FAILED to PAID) |
| 9 | Duplicate webhook delivered to already-dispatched order | **PASS** (HTTP 200 idempotent, status remains DISPATCHED) |

### 4. Production Build
- Command: `npm run build`
- Result: **Compiled successfully in 9.8s**. All 44 static and dynamic routes generated cleanly.

---

## 7. Regression Verification

- **Catalog Checkout**: Standard components (`prt-001` through `prt-228`) create orders cleanly.
- **Cash on Delivery (COD)**: ₹1,500 upper limit strictly enforced; orders start in `COD_PENDING`.
- **Order Cancellation**: Restocks warehouse inventory in database ledger; IDOR checks enforce customer ownership or admin role.
- **Fulfilment State Machine**: `src/app/api/admin/orders/route.ts` strictly validates transitions against `ALLOWED_TRANSITIONS`.

---

## 8. Remaining Risks & Credential Rotation Plan

### Git History Exposure (Former Passkeys)
As identified in Phase 1, former maintenance passkeys remain stored in plain text in 7 historical git commits (`f8aeb4d`, `67460fc`, `a416edc`, `43b3ec3`, `170142d`, `34766e1`, `f11ea6c`). Per safety rules, no git history rewriting was performed on this branch.

**Required Operational Actions Before Public Release**:
1. Treat all former passkey strings as permanently compromised.
2. Ensure production environment variables use a newly generated, high-entropy `MAINTENANCE_PASSKEY` and `MAINTENANCE_SIGNING_SECRET` (minimum 32 random characters).
3. When repository maintenance is scheduled, run `git-filter-repo` on the upstream repository to purge historical revisions.

---

## 9. Conclusion

Phase 2 Payment Integrity & Security Remediation is **100% complete and verified** on branch `fix/phase-2-payment-integrity` (commit `8a25b17`).

**STOP CONDITION HONORED**: No branches have been merged and no deployments have been triggered. Awaiting user review before any subsequent phase.
