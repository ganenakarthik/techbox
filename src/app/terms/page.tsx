import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Terms of Service | Partsly Hardware Network",
  description: "Terms and conditions governing component procurement, custom PCB manufacturing, and 3D printing.",
  alternates: {
    canonical: "https://partsly.in/terms",
  },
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
            By accessing partsly.in or placing an order, you agree to these Terms. Partsly Technologies (trading as &quot;Partsly&quot;) operates this platform to provide factory-direct electronic components, rapid 1-6 layer custom PCB fabrication, high-precision FDM/SLA 3D printing, and engineering project prototyping across India.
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

        <section className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text)]">4. Statutory Taxation &amp; GST Invoicing</h2>
          <p className="text-[var(--muted)]">
            All prices and quotations are denominated in Indian Rupees (INR) and comply with statutory Goods and Services Tax (GST) regulations under the following harmonized classifications:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-[var(--muted)] text-xs">
            <li><strong className="text-[var(--text)]">HSN 85423100:</strong> Electronic integrated circuits, microcontrollers (ESP32, RP2040, STM32), and logic processor boards.</li>
            <li><strong className="text-[var(--text)]">HSN 85340000:</strong> Bare Printed Circuit Boards (PCBs) and copper-clad laminates.</li>
            <li><strong className="text-[var(--text)]">SAC 998898:</strong> Additive manufacturing, 3D printing fabrication, and prototyping job-work services.</li>
          </ul>
          <p className="text-[var(--muted)] text-xs">
            Official GST tax invoices featuring statutory CGST/SGST (for intra-state Telangana consignments) or IGST (for inter-state dispatches) are generated and made available on the customer order tracking portal immediately upon payment settlement. B2B buyers may input their company GSTIN during checkout to claim statutory Input Tax Credit (ITC).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">5. Limitation of Liability</h2>
          <p className="text-[var(--muted)]">
            Partsly Technologies components and prototyping services are designed for commercial R&amp;D, academic research, and hardware innovation. Partsly Technologies is not liable for indirect damages arising from circuit miswiring, incorrect supply voltages, or reverse polarity connection by the user.
          </p>
        </section>

        <div className="pt-4 border-t border-[var(--line)] flex flex-wrap gap-4">
          <Link href="/privacy" className="text-[var(--accent)] hover:underline font-bold">
            Privacy Policy →
          </Link>
          <Link href="/shipping" className="text-[var(--accent)] hover:underline font-bold">
            Shipping Policy →
          </Link>
          <Link href="/returns" className="text-[var(--accent)] hover:underline font-bold">
            Return Policy →
          </Link>
        </div>
      </div>
    </div>
  );
}
