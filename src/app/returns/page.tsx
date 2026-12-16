import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Order Cancellation Policy | Partsly Hardware Network",
  description:
    "Order cancellation and custom fabrication order guidelines for Partsly Hardware Network.",
  alternates: {
    canonical: "https://partsly.in/returns",
  },
};

export default function ReturnsPage() {
  return (
    <div className="wrap py-12 max-w-4xl space-y-8">
      <div className="border-b border-[var(--line)] pb-4 space-y-2">
        <p className="eyebrow text-xs uppercase font-bold text-[var(--accent)] tracking-wider">
          Order Terms
        </p>
        <h1 className="text-3xl font-black tracking-tight text-[var(--text)]">
          Order Cancellation Policy
        </h1>
        <p className="text-xs text-[var(--muted)]">
          Last Updated: December 2026 &bull; Partsly Hardware Network
        </p>
      </div>

      <div className="space-y-6 text-xs leading-relaxed text-[var(--text)]">
        {/* Section 1: Order Cancellation Policy */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text)]">1. Order Cancellation Policy</h2>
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
                Once cancelled prior to dispatch, reserved component inventory is released back to stock and your order record is marked as Cancelled. Please verify component compatibility and specifications prior to placing your order.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-2">
              <h3 className="font-bold text-sm text-[var(--text)]">Post-Dispatch Policy</h3>
              <p className="text-[var(--muted)]">
                Once a package is handed over to our courier partner (Bluedart, Delhivery, or DTDC) and an AWB tracking code is generated, the shipment cannot be cancelled or intercepted in transit.
              </p>
              <p className="text-[var(--muted)]">
                All orders are final once dispatched from our fulfillment hub.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: Custom PCB & 3D Print Fabrication */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">
            2. Custom PCB &amp; 3D Print Fabrication Orders
          </h2>
          <p className="text-[var(--muted)]">
            Custom manufactured circuit boards and 3D prints are fabricated strictly to customer Gerber/STL files. Cancellations cannot be accepted once manufacturing production begins.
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
