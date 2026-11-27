"use client";

import React from "react";
import Link from "next/link";
import { PCBQuoteCalculator } from "@/components/PCBQuoteCalculator";
import { Clock, Layers, Cpu, ShieldCheck } from "lucide-react";

export default function PCBPage() {
  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen pt-6 pb-mobile-dock md:py-10 px-4 sm:px-6 lg:px-8 font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <div className="max-w-[1360px] mx-auto space-y-10">
        {/* Refined Header */}
        <div className="border-b border-[#171717]/8 pb-6 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-10 -right-10 w-96 h-96 rounded-full bg-gradient-to-br from-[#FF6A00]/10 via-[#FF8A24]/5 to-transparent blur-[80px]" />
          <p className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-amber-700 bg-amber-100 inline-block px-3 py-1 rounded-full border border-amber-300/60 mb-2">
            Development Preview &bull; Pilot Program
          </p>
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight text-[#171717]">
            Custom PCB Fabrication Estimator
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#525252] max-w-2xl font-sans leading-relaxed">
            Interactive circuit board specification and cost calculator for engineering prototyping budgets. Fabrication services are currently in pilot development; submit your specs to request early access and trial batch updates.
          </p>
        </div>

        <PCBQuoteCalculator />

        {/* Development Status & Pilot Information */}
        <div className="rounded-3xl border border-amber-200/70 bg-amber-50/40 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b border-amber-200/60 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h2 className="text-lg font-heading font-extrabold text-[#171717]">
                Pilot Program Status &amp; Fabrication Availability
              </h2>
              <p className="text-xs text-[#737373] font-sans">
                Partsly custom PCB manufacturing lines are currently in pilot setup and development.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#525252] font-sans">
            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Layers className="w-4 h-4 text-[#2563EB]" />
                <span>Engineering Estimator</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                The dimensions, layer stackups, and pricing generated on this page reflect planned pilot manufacturing targets to assist hardware teams with prototyping budget estimates.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Cpu className="w-4 h-4 text-[#FF6A00]" />
                <span>Gerber Pre-Flight DRC</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                Our client-side Gerber archive inspector checks standard file formats, trace resolution parameters, and layer counts to prepare designs for future fabrication runs.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Pilot Access Queue</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                Live commercial checkout for custom PCB orders is not active. Engineers and teams may register for early access to receive trial fabrication batch slots as lines open.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-amber-200/60 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#737373]">
              Have questions about component procurement or pilot timing?
            </span>
            <Link href="/contact" className="text-[#FF6A00] font-heading font-bold hover:underline flex items-center gap-1">
              <span>Contact Hardware Engineering Desk &rarr;</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
