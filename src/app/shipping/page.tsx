import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Shipping & Fulfillment Policy | Partsly Hardware Network",
  description: "Standard express doorstep courier dispatch across all Indian pincodes with same-day shipping.",
};

export default function ShippingPage() {
  return (
    <div className="wrap py-12 max-w-4xl space-y-8">
      <div className="border-b border-[var(--line)] pb-4 space-y-2">
        <p className="eyebrow text-xs uppercase font-bold text-[var(--accent)] tracking-wider">
          Fulfillment & Logistics
        </p>
        <h1 className="text-3xl font-black tracking-tight text-[var(--text)]">
          Shipping &amp; Fulfillment Policy
        </h1>
        <p className="text-xs text-[var(--muted)]">
          Standard Doorstep Courier Logistics for Hardware Innovators across India
        </p>
      </div>

      <div className="space-y-6 text-xs leading-relaxed text-[var(--text)]">
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text)]">1. Pan-India Doorstep Courier Delivery</h2>
          
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-xl text-[#FF6A00]">local_shipping</span>
              <h3 className="font-bold text-sm text-[var(--text)]">Express Doorstep Courier Delivery</h3>
            </div>
            <p className="text-[var(--muted)]">
              All orders are packaged in anti-static ESD-shielded enclosures and dispatched via verified courier partners including Blue Dart, Delhivery, DTDC, and India Post Speed Post.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)]">
              <li><strong className="text-[var(--text)]">Shipping Rate:</strong> Flat ₹49 express delivery across all serviceable Indian pincodes.</li>
              <li><strong className="text-[var(--text)]">Free Delivery Threshold:</strong> 100% FREE express shipping on orders of ₹1,000 and above.</li>
              <li><strong className="text-[var(--text)]">Metro Delivery Time:</strong> 24–48 Hours (Bengaluru, Mumbai, Delhi-NCR, Hyderabad, Chennai, Pune, Kolkata).</li>
              <li><strong className="text-[var(--text)]">Rest of India:</strong> 2–4 Business Days with end-to-end tracking.</li>
            </ul>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">2. Same-Day Dispatch Commitment</h2>
          <p className="text-[var(--muted)]">
            All catalog hardware component orders placed before 3:00 PM IST on business days are dispatched on the same day from our Bengaluru fulfillment center.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">3. Custom Manufacturing Lead Times</h2>
          <ul className="list-disc pl-5 space-y-1 text-[var(--muted)]">
            <li><strong className="text-[var(--text)]">Custom 2-Layer FR-4 PCB:</strong> 24–72 hours fabrication lead time + express shipping.</li>
            <li><strong className="text-[var(--text)]">3D Printing STL Parts:</strong> 12–24 hours machine run time + post-curing and cleaning.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">4. Tracking Your Order</h2>
          <p className="text-[var(--muted)]">
            Once dispatched, a live courier AWB tracking link is sent directly via email and updated on your <Link href="/account" className="text-[var(--accent)] underline font-bold">Account Orders Desk</Link>.
          </p>
        </section>

        <div className="pt-4 border-t border-[var(--line)] flex gap-4">
          <Link href="/returns" className="text-[var(--accent)] hover:underline font-bold">
            Return & Refund Policy →
          </Link>
          <Link href="/privacy" className="text-[var(--accent)] hover:underline font-bold">
            Privacy Policy →
          </Link>
        </div>
      </div>
    </div>
  );
}
