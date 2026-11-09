# PARTSLY — PHASE 3 INDEPENDENT SECURITY & RELIABILITY VERIFICATION REPORT

**Auditor**: Senior Payment-Security Engineer & PostgreSQL Reliability Auditor  
**Date of Audit**: 2026-11-08  
**Audit Target Branch**: `fix/phase-3-critical-payment-safety`  
**Inspected HEAD Commit SHA**: `49ef649616bb8ca1da0a28229946cb0c3b6f309b`  
**Base Commit**: `8a25b1795e9d796c9a3b90c7710e46cdef3b1e3d` (`fix/phase-2-payment-integrity`)  
**Audit Mode**: STRICT READ-ONLY AUDIT (No application code modified, no branches merged, no push, no deployment)  

---

## 1. Executive Summary & Verdict

### Final Verdict: **CONDITIONAL — FIX REQUIRED**

While the core P0 fail-open gateway vulnerability has been successfully remediated and the application passes Next.js production builds (44/44 routes) and unit test execution (35/35 test suites, 250/250 tests pass), this independent audit identified three findings requiring resolution before merging into production:

1. **[P1 — Test Build Breakage]**: `npx tsc --noEmit` fails with 4 TypeScript errors in `src/app/api/phase3-guest-ownership.test.ts` (lines 124, 165, 214, 266) due to referencing `shippingFeeRupees` instead of `shippingRupees` on `PricingBreakdown`.
2. **[P1 — Real PostgreSQL Concurrency Unverified]**: The repository environment is not configured with a live PostgreSQL / Neon test database connection (`DATABASE_URL` is empty). All database tests executed against the in-memory fallback. As dictated by audit rules, real PostgreSQL concurrency must be marked **NOT VERIFIED**.
3. **[P1 — Webhook Post-Expiry Unlinked Capture]**: If a customer completes Razorpay payment after the 30-minute order intent expires, or when the client browser disconnects before calling `POST /api/orders`, the Razorpay webhook acknowledges the event as `PROCESSED` without creating an order or escalating to a manual-review / unlinked capture reconciliation queue.

---

## 2. Comprehensive Requirement Verification Matrix

