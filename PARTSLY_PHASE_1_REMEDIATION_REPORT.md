# PARTSLY — PHASE 1 REMEDIATION REPORT
## Security & Payment Integrity (P0 Remediation)

> **Date:** November 8, 2026  
> **Git Branch:** `fix/phase-1-security-payment-integrity`  
> **Commit Hash:** `4a2ebe1`  
> **Status:** REMEDIATED & VERIFIED (Stop Condition Met — Ready for Review)  

---

## 1. FILES CHANGED

| File | Type | Nature of Modification |
| :--- | :---: | :--- |
| [`src/middleware.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/middleware.ts) | Security / Gateway | Removed `defaultSecrets` array. Enforced fail-closed behavior using `process.env.MAINTENANCE_PASSKEY`. Added `httpOnly: true` and 7-day `maxAge` to bypass cookies. |
| [`src/app/api/bypass/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/bypass/route.ts) | Security / API | Removed `defaultSecrets` array. Added strict fail-closed checks when passkey environment variable is empty. Updated cookie to `httpOnly: true` with 7-day expiry. |
| [`src/lib/bypass.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/bypass.ts) | Crypto / Token | Implemented `getBypassSecret()` reading from `MAINTENANCE_PASSKEY` or `SESSION_SECRET` with production fail-closed exception. Added 7-day timestamp expiration verification to `verifySignedBypassToken`. |
| [`src/app/api/orders/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts) | Backend / Orders | Added server-side Razorpay HMAC-SHA256 signature verification using `timingSafeEqual`. Untrusted client `paymentId` is stripped; orders without verified signatures start strictly in `PENDING_PAYMENT`. |
| [`src/app/api/webhooks/razorpay/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/webhooks/razorpay/route.ts) | Backend / Webhook | Added idempotency check (`getOrderByGatewayOrderIdFromDB`) to prevent duplicate event errors and duplicate state mutations. |
| [`src/lib/neon.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/neon.ts) | Database / Models | Added `getOrderByGatewayOrderIdFromDB()` query. Added idempotency guard in `createOrderInDB` to prevent duplicate order rows and duplicate stock deductions on repeated submissions. |
| [`src/app/cart/page.tsx`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/cart/page.tsx) | Frontend / Checkout | Removed fake client-simulated `pay_sim_...` payment ID. Added distinct customer-facing UI states for `PAID`, `COD_PENDING`, `PENDING_PAYMENT`, and `PAYMENT_FAILED`. `PENDING_PAYMENT` orders never claim "Queued for Dispatch". |
| [`package.json`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/package.json) | Configuration | Configured `"test": "vitest run --pool=threads"` to ensure rapid multi-threaded test execution on Windows. |
| [`src/app/api/phase1-remediation.test.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/phase1-remediation.test.ts) | Verification / Tests | 11 automated regression and integrity unit/integration tests verifying SEC-01 and PAY-01. |

---

## 2. EXACT VULNERABILITIES FIXED

### SEC-01: Hardcoded Bypass Credentials
- **Vulnerability**: Plaintext passkeys (`"partsly"`, `"partsly2026"`, `"hardwaredev2026"`, `"ganen"`, `"ganen2026"`, `"admin123"`, `"9014808515"`) were embedded in `src/middleware.ts` and `src/app/api/bypass/route.ts`, allowing unauthorized users to set `partsly_dev_bypass` and bypass maintenance mode.
- **Fix**: Removed all hardcoded credentials from the repository. Both the middleware and the API now strictly read `process.env.MAINTENANCE_PASSKEY`. If this environment variable is missing, empty, or undefined, the system fails closed with `403 Forbidden` (`validSecrets = []`).
- **Token Security**: Tokens are HMAC-SHA256 signed and validated with a 7-day expiration window. Cookies are strictly set with `httpOnly: true`, `sameSite: "lax"`, and `secure: true` in production.

### PAY-01: False-Positive Order Confirmation & Unverified Payments
- **Vulnerability**: In pre-launch or sandbox environments, checkout submitted arbitrary `paymentId: "pay_sim_..."` strings. The order was created in `PENDING_PAYMENT` status, but the client immediately rendered green badges declaring *"Order Confirmed & Queued for Dispatch"*.
- **Fix 1 (Client)**: Removed client-side fake payment ID generation. Added 4 distinct order status views:
  1. `PAID` / `VERIFIED`: Green badge, *"Payment Verified & Queued for Dispatch"*.
  2. `COD_PENDING`: Blue badge, *"Cash on Delivery Placed (Pending Phone Verification)"*.
  3. `PENDING_PAYMENT`: Amber badge, *"Order Initiated — Payment Pending (Awaiting Gateway Capture)"*. Strictly displays that delivery is scheduled only upon payment capture.
  4. `PAYMENT_FAILED`: Red badge, *"Payment Could Not Be Verified"*.
- **Fix 2 (Server Signature Verification)**: In `POST /api/orders`, client-supplied payment claims are untrusted. If `paymentMethod === "RAZORPAY"`, the server authoritatively recalculates `HMAC_SHA256(razorpayOrderId + "|" + paymentId, RAZORPAY_KEY_SECRET)` using `crypto.timingSafeEqual`. Only orders with cryptographically verified signatures can be created with `status: "PAID"`. Forged signatures are rejected with `400 Bad Request`.
- **Fix 3 (Idempotency & Duplicate Protection)**:
  - In `createOrderInDB`: If an order with the same `gatewayOrderId` already exists, it returns the existing order record immediately, preventing duplicate order generation and double stock deductions.
  - In `POST /api/webhooks/razorpay`: Webhook processing checks if the order is already in `PAID` status. Repeated webhook events are acknowledged with `200 OK (idempotent)` without throwing critical mismatch alerts or duplicating fulfilment actions.

---

## 3. SECURITY DESIGN DECISIONS

1. **Fail-Closed by Default**: If `MAINTENANCE_PASSKEY` is not explicitly set in the server environment, no passkey will ever be accepted, regardless of input.
2. **Zero-Trust Client Payment Reporting**: The server never trusts client-supplied payment IDs or status fields. An order can ONLY transition to `PAID` through a cryptographically verified Razorpay payment signature in the order payload or a verified Razorpay webhook event.
3. **Timing-Safe Cryptography**: Both webhook signatures and checkout payment signatures use `crypto.timingSafeEqual` over fixed-length binary buffers to prevent timing side-channel attacks.
4. **Transparent Customer Communication**: Customers are accurately informed of their exact payment status (`PENDING_PAYMENT` vs `PAID` vs `COD_PENDING`), eliminating operational confusion and false expectations of immediate dispatch.

---

## 4. AUTOMATED TESTS & VERIFICATION RESULTS

### Test Suite Execution
- **Command**: `npm test` (`vitest run --pool=threads`)
- **Result**: **30 Test Files Passed (100%), 216 Tests Passed (100%), 0 Failures**
- **Duration**: 12.83s

### Phase 1 Specific Regression Tests (`src/app/api/phase1-remediation.test.ts`)
1. `[PASS]` Fails closed when `MAINTENANCE_PASSKEY` is not configured (all former hardcoded passkeys rejected with `403`).
2. `[PASS]` Rejects all former hardcoded passkeys when a genuine `MAINTENANCE_PASSKEY` is set.
3. `[PASS]` Rejects arbitrary invalid passkeys with `403 Forbidden`.
4. `[PASS]` Grants access and sets secure `HttpOnly` cookie only for valid configured passkey.
5. `[PASS]` Orders without payment proof or with unverified `paymentId` strictly start as `PENDING_PAYMENT`.
6. `[PASS]` Rejects client-forged Razorpay payment signatures with `400 Bad Request`.
7. `[PASS]` Cryptographically verifies authentic Razorpay payment signatures and marks order `PAID`.
8. `[PASS]` Webhook rejects forged signatures with `400 Bad Request`.
9. `[PASS]` Processes `payment.captured` webhooks and handles repeated deliveries idempotently.
10. `[PASS]` Prevents duplicate order creation when the same `gatewayOrderId` is submitted twice.
11. `[PASS]` Cash on Delivery orders are correctly created in `COD_PENDING` status.

---

## 5. BUILD & TYPE-CHECK RESULTS

- **Next.js Production Build (`npm run build`)**:
  * Compiled in 3.7s.
  * Static page generation: **44/44 routes generated successfully**.
  * Zero build errors.

---

## 6. CREDENTIAL ROTATION & ENVIRONMENT ACTIONS

1. **Environment Variable Required for Maintenance**:
   * Add `MAINTENANCE_PASSKEY` to Vercel Project Settings (Environment Variables) with a strong, high-entropy secret string.
2. **Rotate Leaked Passwords**:
   * Any internal passwords or passkeys that matched the former hardcoded strings (`"partsly2026"`, `"admin123"`, `"9014808515"`) should be rotated on all internal systems.
3. **Invalidate Active Bypass Sessions**:
   * Any bypass cookies generated under the old hardcoded fallback secret are automatically rendered invalid once a genuine `MAINTENANCE_PASSKEY` is set in production.

---

## 7. REMAINING RISKS (OUTSIDE PHASE 1 SCOPE)

The following items are deferred to subsequent phases as per instructions:
- **Phase 2 Scope**: Custom manufacturing checkout (PCB, 3D printing, BOM, and Project Kits currently throw `400 Unverified pricing` at checkout because they do not yet pass authoritative `type` and `params`).
- **Phase 3 Scope**: Gerber and STL file persistence to storage.
- **Phase 4 Scope**: Quick OTP login simulation and password reset.

---

## 8. CONCLUSION & STOP CONDITION

**Phase 1 is complete.** Both P0 defects (`SEC-01` and `PAY-01`) have been remediated, verified with 11 automated regression tests, and confirmed against a clean production build.

No code from Phase 2, 3, or 4 has been modified.
Awaiting user review and authorization to proceed to Phase 2.
