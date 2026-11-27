"use client";

import React from "react";
import Link from "next/link";
import { Print3DCalculator } from "@/components/Print3DCalculator";
import { Clock, Box, ShieldCheck, ArrowRight } from "lucide-react";

export default function Print3DPage() {
  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen py-10 px-4 sm:px-6 lg:px-8 font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <div className="max-w-[1360px] mx-auto space-y-8">
        <div className="border-b border-[#171717]/8 pb-6 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-10 -right-10 w-96 h-96 rounded-full bg-gradient-to-br from-[#FF6A00]/10 via-[#FF8A24]/5 to-transparent blur-[80px]" />
          <p className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-amber-700 bg-amber-100 inline-block px-3 py-1 rounded-full border border-amber-300/60 mb-2">
            Development Preview &bull; Pilot Program
          </p>
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight text-[#171717]">
            3D Printing Volume &amp; Cost Estimator
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#525252] max-w-2xl font-sans leading-relaxed">
            Upload .STL, .STEP, or .3MF models for automated geometry volume slicing, infill density analysis, and rapid prototyping budget estimates. Commercial 3D printing lines are currently in pilot development.
          </p>
        </div>

        <Print3DCalculator />

        {/* Development Status & Pilot Information */}
        <div className="rounded-3xl border border-amber-200/70 bg-amber-50/40 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b border-amber-200/60 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h2 className="text-lg font-heading font-extrabold text-[#171717]">
                3D Printing Pilot Availability
              </h2>
              <p className="text-xs text-[#737373] font-sans">
                On-demand additive manufacturing lines are in pilot setup and calibration.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#525252] font-sans">
            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Box className="w-4 h-4 text-[#FF6A00]" />
                <span>Browser Slicing Telemetry</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                Our client-side STL geometry parser measures volume, bounding dimensions, and estimated filament weight to help engineers estimate enclosure fabrication costs accurately.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#171717]/8 space-y-2">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Pilot Queue Registration</span>
              </div>
              <p className="leading-relaxed text-[11px] text-[#737373]">
                Commercial online checkout for custom 3D prints is not active. Register for early access to be notified when on-demand print queue slots become available.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-amber-200/60 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#737373]">
              Need custom mechanical parts or project enclosures?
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
