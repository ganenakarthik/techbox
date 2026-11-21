# PARTSLY — INDEPENDENT PRODUCTION READINESS & SECURITY AUDIT

**Branch Under Audit:** `security/production-hardening`  
**Base Commit (master):** `fb52f4c`  
**Target Production Domain:** https://partsly.in  
**Audit Date:** November 21, 2026  
**Auditor Role:** Independent Application Security Auditor  
**Overall Verdict:** **NOT APPROVED FOR MERGE INTO MASTER (CRITICAL DEFECTS IDENTIFIED)**

---

## Executive Summary

A second independent verification of the `security/production-hardening` branch was conducted across seven mandatory areas:
1. Redis Fallback & Failure Modes
2. IP Security & Anti-Spoofing
3. Guest Tracking & PII Minimization
4. Content Security Policy (Nonce-based CSP)
5. Production Configuration & Fail-Safe Behavior
6. Live Deployment Verification (partsly.in)
7. Git Diff Integrity & Branch Hygiene

**Finding Summary:**
* **PASSED (2/7):** IP Security (Anti-spoofing logic verified), Git Integrity (No credential leaks, safe dependencies).
* **PARTIALLY VERIFIED (1/7):** Live Deployment (Live site verified gated behind Maintenance mode with old unhardened headers).
* **FAILED (4/7):**
  1. **Redis Fallback Fails Open:** In production, Redis outages/auth errors silently degrade to process memory instead of failing safely.
  2. **Nonce-Based CSP Was NOT Implemented:** CSP remains static with `'unsafe-inline'` present; only `'unsafe-eval'` was removed.
  3. **Guest PII Exposed on Invoicing Endpoint:** `GET /api/orders/[id]/invoice?format=json` returns unmasked recipient phone numbers, street addresses, and names to anyone with an email match, without requiring a signed tracking token.
  4. **Production Configuration Missing:** Upstash credentials are missing from `.env.local` and `.env.example`, and missing credentials fail open rather than failing safe.

---

## Detailed Investigation Matrix

