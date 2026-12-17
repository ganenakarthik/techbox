import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Return Policy | Partsly Hardware Network",
  description:
    "Return Policy for Partsly Hardware Network: we do not accept returns once orders or custom fabrications are dispatched or delivered.",
  alternates: {
    canonical: "https://partsly.in/returns",
  },
};

export default function ReturnsPage() {
  return (
    <div className="wrap py-12 max-w-4xl space-y-8">
      <div className="border-b border-[var(--line)] pb-4 space-y-2">
        <p className="eyebrow text-xs uppercase font-bold text-[var(--accent)] tracking-wider">
          Store &amp; Order Policy
        </p>
        <h1 className="text-3xl font-black tracking-tight text-[var(--text)]">
          Return Policy
        </h1>
        <p className="text-xs text-[var(--muted)]">
          Last Updated: December 2026 &bull; Partsly Hardware Network
        </p>
      </div>

      <div className="space-y-6 text-xs leading-relaxed text-[var(--text)]">
        {/* Section 1: No Returns Policy */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text)]">1. No Returns Policy</h2>
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 space-y-2.5">
            <h3 className="font-bold text-sm text-[#171717]">
              We Do Not Accept Returns — All Sales Are Final
            </h3>
            <p className="text-[var(--muted)]">
              Partsly does <strong className="text-[#171717]">not accept returns</strong> on any electronic components, integrated circuits, development boards, sensors, power modules, or custom-fabricated parts once an order has been dispatched or delivered.
            </p>
            <p className="text-[var(--muted)]">
              Due to Electrostatic Discharge (ESD) sensitivity, moisture/soldering exposure, and strict silicon authenticity controls, we cannot inspect, restock, or resell hardware once it leaves our ESD-controlled fulfillment facility. Please double-check pinouts, operating voltages, package footprints, and technical specifications before placing your order.
            </p>
          </div>
        </section>

        {/* Section 2: Order Cancellation Policy */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text)]">2. Order Cancellation Policy</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-2">
              <h3 className="font-bold text-sm text-[var(--text)]">Pre-Dispatch Cancellation</h3>
              <p className="text-[var(--muted)]">
                Customers can cancel an unshipped standard catalog order from their{" "}
                <Link href="/account" className="underline text-[var(--accent)] font-bold">
                  Account
                </Link>{" "}
                or the{" "}
                <Link href="/orders" className="underline text-[var(--accent)] font-bold">
                  Orders Desk
                </Link>{" "}
                before the order status transitions to &quot;Dispatched&quot;.
              </p>
              <p className="text-[var(--muted)]">
                Once cancelled prior to dispatch, reserved component inventory is released back to stock and your order record is marked as Cancelled.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-2">
              <h3 className="font-bold text-sm text-[var(--text)]">Post-Dispatch Policy</h3>
              <p className="text-[var(--muted)]">
                Once a package is handed over to our courier partner (Bluedart, Delhivery, or DTDC) and an AWB tracking code is generated, the shipment cannot be cancelled, intercepted in transit, or returned.
              </p>
              <p className="text-[var(--muted)]">
                All orders are final once dispatched from our fulfillment hub.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Custom PCB & 3D Print Fabrication */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">
            3. Custom PCB &amp; 3D Print Fabrication Orders
          </h2>
          <p className="text-[var(--muted)]">
            Custom manufactured circuit boards and 3D prints are fabricated strictly to customer Gerber/STL files. These orders are non-returnable, and cancellations cannot be accepted once manufacturing production begins.
          </p>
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
  );
}
