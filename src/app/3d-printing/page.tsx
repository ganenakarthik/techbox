"use client";

import React from "react";
import Link from "next/link";
import { Print3DCalculator } from "@/components/Print3DCalculator";
import { useCart } from "@/context/CartContext";
import { Box, ShieldCheck, Truck, Layers, Wrench } from "lucide-react";
import { PageFaqSection } from "@/components/seo/PageFaqSection";
import { PRINT3D_FAQS } from "@/lib/faqSchema";

export default function Print3DPage() {
  const { addToCart } = useCart();

  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen py-10 px-4 sm:px-6 lg:px-8 font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <div className="max-w-[1360px] mx-auto space-y-8">
        <div className="border-b border-[#171717]/8 pb-6 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-10 -right-10 w-96 h-96 rounded-full bg-gradient-to-br from-[#FF6A00]/10 via-[#FF8A24]/5 to-transparent blur-[80px]" />
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <p className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100 inline-block px-3 py-1 rounded-full border border-amber-300/60">
              Future Phase &bull; Launching in a Few Months
            </p>
            <span className="text-xs text-[#737373] font-sans font-medium">Estimator Preview Only • Online Ordering Not Yet Active</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight text-[#171717]">
            Precision 3D Printing (Coming Soon)
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#525252] max-w-2xl font-sans leading-relaxed">
            Our on-demand 3D printing lab is currently in preparation and will launch in a future phase over the coming months. You can use the estimator below to preview pricing, or email{" "}
            <a href="mailto:karthik@partsly.in" className="font-semibold text-[#171717] underline">karthik@partsly.in</a>{" "}
            for early inquiries.
          </p>
        </div>

        <Print3DCalculator />

        {/* Manufacturing Standards & Turnaround Information */}
        <div className="rounded-3xl border border-emerald-200/70 bg-emerald-50/30 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b border-emerald-200/60 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h2 className="text-lg font-heading font-extrabold text-[#171717]">
                Additive Manufacturing Specifications &amp; Quality
              </h2>
              <p className="text-xs text-[#737373] font-sans">
                Calibrated industrial printers with dimensional inspection and clean deburring on all functional prototypes.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#525252] font-sans">
            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Box className="w-4 h-4 text-[#FF6A00]" />
                <span>Automated Slicing Telemetry</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                Our client-side STL geometry parser measures exact 3D volume, bounding box dimensions, and calculated filament weight for transparent instant pricing.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Layers className="w-4 h-4 text-[#2563EB]" />
                <span>Materials &amp; Resin Tolerances</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                High-strength Tough PLA+, heat-resistant PETG, and ultra-high-resolution SLA resin with ±0.1mm dimensional accuracy for snug PCB board fits.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Wrench className="w-4 h-4 text-emerald-600" />
                <span>Brass Threaded Inserts</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                Optional M2/M3 brass threaded heat-set inserts pre-installed into bolt bosses so enclosures can be assembled and serviced repeatedly without stripping threads.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-emerald-200/60 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#737373]">
              Need custom CNC machining, silicone molding, or high-volume batch production?
            </span>
            <Link href="/contact" className="text-[#FF6A00] font-heading font-bold hover:underline flex items-center gap-1">
              <span>Contact Prototyping Engineers &rarr;</span>
            </Link>
          </div>
        </div>

        <PageFaqSection
          title="Questions About On-Demand 3D Printing?"
          items={PRINT3D_FAQS}
        />
      </div>
    </div>
  );
}