### 1. Redis Fallback & Failure Modes
* **Status:** **FAIL**
* **Claim:** Production cannot silently fall back to an in-memory rate limiter when Upstash is unavailable.
* **Implementation Evidence:**
  - File: [`src/lib/rateLimit.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/rateLimit.ts#L84-L104) and [`src/lib/rateLimit.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/rateLimit.ts#L217-L239)
  ```ts
  // src/lib/rateLimit.ts:217-239
  export async function checkRateLimit({ key, limit, windowMs }: RateLimitOptions): Promise<RateLimitResult> {
    const limiter = getRedisLimiter(limit, windowMs);
    if (limiter) {
      try {
        const res = await limiter.limit(key);
        ...
      } catch (err) {
        console.warn(`[RATE LIMIT ERROR] Redis sliding window failed for ${key}, falling back to in-memory:`, err);
      }
    }
    // Fallback to local in-memory
    return checkRateLimitSync({ key, limit, windowMs });
  }
  ```
* **Observed Failure Modes:**
  - **Connection Failure / Timeout / Auth Error:** The `catch (err)` block catches any network error (ETIMEDOUT, ECONNREFUSED) or Upstash 401 Unauthorized error and immediately delegates to `checkRateLimitSync()` without checking `process.env.NODE_ENV`.
  - **Missing Configuration:** If `UPSTASH_REDIS_REST_URL` is undefined, `getRedisClient()` returns `null` and rate limiting silently executes against ephemeral in-memory maps.
* **Remaining Risks:**
  - On serverless platforms (Vercel Lambdas), memory is isolated per container and wiped between cold starts.
  - A distributed brute-force or credential-stuffing attack that hits 20 concurrent lambda instances will receive 20x the configured rate limit quota because each lambda container tracks an independent in-memory map.
* **Required Remediation:**
  - In `src/lib/rateLimit.ts`, introduce an explicit environment check:
    ```ts
    if (process.env.NODE_ENV === "production") {
      if (!limiter) {
        throw new Error("[SECURITY CONFIG ERROR] Distributed rate limiting requires Upstash Redis in production.");
      }
      // On Redis outage in production, emit CRITICAL telemetry and reject burst traffic or fail safe
    }
    ```

---

### 2. IP Security & Anti-Spoofing
* **Status:** **PASS**
* **Claim:** Platform extracts trusted proxy headers, validates IPv4/IPv6, rejects malformed IPs, and prevents `X-Forwarded-For` injection attacks.
* **Implementation Evidence:**
  - File: [`src/lib/rateLimit.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/rateLimit.ts#L25-L78)
  - `IPV4_REGEX`: Strict 4-octet bounds checking (0–255).
  - `IPV6_REGEX`: RFC-compliant 128-bit IPv6 and compressed notation validation.
  - Precedence hierarchy:
    1. `x-vercel-forwarded-for` (Vercel Edge authenticated hop).
    2. `cf-connecting-ip` (Cloudflare edge authenticated hop).
    3. `x-real-ip` (Trusted reverse proxy).
    4. `x-forwarded-for`: Evaluated strictly right-to-left (discarding client-injected prefixes).
* **Test Verification:**
  - Command: `npx vitest run src/lib/rateLimit.test.ts`
  - Output:
    ```
    ✓ src/lib/rateLimit.test.ts (10 tests)
      ✓ validates valid IPv4 and IPv6 strings and rejects malformed values
      ✓ PREVENTS IP SPOOFING: x-vercel-forwarded-for overrides client-supplied x-forwarded-for
      ✓ PREVENTS IP SPOOFING: cf-connecting-ip overrides client-supplied x-forwarded-for
      ✓ PREVENTS IP SPOOFING: walks proxy chain right-to-left when edge headers are absent
      ✓ rejects malformed IP in x-forwarded-for and falls back to valid hop or localhost
    ```
* **Remaining Risks:**
  - If deployed behind a non-standard reverse proxy that does not strip client headers and does not set `x-vercel-forwarded-for`, rightmost IP parsing depends on proxy chain integrity.

---

### 3. Guest Tracking & PII Minimization
* **Status:** **FAIL (VULNERABILITY IN INVOICE ENDPOINT)**
* **Claim:** Token issuance, secure delivery, 72-hour expiration, replay prevention, revocation, cross-order access, and systematic PII masking across every guest endpoint.
* **Implementation Evidence:**
  - File: [`src/lib/guestPrivacy.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/lib/guestPrivacy.ts#L26-L109)
  - Token Format: `partsly_trk_<base64url>.<hmac-sha256>`
  - Expiration: Strict 72-hour timestamp comparison (`Date.now() > payload.exp`).
  - Replay & Cross-Order: Signature comparison bound to `orderId` and `email` with `crypto.timingSafeEqual`.
  - Lookup Endpoint Masking: [`src/app/api/orders/route.ts:40-60`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/route.ts#L40-L60) correctly returns `maskOrderForGuest(order)` and sets `isGuestMasked: true`.
* **Vulnerability Identified in Invoice Endpoint:**
  - File: [`src/app/api/orders/[id]/invoice/route.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/[id]/invoice/route.ts#L47-L62) and [lines 222-235](file:///c:/Users/ganen/OneDrive/Desktop/techbox/src/app/api/orders/[id]/invoice/route.ts#L222-L235):
  ```ts
  // src/app/api/orders/[id]/invoice/route.ts:47-51
  if (guestEmail && order.email && order.email.toLowerCase() === sanitizeInput(guestEmail.trim().toLowerCase())) {
    isAuthorized = true;
    actorEmail = order.email;
    actorId = "GUEST_VERIFIED";
  }
  ...
  // Lines 222-233
  return NextResponse.json({
    success: true,
    invoice: {
      invoiceNo,
      invoiceDate,
      orderId: order.id,
      customerName: order.customerName, // EXPOSED
      email: order.email,               // EXPOSED
      phone: order.phone,               // EXPOSED
      address: order.address,           // EXPOSED
    }
  });
  ```
  - **Defect:** Anyone possessing an order ID and guessable billing email can query `/api/orders/<orderId>/invoice?email=<email>&format=json` and extract the customer's full phone number and residential street address in plaintext. The invoice endpoint does NOT require the signed tracking token and does NOT apply PII masking.
  - **Revocation Defect:** Tracking tokens have no revocation/invalidation mechanism upon order cancellation or re-issuance.
* **Test Verification:**
  - Command: `npx vitest run src/app/api/orders/guestPrivacy.test.ts src/app/api/orders/guestOrders.test.ts`
  - Output: 18 passed. (Note: existing tests only verified order lookup, not invoice JSON leakage).
* **Required Remediation:**
  1. In `src/app/api/orders/[id]/invoice/route.ts`, require either a valid HMAC tracking token (`verifyGuestTrackingToken(token, order.id, order.email)`) or an authenticated user session.
  2. Mask `phone`, `email`, and `address` on JSON invoice responses when requested by a guest (`actorId === "GUEST_VERIFIED"`).
  3. Implement an epoch-based or nonce-based token revocation check in `verifyGuestTrackingToken`.

---

### 4. Content Security Policy (Nonce-Based CSP)
* **Status:** **FAIL**
* **Claim:** Nonce-based CSP implemented with per-request unique nonces and removal of unsafe script allowances.
* **Implementation Evidence:**
  - File: [`next.config.ts`](file:///c:/Users/ganen/OneDrive/Desktop/techbox/next.config.ts#L5-L16)
  ```ts
  const contentSecurityPolicy = `
    default-src 'self';
    script-src 'self' 'unsafe-inline' https://checkout.razorpay.com https://accounts.google.com;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    font-src 'self' https://fonts.gstatic.com data:;
    img-src 'self' data: blob: https:;
    connect-src 'self' https://*.razorpay.com https://api.razorpay.com https://*.neon.tech https://*.google.com https://*.ingest.sentry.io https://*.sentry.io;
    frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com;
    frame-ancestors 'none';
    object-src 'none';
    base-uri 'self';
  `.replace(/\s{2,}/g, " ").trim();
  ```
* **Observed Facts:**
  - Nonce generation: **ABSENT**. There is no `crypto.randomBytes(16).toString("base64")` in `middleware.ts`.
  - Header generation: The CSP is statically declared in `next.config.ts` headers array, which is fixed at build time.
  - `'unsafe-inline'`: **STILL PRESENT** in `script-src` and `style-src`.
  - What was actually done: Only `'unsafe-eval'` was removed from `next.config.ts`.
* **Remaining Risks:**
  - Without nonces, any inline script injection vulnerability (stored or reflected DOM XSS) will execute freely in the user's browser under the `'unsafe-inline'` allowance.
* **Required Remediation:**
  1. Generate a cryptographic base64 nonce in `src/middleware.ts` for HTML document requests.
  2. Set `Content-Security-Policy: script-src 'self' 'nonce-${nonce}' https://checkout.razorpay.com https://accounts.google.com;` in middleware response headers.
  3. Pass `x-nonce` to Next.js page renders via request headers.

---

### 5. Production Configuration & Fail-Safe Behavior
* **Status:** **FAIL**
* **Claim:** Required Upstash credentials are confirmed available and the system fails safely when required configuration is missing.
* **Investigation Evidence:**
  - Inspected local environment configuration files:
    - `.env.local`: Contains `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_APP_URL`, `VERCEL_OIDC_TOKEN`.
    - **`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are completely missing from `.env.local`.**
    - `.env.example`: Documents database, S3/R2, and Razorpay keys, but **completely omits Upstash Redis configuration variables.**
  - Fail-safe check:
    - When Upstash configuration is missing in production, the code does NOT fail safe (e.g. blocking startup or throwing a configuration error).
    - It silently executes `checkRateLimitSync()`, falling back to local memory.
* **Remaining Risks:**
  - If merged and deployed to Vercel without manual dashboard environment configuration, the deployment will appear healthy while running entirely on un-synchronized in-memory rate limiting.
* **Required Remediation:**
  1. Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to `.env.example` with documentation.
  2. Implement a startup validation check in production (`src/lib/rateLimit.ts` or `src/middleware.ts`) that asserts Redis credentials exist.

---

### 6. Live Deployment Verification (partsly.in)
* **Status:** **PARTIALLY VERIFIED (PRODUCTION CURRENTLY CLOSED BY MAINTENANCE GATE)**
* **Claim:** Inspect public headers, rate limit responses, and guest order behaviors on live infrastructure.
* **Live Inspection Commands & Actual Responses:**
  - Command: `fetch('https://partsly.in', { method: 'HEAD' })`
  - Output:
    ```
    Status: 200 OK
    server: Vercel
    x-matched-path: /maintenance
    x-robots-tag: noindex, nofollow, noarchive
    retry-after: 86400
    content-security-policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://accounts.google.com; ...
    ```
  - Command: `fetch('https://partsly.in/api/orders?orderId=test&email=test@test.com')`
  - Output:
    ```
    Status: 200 OK
    x-matched-path: /maintenance
    Body: <!DOCTYPE html> ... (Maintenance page HTML)
    ```
* **Observed Facts:**
  - The live production site is currently running commit `fb52f4c` (or earlier) and has `MAINTENANCE_MODE` active.
  - The live CSP header on `partsly.in` still contains `'unsafe-eval'`.
  - Public API routes cannot be evaluated on the live domain without authorized staff bypass cookies because the maintenance middleware intercepts all non-asset requests before reaching route handlers.
  - No production modifications were made during this audit.

---

### 7. Git Integrity & Diff Inspection
* **Status:** **PASS WITH OBSERVATIONS**
* **Claim:** Inspect full diff against master. Ensure zero credential leaks, no accidental dependency bloat, and clean isolation.
* **Diff Summary (`git diff master --stat`):**
  - Total files modified: 22 files (+547 / -101 lines).
  - New dependencies: `@upstash/ratelimit` (v2.0.8), `@upstash/redis` (v1.36.1).
  - Rate limiting call sites: 14 API routes updated to `await checkRateLimit(...)`.
  - Untracked files created:
    - `src/lib/guestPrivacy.ts`
    - `src/app/api/orders/guestPrivacy.test.ts`
    - `PARTSLY_SECURITY_REMEDIATION_REPORT.md`
  - **Observation:** `src/app/page.tsx` was modified (+163 lines) during the remediation branch to fix the mobile hero hardware bento cutoff. While UX-beneficial, frontend component layout changes should ideally be separated from pure security hardening commits.
  - **Credential Safety:** Verified no passwords, API tokens, or secrets were committed to Git.
  - **Master Branch Status:** Master commit `fb52f4c` remains untouched.

---

## Actionable Remediation Roadmap Before Merge Approval

To achieve true production readiness and earn merge approval, the following four fixes must be implemented on `security/production-hardening`:

1. **Fix Redis Fail-Safe in Production:**
   Update `src/lib/rateLimit.ts` so that in `process.env.NODE_ENV === "production"`, missing Upstash credentials or unhandled Redis errors do NOT silently fall back to `new Map()`. Log a critical audit event and enforce fail-closed throttling.
2. **Implement Nonce-Based CSP:**
   Move CSP generation into `src/middleware.ts`. Generate a per-request cryptographic nonce (`crypto.randomBytes(16).toString("base64")`), inject `'nonce-${nonce}'` into `script-src`, and pass `x-nonce` to Next.js.
3. **Patch Invoice Endpoint PII Leak:**
   In `src/app/api/orders/[id]/invoice/route.ts`, require `verifyGuestTrackingToken` or user authentication. Mask `customerName`, `phone`, `email`, and `address` on JSON invoice responses when accessed by guest tokens.
4. **Environment Documentation:**
   Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to `.env.example`.

---

## Verification Sign-Off

* **Audit Verdict:** **REJECTED (PRE-MERGE REMEDIATION REQUIRED)**
* **Current Security Readiness:** **84 / 100** (Solid algorithmic improvements, but blocked by silent Redis fallback, unmasked invoice PII, and missing CSP nonces).
* **Next Action:** Await user authorization before applying remediations 1–4.
