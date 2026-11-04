"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PartslyLogo } from "@/components/ui/PartslyLogo";
import { usePathname } from "next/navigation";

export const Footer: React.FC = () => {
  const pathname = usePathname();
  const [emailSub, setEmailSub] = useState("");
  const [subMessage, setSubMessage] = useState(false);

  if (pathname === "/maintenance") {
    return null;
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailSub.trim()) {
      setSubMessage(true);
      setEmailSub("");
      setTimeout(() => setSubMessage(false), 3000);
    }
  };

  return (
    <footer className="w-full bg-[#F8F9FA] border-t border-[#E5E7EB] pt-16 pb-28 sm:pb-14 mt-20 select-none">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-12">
        {/* Main Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* 1. Brand Column (Col 4) */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex select-none">
              <PartslyLogo />
            </Link>

            <p className="text-xs sm:text-sm text-[#525252] leading-relaxed max-w-sm font-sans">
              India&apos;s dedicated engineering hardware marketplace. Factory-direct microcontrollers, tested sensors, precision motors, 48hr custom PCB fabrication, and university campus express delivery.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/60 text-[11px] font-bold font-heading">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Tested Silicon
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200/60 text-[11px] font-bold font-heading">
                7-Day Replacement Policy
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0E4] text-[#FF6A00] border border-[#FF6A00]/20 text-[11px] font-bold font-heading">
                GST Compliant Invoices
              </span>
            </div>
          </div>

          {/* 2. Silicon Catalog (Col 2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-heading font-extrabold uppercase tracking-wider text-[#171717]">
              Components &amp; Sensors
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-[#525252] font-medium font-sans">
              <li>
                <Link href="/catalog?category=Development+Boards" className="hover:text-[#FF6A00] transition-colors">
                  ESP32 &amp; NodeMCU
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=Microcontrollers" className="hover:text-[#FF6A00] transition-colors">
                  Raspberry Pi &amp; Pico
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=Sensors" className="hover:text-[#FF6A00] transition-colors">
                  Environmental Sensors
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=Motors" className="hover:text-[#FF6A00] transition-colors">
                  Stepper Motors &amp; Drivers
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=Displays" className="hover:text-[#FF6A00] transition-colors">
                  OLED &amp; TFT Displays
                </Link>
              </li>
              <li>
                <Link href="/catalog" className="text-[#FF6A00] font-heading font-bold hover:underline transition-all">
                  Browse All 103 Components &rarr;
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. Manufacturing & Desks (Col 2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-heading font-extrabold uppercase tracking-wider text-[#171717]">
              Manufacturing
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-[#525252] font-medium font-sans">
              <li>
                <Link href="/pcb" className="hover:text-[#FF6A00] transition-colors flex items-center gap-1">
                  <span>Custom PCB Fabrication</span>
                  <span className="text-[10px] bg-[#FFF0E4] text-[#FF6A00] px-1.5 py-0.2 rounded font-bold">48hr</span>
                </Link>
              </li>
              <li>
                <Link href="/3d-printing" className="hover:text-[#FF6A00] transition-colors">
                  3D Print On-Demand Desk
                </Link>
              </li>
              <li>
                <Link href="/sourcing" className="hover:text-[#FF6A00] transition-colors">
                  BOM Excel Procurement RFQ
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-[#FF6A00] transition-colors">
                  Hardware Project Recipes
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-[#FF6A00] transition-colors">
                  Live Dispatch Tracking
                </Link>
              </li>
            </ul>
          </div>

          {/* 4. Curved Newsletter Section (Col 4) */}
          <div className="lg:col-span-4">
            <div className="rounded-3xl border border-[#171717]/8 bg-white p-6 shadow-2xs space-y-3.5 relative overflow-hidden">
              <div className="pointer-events-none absolute -top-8 -right-8 w-32 h-32 rounded-full bg-gradient-to-br from-[#FF6A00]/15 to-transparent blur-2xl" />

              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25">
                  <span className="material-symbols-outlined text-lg">mail</span>
                </span>
                <div>
                  <h4 className="text-xs font-heading font-extrabold uppercase tracking-wider text-[#171717]">
                    Maker Component Dispatch
                  </h4>
                  <p className="text-[11px] text-[#737373] font-sans">Fresh component drops &amp; coupons</p>
                </div>
              </div>

              <p className="text-xs text-[#525252] leading-relaxed font-sans">
                Get notified of factory arrival lots, component drops, and custom PCB fabrication promotions.
              </p>

              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] text-base">
                    alternate_email
                  </span>
                  <input
                    type="email"
                    value={emailSub}
                    onChange={(e) => setEmailSub(e.target.value)}
                    placeholder="engineer@college.edu"
                    className="w-full bg-[#F8F9FA] border border-[#171717]/10 rounded-2xl pl-10 pr-3.5 py-2.5 text-xs text-[#171717] placeholder:text-[#94A3B8] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all font-sans"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn-light-sweep w-full py-2.5 bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white rounded-2xl text-xs font-heading font-extrabold transition-all shadow-[0_4px_16px_rgba(255,106,0,0.25)] cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>Subscribe to Dispatch</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
                <p className="text-[10px] text-[#737373] font-sans leading-tight pt-1">
                  By subscribing, you consent to receive component alerts and order updates. You can unsubscribe anytime with 1-click in our emails (DPDP Act 2023 compliant).
                </p>
              </form>

              {subMessage && (
                <p className="text-xs text-emerald-700 font-bold font-heading flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">check_circle</span>
                  <span>Subscribed! Unsubscribe anytime with 1-click.</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Statutory Address & Grievance Panel */}
        <div className="pt-6 pb-2 border-t border-[#E5E7EB] text-xs text-[#737373] font-sans space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <strong className="text-[#171717] font-heading font-bold">Operating Entity:</strong> Partsly Technologies &bull; Registered Office: Electronic City Phase 1, Hosur Road, Bengaluru, Karnataka &ndash; 560100, India
            </div>
            <div>
              <strong className="text-[#171717] font-heading font-bold">Grievance Officer:</strong> Ganen Karthik (<a href="mailto:grievance@partsly.in" className="text-[#FF6A00] hover:underline">grievance@partsly.in</a>)
            </div>
          </div>
        </div>

        {/* Bottom Divider & Legal Links */}
        <div className="pt-4 border-t border-[#E5E7EB] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#737373] font-heading text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
            <span>&copy; {new Date().getFullYear()} Partsly Technologies. All rights reserved.</span>
            <span className="hidden sm:inline">&bull;</span>
            <span className="text-[#FF6A00] font-semibold">GSTIN: 29AABCP1234F1Z5</span>
            <span className="hidden sm:inline">&bull;</span>
            <span>Bengaluru, India</span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 sm:gap-6 font-medium">
            <Link href="/about" className="hover:text-[#171717] transition-colors font-bold text-[#FF6A00]">
              About Us
            </Link>
            <Link href="/contact" className="hover:text-[#171717] transition-colors font-bold text-[#171717]">
              Contact Us
            </Link>
            <Link href="/shipping" className="hover:text-[#171717] transition-colors">
              Shipping Policy
            </Link>
            <Link href="/returns" className="hover:text-[#171717] transition-colors">
              Refund &amp; Cancellation
            </Link>
            <Link href="/privacy" className="hover:text-[#171717] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#171717] transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};