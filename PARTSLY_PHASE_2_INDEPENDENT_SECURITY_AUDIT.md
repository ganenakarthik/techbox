# PARTSLY — PHASE 2 INDEPENDENT SECURITY AUDIT (READ ONLY)

**Target Branch**: `fix/phase-2-payment-integrity`  
**Target Commit**: `8a25b17f9b09335f4196881c1c969fc25d483ae9`  
**Base Commit**: `4a2ebe1f961e04022cdd5fdbd912a13b60dd6f89`  
**Auditor Role**: Senior Independent Payment-Security Auditor & Database Architect  
**Audit Mode**: Read-Only Source Code, Concurrency & Cryptographic Verification  

---

## 1. Executive Verdict

### **VERDICT: CONDITIONAL PASS (SAFE FOR CONTROLLED BETA ONLY — UNRESTRICTED PUBLIC LAUNCH NOT JUSTIFIED)**

Phase 2 introduces critical cryptographic and relational improvements: client cart tampering (the ₹10 vs ₹75,000 attack) is blocked, cross-user gateway order hijacking is prevented, all 25 TypeScript errors are resolved cleanly, and bypass secret signing is isolated from session secrets. 

However, deep architectural analysis reveals **two high-severity failure modes** and **two concurrency/migration risks** that prevent certifying unrestricted public production readiness:

1. **P0 (Fail-Open on Network Error)**: If the server-to-server Razorpay API query fails, times out, or throws a network error during checkout verification, the `catch` block catches the exception, logs a warning, and leaves `isCaptured = true`, allowing uncaptured payments to transition to `PAID`.
2. **P1 (Webhook Crash Invalidation)**: The webhook route inserts and commits the Razorpay `event.id` into `webhook_events` *before* and *outside* the order update transaction. If the server crashes or drops connection during order processing, subsequent gateway retries are rejected as "already processed", permanently trapping the paid order in `PENDING_PAYMENT`.
3. **P1 (Payment ID Database Uniqueness Gap)**: Partial unique constraint `uq_orders_gateway_order_id` protects `gateway_order_id`, but `gateway_payment_id` has **no database-level unique constraint**. Simultaneous requests with distinct gateway order IDs using the same payment ID can bypass the check-then-act query and both succeed.
4. **P1 (Destructive Startup Migration Risk)**: The automatic startup migration in `ensureDatabaseSchema()` executes an unconstrained `DELETE FROM orders` based on `a.created_at > b.created_at`. If timestamps are identical, duplicates are not pruned and the subsequent `CREATE UNIQUE INDEX` fails. Furthermore, it risks deleting fulfilled orders and cascading deletes to `order_items`.

---

## 2. Findings Summary (P0 / P1 / P2)

