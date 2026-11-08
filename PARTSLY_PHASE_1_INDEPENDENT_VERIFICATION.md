# PARTSLY — PHASE 1 INDEPENDENT VERIFICATION REPORT

**Target Commit**: `4a2ebe1f961e04022cdd5fdbd912a13b60dd6f89`  
**Target Branch**: `fix/phase-1-security-payment-integrity`  
**Audit Reference**: `PARTSLY_COMPLETE_PRODUCTION_READINESS_AUDIT.md`  
**Mode**: Read-Only Independent Verification  

---

## Executive Summary

An exhaustive, evidence-based code verification of commit `4a2ebe1` was conducted across security, cryptographic, database, and payment gateway layers. 

While Phase 1 successfully eradicated hardcoded bypass credentials from the active source files and stopped the client from fabricating simulated payment approvals (`pay_sim_...`), **several critical architectural gaps remain** before payment integrity can be certified as production-safe:

1. **CRITICAL (P0) — Signature Reuse & Cart Tampering**: An attacker can pay ₹10 for a low-cost item (generating a genuine Razorpay signature `order_id|payment_id`) and submit that signature with a cart containing ₹75,000 of high-value components. The server cryptographically validates the signature and marks the ₹75,000 order as `PAID` because `/api/orders` does not bind or verify the payment amount against the gateway.
2. **HIGH (P1) — Race Condition & Duplicate Stock Deductions**: Database idempotency relies strictly on an un-isolated read-before-insert check outside the transaction. The `orders` table lacks a `UNIQUE` constraint on `gateway_order_id`. Concurrent requests can cause duplicate orders and double stock deductions.
3. **HIGH (P1) — Webhook Event ID Absence & Out-of-Order Failures**: The webhook handler does not persist or track Razorpay event IDs (`event.id`), fails to handle out-of-order retries (e.g., `payment.failed` followed by `payment.captured`), and raises false critical mismatch alerts for duplicate deliveries of already-shipped orders.
4. **HIGH (P1) — Git History Exposure**: Former bypass passkeys remain permanently recorded in plain text in 7 historical git commits.
5. **MEDIUM (P2) — TypeScript Compiler Errors**: `npx tsc --noEmit` fails with 25 errors across test suites and mock types.

---

## Item-by-Item Verification

---

### 1. Does a valid Razorpay checkout signature incorrectly transition an order to `PAID` before actual gateway capture is established?

