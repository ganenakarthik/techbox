import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Return & Refund Policy | Partsly Hardware Network",
  description: "Partsly's 7-Day DOA replacement and refund policy for electronics and hardware.",
};

export default function ReturnsPage() {
  return (
    <div className="wrap py-12 max-w-4xl space-y-8">
      <div className="border-b border-[var(--line)] pb-4 space-y-2">
        <p className="eyebrow text-xs uppercase font-bold text-[var(--accent)] tracking-wider">
          Customer Protection
        </p>
        <h1 className="text-3xl font-black tracking-tight text-[var(--text)]">
          Return, Replacement &amp; DOA Policy
        </h1>
        <p className="text-xs text-[var(--muted)]">
          7-Day Defective on Arrival (DOA) Guarantee for Hardware Engineers
        </p>
      </div>

      <div className="space-y-6 text-xs leading-relaxed text-[var(--text)]">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">1. 7-Day Defective on Arrival (DOA) Guarantee</h2>
          <p className="text-[var(--muted)]">
            If an electronic component, development board, or sensor is received in a non-functional state due to manufacturing defect or shipping transit damage, Partsly provides an instant replacement or 100% refund within 7 days of delivery.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">2. How to File a DOA or Defect Claim</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-1">
              <span className="font-bold text-[var(--accent)] block">Step 1: Contact Support</span>
              <p className="text-[var(--muted)]">Send your Order ID and photo/video of the issue via WhatsApp to <span className="font-bold text-[var(--text)]">+91 70326 35858</span> or email <span className="font-bold text-[var(--text)]">orders@partsly.in</span>.</p>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-1">
              <span className="font-bold text-[var(--accent)] block">Step 2: Technical Review</span>
              <p className="text-[var(--muted)]">Our hardware engineers review the test setup within 4 hours to verify if it is a firmware configuration issue or physical hardware defect.</p>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-1">
              <span className="font-bold text-[var(--accent)] block">Step 3: Dispatch or Refund</span>
              <p className="text-[var(--muted)]">Upon verification, a replacement unit is dispatched immediately via express courier, or funds are returned to your source account.</p>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">3. Custom PCB &amp; 3D Print Quality Guarantee</h2>
          <p className="text-[var(--muted)]">
            Custom manufactured circuit boards and 3D prints are custom-fabricated to your specific design files. If boards fail flying probe continuity or if 3D prints arrive deformed/out of tolerance from our specifications, we reprint and re-dispatch at zero cost.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">4. Exclusions</h2>
          <ul className="list-disc pl-5 space-y-1 text-[var(--muted)]">
            <li>Damage caused by applying incorrect voltages exceeding component ratings (e.g., 5V logic to a 3.3V GPIO).</li>
            <li>Physical soldering damage or burnt traces caused by external short circuits.</li>
          </ul>
        </section>

        <div className="pt-4 border-t border-[var(--line)] flex gap-4">
          <Link href="/shipping" className="text-[var(--accent)] hover:underline font-bold">
            Shipping & Campus Delivery →
          </Link>
          <Link href="/terms" className="text-[var(--accent)] hover:underline font-bold">
            Terms of Service →
          </Link>
        </div>
      </div>
    </div>
  );
}
