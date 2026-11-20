import React from "react";
import Link from "next/link";
import { Cpu, ShieldCheck, Truck, Layers, Zap, HeartHandshake, CheckCircle2 } from "lucide-react";

export const metadata = {
  title: "About Us | Partsly — India's Premier Hardware Procurement Desk",
  description:
    "Learn about Partsly's mission to empower engineers, makers, and deep-tech hardware startups across India with genuine authentic silicon procured through verified distribution channels, custom PCB fabrication, and on-demand 3D prototyping.",
  alternates: {
    canonical: "https://partsly.in/about",
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#111827] selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 sm:pt-20 pb-16 sm:pb-24 px-4 sm:px-8 max-w-[1240px] mx-auto text-center space-y-6">
        {/* Soft Ambient Radial Background Glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-[#FF6A00]/10 blur-[120px]" />

        {/* Brand Mission Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF0E5] border border-[#FED7AA] text-[#E05C00] shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-[#FF6A00] animate-pulse" />
          <span className="font-['Space_Grotesk'] text-xs font-bold tracking-tight">
            Our Purpose &amp; Engineering Mission
          </span>
        </div>

        <h1 className="font-['Space_Grotesk'] text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] max-w-4xl mx-auto text-[#111827]">
          Empowering India&apos;s Hardware Innovators with{" "}
          <span className="text-[#FF6A00]">100% Genuine Silicon.</span>
        </h1>

        <p className="font-['Inter'] text-sm sm:text-lg text-[#6B7280] max-w-2xl mx-auto leading-relaxed">
          We built Partsly to eliminate counterfeit components, inflated import costs, and slow prototyping cycles. 
          From engineering college labs to deep-tech hardware unicorns, we ensure every maker has immediate access 
          to genuine, factory-tested parts.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <Link
            href="/catalog"
            className="px-6 py-3 rounded-2xl bg-[#FF6A00] hover:bg-[#E65F00] text-white font-['Space_Grotesk'] text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95"
          >
            Explore Hardware Catalog &rarr;
          </Link>
          <Link
            href="/pcb"
            className="px-6 py-3 rounded-2xl bg-white hover:bg-neutral-50 border border-neutral-300 text-[#111827] font-['Space_Grotesk'] text-xs sm:text-sm font-bold shadow-2xs transition-all active:scale-95"
          >
            Custom PCB Fabrication
          </Link>
        </div>
      </section>

      {/* 2. STATS BAR */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-8 pb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 sm:p-8 rounded-3xl bg-white/90 border border-neutral-200/80 shadow-xs backdrop-blur-xs text-center">
          <div className="space-y-1">
            <span className="font-['Space_Grotesk'] text-2xl sm:text-4xl font-extrabold text-[#FF6A00]">
              228
            </span>
            <p className="text-xs text-[#6B7280] font-medium font-['Inter']">In-Stock Physical SKUs</p>
            <p className="text-[10px] text-[#9CA3AF]">Ready for 4 PM Dispatch</p>
          </div>
          <div className="space-y-1">
            <span className="font-['Space_Grotesk'] text-2xl sm:text-4xl font-extrabold text-[#111827]">
              5,000+
            </span>
            <p className="text-xs text-[#6B7280] font-medium font-['Inter']">Extended Sourcing Network</p>
            <p className="text-[10px] text-[#9CA3AF]">Franchised Distributor Lines</p>
          </div>
          <div className="space-y-1">
            <span className="font-['Space_Grotesk'] text-2xl sm:text-4xl font-extrabold text-[#FF6A00]">
              19,000+
            </span>
            <p className="text-xs text-[#6B7280] font-medium font-['Inter']">Serviceable Pincodes</p>
            <p className="text-[10px] text-[#9CA3AF]">Blue Dart &amp; Delhivery Air</p>
          </div>
          <div className="space-y-1">
            <span className="font-['Space_Grotesk'] text-2xl sm:text-4xl font-extrabold text-[#111827]">
              4-Step
            </span>
            <p className="text-xs text-[#6B7280] font-medium font-['Inter']">Incoming QC Protocol</p>
            <p className="text-[10px] text-[#9CA3AF]">Electrical &amp; Optical Lot Tests</p>
          </div>
        </div>
      </section>

      {/* 3. FOUR CORE PILLARS */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-8 py-12 space-y-10">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="font-['Space_Grotesk'] text-2xl sm:text-4xl font-extrabold text-[#111827]">
            Built by Engineers, for Engineers
          </h2>
          <p className="text-xs sm:text-sm text-[#6B7280]">
            The standards we uphold across every single package that leaves our warehouse.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Pillar 1 */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-neutral-200/80 shadow-2xs space-y-4 hover:border-[#FF6A00]/40 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-['Space_Grotesk'] text-base font-bold text-[#111827]">
              Zero Clone Guarantee
            </h3>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              We source factory-direct microcontrollers and active silicon directly from authorized global lines including 
              Espressif, STMicroelectronics, and Raspberry Pi. No recycled or remarked chips.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-neutral-200/80 shadow-2xs space-y-4 hover:border-[#FF6A00]/40 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center group-hover:scale-110 transition-transform">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="font-['Space_Grotesk'] text-base font-bold text-[#111827]">
              Turnkey Prototyping
            </h3>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              Upload Gerber archives for precision 2/4-layer FR4 PCB fabrication or submit 3D STL designs for functional resin 
              and PLA enclosures in one consolidated bill.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-neutral-200/80 shadow-2xs space-y-4 hover:border-[#FF6A00]/40 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center group-hover:scale-110 transition-transform">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="font-['Space_Grotesk'] text-base font-bold text-[#111827]">
              Express Courier Network
            </h3>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              Partnered with Blue Dart, Delhivery, DTDC, and India Post Speed Post to reach student hostels, tier-2 campus incubation 
              cells, and industrial estates with live AWB tracking.
            </p>
          </div>

          {/* Pillar 4 */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-neutral-200/80 shadow-2xs space-y-4 hover:border-[#FF6A00]/40 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center group-hover:scale-110 transition-transform">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="font-['Space_Grotesk'] text-base font-bold text-[#111827]">
              BOM Optimization Desk
            </h3>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              Hardware engineers upload raw BOM spreadsheets to match drop-in pin-compatible replacements, active inventory allocations, 
              and tiered quantity discounts.
            </p>
          </div>
        </div>
      </section>

      {/* 3.5 OPERATIONAL EVIDENCE & TESTING STANDARDS */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-8 py-8 space-y-6">
        <div className="bg-[#FAF8F5] rounded-3xl p-6 sm:p-10 border border-[#171717]/8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6A00]/10 text-[#FF6A00] text-xs font-heading font-extrabold uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Operational Evidence &amp; Verification Methodology</span>
            </div>
            <h2 className="font-['Space_Grotesk'] text-xl sm:text-3xl font-extrabold text-[#111827]">
              How Partsly Substantiates Every Operational Claim
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7280] max-w-3xl leading-relaxed">
              We replace marketing ambiguity with transparent engineering processes. Below is how we verify components, execute fabrication, and reach customer labs across India.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 space-y-2">
              <h3 className="font-heading font-extrabold text-sm text-[#111827] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#FF6A00]" />
                <span>Authorized Procurement</span>
              </h3>
              <p className="text-xs text-[#6B7280] leading-relaxed">
                Active silicon, MCUs, and power regulators are procured directly through franchised global distributor lines (Mouser, DigiKey, Element14) and factory-direct representative accounts with verified manufacturer lot codes.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 space-y-2">
              <h3 className="font-heading font-extrabold text-sm text-[#111827] flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#FF6A00]" />
                <span>4-Step Incoming QC</span>
              </h3>
              <p className="text-xs text-[#6B7280] leading-relaxed">
                Every batch undergoes optical marking inspection, power-rail diode drop continuity check, sample firmware flashing (ESP-IDF/Arduino bootloader verification), and immediate vacuum packaging in ESD shielding bags.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 space-y-2">
              <h3 className="font-heading font-extrabold text-sm text-[#111827] flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#FF6A00]" />
                <span>19,000+ PIN Coverage</span>
              </h3>
              <p className="text-xs text-[#6B7280] leading-relaxed">
                National logistics reach is backed by contractual enterprise courier partnerships with Blue Dart Aviation, Delhivery Air/Surface, DTDC, and India Post Speed Post, providing live milestone AWB tracking.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. REX MASCOT FEATURE STORY */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-8 py-16">
        <div className="bg-gradient-to-br from-[#111827] to-[#1F2937] rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="ambient-glow-orange top-0 right-0 w-80 h-80 opacity-30 pointer-events-none" />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
            <div className="md:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6A00]/20 border border-[#FF6A00]/40 text-[#FF8A24] text-xs font-bold font-['Space_Grotesk']">
                <span>Meet Rex</span>
                <span>&bull;</span>
                <span>Your AI Hardware Co-Pilot</span>
              </div>
              <h2 className="font-['Space_Grotesk'] text-2xl sm:text-4xl font-extrabold tracking-tight">
                Engineering Diagnostics at Your Fingertips
              </h2>
              <p className="font-['Inter'] text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-xl">
                Rex is trained on hundreds of hardware datasheets, bootloader errata, and electrical schematics. 
                Whether diagnosing an ESP32 flash timeout or recommending bypass capacitors, Rex assists every maker 
                throughout their hardware journey.
              </p>
              <div className="pt-2 flex items-center gap-4 text-xs font-mono text-neutral-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6A00]" /> Pinout Visualizer
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6A00]" /> Schematic Validator
                </span>
              </div>
            </div>

            <div className="md:col-span-4 flex justify-center">
              <div className="w-36 sm:w-44 h-36 sm:h-44 rounded-3xl bg-neutral-800/80 p-3 border border-neutral-700/80 shadow-inner flex items-center justify-center">
                <img
                  src="/maintenance/robot-clean.png"
                  alt="Rex Hardware Robot"
                  className="max-h-full max-w-full object-contain drop-shadow-[0_8px_16px_rgba(255,106,0,0.3)] animate-pulse"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. COMMITMENT CALLOUT */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-8 pb-20 text-center space-y-4">
        <div className="max-w-xl mx-auto space-y-2">
          <HeartHandshake className="w-8 h-8 text-[#FF6A00] mx-auto" />
          <h3 className="font-['Space_Grotesk'] text-xl sm:text-2xl font-bold text-[#111827]">
            Operating Legal Identity
          </h3>
          <p className="font-['Inter'] text-xs text-[#6B7280] leading-relaxed">
            Partsly is operated by <strong>Partsly Technologies</strong>, an engineering procurement and rapid prototyping desk based in Hyderabad, Telangana, India. All components and custom prototypes are dispatched directly from our verified inventory and prototyping lab.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/contact"
            className="text-xs font-['Space_Grotesk'] font-bold text-[#FF6A00] hover:underline"
          >
            Contact Engineering &amp; Logistics Desk &rarr;
          </Link>
        </div>
      </section>
    </div>
  );
}
