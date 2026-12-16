import React from "react";
import Link from "next/link";
import { Truck, Clock, ShieldCheck, Layers, Box, CheckCircle } from "lucide-react";
import {
  DAILY_DISPATCH_CUTOFF_IST,
  FULFILLMENT_SERVICE_LEVELS,
} from "@/lib/fulfillmentConstants";

export const metadata = {
  title: "Shipping & Fulfillment Policy | Partsly Hardware Network",
  description: "Clear service-level standards for component dispatch, custom PCB fabrication, 3D printing, and Hyderabad local delivery transit times.",
  alternates: {
    canonical: "https://partsly.in/shipping",
  },
};

export default function ShippingPage() {
  return (
    <div className="wrap py-12 max-w-4xl space-y-10">
      <div className="border-b border-[var(--line)] pb-5 space-y-2">
        <p className="eyebrow text-xs uppercase font-bold text-[var(--accent)] tracking-wider">
          Fulfillment &amp; Logistics Standards
        </p>
        <h1 className="text-3xl font-black tracking-tight text-[var(--text)]">
          Shipping &amp; Fulfillment Policy
        </h1>
        <p className="text-xs text-[var(--muted)]">
          Transparent, verified service-level agreements (SLA) for engineers, makers, and deep-tech teams across India.
        </p>
      </div>

      {/* Service-Level Source of Truth Master Table */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-[var(--text)] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#FF6A00]" />
            1. Service-Level Breakdown (Order to Doorstep Delivery)
          </h2>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            To prevent confusion between manufacturing turnaround and courier delivery, every order lifecycle is strictly broken down into 5 sequential phases:
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-1">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--line)] bg-[var(--surface-muted)] text-[var(--text)] font-bold">
                <th className="p-3">Order Category</th>
                <th className="p-3">1. Processing</th>
                <th className="p-3">2. Manufacturing</th>
                <th className="p-3">3. Dispatch Time</th>
                <th className="p-3">4. Transit Time</th>
                <th className="p-3">5. Est. Delivery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)] text-[var(--muted)]">
              {/* Row 1: In-Stock Catalog Components */}
              <tr className="hover:bg-black/[0.02]">
                <td className="p-3 font-semibold text-[var(--text)]">
                  <div>In-Stock Catalog SKUs</div>
                  <span className="text-[10px] text-[#FF6A00] font-bold">Off-The-Shelf Silicon</span>
                </td>
                <td className="p-3">1–2 hrs (ESD pick &amp; pack)</td>
                <td className="p-3 text-emerald-600 font-medium">None (In-Stock)</td>
                <td className="p-3">
                  <span className="font-semibold text-[var(--text)]">Same-Day</span>
                  <div className="text-[10px]">if ordered before {DAILY_DISPATCH_CUTOFF_IST}</div>
                </td>
                <td className="p-3">
                  <div>Metro: 24–48h</div>
                  <div>Hyderabad: 1–2 days</div>
                </td>
                <td className="p-3 font-bold text-[var(--text)]">
                  <div>Metro: 1–3 days</div>
                  <div>Hyderabad: 1–3 days</div>
                </td>
              </tr>

              {/* Row 2: Custom PCB Fabrication */}
              <tr className="hover:bg-black/[0.02]">
                <td className="p-3 font-semibold text-[var(--text)]">
                  <div>Custom PCB Fabrication</div>
                  <span className="text-[10px] text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded font-bold">Active &bull; 100% E-Test</span>
                </td>
                <td className="p-3 text-[var(--muted)]">Automated DRC Check</td>
                <td className="p-3 text-[var(--muted)]">
                  4–6 business days
                  <div className="text-[10px]">Fabrication &amp; Flying Probe</div>
                </td>
                <td className="p-3 text-[var(--muted)]">BlueDart / Delhivery Express</td>
                <td className="p-3 text-[var(--muted)]">
                  <div>Metro: 24–48h</div>
                  <div>Hyderabad: 1–2 days</div>
                </td>
                <td className="p-3 font-semibold text-emerald-700">
                  Included in Quote
                </td>
              </tr>

              {/* Row 3: 3D Printing Prototyping */}
              <tr className="hover:bg-black/[0.02]">
                <td className="p-3 font-semibold text-[var(--text)]">
                  <div>3D Printing On-Demand</div>
                  <span className="text-[10px] text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded font-bold">Active &bull; FDM &amp; Resin</span>
                </td>
                <td className="p-3 text-[var(--muted)]">Browser STL Slicing</td>
                <td className="p-3 text-[var(--muted)]">
                  2–3 business days
                  <div className="text-[10px]">Print, Cure &amp; Deburr</div>
                </td>
                <td className="p-3 text-[var(--muted)]">BlueDart / Delhivery Express</td>
                <td className="p-3 text-[var(--muted)]">
                  <div>Metro: 24–48h</div>
                  <div>Hyderabad: 1–2 days</div>
                </td>
                <td className="p-3 font-semibold text-emerald-700">
                  Included in Quote
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-3 text-[11px] text-[var(--muted)] bg-emerald-50/60 p-3 rounded-xl border border-emerald-200/50">
          <strong>Note on Custom Manufacturing:</strong> Custom PCB fabrication and 3D printing orders are manufactured to your exact CAD/Gerber specifications and dispatched in vacuum-sealed moisture-barrier protective packaging with tracked express courier delivery.
        </div>
      </section>

      {/* Section 2: Daily Dispatch Cutoff */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--text)] flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#FF6A00]" />
          2. Daily Dispatch Cutoff &amp; Logistics Hub
        </h2>
        
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#FF6A00]">
            <CheckCircle className="w-4 h-4" />
            <span>Authoritative Cutoff: {DAILY_DISPATCH_CUTOFF_IST} (Monday through Saturday)</span>
          </div>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            All in-stock component orders placed before <strong>{DAILY_DISPATCH_CUTOFF_IST}</strong> on business days are packaged in ESD-safe protective shielding and handed over to courier hubs on the <strong>same day</strong> from our Hyderabad, Telangana logistics center.
          </p>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Orders placed after {DAILY_DISPATCH_CUTOFF_IST} or on Sundays/national holidays are queued for expedited handover on the immediate next business morning.
          </p>
        </div>
      </section>

      {/* Section 3: Shipping Rates & Thresholds */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--text)] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#FF6A00]" />
          3. Shipping Rates &amp; Packaging Standards
        </h2>
        
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3 text-xs">
          <ul className="list-disc pl-5 space-y-2 text-[var(--muted)]">
            <li>
              <strong className="text-[var(--text)]">Flat-Rate Express Shipping:</strong> ₹100 across all 19,000+ serviceable Indian pincodes (free above ₹1,000).
            </li>
            <li>
              <strong className="text-[var(--text)]">Free Shipping Threshold:</strong> 100% FREE express shipping on all orders valued at <strong>₹1,000 or above</strong>.
            </li>
            <li>
              <strong className="text-[var(--text)]">ESD Anti-Static Shielding:</strong> All active silicon, ICs, MOSFETs, and microcontrollers are vacuum-sealed in anti-static metallized bags with moisture desiccants before carton dispatch.
            </li>
            <li>
              <strong className="text-[var(--text)]">Verified Express Carriers:</strong> Dispatched via Blue Dart Air, Delhivery Surface/Air, DTDC Express, or India Post Speed Post depending on pincode coverage.
            </li>
          </ul>
        </div>
      </section>

      {/* Section 4: Tracking & AWB Notices */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--text)]">4. Live AWB Tracking</h2>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          The moment a courier manifest is generated, an automated SMS/email alert containing your live carrier tracking URL and AWB number is triggered. You can track parcel milestones in real time on your{" "}
          <Link href="/account" className="text-[var(--accent)] underline font-bold">
            Account Orders Desk
          </Link>.
        </p>
      </section>

      <div className="pt-4 border-t border-[var(--line)] flex gap-4 text-xs font-bold">
        <Link href="/returns" className="text-[var(--accent)] hover:underline">
          Return &amp; Refund Policy &rarr;
        </Link>
        <Link href="/terms" className="text-[var(--accent)] hover:underline">
          Terms of Service &rarr;
        </Link>
        <Link href="/privacy" className="text-[var(--accent)] hover:underline">
          Privacy Policy &rarr;
        </Link>
      </div>
    </div>
  );
}
