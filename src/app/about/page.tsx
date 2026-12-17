import React from "react";
import Link from "next/link";
import { Cpu, ShieldCheck, Truck, Layers, FileSpreadsheet, Mail, ArrowRight, CheckCircle2 } from "lucide-react";
import { POPULAR_HARDWARE_SEARCHES, SITE_SEO_KEYWORDS } from "@/lib/seoKeywords";
import { PageFaqSection } from "@/components/seo/PageFaqSection";
import { ABOUT_FAQS } from "@/lib/faqSchema";

export const metadata = {
  title: "About Us | Partsly — Electronic Components, PCB & 3D Printing",
  description:
    "Partsly is an Indian hardware procurement platform offering 4,460+ electronic components, custom PCB fabrication, on-demand 3D printing, and BOM sourcing with transparent INR pricing and GST invoicing.",
  keywords: SITE_SEO_KEYWORDS,
  alternates: {
    canonical: "https://partsly.in/about",
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#111827] selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 sm:pt-20 pb-14 sm:pb-20 px-4 sm:px-8 max-w-[1200px] mx-auto text-center space-y-6">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-[#FF6A00]/10 blur-[120px]" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF0E5] border border-[#FED7AA] text-[#E05C00] shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-[#FF6A00] animate-pulse" />
          <span className="font-heading text-xs font-bold tracking-tight">
            About Partsly
          </span>
        </div>

        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] max-w-3xl mx-auto text-[#111827]">
          Hardware Procurement,{" "}
          <span className="text-[#FF6A00]">Simplified.</span>
        </h1>

        <p className="font-sans text-sm sm:text-base text-[#525252] max-w-2xl mx-auto leading-relaxed">
          Partsly brings together electronic components, custom PCB fabrication, on-demand 3D printing, and BOM
          sourcing in one place—built for engineers, students, and hardware teams across India.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/catalog"
            className="px-6 py-3 rounded-2xl bg-[#FF6A00] hover:bg-[#E65F00] text-white font-heading text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 inline-flex items-center gap-2"
          >
            <span>Shop components</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/pcb"
            className="px-6 py-3 rounded-2xl bg-white hover:bg-neutral-50 border border-neutral-300 text-[#111827] font-heading text-xs sm:text-sm font-bold shadow-2xs transition-all active:scale-95"
          >
            Get fabrication quote
          </Link>
        </div>
      </section>

      {/* 2. KEY FACTS BAR (100% REAL & VERIFIABLE) */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-8 pb-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 sm:p-8 rounded-3xl bg-white border border-neutral-200/80 shadow-xs text-center">
          <div className="space-y-1">
            <span className="font-heading text-2xl sm:text-3xl font-extrabold text-[#FF6A00]">
              4,460+
            </span>
            <p className="text-xs text-[#111827] font-semibold">Catalog SKUs</p>
            <p className="text-[11px] text-[#6B7280]">Boards, Sensors &amp; Modules</p>
          </div>
          <div className="space-y-1">
            <span className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111827]">
              1–6 Layer
            </span>
            <p className="text-xs text-[#111827] font-semibold">PCB Fabrication</p>
            <p className="text-[11px] text-[#6B7280]">FR-4 &amp; Instant Quotes</p>
          </div>
          <div className="space-y-1">
            <span className="font-heading text-2xl sm:text-3xl font-extrabold text-[#FF6A00]">
              FDM &amp; SLA
            </span>
            <p className="text-xs text-[#111827] font-semibold">3D Printing</p>
            <p className="text-[11px] text-[#6B7280]">STL / STEP Instant Slicing</p>
          </div>
          <div className="space-y-1">
            <span className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111827]">
              100%
            </span>
            <p className="text-xs text-[#111827] font-semibold">GST Invoicing</p>
            <p className="text-[11px] text-[#6B7280]">Transparent INR Pricing</p>
          </div>
        </div>
      </section>

      {/* 3. WHAT WE OFFER */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-8 pb-16 space-y-8">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111827]">
            Built for Reliability &amp; Speed
          </h2>
          <p className="text-xs sm:text-sm text-[#6B7280]">
            Everything you need to go from schematic to working hardware.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-xs hover:border-[#FF6A00]/40 hover:-translate-y-0.5 transition-all space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-heading text-base sm:text-lg font-bold text-[#111827]">
              Electronic Components Catalog
            </h3>
            <p className="text-xs sm:text-sm text-[#525252] leading-relaxed">
              Browse 4,460+ development boards, microcontrollers, sensors, motors, displays, and power modules with
              clear specifications and transparent INR pricing.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-xs hover:border-[#FF6A00]/40 hover:-translate-y-0.5 transition-all space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-heading text-base sm:text-lg font-bold text-[#111827]">
              Custom PCB &amp; 3D Printing
            </h3>
            <p className="text-xs sm:text-sm text-[#525252] leading-relaxed">
              Upload your Gerber `.zip` archives or `.STL`/`.STEP` CAD models for instant manufacturing quotes and
              direct checkout alongside your components.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-xs hover:border-[#FF6A00]/40 hover:-translate-y-0.5 transition-all space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="font-heading text-base sm:text-lg font-bold text-[#111827]">
              BOM Sourcing &amp; Bulk Quotes
            </h3>
            <p className="text-xs sm:text-sm text-[#525252] leading-relaxed">
              Upload Excel or CSV Bills of Materials to match catalog parts automatically and request formal quotations
              for custom or high-volume line items.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-xs hover:border-[#FF6A00]/40 hover:-translate-y-0.5 transition-all space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-heading text-base sm:text-lg font-bold text-[#111827]">
              Clear Checkout &amp; Order Tracking
            </h3>
            <p className="text-xs sm:text-sm text-[#525252] leading-relaxed">
              Pay securely via Razorpay (UPI, Cards, NetBanking) with GST-compliant tax invoices and live order status
              tracking from your account.
            </p>
          </div>
        </div>
      </section>

      {/* 4. POPULAR HARDWARE SEARCHES & PRODUCT APPLICATIONS */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-8 pb-16 space-y-6">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111827]">
            What Makers &amp; Engineers Source Most
          </h2>
          <p className="text-xs sm:text-sm text-[#525252]">
            Explore electronic components by project goal, circuit function, or application—no exact part number required.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {POPULAR_HARDWARE_SEARCHES.map((topic) => (
            <Link
              key={topic.label}
              href={topic.href}
              className="group p-4 rounded-2xl bg-white border border-neutral-200/80 hover:border-[#FF6A00]/45 shadow-2xs hover:shadow-sm transition-all flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="font-heading font-bold text-xs sm:text-sm text-[#111827] group-hover:text-[#FF6A00] transition-colors truncate">
                  {topic.label}
                </div>
                <p className="text-[11px] text-[#6B7280] truncate mt-0.5">{topic.intent}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#FF6A00] shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          ))}
        </div>
      </section>

      {/* 5. FREQUENTLY ASKED QUESTIONS (AEO) */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-8 pb-10">
        <PageFaqSection
          title="Questions About Partsly Hardware Procurement?"
          items={ABOUT_FAQS}
          pageUrl="https://partsly.in/about"
          includeSchema
        />
      </section>

      {/* 6. DIRECT CONTACT */}
      <section className="max-w-[900px] mx-auto px-4 sm:px-8 pb-20">
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-neutral-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-[#FF6A00]">
              <CheckCircle2 className="w-4 h-4" />
              <span>Direct Support</span>
            </div>
            <h3 className="font-heading text-lg sm:text-xl font-bold text-[#111827]">
              Questions about an order or custom quote?
            </h3>
            <p className="text-xs sm:text-sm text-[#525252]">
              Reach us directly at{" "}
              <a href="mailto:karthik@partsly.in" className="font-semibold text-[#111827] underline hover:text-[#FF6A00]">
                karthik@partsly.in
              </a>
            </p>
          </div>
          <Link
            href="/contact"
            className="px-5 py-3 rounded-2xl bg-[#171717] hover:bg-[#FF6A00] text-white font-heading text-xs sm:text-sm font-bold transition-colors shrink-0 inline-flex items-center gap-2"
          >
            <Mail className="w-4 h-4" />
            <span>Contact Support</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