| Section | Requirement | Status | Severity | Evidence / Notes |
| :--- | :--- | :--- | :--- | :--- |
| **1.1** | `isCaptured` initialized to false | **PASS** | P0 | `src/app/api/orders/route.ts:313`: `let isCaptured = false;` |
| **1.2** | Missing / placeholder credentials cannot produce `PAID` | **PASS** | P0 | `src/app/api/orders/route.ts:322-329`: Guard requires non-placeholder `RAZORPAY_KEY_ID` and secret. |
| **1.3** | Network errors, timeouts, 401, 500, malformed JSON fail closed | **PASS** | P0 | `src/app/api/orders/route.ts:334-387`: `AbortSignal.timeout(5000)`, `try/catch`, status strictly falls back to `PENDING_PAYMENT`. |
| **1.4** | 5-point gateway capture match (ID, order ID, paise, currency, status) | **PASS** | P0 | `src/app/api/orders/route.ts:346-368`: Verified against server-recalculated paise and intent. |
| **1.5** | Payment bound to authoritative order intent | **PASS** | P0 | `src/app/api/orders/route.ts:288-308`: Price tampering check and currency check against stored intent. |
| **1.6** | User ownership and guest token ownership enforcement | **PASS** | P0 | `src/app/api/orders/route.ts:251-286`: Rejects mismatched user accounts (403) and invalid guest tokens (403). |
| **1.7** | Replay protection on `gateway_payment_id` | **PASS** | P0 | `src/app/api/orders/route.ts:222` & `src/lib/neon.ts:615`: Advisory locks + pre-insert uniqueness + partial unique index. |
| **2.1** | Webhook raw body HMAC-SHA256 signature check | **PASS** | P1 | `src/app/api/webhooks/razorpay/route.ts:10-45`: Uses `req.text()`, `Buffer.from`, and `crypto.timingSafeEqual`. |
| **2.2** | Atomic webhook event state machine | **PASS** | P1 | `src/lib/neon.ts:1185-1315`: `BEGIN` ... `COMMIT`/`ROLLBACK` locking event row and order row. |
| **2.3** | Crash safety & retry durability | **PASS** | P1 | Event is only marked `PROCESSED` on transaction commit. Crashes trigger rollback, allowing retry to succeed. |
| **2.4** | Captured-after-failed transition | **PASS** | P1 | `src/lib/neon.ts:1243`: Updates order from `PAYMENT_FAILED` to `PAID`. |
| **2.5** | Fulfilled order protection (no status regression) | **PASS** | P1 | `src/lib/neon.ts:1222, 1275`: Orders in `PAID`, `DISPATCHED`, etc., never regress on delayed `payment.failed`. |
| **3.1** | Real PostgreSQL Concurrency Verification | **NOT VERIFIED** | P1 | No active PostgreSQL instance configured (`DATABASE_URL` empty); tested against in-memory fallback only. |
| **4.1** | Guest checkout token HMAC binding | **PASS** | P1 | `src/lib/auth.ts:169-200`: Binds `gatewayOrderId:GUEST:amountPaise` with timing-safe verification. |
| **4.2** | Dedicated Secret Separation | **FAIL (Low)** | P2 | `generateCheckoutToken` relies on `getSessionSecret()` rather than an isolated `CHECKOUT_SECRET`. |
| **5.1** | Order intent 30-min TTL expiry | **PASS** | P1 | `src/app/api/orders/route.ts:235-248`: Rejects checkouts on expired intents (>30 min) with HTTP 400. |
| **5.2** | Captured payment arriving post-expiry | **FAIL** | P1 | Webhook commits `PROCESSED` without creating an order or queuing unlinked capture for review. |
| **6.1** | Duplicate reconciliation script safety | **PASS** | P1 | `src/scripts/reconcile-duplicate-orders.ts`: Default is read-only dry run; 0 commercial records deleted. |
| **7.1** | Startup schema safety (no destructive deletion) | **PASS** | P1 | Destructive `DELETE FROM orders` removed from `ensureDatabaseSchema()`. |
| **7.2** | Silent schema error swallowing | **FAIL (Low)** | P2 | DDL migrations in `ensureDatabaseSchema()` swallow errors with `.catch(() => {})`. |
| **8.1** | TypeScript compilation (`npx tsc --noEmit`) | **FAIL** | P1 | 4 property errors in `src/app/api/phase3-guest-ownership.test.ts`. |
| **8.2** | Test execution (`npm test`) | **PASS** | P0 | 35/35 test suites passed, 250/250 tests passed. |
| **8.3** | Next.js production build (`npm run build`) | **PASS** | P0 | 44/44 static and dynamic routes compiled successfully. |

---

## 3. Deep-Dive Sectional Audit Findings

### Section 1: P0 — Payment Verification

#### 1.1 Fail-Closed Logic in `src/app/api/orders/route.ts`
- **Location**: [`src/app/api/orders/route.ts:313-400`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L313-L400)
- **Code Inspection**:
  ```typescript
  // Line 313
  let isCaptured = false;

  // Lines 323-329
  if (
    !isAuthOnly && 
    keyId && 
    razorpayKeySecret && 
    !keyId.includes("placeholder") && 
    !razorpayKeySecret.includes("placeholder")
  ) {
    try {
      const basicAuth = Buffer.from(`${keyId}:${razorpayKeySecret}`).toString("base64");
      const rzpRes = await fetch(`https://api.razorpay.com/v1/payments/${paymentIdStr}`, {
        headers: { Authorization: `Basic ${basicAuth}` },
        signal: AbortSignal.timeout(5000),
      });
      // ...
    } catch (apiErr) {
      console.warn("Razorpay API payment verification network/timeout error:", apiErr);
      recordSecurityEvent(...);
      // isCaptured remains false
    }
  }

  // Lines 390-400
  if (isCaptured) {
    initialStatus = "PAID";
    gatewayPaymentId = paymentIdStr;
  } else {
    initialStatus = "PENDING_PAYMENT";
    gatewayPaymentId = null; // Unverified payments store null
  }
  ```
- **Audit Evaluation**: **PASS**. 
  - `isCaptured` starts `false`.
  - Missing or placeholder credentials bypass the REST query, leaving `isCaptured = false`.
  - Non-200 responses, network exceptions, timeouts (5000ms), and JSON parse failures leave `isCaptured = false`.
  - When unverified, the order status defaults to `PENDING_PAYMENT` and `gatewayPaymentId` is set to `null`.
  - All 11 failure and capture paths tested and passing in [`src/app/api/phase3-failclose.test.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase3-failclose.test.ts).