- **Verdict**: **YES / ARCHITECTURAL DEFECT**
- **Severity**: **HIGH**
- **File & Function**: [`src/app/api/orders/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L194-L208), `POST`
- **Line Numbers**: Lines 194–208
- **Actual Execution Path**:
  ```typescript
  // src/app/api/orders/route.ts:194-208
  if (gatewayOrderId && rawPaymentId && rawSignature && razorpayKeySecret) {
    const bodyToSign = `${gatewayOrderId}|${rawPaymentId}`;
    const expectedSig = crypto
      .createHmac("sha256", razorpayKeySecret)
      .update(bodyToSign)
      .digest("hex");
    ...
    if (sigA.length === sigB.length && crypto.timingSafeEqual(sigA, sigB)) {
      initialStatus = "PAID";
      gatewayPaymentId = sanitizeInput(String(rawPaymentId));
      ...
    }
  }
  ```
- **Evidence & Root Cause**:
  In Razorpay's architecture, a frontend checkout signature proves that the client completed the checkout modal for that `order_id` and `payment_id`. However:
  1. It proves **authorization**, not **capture**. If the merchant account has manual capture enabled, or if capture is delayed pending risk checks, the payment is in status `authorized`, not `captured`.
  2. The server performs an offline HMAC calculation without querying Razorpay's REST API (`GET https://api.razorpay.com/v1/payments/{payment_id}`).
  3. If payment capture fails on Razorpay's settlement backend immediately after authorization, the order in Partsly has already been written to the database with `status = 'PAID'`.
- **Recommended Correction**:
  In `/api/orders`, either:
  1. Call Razorpay API server-to-server: `razorpay.payments.fetch(paymentId)` and assert `payment.status === "captured"` and `payment.amount === pricing.grandTotalPaise` before assigning `PAID`.
  2. Or, record the order as `PENDING_PAYMENT` (or `AUTHORIZED`) and allow only the verified server-to-server `payment.captured` webhook to advance the order to `PAID`.

---

### 2. Does `src/lib/bypass.ts` fall back to `SESSION_SECRET`? If so, explain whether this violates the intended separation of maintenance and session secrets.

- **Verdict**: **YES — VIOLATES SEPARATION OF SECRETS**
- **Severity**: **MEDIUM**
- **File & Function**: [`src/lib/bypass.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/bypass.ts#L1-L10), `getBypassSecret()`
- **Line Numbers**: Lines 1–10
- **Actual Execution Path**:
  ```typescript
  // src/lib/bypass.ts:1-10
  function getBypassSecret(): string {
    const secret = process.env.MAINTENANCE_PASSKEY || process.env.SESSION_SECRET;
    if (!secret) {
      if (process.env.NODE_ENV === "production") {
        throw new Error("MAINTENANCE_PASSKEY or SESSION_SECRET must be configured for bypass tokens in production.");
      }
      return "PARTSLY_DEV_FALLBACK_BYPASS_SECRET_32_CHARS_MIN";
    }
    return secret;
  }
  ```
- **Architectural & Security Violation**:
  1. **Conflation of Operational Passkey and Cryptographic Key**: `MAINTENANCE_PASSKEY` is intended as a human-entered passkey entered by engineers/admins (parsed via `.split(",")` in `middleware.ts`). `SESSION_SECRET` is a machine cryptographic key used to sign session cookies/tokens.
  2. **Violation of Principle of Least Privilege & Separation of Concerns**: By allowing bypass token signing to fall back to `SESSION_SECRET`, the maintenance bypass module couples itself to the user authentication session key. Rotating `SESSION_SECRET` invalidates maintenance bypass tokens, and any compromise of bypass tokens or maintenance credentials risks session confidentiality.
  3. **Duplicate Implementation Anomaly**: In [`src/lib/security.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/security.ts#L131-L147), there is an independent duplicate implementation of `createSignedBypassToken` that reads `process.env.BYPASS_SECRET || "PARTSLY_DEV_BYPASS_TOKEN_SECRET_32_CHARS"`, resulting in two diverging bypass token signing mechanisms in the same repository.
- **Recommended Correction**:
  - Introduce an explicit dedicated secret: `process.env.MAINTENANCE_SIGNING_SECRET`.
  - Remove fallback to `SESSION_SECRET`.
  - Consolidate all bypass signing into a single authoritative module and delete duplicate implementations in `src/lib/security.ts`.

---

### 3. Does database idempotency rely only on a read-before-insert check? Verify database uniqueness constraints, transaction boundaries, and stock deduction behavior under concurrent requests.

- **Verdict**: **YES — RELIES ON UNPROTECTED READ-BEFORE-INSERT (RACE CONDITION)**
- **Severity**: **HIGH**
- **File & Function**: [`src/lib/neon.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L251-L262), `orders` table DDL, and [`src/lib/neon.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts#L499-L573), `createOrderInDB()`
- **Line Numbers**: `src/lib/neon.ts` lines 251, 499–504, 517–545
- **Actual Execution Path**:
  ```typescript
  // src/lib/neon.ts:499-504
  if (orderData.gatewayOrderId) {
    const existing = await getOrderByGatewayOrderIdFromDB(orderData.gatewayOrderId);
    if (existing) {
      return existing;
    }
  }

  // Transaction only begins AFTER the read check:
  if (pool) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      for (const it of newOrder.items) {
        await client.query(`UPDATE products SET stock_quantity = stock_quantity - $2 ...`);
        await client.query(`INSERT INTO inventory_ledger ...`);
      }
      await client.query(`INSERT INTO orders ...`);
  ```
- **Evidence & Failure Analysis**:
  1. **Schema Defect**: In `orders` table DDL (`src/lib/neon.ts:251`), `gateway_order_id VARCHAR(128)` has **no `UNIQUE` constraint** and no unique index.
  2. **Concurrency Race Window**: If two concurrent requests (e.g. client double-submission, rapid network retry, or a concurrent webhook and redirect) arrive at the server within milliseconds:
     - Request 1 runs `getOrderByGatewayOrderIdFromDB(gatewayOrderId)` -> returns `null`.
     - Request 2 runs `getOrderByGatewayOrderIdFromDB(gatewayOrderId)` -> returns `null`.
     - Request 1 enters transaction, updates inventory, decrements stock, logs ledger, and inserts order.
     - Request 2 enters transaction, updates inventory, decrements stock a second time, logs ledger, and inserts a second order with a new `id` (`ORD-...`).
     - Both succeed because `gateway_order_id` is not unique in Postgres.
  3. **Consequence**: Duplicate order records are created and warehouse stock is deducted twice for a single payment.
- **Recommended Correction**:
  1. Add a unique index on non-null values:  
     `CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_order_id ON orders(gateway_order_id) WHERE gateway_order_id IS NOT NULL;`
  2. Execute order creation with `INSERT ... ON CONFLICT (gateway_order_id) DO NOTHING RETURNING *` or acquire a transaction-scoped advisory lock: `SELECT pg_advisory_xact_lock(hashtext($1))`.

---

### 4. Does webhook idempotency track unique Razorpay event IDs? Verify duplicate delivery, out-of-order events, payment-to-order association, and repeated fulfilment protection.

- **Verdict**: **NO — DOES NOT TRACK EVENT IDS / OUT-OF-ORDER VULNERABILITY**
- **Severity**: **HIGH**
- **File & Function**: [`src/app/api/webhooks/razorpay/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/webhooks/razorpay/route.ts#L45-L161)
- **Line Numbers**: Lines 45–161
- **Actual Execution Path & Defects**:
  1. **No Event ID Tracking**: Razorpay webhooks send an `id` field in the payload (`event.id`) and header `x-razorpay-event-id`. The webhook route never extracts, stores, or queries this event ID. There is no `webhook_events` audit table.
  2. **Out-of-Order Delivery Failure**:
     - Suppose a customer's payment fails once and then succeeds on retry.
     - If `payment.failed` is processed, line 145 sets `status = 'PAYMENT_FAILED'`.
     - When `payment.captured` arrives for the subsequent successful attempt on that gateway order, line 81 queries:
       `WHERE gateway_order_id = $2 AND status = 'PENDING_PAYMENT' AND grand_total_paise = $3`
     - Because `status` is already `'PAYMENT_FAILED'`, the query matches 0 rows.
     - The order remains trapped in `PAYMENT_FAILED` despite the customer's card being debited.
  3. **False Critical Alarms on Already-Shipped Orders**:
     - If an order has been marked `PAID` and subsequently transitioned by warehouse staff to `PROCESSING` or `DISPATCHED`:
     - A duplicate delivery of `payment.captured` checks:
       `if (existingOrder && existingOrder.status === "PAID") return 200;` (Line 62).
     - Because `status` is `'DISPATCHED'`, this check evaluates to `false`.
     - The SQL update fails to match (`rowsUpdated === 0`), and lines 98–103 log a false `CRITICAL` alert: `WEBHOOK_PAYMENT_MISMATCH` ("Payment capture anomaly").
     - In the in-memory fallback (line 128), it forcefully overwrites `existingOrder.status = "PAID"`, corrupting the fulfilment pipeline by rewinding a dispatched parcel back to `PAID`.
- **Recommended Correction**:
  1. Create a `webhook_events` table: `CREATE TABLE IF NOT EXISTS webhook_events (event_id VARCHAR(64) PRIMARY KEY, event_type VARCHAR(64), processed_at TIMESTAMPTZ);`
  2. Check and record `event.id` atomically.
  3. Check if order is already in any paid/fulfilled state (`['PAID', 'PROCESSING', 'PACKING', 'DISPATCHED', 'DELIVERED'].includes(existingOrder.status)`) and return HTTP 200 immediately.

---

### 5. Can a customer submit a genuine payment signature belonging to another order or user and associate it with a different cart/order?

- **Verdict**: **YES — CRITICAL VULNERABILITY (P0)**
- **Severity**: **CRITICAL**
- **File & Function**: [`src/app/api/orders/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L189-L210) & [`src/app/api/payments/razorpay-order/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/payments/razorpay-order/route.ts)
- **Line Numbers**: `src/app/api/orders/route.ts` lines 189–210
- **Actual Execution Path**:
  1. User creates a payment order on `/api/payments/razorpay-order` for a 10-rupee item (e.g. 1 resistor, amount = 1,000 paise). Razorpay returns `rzp_order_abc`.
  2. User pays ₹10 on Razorpay and obtains genuine cryptographic credentials:
     `{ razorpay_order_id: "rzp_order_abc", razorpay_payment_id: "pay_123", razorpay_signature: "valid_hmac_hex" }`.
  3. User does NOT submit the order for the resistor.
  4. User crafts a new request to `POST /api/orders` with:
     - `items`: 5x Raspberry Pi 5 boards + 2x STM32 dev boards (totaling ₹50,000).
     - `razorpayOrderId`: `"rzp_order_abc"`
     - `paymentId`: `"pay_123"`
     - `razorpaySignature`: `"valid_hmac_hex"`
  5. In `/api/orders`:
     - Server computes price from submitted items: `pricing.grandTotalRupees = 50000`.
     - Server computes HMAC of `rzp_order_abc|pay_123` with `RAZORPAY_KEY_SECRET`.
     - **The signature matches!**
     - Line 207 sets `initialStatus = "PAID"`.
     - Order for ₹50,000 is written to DB with status `PAID`.
     - Inventory for ₹50,000 worth of boards is deducted from warehouse stock.
  6. **Result**: An attacker obtains ₹50,000 of inventory by paying ₹10.
- **Recommended Correction**:
  In `/api/orders`:
  1. Either fetch the order from Razorpay API (`razorpay.orders.fetch(gatewayOrderId)`) and verify `order.amount === pricing.grandTotalPaise` and `order.status === "paid"`.
  2. Or, store the pending order intent with its exact authorized amount, items hash, and user ID in the database *at the time of gateway order creation*, and verify that the payment callback strictly matches that persisted order intent.

---

### 6. Are payment amount, currency, gateway order ID, customer ownership, and order contents correctly bound to the verified payment?

- **Verdict**: **NO — UNBOUND CLIENT DATA IN ORDER SUBMISSION**
- **Severity**: **CRITICAL**
- **File & Function**: [`src/app/api/orders/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L189-L210)
- **Audit Findings by Dimension**:
  | Dimension | Bound & Verified in `/api/orders`? | Evidence |
  | :--- | :---: | :--- |
  | **Payment Amount** | **NO** | Signature verifies only `gatewayOrderId\|rawPaymentId`. Amount is calculated from `body.items` and never matched against Razorpay's actual charged amount. |
  | **Currency** | **NO** | Razorpay currency is never inspected in `/api/orders`. |
  | **Gateway Order ID** | **PARTIAL** | Captured as a string, but not checked against a pre-authorized database record. |
  | **Customer Ownership** | **NO** | If User A obtains User B's `gatewayOrderId` and signature, User A can submit them under User A's `userId` and cart. |
  | **Order Contents** | **NO** | Cart contents can be arbitrarily swapped between gateway order creation and final order submission. |
- **Recommended Correction**:
  The checkout architecture must adopt a two-phase binding pattern:
  - Phase A: `/api/payments/razorpay-order` creates a database record in `orders` (or `order_intents`) with `status = 'PENDING_PAYMENT'`, storing `user_id`, `grand_total_paise`, and `items`.
  - Phase B: `/api/orders` (or the webhook) transitions *that specific existing database record* from `PENDING_PAYMENT` to `PAID` only after verifying amount and ownership.

---

### 7. Are former bypass credentials absent from all current source files and build-time public bundles? Identify any remaining exposure in Git history without printing secrets.

- **Verdict**: **ABSENT FROM ACTIVE HEAD; PERMANENTLY EXPOSED IN GIT HISTORY**
- **Severity**: **HIGH (OPERATIONAL / CREDENTIAL ROTATION)**
- **Audit Findings**:
  1. **Active Files**: Former hardcoded passkey strings have been removed from current HEAD files (`src/middleware.ts`, `src/app/api/bypass/route.ts`, `src/lib/bypass.ts`).
  2. **Bundles**: No `NEXT_PUBLIC_` bypass variables exist; bypass logic is confined to server-side routes and middleware.
  3. **Git History Exposure**:
     The former passkeys are recorded in plain text across multiple historical commits on branch `main` and branch `fix/phase-1-security-payment-integrity`:
     - Commit `f8aeb4d`
     - Commit `67460fc`
     - Commit `a416edc`
     - Commit `43b3ec3`
     - Commit `170142d`
     - Commit `34766e1`
     - Commit `f11ea6c`
  4. **Risk**: Any developer or entity with repository read access can run `git log -p src/middleware.ts` to inspect former secrets.
- **Action Required**:
  - All former passkeys must be considered public knowledge and cannot ever be reused.
  - If the repository has been pushed to a remote or public repository, git history scrubbing (`git-filter-repo` or BFG) is required, followed by rotating all production credentials and invalidating active session tokens.

---

### 8. Does `npx tsc --noEmit` now pass? If not, list the remaining errors without suppressing them.

- **Verdict**: **NO — FAILS WITH 25 COMPILATION ERRORS**
- **Severity**: **MEDIUM**
- **Evidence**:
  Running `npx tsc --noEmit` fails with exit code 1.
  *(Note: `npm run build` succeeds because Next.js compilation excludes test files from the build tree, but TypeScript compiler configuration evaluates all `**/*.ts` and `**/*.tsx` files).*

- **Full List of 25 Remaining TypeScript Errors**:
  1. `src/app/api/api-security.test.ts(152,9): error TS2353: Object literal may only specify known properties, and 'dimensions' does not exist in type 'PCBQuoteConfig'.`
  2. `src/components/QuickViewModal.test.tsx(8,7): error TS2739: Type '{ id: string; name: string; category: "Development Boards"; manufacturer: string; sku: string; price: number; originalPrice: number; stock: string; inStockCount: number; specs: string; rating: number; reviewCount: number; image: string; description: string; badge: string; }' is missing the following properties from type 'ComponentItem': techSpecs, whatsIncluded`
  3. `src/components/QuickViewModal.test.tsx(41,66): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  4. `src/components/QuickViewModal.test.tsx(42,38): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  5. `src/components/QuickViewModal.test.tsx(43,51): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  6. `src/components/QuickViewModal.test.tsx(44,42): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  7. `src/components/QuickViewModal.test.tsx(45,45): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  8. `src/components/QuickViewModal.test.tsx(77,66): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  9. `src/components/rex/InteractivePinoutVisualizer.test.tsx(9,65): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  10. `src/components/rex/InteractivePinoutVisualizer.test.tsx(10,57): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  11. `src/components/rex/InteractivePinoutVisualizer.test.tsx(11,59): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  12. `src/components/rex/InteractivePinoutVisualizer.test.tsx(18,60): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  13. `src/components/ui/CopyChip.test.tsx(16,17): error TS2339: Property 'toHaveTextContent' does not exist on type 'Assertion<void, HTMLElement>'.`
  14. `src/components/ui/CopyChip.test.tsx(20,41): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  15. `src/components/ui/FavoriteHeartButton.test.tsx(11,17): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  16. `src/components/ui/HardwareLoader.test.tsx(9,61): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  17. `src/components/ui/HardwareLoader.test.tsx(19,52): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  18. `src/components/ui/HardwareLoader.test.tsx(20,53): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  19. `src/components/ui/HardwareLoader.test.tsx(25,46): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, Element | null>'.`
  20. `src/components/ui/HardwareLoader.test.tsx(28,46): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, Element | null>'.`
  21. `src/components/ui/HardwareLoader.test.tsx(33,55): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, Element | null>'.`
  22. `src/components/ui/RollingNumber.test.tsx(9,38): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  23. `src/components/ui/RollingNumber.test.tsx(10,35): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  24. `src/components/ui/RollingNumber.test.tsx(11,37): error TS2339: Property 'toBeInTheDocument' does not exist on type 'Assertion<void, HTMLElement>'.`
  25. `src/data/componentsCatalog.test.ts(40,11): error TS2741: Property 'originalPrice' is missing in type '{ id: string; name: string; category: "Microcontrollers"; manufacturer: string; sku: string; price: number; stock: string; inStockCount: number; specs: string; rating: number; reviewCount: number; ... 5 more ...; description: string; }' but required in type 'ComponentItem'.`

---

### 9. Do all 216 tests still pass when run on this exact commit?

- **Verdict**: **YES — 100% PASS**
- **Test Evidence**:
  Command: `npm test` (`vitest run --pool=threads`)
  Execution Timestamp: 2026-11-08T14:12:12+05:30
  ```
   Test Files  30 passed (30)
        Tests  216 passed (216)
     Duration  12.65s
  ```
  All 30 test files and 216 individual tests pass without assertion failures.

---

### 10. Are any existing standard catalog checkout, COD, order cancellation, or fulfilment workflows regressed?

- **Verdict**: **NO FUNCTIONAL REGRESSIONS IDENTIFIED**
- **Verification Details**:
  1. **Standard Catalog Checkout**: Intact. Orders containing catalog items (`prt-001` ... `prt-228`) create properly in database and deduct stock.
  2. **Cash on Delivery (COD)**: Intact. Enforces ₹1,500 upper limit, assigns `status = 'COD_PENDING'`, writes ledger audit records, and displays blue confirmation badge.
  3. **Order Cancellation**: Intact. [`src/app/api/orders/[id]/cancel/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/[id]/cancel/route.ts) enforces user ownership/admin checks, prevents cancellation of dispatched items, updates status to `CANCELLED`, and restocks inventory into warehouse ledger.
  4. **Fulfilment State Machine**: Intact. [`src/app/api/admin/orders/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/admin/orders/route.ts) validates state transitions against `ALLOWED_TRANSITIONS` table.

---

## Remediation Roadmap for Approval

| Finding | Severity | Proposed Remediation |
| :--- | :---: | :--- |
| **1. Razorpay Signature / Amount Binding (P0)** | **CRITICAL** | In `/api/payments/razorpay-order`, persist an initial `order` record in Neon DB with `PENDING_PAYMENT`, storing the authoritative `grand_total_paise`, user ID, and items hash bound to `gatewayOrderId`. In `/api/orders`, verify the signature AND verify that the database order record matches the gateway order ID, amount, and user ID before setting `PAID`. |
| **2. Database Race Condition & Uniqueness** | **HIGH** | Add `UNIQUE` constraint on `orders(gateway_order_id)`. Move the duplicate check inside the database transaction with `pg_advisory_xact_lock` or `ON CONFLICT DO NOTHING`. |
| **3. Webhook Idempotency & Event Tracking** | **HIGH** | Create `webhook_events` table in Neon DB. Store and check `event.id`. Treat already-shipped orders as idempotent success (HTTP 200) without resetting status or logging false alarms. |
| **4. Maintenance Secret Separation** | **MEDIUM** | Remove `SESSION_SECRET` fallback from `src/lib/bypass.ts`. Prune duplicate bypass implementations in `src/lib/security.ts`. |
| **5. TypeScript Test Compilation** | **MEDIUM** | Fix mock objects in `api-security.test.ts`, `QuickViewModal.test.tsx`, and `componentsCatalog.test.ts`. Configure `@testing-library/jest-dom` types for vitest matchers. |

---

**STATUS**: READ-ONLY VERIFICATION COMPLETE. STOPPED BEFORE IMPLEMENTATION AS INSTRUCTED.
