import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Terms of Service | Partsly Hardware Network",
  description: "Terms and conditions governing component procurement, custom PCB manufacturing, and 3D printing.",
};

export default function TermsPage() {
  return (
    <div className="wrap py-12 max-w-4xl space-y-8">
      <div className="border-b border-[var(--line)] pb-4 space-y-2">
        <p className="eyebrow text-xs uppercase font-bold text-[var(--accent)] tracking-wider">
          Legal Agreement
        </p>
        <h1 className="text-3xl font-black tracking-tight text-[var(--text)]">
          Terms of Service & Conditions of Use
        </h1>
        <p className="text-xs text-[var(--muted)]">
          Last updated: November 2026 • Partsly Technologies
        </p>
      </div>

      <div className="space-y-6 text-xs leading-relaxed text-[var(--text)]">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">1. Platform Operations</h2>
          <p className="text-[var(--muted)]">
            By accessing partsly.in or placing an order, you agree to these Terms. Partsly provides factory-direct electronic components, rapid 1-6 layer custom PCB fabrication, high-precision FDM/SLA 3D printing, and engineering project prototyping.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">2. 100% Genuine Silicon & Component Sourcing</h2>
          <p className="text-[var(--muted)]">
            All ICs, sensors, development boards, and modules sold on Partsly are sourced directly from authorized factory distributors (including Espressif, STMicroelectronics, Raspberry Pi Foundation, and Microchip). Every component undergoes incoming electrical quality checks.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">3. Custom PCB Fabrication & 3D Tolerances</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)]">
            <li><strong className="text-[var(--text)]">PCB Standards:</strong> Fabricated to IPC-A-600 Class 2 standards with 100% flying probe electrical testing. Standard board dimension tolerance is ±0.2mm.</li>
            <li><strong className="text-[var(--text)]">3D Printing:</strong> Standard dimensional tolerance is ±0.3mm for FDM (PLA/PETG/ABS) and ±0.1mm for SLA Tough Resin.</li>
            <li><strong className="text-[var(--text)]">Customer Gerber / STL Integrity:</strong> Customers are responsible for verifying their design clearances, pinouts, and DFM rules prior to order confirmation.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">4. Payments & Invoicing</h2>
          <p className="text-[var(--muted)]">
            All transactions are processed in Indian Rupees (INR) with integrated 18% GST. Payment is accepted via UPI (with verifiable 12-digit UTR transaction reference) and online payment gateways. Official GST tax invoices with HSN codes are generated for all orders.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">5. Limitation of Liability</h2>
          <p className="text-[var(--muted)]">
            Partsly components and prototyping services are designed for commercial R&amp;D, academic research, and hardware innovation. Partsly is not liable for indirect damages arising from circuit miswiring, incorrect supply voltages, or reverse polarity connection by the user.
          </p>
        </section>

        <div className="pt-4 border-t border-[var(--line)] flex gap-4">
          <Link href="/privacy" className="text-[var(--accent)] hover:underline font-bold">
            Privacy Policy →
          </Link>
          <Link href="/returns" className="text-[var(--accent)] hover:underline font-bold">
            Return & Refund Policy →
          </Link>
        </div>
      </div>
    </div>
  );
}