---

### Section 2: P1 — Webhook Transaction and Retry Correctness

#### 2.1 State Machine in `src/lib/neon.ts` & `src/app/api/webhooks/razorpay/route.ts`
- **Location**: [`src/lib/neon.ts:1169-1316`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L1169-L1316)
- **Code Inspection**:
  - `executeWebhookOrderTransactionInDB` opens a transaction:
    ```sql
    BEGIN;
    SELECT status FROM webhook_events WHERE event_id = $1 FOR UPDATE;
    ```
  - If `status === 'PROCESSED'`, commits immediately and returns `{ alreadyProcessed: true }`.
  - Inserts/updates `webhook_events` with status `'PROCESSING'`.
  - Locks target order with `SELECT id, status, grand_total_paise FROM orders WHERE gateway_order_id = $1 FOR UPDATE;`.
  - Verifies amount matching (`grand_total_paise === paymentEntity.amount`).
  - Fulfilment protection: If order is in `PAID`, `PROCESSING`, `PACKING`, `DISPATCHED`, or `DELIVERED`, the webhook commits as `PROCESSED` without modifying or regressing order status.
  - On error: `ROLLBACK` is executed in the `catch` block (line 1311).
- **Audit Evaluation**: **PASS**.
  - Atomicity is preserved.
  - A crash or database failure prior to commit automatically rolls back the `webhook_events` insert, allowing subsequent gateway retries to be accepted and processed.

---

### Section 3: P1 — Real PostgreSQL Concurrency Verification

- **Location**: [`src/lib/neon.ts:291-302, 615-625`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L291-L302)
- **Audit Evaluation**: **NOT VERIFIED**.
  - **Reason**: The test environment has no configured `DATABASE_URL` or `NEON_DATABASE_URL`. The tests in `src/app/api/phase3-postgres-integration.test.ts` logged:
    `DATABASE_URL is not set. In-memory environment detected. Nothing to reconcile.`
  - In-memory simulation validates that two identical `gatewayPaymentId` assignments reject with `Payment ID has already been redeemed`.
  - The PostgreSQL DDL for partial unique indexing exists:
    ```sql
    CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_payment_id 
    ON orders (gateway_payment_id) 
    WHERE gateway_payment_id IS NOT NULL;
    ```
  - Advisory lock syntax is present: `SELECT pg_advisory_xact_lock(hashtext($1))`.
  - However, in accordance with the strict audit rule (*"Record the PostgreSQL version and actual test database used. If real PostgreSQL testing cannot be performed, mark it NOT VERIFIED"*), this requirement cannot be certified as passed without executing against a real database instance.

---

### Section 4: P1 — Guest Checkout Token Security

