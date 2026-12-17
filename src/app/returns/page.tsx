import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Refund, Return & Cancellation Policy | Partsly Hardware Network",
  description: "Official Refund, Replacement, 7-Day DOA, and Order Cancellation Policy compliant with Indian E-Commerce consumer guidelines.",
  alternates: {
    canonical: "https://partsly.in/returns",
  },
};

const returnsJsonLd = {
  "@context": "https://schema.org",
  "@type": "MerchantReturnPolicy",
  "@id": "https://partsly.in/returns#policy",
  "name": "Partsly 7-Day DOA & Defect Return Policy",
  "url": "https://partsly.in/returns",
  "applicableCountry": "IN",
  "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
  "merchantReturnDays": 7,
  "returnMethod": "https://schema.org/ReturnByMail",
  "returnFees": "https://schema.org/FreeReturn",
  "refundType": "https://schema.org/FullRefund",
};

export default function ReturnsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(returnsJsonLd) }}
      />
      <div className="wrap py-12 max-w-4xl space-y-8">
      <div className="border-b border-[var(--line)] pb-4 space-y-2">
        <p className="eyebrow text-xs uppercase font-bold text-[var(--accent)] tracking-wider">
          Consumer Protection &amp; Fair Trade
        </p>
        <h1 className="text-3xl font-black tracking-tight text-[var(--text)]">
          Refund, Return &amp; Cancellation Policy
        </h1>
        <p className="text-xs text-[var(--muted)]">
          Last Updated: November 2026 &bull; Compliant with Consumer Protection (E-Commerce) Rules, 2020
        </p>
      </div>

      <div className="space-y-6 text-xs leading-relaxed text-[var(--text)]">
        
        {/* Section 1: Order Cancellation Policy */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text)]">1. Order Cancellation Policy</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-2">
              <h3 className="font-bold text-sm text-[var(--accent)]">Pre-Dispatch Cancellation (Instant &amp; Free)</h3>
              <p className="text-[var(--muted)]">
                Customers can cancel any standard catalog order directly from their <Link href="/account" className="underline text-[var(--accent)] font-bold">Account</Link> or the <Link href="/orders" className="underline text-[var(--accent)] font-bold">Orders Desk</Link> at any time before the status transitions to &quot;Dispatched&quot;.
              </p>
              <p className="text-[var(--muted)]">
                Upon cancellation, the order transitions to CANCELLED in our database, reserved component stock is immediately restocked, and the gateway reversal is transmitted through Razorpay for direct credit back to your original source payment method (UPI, Card, or NetBanking) within 3 to 5 banking business days. Zero cancellation fee is charged.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-2">
              <h3 className="font-bold text-sm text-[var(--text)]">Post-Dispatch Cancellation</h3>
              <p className="text-[var(--muted)]">
                Once a package is handed over to our courier partner (Bluedart, Delhivery, or DTDC) and an AWB tracking code is generated, the shipment cannot be intercepted in transit.
              </p>
              <p className="text-[var(--muted)]">
                You may refuse delivery upon arrival at your doorstep, and the refund will be processed once the parcel returns to our Hyderabad fulfillment facility.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: Manufacturer Defect Only (No General Refunds) */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">2. No Refunds — Manufacturer Defect Replacement Only</h2>
          <p className="text-[var(--muted)]">
            Partsly does not offer general refunds or a 7-day return window for change of mind, incorrect part selection, or post-dispatch orders. Only verified <strong className="text-[var(--text)]">manufacturer defects</strong> are eligible for a replacement.
          </p>
        </section>

        {/* Section 3: How to Claim */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">3. How to File a Manufacturer Defect Claim</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-1">
              <span className="font-bold text-[var(--accent)] block">Step 1: Contact Support</span>
              <p className="text-[var(--muted)]">
                Send your Order ID and unboxing/defect photo or video to <span className="font-bold text-[var(--text)]">karthik@partsly.in</span> or through our <Link href="/contact" className="underline font-bold text-[var(--accent)]">Support Desk</Link>.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-1">
              <span className="font-bold text-[var(--accent)] block">Step 2: Technical Review</span>
              <p className="text-[var(--muted)]">
                Our Hyderabad hardware test engineers review the submission to verify whether it is a genuine manufacturer defect rather than wiring, voltage, or usage damage.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-1">
              <span className="font-bold text-[var(--accent)] block">Step 3: Replacement Dispatch</span>
              <p className="text-[var(--muted)]">
                Once a manufacturer defect is verified, a replacement unit is dispatched to you.
              </p>
            </div>
          </div>
        </section>

        {/* Section 4: Pre-Dispatch Cancellation Settlement */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">4. Pre-Dispatch Cancellation Settlement</h2>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-2">
            <p className="text-[var(--muted)]">
              For eligible pre-dispatch cancellations (before the order status transitions to &quot;Dispatched&quot;), reversals are initiated through Razorpay to the original payment source:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-[var(--muted)]">
              <li><strong className="text-[var(--text)]">UPI Transactions:</strong> Credited to the payer&apos;s linked UPI bank account within 24 to 48 hours.</li>
              <li><strong className="text-[var(--text)]">Debit &amp; Credit Cards:</strong> Settled within 3 to 5 banking business days (subject to issuing bank processing).</li>
              <li><strong className="text-[var(--text)]">NetBanking:</strong> Reversal processed within 2 to 4 business days.</li>
            </ul>
          </div>
        </section>

        {/* Section 5: Custom PCB & 3D Print Quality Guarantee */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">5. Custom PCB &amp; 3D Print Fabrication Guarantee</h2>
          <p className="text-[var(--muted)]">
            Custom manufactured circuit boards and 3D prints are custom-fabricated to customer design files. Because custom jobs cannot be restocked, cancellations must be requested before manufacturing exposure starts. If boards fail flying probe continuity or if 3D prints arrive deformed/out of tolerance from our specifications, we reprint and re-dispatch at zero charge.
          </p>
        </section>

        {/* Section 6: Exclusions */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">6. Non-Eligible Scenarios</h2>
          <ul className="list-disc pl-5 space-y-1 text-[var(--muted)]">
            <li>Damage caused by applying incorrect voltages exceeding component ratings (e.g., 5V logic applied directly to a 3.3V GPIO).</li>
            <li>Physical soldering burns, burnt traces caused by external short circuits, or altered firmware flashing.</li>
            <li>Change of mind, incorrect part ordered by the customer, or issues not caused by a manufacturer defect.</li>
          </ul>
        </section>

        {/* Legal Footer Links */}
        <div className="pt-4 border-t border-[var(--line)] flex flex-wrap gap-4 font-bold text-[var(--accent)]">
          <Link href="/contact" className="hover:underline">
            Contact Support &rarr;
          </Link>
          <Link href="/shipping" className="hover:underline">
            Shipping Policy &rarr;
          </Link>
          <Link href="/terms" className="hover:underline">
            Terms of Service &rarr;
          </Link>
          <Link href="/privacy" className="hover:underline">
            Privacy Policy &rarr;
          </Link>
        </div>
      </div>
    </div>
    </>
  );
}
