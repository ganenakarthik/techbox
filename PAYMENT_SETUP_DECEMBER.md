# Payment Setup Checklist (Scheduled for December)

## Overview
This reminder is scheduled for **December 2026** to complete the payment setup for Partsly. The codebase is already 100% written, tested (472 passing tests), and ready. You only need to plug in live credentials once you have your individual or business merchant account.

---

## 2 Ways to Go Live in December

### Option A: Razorpay Individual Account (No Company / Current Account Needed)
1. Sign in to [dashboard.razorpay.com](https://dashboard.razorpay.com).
2. Choose **"Individual / Freelancer / Unregistered"**.
3. Upload your personal **PAN**, **Aadhaar**, and **Savings Bank Account** details.
4. Once verified (usually 24–48 hours), switch toggle from *Test Mode* to *Live Mode*.
5. Copy:
   * `RAZORPAY_KEY_ID` (`rzp_live_...`)
   * `RAZORPAY_KEY_SECRET`
6. In **Settings &rarr; Webhooks**, add `https://partsly.in/api/webhooks/razorpay` and copy `RAZORPAY_WEBHOOK_SECRET`.
7. Paste these 3 keys into your Vercel Project Environment Variables.

---

### Option B: Free Government Udyam (MSME) Registration & Business Account
1. Visit [udyamregistration.gov.in](https://udyamregistration.gov.in) (100% free, 10 minutes with Aadhaar + PAN).
2. Download the official MSME certificate for **"Partsly"**.
3. Open a zero-balance business current account or apply directly to PhonePe Business PG / Razorpay as a registered firm.
4. Plug in live credentials to Vercel.

---

## Final Vercel Go-Live Checklist (December)
Once your keys are ready:
- [ ] Add `RAZORPAY_KEY_ID` (or `PHONEPE_MERCHANT_ID`) to Vercel
- [ ] Add `RAZORPAY_KEY_SECRET` (or `PHONEPE_SALT_KEY`) to Vercel
- [ ] Add `RAZORPAY_WEBHOOK_SECRET` to Vercel
- [ ] Add `CHECKOUT_SECRET` (generate random 32-character string)
- [ ] Add `CRON_SECRET` (generate random 32-character string)
- [ ] Set `MAINTENANCE_MODE="false"` in Vercel to open the site to the public!