- **Location**: [`src/lib/auth.ts:166-200`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/auth.ts#L166-L200) and [`src/app/api/orders/route.ts:265-286`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L265-L286)
- **Code Inspection**:
  ```typescript
  export function generateCheckoutToken(params: {
    gatewayOrderId: string;
    userId?: string | null;
    amountPaise: number;
  }): string {
    const secret = getSessionSecret();
    const payload = `${params.gatewayOrderId}:${params.userId || "GUEST"}:${params.amountPaise}`;
    const hmac = crypto.createHmac("sha256", secret).update(payload).digest("hex");
    return `${payload}.${hmac}`;
  }
  ```
- **Audit Evaluation**: **PASS (with 1 Minor Architectural Observation)**.
  - **Strength**: Cryptographic HMAC-SHA256 signature over `gatewayOrderId:GUEST:amountPaise` ensures client cannot alter amounts or substitute gateway orders. Timing-safe comparison prevents side-channel timing attacks.
  - **Observation**: The token secret is derived from `getSessionSecret()` (which reads `process.env.SESSION_SECRET`). Using a separate, dedicated `CHECKOUT_SECRET` would provide better defense-in-depth and independent secret rotation.
  - **Stored Hash Consistency**: The SHA-256 hash `checkout_token_hash` is computed upon intent creation in `/api/payments/razorpay-order`, but `/api/orders` verifies the token by re-computing the HMAC directly rather than cross-checking `intent.checkoutTokenHash`. Both are cryptographically sound, but comparing both is recommended.

---

### Section 5: P1 — Order Intent Expiry & Reconciliation

- **Location**: [`src/app/api/orders/route.ts:234-248`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L234-L248) and [`src/lib/neon.ts:1213-1260`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L1213-L1260)
- **Audit Evaluation**: **FAIL (P1 Finding)**.
  - **Client Checkout**: Properly rejects expired intents (>30 minutes TTL) with HTTP 400.
  - **Post-Expiry Webhook Handling Vulnerability**:
    If a customer pays on Razorpay at minute 31 (or if client browser crashes before calling `/api/orders`), Razorpay captures the money and fires `payment.captured`.
    In `executeWebhookOrderTransactionInDB`:
    ```typescript
    const orderRes = await client.query(
      `SELECT id, status, grand_total_paise FROM orders WHERE gateway_order_id = $1 FOR UPDATE`,
      [params.gatewayOrderId]
    );
    if (orderRes.rowCount && orderRes.rowCount > 0) { ... }
    // If orderRes.rowCount === 0:
    await client.query(`UPDATE webhook_events SET status = 'PROCESSED' WHERE event_id = $1`);
    await client.query("COMMIT");
    return { success: true };
    ```
    If no order row exists in `orders`, the webhook is committed as `PROCESSED`. No order is created from the intent, and no manual-review record is flagged. The captured funds are orphaned from the orders fulfillment table.
  - **Required Remediation**: When `orderRes.rowCount === 0` for `payment.captured`, the webhook handler must look up `order_intents`. If a matching intent exists, it must either create a `PAID` order from the intent or insert a record into an `unreconciled_captures` review table.

---

### Section 6: P1 — Duplicate Order Reconciliation Script

- **Location**: [`src/scripts/reconcile-duplicate-orders.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/scripts/reconcile-duplicate-orders.ts)
- **Audit Evaluation**: **PASS**.
  - Default mode is `--dry-run` (strictly read-only `SELECT` queries; `options.commit === true` required to execute `UPDATE`).
  - Zero `DELETE` statements; no commercial records or child `order_items` are dropped.
  - Fulfilled status priority hierarchy (`DELIVERED: 100`, `DISPATCHED: 90`, `PACKING: 80`, `PROCESSING: 70`, `PAID: 60`) ensures fulfilled orders are always preserved as primary.
  - Subordinates are safely renamed (e.g. `${gateway_order_id}_dup_${id}`).

---

### Section 7: P2 — Database Startup Safety

- **Location**: [`src/lib/neon.ts:285-360`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L285-L360)
- **Audit Evaluation**: **PASS (with P2 Error Swallowing Observation)**.
  - The destructive query `DELETE FROM orders a USING orders b ...` has been completely eliminated from `ensureDatabaseSchema()`.
  - Schema statements use idempotent clauses: `CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`, `CREATE UNIQUE INDEX IF NOT EXISTS`.
  - **Observation**: DDL statements append `.catch(() => {})`. If index creation fails due to un-reconciled existing duplicate data on a live database, the failure is silenced, leaving the application running without index protection.

---

### Section 8: Test Quality & Verification Commands

#### 8.1 TypeScript Type Checking (`npx tsc --noEmit`)
- **Exit Code**: 1 (FAILED)
- **Command Output**:
  ```
  src/app/api/phase3-guest-ownership.test.ts(124,28): error TS2551: Property 'shippingFeeRupees' does not exist on type 'PricingBreakdown'. Did you mean 'shippingRupees'?
  src/app/api/phase3-guest-ownership.test.ts(165,28): error TS2551: Property 'shippingFeeRupees' does not exist on type 'PricingBreakdown'. Did you mean 'shippingRupees'?
  src/app/api/phase3-guest-ownership.test.ts(214,28): error TS2551: Property 'shippingFeeRupees' does not exist on type 'PricingBreakdown'. Did you mean 'shippingRupees'?
  src/app/api/phase3-guest-ownership.test.ts(266,28): error TS2551: Property 'shippingFeeRupees' does not exist on type 'PricingBreakdown'. Did you mean 'shippingRupees'?
  ```
- **Audit Impact**: The application code compiles cleanly, but test suite `phase3-guest-ownership.test.ts` references an invalid property name (`shippingFeeRupees` instead of `shippingRupees`), breaking `tsc --noEmit`.

#### 8.2 Unit & Integration Test Execution (`npm test`)
- **Exit Code**: 0 (PASSED)
- **Summary**: 35 test files passed (35/35), 250 tests passed (250/250). Duration: 17.01s.
- **Mocked vs. Real Database Distinction**:
  - `phase3-failclose.test.ts` (11 tests): Mocks gateway REST endpoints and uses in-memory ledger.
  - `phase3-webhook-resilience.test.ts` (6 tests): Validates atomic state machine transitions in in-memory state.
  - `phase3-guest-ownership.test.ts` (5 tests): Cryptographic HMAC verification and intent expiry tests.
  - `phase3-postgres-integration.test.ts` (3 tests): Ran against in-memory fallback due to missing `DATABASE_URL`.

#### 8.3 Next.js Production Build (`npm run build`)
- **Exit Code**: 0 (PASSED)
- **Summary**: All 44 static and dynamic routes compiled and generated successfully. First Load JS shared by all routes: 103 kB.

---

## 4. Remaining Operational & Security Risks

1. **Unlinked Webhook Captures on Client Drop-off**:
   If a customer completes payment on Razorpay modal but closes their browser before `/api/orders` executes, the order intent in `order_intents` is marked `PAID` by webhook, but no record is created in `orders`. Partsly customer operations would not see the order in the fulfilment dashboard without checking `order_intents`.
2. **PostgreSQL Unique Index Application on Existing Data**:
   `CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_payment_id` will fail on production boot if historical duplicate records already exist in the Neon database. The duplicate reconciliation script (`src/scripts/reconcile-duplicate-orders.ts --commit`) MUST be run against production with a database backup before this schema migration runs.
3. **Secret Separation**:
   `SESSION_SECRET` is currently shared between user sessions and guest checkout tokens.

---

## 5. Required Actions for Merge Approval

Before merging `fix/phase-3-critical-payment-safety`:

1. **Fix Type Error in Test File**: Replace `pricing.shippingFeeRupees || 49` with `pricing.shippingRupees` in lines 124, 165, 214, 266 of `src/app/api/phase3-guest-ownership.test.ts` to restore clean `npx tsc --noEmit` exit code 0.
2. **Orphaned Capture Recovery**: In `src/lib/neon.ts` (`executeWebhookOrderTransactionInDB`), when `orderRes.rowCount === 0` for `payment.captured`, look up `order_intents` for `params.gatewayOrderId`. If an intent exists, automatically synthesize the order into `orders` with status `PAID` so customer funds are never unlinked from fulfilment.
3. **Run Pre-Migration Reconciliation**: Execute `npx ts-node src/scripts/reconcile-duplicate-orders.ts --dry-run` on the staging/production database to ensure no duplicates block the creation of `uq_orders_gateway_payment_id`.
