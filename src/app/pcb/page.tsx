"use client";

import React from "react";
import Link from "next/link";
import { PCBQuoteCalculator } from "@/components/PCBQuoteCalculator";
import { useCart } from "@/context/CartContext";
import { Layers, Cpu, ShieldCheck, Zap, Truck, CheckCircle2 } from "lucide-react";
import { PageFaqSection } from "@/components/seo/PageFaqSection";
import { PCB_FAQS } from "@/lib/faqSchema";

export default function PCBPage() {
  const { addToCart } = useCart();

  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen pt-6 pb-mobile-dock md:py-10 px-4 sm:px-6 lg:px-8 font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <div className="max-w-[1360px] mx-auto space-y-10">
        {/* Refined Header */}
        <div className="border-b border-[#171717]/8 pb-6 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-10 -right-10 w-96 h-96 rounded-full bg-gradient-to-br from-[#FF6A00]/10 via-[#FF8A24]/5 to-transparent blur-[80px]" />
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <p className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100 inline-block px-3 py-1 rounded-full border border-amber-300/60">
              Future Phase &bull; Launching in a Few Months
            </p>
            <span className="text-xs text-[#737373] font-sans font-medium">Estimator Preview Only • Online Ordering Not Yet Active</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight text-[#171717]">
            Custom PCB Fabrication (Coming Soon)
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#525252] max-w-2xl font-sans leading-relaxed">
            Our custom PCB fabrication desk is currently in preparation and will launch in a future phase over the coming months. You can use the estimator below to preview pricing, or email{" "}
            <a href="mailto:karthik@partsly.in" className="font-semibold text-[#171717] underline">karthik@partsly.in</a>{" "}
            for early inquiries.
          </p>
        </div>

        <PCBQuoteCalculator />

        {/* Manufacturing Standards & Turnaround Information */}
        <div className="rounded-3xl border border-emerald-200/70 bg-emerald-50/30 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b border-emerald-200/60 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h2 className="text-lg font-heading font-extrabold text-[#171717]">
                Industrial Manufacturing Standards &amp; Quality Assurances
              </h2>
              <p className="text-xs text-[#737373] font-sans">
                Every board produced through Partsly undergoes automated optical inspection (AOI) and flying-probe electrical continuity testing.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#525252] font-sans">
            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Layers className="w-4 h-4 text-[#2563EB]" />
                <span>1–6 Layer FR-4 Stackups</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                Standard TG150 FR-4 glass-epoxy dielectric with balanced symmetrical copper layers (1oz/2oz). HASL lead-free or ENIG gold surface finishes for fine-pitch SMT assembly.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Cpu className="w-4 h-4 text-[#FF6A00]" />
                <span>Automated Gerber Pre-Flight DRC</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                Our client-side and server-side DRC engine checks minimum 5 mil trace width/spacing, drill hole coordinates (.DRL), and boundary outlines before dispatching to fabrication.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Truck className="w-4 h-4 text-emerald-600" />
                <span>Vacuum Sealed Dispatch</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                Boards are vacuum moisture-barrier sealed with desiccant and anti-static padding. Tracked express courier delivery across 19,000+ Indian postal pincodes.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-emerald-200/60 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#737373]">
              Need high-volume turnkey assembly (PCBA) or custom panelization?
            </span>
            <Link href="/contact" className="text-[#FF6A00] font-heading font-bold hover:underline flex items-center gap-1">
              <span>Contact SMT Assembly Desk &rarr;</span>
            </Link>
          </div>
        </div>

        <PageFaqSection
          title="Questions About Custom PCB Fabrication?"
          items={PCB_FAQS}
        />
      </div>
    </div>
  );
}
