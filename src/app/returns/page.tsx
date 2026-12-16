import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Return, Replacement & Cancellation Policy | Partsly Hardware Network",
  description:
    "Official Return, Replacement, 7-Day DOA Exchange, and Order Cancellation Policy for Partsly. Replacements only — no monetary refunds.",
  alternates: {
    canonical: "https://partsly.in/returns",
  },
};

const returnsJsonLd = {
  "@context": "https://schema.org",
  "@type": "MerchantReturnPolicy",
  "@id": "https://partsly.in/returns#policy",
  name: "Partsly 7-Day DOA Replacement & Return Policy",
  url: "https://partsly.in/returns",
  applicableCountry: "IN",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 7,
  returnMethod: "https://schema.org/ReturnByMail",
  returnFees: "https://schema.org/FreeReturn",
  refundType: "https://schema.org/ExchangeRefund",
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
            Order Terms &amp; Replacement Standards
          </p>
          <h1 className="text-3xl font-black tracking-tight text-[var(--text)]">
            Return, Replacement &amp; Cancellation Policy
          </h1>
          <p className="text-xs text-[var(--muted)]">
            Last Updated: December 2026 &bull; Replacement-Only Hardware Policy (No Cash or Monetary Refunds)
          </p>
        </div>

        <div className="space-y-6 text-xs leading-relaxed text-[var(--text)]">
          {/* Policy Highlight */}
          <div className="rounded-2xl border border-neutral-300 bg-neutral-50 p-4 space-y-1.5">
            <h2 className="text-sm font-bold text-[var(--text)]">
              Important Notice: Replacement Only (No Refund Option)
            </h2>
            <p className="text-[var(--muted)]">
              Partsly does <strong>not</strong> offer cash, bank, UPI, or card refunds on purchased electronic components or custom fabrication orders. All verified defective or transit-damaged items are resolved strictly through a <strong>free replacement unit</strong> (or equivalent store credit if an item is discontinued/out of stock).
            </p>
          </div>

          {/* Section 1: Order Cancellation Policy */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-[var(--text)]">1. Order Cancellation Policy</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-2">
                <h3 className="font-bold text-sm text-[var(--text)]">Pre-Dispatch Cancellation</h3>
                <p className="text-[var(--muted)]">
                  Customers can cancel an unshipped standard catalog order directly from their{" "}
                  <Link href="/account" className="underline text-[var(--accent)] font-bold">
                    Account
                  </Link>{" "}
                  or the{" "}
                  <Link href="/orders" className="underline text-[var(--accent)] font-bold">
                    Orders Desk
                  </Link>{" "}
                  before the order transitions to &quot;Dispatched&quot;.
                </p>
                <p className="text-[var(--muted)]">
                  Once cancelled prior to dispatch, reserved component inventory is released back to stock and your order record is marked as Cancelled. Please verify component compatibility before placing an order, as monetary refunds are not offered.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-2">
                <h3 className="font-bold text-sm text-[var(--text)]">Post-Dispatch Policy</h3>
                <p className="text-[var(--muted)]">
                  Once a package is handed over to our courier partner (Bluedart, Delhivery, or DTDC) and an AWB tracking code is generated, the shipment cannot be cancelled, intercepted, or refunded.
                </p>
                <p className="text-[var(--muted)]">
                  Orders delivered in intact condition are non-returnable unless covered by our 7-Day Defective/Damaged Replacement Policy below.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: 7-Day Replacement Policy */}
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[var(--text)]">
              2. 7-Day Defective or Transit-Damaged Return &amp; Replacement
            </h2>
            <p className="text-[var(--muted)]">
              If an electronic component, sensor module, development board, or tool arrives physically damaged in transit or fails initial power-on verification within <strong>7 days of verified delivery</strong>, Partsly will arrange a return inspection and dispatch a <strong>brand-new replacement unit at zero extra cost</strong>.
            </p>
          </section>

          {/* Section 3: How to Request a Return / Replacement */}
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[var(--text)]">
              3. How to Request a Return &amp; Replacement
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-1">
                <span className="font-bold text-[var(--text)] block">Step 1: Submit Claim</span>
                <p className="text-[var(--muted)]">
                  Send your Order ID and clear photo/video evidence of the defect or damage to{" "}
                  <span className="font-bold text-[var(--text)]">karthik@partsly.in</span> or via our{" "}
                  <Link href="/contact" className="underline font-bold text-[var(--accent)]">
                    Support Desk
                  </Link>{" "}
                  within 7 days of delivery.
                </p>
              </div>
              <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-1">
                <span className="font-bold text-[var(--text)] block">Step 2: Technical Verification</span>
                <p className="text-[var(--muted)]">
                  Our hardware engineers inspect the issue to rule out wiring, driver, or power-supply configuration errors and approve return pickup if required.
                </p>
              </div>
              <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-1">
                <span className="font-bold text-[var(--text)] block">Step 3: Replacement Dispatch</span>
                <p className="text-[var(--muted)]">
                  Upon verification, a tested replacement component is express-dispatched to your delivery address at no additional shipping charge.
                </p>
              </div>
            </div>
          </section>

          {/* Section 4: Custom PCB & 3D Print Fabrication */}
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[var(--text)]">
              4. Custom PCB &amp; 3D Print Fabrication Policy
            </h2>
            <p className="text-[var(--muted)]">
              Custom manufactured circuit boards and 3D prints are fabricated strictly to customer Gerber/STL files and cannot be returned, cancelled once production starts, or refunded. If fabricated PCBs fail electrical continuity testing or 3D prints arrive deformed outside stated tolerances, Partsly will reprint and re-dispatch the affected units at zero charge.
            </p>
          </section>

          {/* Section 5: Non-Returnable Scenarios */}
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[var(--text)]">5. Non-Returnable Scenarios</h2>
            <ul className="list-disc pl-5 space-y-1 text-[var(--muted)]">
              <li>Damage caused by applying incorrect supply voltages or reverse polarity exceeding component ratings (e.g., 5V applied to a 3.3V GPIO pin).</li>
              <li>Physical soldering burns, lifted PCB pads, external short circuits, or altered firmware flashing.</li>
              <li>Change-of-mind purchases or requests submitted after the 7-day post-delivery window.</li>
              <li>All monetary refund requests — Partsly operates strictly on replacement for verified hardware defects.</li>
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