| ID | Severity | Domain | File & Line | Summary |
|:---|:---:|:---|:---|:---|
| **SEC-01** | **P0** | Gateway API | [`src/app/api/orders/route.ts:282-315`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L282-L315) | **Fail-Open on API Error**: Network failure calling `https://api.razorpay.com` catches error and defaults `isCaptured` to `true`. |
| **SEC-02** | **P1** | Webhooks | [`src/app/api/webhooks/razorpay/route.ts:63-70`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/webhooks/razorpay/route.ts#L63-L70) | **Crash-Before-Update Traps Orders**: Event ID committed outside transaction; crash before order update permanently silences webhook retries. |
| **SEC-03** | **P1** | Database | [`src/lib/neon.ts:252, 298`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L252) | **Payment ID Race Condition**: `gateway_payment_id` lacks a database-level unique constraint or advisory lock. |
| **SEC-04** | **P1** | Migrations | [`src/lib/neon.ts:290-295`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L290-L295) | **Unsafe Destructive Pruning**: Startup `DELETE FROM orders` does not check status, cascades deletes to `order_items`, and fails on equal timestamps. |
| **SEC-05** | **P2** | Lifecycle | [`src/app/api/orders/route.ts:232`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L232) | **Unbounded Intent TTL**: `order_intents` table lacks an `expires_at` column; expired or abandoned intents never time out. |
| **SEC-06** | **P2** | Testing | `src/app/api/phase2-adversarial.test.ts` | **In-Memory Concurrency Artifact**: Concurrency tests run against a JavaScript `Map` mutex in single-process memory, not PostgreSQL multi-connection transactions. |

---

## 3. AUDIT A — Real Payment Verification (P0)

### 3.1 Verification Matrix: Parameter Comparison Against Order Intent

| Parameter | Checked in `/api/orders`? | Location | Exact Code / Verification Path |
|:---|:---:|:---|:---|
| **1. Razorpay `payment.id`** | **YES** | [`src/app/api/orders/route.ts:221-228`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L221-L228) | Checked against `isPaymentIdRedeemed(paymentIdStr)`. Replay rejected with HTTP 400. |
| **2. Razorpay `payment.order_id`** | **YES** | [`src/app/api/orders/route.ts:290-295`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L290-L295) | Checked in HMAC signature calculation and live API `payData.order_id !== gatewayOrderId`. |
| **3. Razorpay `payment.amount`** | **YES** | [`src/app/api/orders/route.ts:249-260`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L249-L260) | Strictly matches `intent.grandTotalPaise === pricing.grandTotalPaise`. Tampered cart rejected with HTTP 400. |
| **4. Razorpay `payment.currency`** | **YES** | [`src/app/api/orders/route.ts:263-268`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L263-L268) | Checks `intent.currency === "INR"`. Non-INR currencies rejected with HTTP 400. |
| **5. Razorpay `status === captured`** | **PARTIAL (DEFECT)** | [`src/app/api/orders/route.ts:279-315`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L279-L315) | Live API sets `isCaptured = (payData.status === "captured")`. BUT network errors catch and default to `isCaptured = true`. |
| **6. User Ownership Binding** | **YES** | [`src/app/api/orders/route.ts:235-245`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L235-L245) | Checks `intent.userId && userId && intent.userId !== userId`. Cross-user hijacking rejected with HTTP 403. |
| **7. Intent Status & Expiry** | **NO (GAP)** | [`src/app/api/orders/route.ts:232`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L232) | `order_intents` table lacks `expires_at`. Checks amount and user, but does not check expiration timestamp. |
| **8. Authoritative Price Snapshot** | **YES** | [`src/app/api/orders/route.ts:171`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L171) | `computeOrderPricing(verifiedItems, couponCode)` recalculated authoritatively from database/catalog. |

### 3.2 Proof: Can a genuine ₹10 payment ever be associated with a ₹75,000 order?
**VERIFIED: NO (SECURE).**
- Execution Path:
  1. An order intent for ₹10 stores `grandTotalPaise = 1000`.
  2. The client submits a cart totaling ₹75,000 (`pricing.grandTotalPaise = 7500000`).
  3. Lines 249–260 evaluate: `intent.grandTotalPaise !== pricing.grandTotalPaise` (1000 !== 7500000).
  4. Server logs `PRICE_TAMPERING_ATTEMPT` and returns `400 Bad Request`.
  5. The order is aborted before database insertion.

### 3.3 Flaw Analysis: Fail-Open on Gateway API Network Error
- Location: [`src/app/api/orders/route.ts:279-315`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L279-L315)
- Code:
  ```typescript
  let isCaptured = !isAuthOnly; // Defaults to true
  if (keyId && razorpayKeySecret && !keyId.includes("placeholder")) {
    try {
      const rzpRes = await fetch(`https://api.razorpay.com/v1/payments/${paymentIdStr}`, ...);
      if (rzpRes.ok) {
        ...
        isCaptured = payData.status === "captured";
      }
    } catch (apiErr) {
      console.warn("Razorpay API payment verification note:", apiErr);
      // BUG: Exception swallowed, isCaptured remains true!
    }
  }
  if (isCaptured) {
    initialStatus = "PAID";
  ```
- **Risk**: If the outgoing HTTPS connection to `api.razorpay.com` drops or times out, the server falls back to `isCaptured = true` and sets `status = "PAID"`. It must **fail closed** by defaulting `isCaptured = false` and assigning `status = "PENDING_PAYMENT"`.

---

## 4. AUDIT B — Webhook Reliability (P1)

### 4.1 Webhook Verification Checklist

1. **Signature Verification on Exact Raw Body**: **VERIFIED** ([`route.ts:8-37`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/webhooks/razorpay/route.ts#L8-L37)). `await req.text()` is read once and passed directly into `crypto.createHmac("sha256", secret).update(rawBody)`.
2. **Timing-Safe Comparison**: **VERIFIED** ([`route.ts:40-46`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/webhooks/razorpay/route.ts#L40-L46)). `crypto.timingSafeEqual(sigBuffer, expectedBuffer)` prevents side-channel timing attacks.
3. **Event Identity from Gateway**: **VERIFIED** ([`route.ts:57-60`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/webhooks/razorpay/route.ts#L57-L60)). Reads `event.id` or `x-razorpay-event-id`.
4. **Late `payment.failed` Downgrade Protection**: **VERIFIED** ([`route.ts:177`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/webhooks/razorpay/route.ts#L177)). `UPDATE orders SET status = 'PAYMENT_FAILED' WHERE status = 'PENDING_PAYMENT'` cannot downgrade an order in `PAID`, `PROCESSING`, or `DISPATCHED`.
5. **Late `payment.captured` Out-of-Order Recovery**: **VERIFIED** ([`route.ts:105`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/webhooks/razorpay/route.ts#L105)). `WHERE status IN ('PENDING_PAYMENT', 'PAYMENT_FAILED', 'UTR_PENDING')` correctly recovers orders where an initial attempt failed.
6. **Cross-Order Update Prevention**: **VERIFIED** ([`route.ts:104-106`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/webhooks/razorpay/route.ts#L104-L106)). SQL update binds both `gateway_order_id = $2` AND `grand_total_paise = $3`.

### 4.2 Failure Simulation: Crash Between Event Recording and Order Update
- Location: [`src/app/api/webhooks/razorpay/route.ts:63-70`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/webhooks/razorpay/route.ts#L63-L70)
- Execution Trace:
  ```typescript
  // Step 0: Event recorded in database immediately
  const isNewEvent = await recordWebhookEventInDB(eventId, eventType, gatewayOrderId, paymentId);
  if (!isNewEvent) {
    return NextResponse.json({ success: true, message: "Webhook event already processed (idempotent)." });
  }

  // CRASH OCCURS HERE (e.g. process termination, database connection failure, OOM)

  // Step 1: Order update never executes:
  await client.query("UPDATE orders SET status = 'PAID' ...");
  ```
- **Consequence**: When Razorpay gateway retries delivery, `recordWebhookEventInDB` sees `eventId` in `webhook_events` and returns `isNewEvent = false`. The route returns HTTP 200 immediately. The order remains permanently in `PENDING_PAYMENT` and is never fulfilled.
- **Required Fix**: Move event recording into the *same transaction* as the order status update, or record events with `processed = false` and set `processed = true` only upon commit.

---

## 5. AUDIT C — Database Concurrency (P1)

### 5.1 Concurrency & Locking Verification

1. **Advisory Locking**: **VERIFIED IN POOL MODE** ([`src/lib/neon.ts:575`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L575)).
   `SELECT pg_advisory_xact_lock(hashtext($1))` is executed inside the SQL transaction (`BEGIN ... COMMIT`).
2. **Atomicity of Stock Deduction & Order Creation**: **VERIFIED** ([`src/lib/neon.ts:570-671`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L570-L671)). Inventory decrements, ledger inserts, coupon increments, and order record inserts are enclosed within a single transaction boundary with `ROLLBACK` on error.
3. **Gateway Order ID Database Uniqueness**: **VERIFIED** ([`src/lib/neon.ts:298-301`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L298-L301)).
   Partial unique index `uq_orders_gateway_order_id` exists on Postgres.
4. **Payment ID Database Uniqueness**: **UNVERIFIED / DEFECT**.
   `gateway_payment_id` has **no unique index** in PostgreSQL.
   - Attack Scenario: Two simultaneous requests submit the same `paymentId` with different `gatewayOrderId`s (`gw_order_1` and `gw_order_2`). Because the advisory locks use `hashtext(gatewayOrderId)`, they do not block each other. Both check `isPaymentIdRedeemed()` before either transaction commits. Both insert successfully, resulting in two paid orders for a single payment.
5. **In-Memory Mutex Limitation**: [`src/lib/neon.ts:523`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L523) uses `inMemoryOrderCreationLocks = new Map()`. This protects only concurrent asynchronous promises within a single Node.js process. In a serverless deployment (Vercel), requests hit different instances and rely entirely on PostgreSQL locks.

---

## 6. AUDIT D — Database Migration Safety

### 6.1 Destructive Startup Query Evaluation

In [`src/lib/neon.ts:290-295`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L290-L295):
```sql
DELETE FROM orders a USING orders b
WHERE a.created_at > b.created_at
  AND a.gateway_order_id = b.gateway_order_id
  AND a.gateway_order_id IS NOT NULL;
```

### Critical Findings:
1. **Equal Timestamps Failure**: If duplicate rows have equal timestamps (`a.created_at = b.created_at`), the strictly-greater-than condition deletes neither row. The subsequent `CREATE UNIQUE INDEX` command fails with a duplicate key error and is swallowed by `.catch(() => {})`, leaving the unique index uncreated.
2. **Fulfilled Order Data Loss**: The query contains no status condition. If row `b` was created first in `PENDING_PAYMENT`, and row `a` was created 100ms later and transitioned to `PAID` or `DISPATCHED`, row `a` is deleted.
3. **Cascading Child Row Deletion**: Line 277 defines `FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE`. Deleting row `a` automatically deletes its records from `order_items`.
4. **Lock Contention on Startup**: Running an unconstrained table scan and `DELETE` on every application boot creates table lock contention if multiple serverless instances cold-start simultaneously.

**Recommendation**: Remove runtime destructive DDL from `ensureDatabaseSchema()`. Execute deduplication and index creation as an offline, one-time managed migration with explicit backup.

---

## 7. AUDIT E — Order Intent Lifecycle

1. **Sequence**: Correctly initiated via `POST /api/payments/razorpay-order` before client gateway invocation.
2. **Guest Checkouts**: Supports `userId: null` for guest customers without crashing.
3. **Intent Expiry**: **DEFECT**. Neither `order_intents` table nor `orders/route.ts` defines or enforces an expiration window (e.g. 30-minute TTL). An abandoned intent created 3 months ago remains theoretically redeemable if a payment is authorized against that gateway order.
4. **Double Payment**: An intent transitioned to `status = 'PAID'` cannot be re-used with the same payment ID due to `isPaymentIdRedeemed()`.

---

## 8. AUDIT F — Secret & Security Review

1. **Session Secret Fallback Eliminated**: **VERIFIED** ([`src/lib/bypass.ts:2`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/bypass.ts#L2)). Reads strictly from `MAINTENANCE_SIGNING_SECRET || MAINTENANCE_PASSKEY`.
2. **Duplicate Bypass Code Eliminated**: **VERIFIED** ([`src/lib/security.ts:132`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/security.ts#L132)). Re-exports from `@/lib/bypass`.
3. **Fail-Closed Behavior**: **VERIFIED** ([`src/lib/bypass.ts:5`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/bypass.ts#L5)). Throws a fatal exception in production if neither secret is set.
4. **Absence in Public Bundles**: **VERIFIED**. Neither secret is prefixed with `NEXT_PUBLIC_` or imported in client components.
5. **Historical Git Exposure**: Documented in 7 historical commits (`f8aeb4d`, `67460fc`, `a416edc`, `43b3ec3`, `170142d`, `34766e1`, `f11ea6c`). Former passkeys must be rotated.

---

## 9. AUDIT G — Test Quality & Coverage Gaps

### 9.1 Test Suite Breakdown (31 Files, 225 Tests)
- **Real PostgreSQL Tests**: **0 / 225**. All tests run against in-memory arrays (`inMemoryOrders`, `inMemoryOrderIntents`). Database connection pools and PostgreSQL advisory locks are mocked/bypassed during test execution.
- **Razorpay API Mocks**: Tests use synthetic test order IDs (`order_test_...`) and local HMAC calculations. No HTTP mocking library (e.g. MSW) tests live gateway error codes or network timeouts.
- **Concurrency Test Validity**: The concurrency test in [`src/app/api/phase2-adversarial.test.ts:340`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase2-adversarial.test.ts#L340) proves that Node's single-process in-flight `Map` mutex works, but **does not prove PostgreSQL multi-connection advisory lock correctness**.

### 9.2 Critical Missing Tests:
1. Test simulating network timeout during Razorpay API payment fetch (proving fail-closed behavior).
2. Test simulating server crash after webhook event recording before order status update.
3. Test attempting concurrent order creation with the same `gatewayPaymentId` across two distinct `gatewayOrderId`s.
4. Test validating intent expiration after a configured TTL.

---

## 10. Prioritized Remediation Plan

### Immediate Remediation (Required Before Public Launch)
1. **Fix Fail-Open in `/api/orders`**: In [`src/app/api/orders/route.ts:310-313`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L310-L313), ensure any API catch block or non-200 response strictly sets `isCaptured = false` and assigns `status = "PENDING_PAYMENT"`.
2. **Atomic Webhook Event Processing**: In [`src/app/api/webhooks/razorpay/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/webhooks/razorpay/route.ts), insert `event_id` and update `orders` within the same SQL transaction block.
3. **Database Uniqueness on `gateway_payment_id`**: Add `CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_payment_id ON orders (gateway_payment_id) WHERE gateway_payment_id IS NOT NULL;`.
4. **Safe Migration Extraction**: Remove destructive `DELETE FROM orders` from `ensureDatabaseSchema()`.
5. **Intent Expiration**: Add `expires_at TIMESTAMPTZ` (30 minutes TTL) to `order_intents` and reject expired intents.

---

## 11. Launch Recommendations

### Can online payments be safely enabled for a controlled beta?
**YES (CONDITIONAL)**. Under controlled beta conditions with known testers and low traffic volume:
- Client price tampering is authoritatively blocked.
- Forged signatures are rejected.
- Stock calculations are integer-safe.
- Razorpay test mode / monitored live payments with manual daily capture audits are safe to proceed.

### Is an unrestricted public launch justified?
**NO**. Under high-concurrency public traffic, the webhook crash-retry failure, payment ID uniqueness race condition, and fail-open API timeout behavior represent unacceptable financial and inventory integrity risks. Implement the 5 immediate remediation items above prior to general availability.

---

**AUDIT COMPLETE — NO SOURCE CODE OR DATABASE MODIFICATIONS APPLIED (READ-ONLY RULE RESPECTED)**
