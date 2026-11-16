# Partsly (Techbox) - Silicon Sourcing & Rapid Prototyping Platform

Partsly is a high-performance hardware procurement, bill-of-materials (BOM) volume sourcing, custom PCB fabrication, and 3D printing e-commerce platform built on Next.js 15, PostgreSQL (Neon Serverless), Razorpay, and modern transactional infrastructure.

---

## Go-live steps

Follow these exact steps by hand, in order, before directing live customer traffic to the application:

### Step 1: Provision Production PostgreSQL Database (Neon)
1. Sign in to your [Neon Console](https://console.neon.tech).
2. Create a new project named `partsly-production` in your closest region (e.g. `ap-southeast-1` or `ap-south-1`).
3. Copy the pooled connection string:
   ```
   postgresql://[user]:[password]@[endpoint].neon.tech/neondb?sslmode=require
   ```
4. Save this as `DATABASE_URL` and `NEON_DATABASE_URL`.

### Step 2: Seed the 228-SKU Products Table & Schema Constraints
Run the authoritative database seeder from your local terminal with the production database URL:
```bash
node --experimental-strip-types scripts/seed-products.mjs "postgresql://[user]:[password]@[endpoint].neon.tech/neondb?sslmode=require"
```
Verify the output confirms:
- Non-negative stock constraint applied (`chk_products_stock_non_negative`)
- 228 manufacturer SKUs upserted into the `products` table
- `inventory_ledger` audit table created

### Step 3: Configure Razorpay Live Payment Gateway & Webhooks
1. Log in to the [Razorpay Dashboard](https://dashboard.razorpay.com).
2. Switch toggle from **Test Mode** to **Live Mode**.
3. Go to **Settings &rarr; API Keys** &rarr; Generate Key. Note down `RAZORPAY_KEY_ID` (`rzp_live_...`) and `RAZORPAY_KEY_SECRET`.
4. Go to **Settings &rarr; Webhooks** &rarr; Add New Webhook:
   - **Webhook URL:** `https://partsly.in/api/webhooks/razorpay`
   - **Secret:** Generate a high-entropy string (set as `RAZORPAY_WEBHOOK_SECRET`)
   - **Active Events to Select:**
     - `payment.captured`
     - `payment.failed`
     - `order.paid`

### Step 4: Configure Transactional Email via Resend
1. Sign in to [Resend](https://resend.com) &rarr; Add Domain: `partsly.in`.
2. Add the required DKIM, SPF, and MX DNS records to your DNS provider (Cloudflare / Namecheap).
3. Wait for domain verification.
4. Go to **API Keys** &rarr; Create API Key with Sending access.
5. Set `RESEND_API_KEY` and ensure `EMAIL_FROM=Partsly Orders <orders@partsly.in>`.

### Step 5: Configure Sentry Real-Time Error Monitoring
1. Log in to [Sentry.io](https://sentry.io) &rarr; Projects &rarr; Create Project (Select Next.js).
2. Copy the client/server DSN:
   - `SENTRY_DSN`
   - `NEXT_PUBLIC_SENTRY_DSN`
3. Generate a Sentry Internal Integration Auth Token and set `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, and `SENTRY_PROJECT`.

### Step 6: Deploy to Vercel & Set Production Environment Variables
1. Push `master` to your GitHub repository.
2. In the [Vercel Dashboard](https://vercel.com) &rarr; Project Settings &rarr; **Environment Variables**, paste all production variables from [`.env.example`](./.env.example):
   - `DATABASE_URL` & `NEON_DATABASE_URL`
   - `NEXT_PUBLIC_APP_URL=https://partsly.in`
   - `SESSION_SECRET` (generate 64 hex characters)
   - `JWT_SECRET` (generate 64 hex characters)
   - `CHECKOUT_SECRET` (generate 64 hex characters)
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
   - `RESEND_API_KEY` & `EMAIL_FROM`
   - `CRON_SECRET` (generate at least 32 random characters)
   - `MAINTENANCE_MODE=true` (keeps site safely in maintenance mode during initial setup)
   - `MAINTENANCE_PASSKEY` (comma-separated staff bypass codes)
   - `SENTRY_DSN` & `NEXT_PUBLIC_SENTRY_DSN`
   - `COMPANY_GSTIN` & `ADMIN_EMAIL`
3. Trigger a fresh deployment (`Redeploy`).

### Step 7: Verify Outbox Worker Vercel Cron Job
1. In Vercel Project Settings &rarr; **Cron Jobs**, confirm that the cron defined in [`vercel.json`](./vercel.json) is detected:
   - Path: `/api/cron/process-outbox`
   - Schedule: `* * * * *` (Every 1 minute)
2. Verify in Cron execution logs that the endpoint returns `200 OK` (using the automatic `Authorization: Bearer <CRON_SECRET>` header).

### Step 8: Perform End-to-End Live Verification & Lift Maintenance Gate
1. Perform a live ₹1 test transaction using Razorpay Test/Live mode:
   - Signup &rarr; Verify Email via link &rarr; Add Item to Cart &rarr; Checkout &rarr; Payment &rarr; Order Confirmation.
   - Verify stock decrements in `products` table and an entry is created in `inventory_ledger`.
   - Verify transactional email is received in customer inbox.
2. When completely ready to launch, set `MAINTENANCE_MODE="false"` in your Vercel Project Environment Variables to open the platform to public makers and enterprise engineering teams.
   > **⚠️ CRITICAL WARNING:** The maintenance gate is fail-safe: if `MAINTENANCE_MODE` is unset or set to anything other than `"false"` in production, the site remains strictly **CLOSED** to the public with all unauthenticated visitors redirected to `/maintenance`. Setting `MAINTENANCE_MODE="false"` is the authoritative trigger that opens the entire site to public customer traffic.

---

## Development & Test Commands

```bash
# Run all unit and integration tests (450+ tests)
npm test

# Run isolated database seeding
npm run seed:products

# Run production build
npm run build
```
