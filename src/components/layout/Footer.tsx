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
              India&apos;s dedicated engineering hardware marketplace. Maker-grade microcontrollers, essential sensors, precision motors, rapid custom PCB fabrication, and tracked courier dispatch across India.
            </p>

            <div className="space-y-1.5 text-xs text-[#525252] font-sans">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-sm text-[#FF6A00]">mail</span>
                <span>Customer Support: <a href="mailto:support@partsly.in" className="text-[#FF6A00] font-semibold hover:underline">support@partsly.in</a></span>
              </div>
            </div>

            {/* Social Links Row */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://github.com/ganenakarthik/techbox"
                target="_blank"
                rel="noreferrer"
                aria-label="Partsly on GitHub"
                className="w-8 h-8 rounded-full bg-white border border-[#171717]/10 hover:border-[#FF6A00] hover:text-[#FF6A00] flex items-center justify-center text-[#525252] transition-colors shadow-2xs"
                title="GitHub Repository"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </a>
              <a
                href="https://x.com/partsly_in"
                target="_blank"
                rel="noreferrer"
                aria-label="Partsly on X (Twitter)"
                className="w-8 h-8 rounded-full bg-white border border-[#171717]/10 hover:border-[#FF6A00] hover:text-[#FF6A00] flex items-center justify-center text-[#525252] transition-colors shadow-2xs"
                title="X / Twitter"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com/company/partsly"
                target="_blank"
                rel="noreferrer"
                aria-label="Partsly on LinkedIn"
                className="w-8 h-8 rounded-full bg-white border border-[#171717]/10 hover:border-[#FF6A00] hover:text-[#FF6A00] flex items-center justify-center text-[#525252] transition-colors shadow-2xs"
                title="LinkedIn"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
              <a
                href="https://instagram.com/partsly_in"
                target="_blank"
                rel="noreferrer"
                aria-label="Partsly on Instagram"
                className="w-8 h-8 rounded-full bg-white border border-[#171717]/10 hover:border-[#FF6A00] hover:text-[#FF6A00] flex items-center justify-center text-[#525252] transition-colors shadow-2xs"
                title="Instagram"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/60 text-[11px] font-bold font-heading">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Verified Hardware
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200/60 text-[11px] font-bold font-heading">
                7-Day Return &amp; Replacement
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0E4] text-[#FF6A00] border border-[#FF6A00]/20 text-[11px] font-bold font-heading">
                Commercial Order Receipt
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
                  We’ll only use your email for updates, unsubscribe anytime.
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
              <strong className="text-[#171717] font-heading font-bold">Partsly</strong> &bull; Hyderabad, Telangana, India
            </div>
            <div>
              <strong className="text-[#171717] font-heading font-bold">Grievance Officer:</strong> Ganen Karthik (<a href="mailto:grievance@partsly.in" className="text-[#FF6A00] hover:underline">grievance@partsly.in</a>)
            </div>
          </div>
        </div>

        {/* Bottom Divider & Legal Links */}
        <div className="pt-4 border-t border-[#E5E7EB] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#737373] font-heading text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
            <span>&copy; {new Date().getFullYear()} Partsly. All rights reserved.</span>
            <span className="hidden sm:inline">&bull;</span>
            <span>Hyderabad, Telangana, India</span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 sm:gap-6 font-medium">
            <Link href="/about" className="hover:text-[#171717] transition-colors font-bold text-[#FF6A00]">
              About Us
            </Link>
            <Link href="/contact" className="hover:text-[#171717] transition-colors font-bold text-[#171717]">
              Contact Us
            </Link>
            <Link href="/projects" className="hover:text-[#171717] transition-colors">
              Projects &amp; Kits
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
            <Link href="/sitemap.xml" className="hover:text-[#171717] transition-colors">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};