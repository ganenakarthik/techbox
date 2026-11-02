import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Shipping & Campus Delivery Policy | Partsly Hardware Network",
  description: "Information on same-day dispatch across India and 15-30 minute express campus delivery.",
};

export default function ShippingPage() {
  return (
    <div className="wrap py-12 max-w-4xl space-y-8">
      <div className="border-b border-[var(--line)] pb-4 space-y-2">
        <p className="eyebrow text-xs uppercase font-bold text-[var(--accent)] tracking-wider">
          Fulfillment & Logistics
        </p>
        <h1 className="text-3xl font-black tracking-tight text-[var(--text)]">
          Shipping &amp; Campus Delivery Policy
        </h1>
        <p className="text-xs text-[var(--muted)]">
          Fast-Track Logistics for Hardware Innovators across India
        </p>
      </div>

      <div className="space-y-6 text-xs leading-relaxed text-[var(--text)]">
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text)]">1. Two Delivery Options Available</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xl text-[#FF6A00]">school</span>
                <h3 className="font-bold text-sm text-[var(--text)]">Express Campus Delivery</h3>
              </div>
              <p className="text-[var(--muted)]">
                Direct to college main gate, hostel reception, or departmental lab. Handed over via secure 4-digit Delivery OTP.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-[var(--muted)]">
                <li><strong className="text-[var(--text)]">Lead Time:</strong> 15–30 Minutes (Partner Campuses) or Same-Day evening slot.</li>
                <li><strong className="text-[var(--text)]">Cutoff:</strong> Orders placed before 4:00 PM IST delivered same evening.</li>
                <li><strong className="text-[var(--text)]">Cost:</strong> Flat ₹29 (Free for orders above ₹499).</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xl text-[#FF6A00]">local_shipping</span>
                <h3 className="font-bold text-sm text-[var(--text)]">Doorstep Courier Delivery (Pan-India)</h3>
              </div>
              <p className="text-[var(--muted)]">
                Shipped via Bluedart, Delhivery, or DTDC Express with live tracking numbers.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-[var(--muted)]">
                <li><strong className="text-[var(--text)]">Metro Cities:</strong> 24–48 Hours (Bengaluru, Mumbai, Delhi, Hyderabad, Chennai, Pune).</li>
                <li><strong className="text-[var(--text)]">Rest of India:</strong> 2–4 Business Days.</li>
                <li><strong className="text-[var(--text)]">Cost:</strong> Standard ₹49 (100% FREE for orders above ₹999).</li>
              </ul>
            </div>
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
