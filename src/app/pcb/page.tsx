"use client";

import React from "react";
import Link from "next/link";
import { PCBQuoteCalculator } from "@/components/PCBQuoteCalculator";
import { useCart } from "@/context/CartContext";
import { ShieldCheck, CheckCircle2, Layers, Cpu, Clock, Truck } from "lucide-react";

export default function PCBPage() {
  const { addToCart } = useCart();

  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen pt-6 pb-mobile-dock md:py-10 px-4 sm:px-6 lg:px-8 font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <div className="max-w-[1360px] mx-auto space-y-10">
        {/* Refined Header */}
        <div className="border-b border-[#171717]/8 pb-6 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-10 -right-10 w-96 h-96 rounded-full bg-gradient-to-br from-[#FF6A00]/10 via-[#FF8A24]/5 to-transparent blur-[80px]" />
          <p className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00] bg-[#FFF0E4] inline-block px-3 py-1 rounded-full border border-[#FF6A00]/20 mb-2">
            Industrial Circuit Fabrication Desk
          </p>
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight text-[#171717]">
            Industrial PCB Fabrication Engine
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#525252] max-w-2xl font-sans leading-relaxed">
            High-precision 1, 2, 4, and 6-layer FR-4 custom printed circuit board prototyping with automated 100% flying-probe electrical continuity testing.
          </p>
        </div>

        <PCBQuoteCalculator onAddToCart={addToCart} />

        {/* Evidentiary Testing Methodology & Fabrication Standards Section */}
        <div className="rounded-3xl border border-[#171717]/8 bg-[#F8F9FA] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b border-[#171717]/8 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#FF6A00]" />
            </div>
            <div>
              <h2 className="text-lg font-heading font-extrabold text-[#171717]">
                Fabrication Standards &amp; Electrical Testing Methodology
              </h2>
              <p className="text-xs text-[#737373] font-sans">
                Substantiated manufacturing parameters, bare-board continuity verification, and lead-time transparency.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#525252] font-sans">
            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Layers className="w-4 h-4 text-[#2563EB]" />
                <span>Bare-Board Netlist Testing</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                Every manufactured panel undergoes automated dual-sided flying probe electrical testing. The fixture compares physical trace nets against your uploaded IPC-D-356 netlist to detect and reject trace opens, hairline bridges, or isolation shorts before solder mask application.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Cpu className="w-4 h-4 text-[#FF6A00]" />
                <span>IPC-A-600 Class 2 Standard</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                Boards are fabricated in compliance with IPC Class 2 commercial electronics standards: TG150 standard FR-4 dielectric, electroless copper plated vias with &ge;20&micro;m barrel thickness, and minimum 5mil/5mil trace/space resolution.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span>Lead Time SLA Transparency</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                Fabrication requires <strong>48–72 hours</strong> (imaging, etching, lamination, and flying probe test). Once QA approves the board, dispatch occurs immediately; courier transit (24–48h Hyderabad local) applies subsequently.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-[#171717]/8 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#737373]">
              Need high-volume production or custom stackups?
            </span>
            <Link href="/shipping" className="text-[#FF6A00] font-heading font-bold hover:underline flex items-center gap-1">
              <span>View Full Shipping &amp; SLA Breakdown &rarr;</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
