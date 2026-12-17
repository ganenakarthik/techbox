"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Phone, ArrowRight, AtSign, CheckCircle2 } from "lucide-react";
import { PartslyLogo } from "@/components/ui/PartslyLogo";
import { usePathname } from "next/navigation";

export const Footer: React.FC = () => {
  const pathname = usePathname();
  const [emailSub, setEmailSub] = useState("");
  const [subMessage, setSubMessage] = useState<string | null>(null);
  const [subError, setSubError] = useState<string | null>(null);
  const [isSubscribing, setIsSubscribing] = useState(false);

  if (pathname === "/maintenance") {
    return null;
  }

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubMessage(null);
    setSubError(null);
    if (!emailSub.trim()) return;

    setIsSubscribing(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailSub.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSubMessage(data.message || "Subscribed to Partsly Component Dispatch!");
        setEmailSub("");
        setTimeout(() => setSubMessage(null), 4000);
      } else {
        setSubError(data.error || "Unable to subscribe at this moment.");
      }
    } catch {
      setSubError("Network error. Please try again later.");
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <footer className="w-full bg-[#F8F9FA] border-t border-[#E5E7EB] pt-10 sm:pt-14 lg:pt-16 pb-mobile-dock md:pb-12 mt-12 sm:mt-16 lg:mt-20 text-black select-none">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10 lg:space-y-12">
        {/* Main Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* 1. Brand Column (Col 4) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex flex-col items-start gap-3">
              <Link href="/" className="inline-flex select-none">
                <PartslyLogo />
              </Link>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[16px] bg-white border border-[#E5E7EB] text-[12px] font-sans text-black shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B35]" />
                <span>India&apos;s Hardware Procurement &amp; Rapid Fabrication Desk</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-black leading-relaxed max-w-sm font-sans">
              India&apos;s dedicated engineering hardware marketplace. Maker-grade microcontrollers, essential sensors, precision motors, hardware components, and tracked courier dispatch across India.
            </p>

            <div className="space-y-1.5 text-xs text-black font-sans">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-black shrink-0" />
                <span>Customer Support: <a href="mailto:karthik@partsly.in" className="text-black font-bold underline hover:text-[#FF6A00]">karthik@partsly.in</a></span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-black shrink-0" />
                <span>WhatsApp / Phone: <a href="tel:+918247751290" className="text-black font-bold underline hover:text-[#FF6A00]">+91 8247751290</a></span>
              </div>
            </div>

            {/* Social Links Row (Official Verified Profiles) */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://x.com/partsly_"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Partsly on X"
                className="w-8 h-8 rounded-full bg-white border border-[#171717]/10 hover:border-[#FF6A00] hover:text-[#FF6A00] flex items-center justify-center text-black transition-colors shadow-2xs"
                title="X (@partsly_)"
              >
                <svg aria-hidden="true" className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/in/partsly-in-9b26a3446"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Partsly on LinkedIn"
                className="w-8 h-8 rounded-full bg-white border border-[#171717]/10 hover:border-[#FF6A00] hover:text-[#FF6A00] flex items-center justify-center text-black transition-colors shadow-2xs"
                title="LinkedIn (Partsly India)"
              >
                <svg aria-hidden="true" className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/partsly.in"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Partsly on Instagram"
                className="w-8 h-8 rounded-full bg-white border border-[#171717]/10 hover:border-[#FF6A00] hover:text-[#FF6A00] flex items-center justify-center text-black transition-colors shadow-2xs"
                title="Instagram (@partsly.in)"
              >
                <svg aria-hidden="true" className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3F4F6] text-black border border-[#171717]/15 text-[11px] font-bold font-heading">
                <span className="w-1.5 h-1.5 rounded-full bg-black" />
                Verified Hardware
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0E4] text-black border border-[#FF6A00]/20 text-[11px] font-bold font-heading">
                Commercial Order Receipt
              </span>
            </div>
          </div>

          {/* 2. Silicon Catalog (Col 2) */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-heading font-extrabold uppercase tracking-wider text-black">
              Components &amp; Sensors
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-black font-medium font-sans">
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
                <Link href="/catalog" className="text-black font-heading font-bold hover:text-[#FF6A00] hover:underline transition-all">
                  Browse All 4,460+ Components &rarr;
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. Manufacturing & Desks (Col 2) */}
          <details open className="lg:col-span-2 space-y-3 group">
            <summary className="text-xs font-heading font-extrabold uppercase tracking-wider text-black cursor-pointer list-none flex items-center justify-between sm:cursor-default">
              <span>Manufacturing</span>
              <span className="sm:hidden text-black text-[10px]">▾</span>
            </summary>
            <ul className="space-y-2 text-xs sm:text-sm text-black font-medium font-sans">
              <li>
                <Link href="/pcb" className="hover:text-[#FF6A00] transition-colors flex items-center gap-1">
                  <span>Custom PCB Fabrication</span>
                </Link>
              </li>
              <li>
                <Link href="/3d-printing" className="hover:text-[#FF6A00] transition-colors flex items-center gap-1">
                  <span>3D Print Prototyping</span>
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
          </details>

          {/* 4. Curved Newsletter Section (Col 4) */}
          <div className="lg:col-span-4">
            <div className="rounded-3xl border border-[#171717]/8 bg-white p-6 shadow-2xs space-y-3.5 relative overflow-hidden">
              <div className="pointer-events-none absolute -top-8 -right-8 w-32 h-32 rounded-full bg-gradient-to-br from-[#FF6A00]/15 to-transparent blur-2xl" />

              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25">
                  <Mail className="w-4 h-4 text-[#FF6A00]" />
                </span>
                <div>
                  <h2 className="text-xs font-heading font-extrabold uppercase tracking-wider text-black">
                    Maker Component Dispatch
                  </h2>
                  <p className="text-[11px] text-black font-sans">Fresh component drops &amp; coupons</p>
                </div>
              </div>

              <p className="text-xs text-black leading-relaxed font-sans">
                Get notified of factory arrival lots, component drops, and custom PCB fabrication promotions.
              </p>

              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <AtSign className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] w-4 h-4" />
                  <input
                    type="email"
                    id="newsletter-email"
                    name="email"
                    aria-label="Email address for component dispatch updates"
                    value={emailSub}
                    onChange={(e) => setEmailSub(e.target.value)}
                    placeholder="name@college.ac.in"
                    className="w-full bg-[#F8F9FA] border border-[#171717]/10 rounded-2xl pl-10 pr-3.5 py-2.5 text-xs text-black placeholder:text-[#94A3B8] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all font-sans"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubscribing}
                  className="w-full py-2.5 bg-[#171717] hover:bg-[#262626] text-white rounded-2xl text-xs font-heading font-extrabold transition-all shadow-sm cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  {isSubscribing ? (
                    <span>Subscribing...</span>
                  ) : (
                    <>
                      <span>Subscribe to Dispatch</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
                <p className="text-[10px] text-black font-sans leading-tight pt-1">
                  We’ll only use your email for component updates, unsubscribe anytime.
                </p>
              </form>

              {subMessage && (
                <p className="text-xs text-black font-bold font-heading flex items-center gap-1 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{subMessage}</span>
                </p>
              )}

              {subError && (
                <p className="text-xs text-rose-600 font-medium font-heading animate-in fade-in">
                  <span>{subError}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Statutory Address & Grievance Panel */}
        <div className="pt-6 pb-2 border-t border-[#E5E7EB] text-xs text-black font-sans space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <strong className="text-black font-heading font-bold">Partsly Technologies</strong> &bull; Hyderabad, Telangana, India
            </div>
            <div>
              <strong className="text-black font-heading font-bold">Grievance Officer:</strong> Ganena Karthik (<a href="mailto:karthik@partsly.in" className="text-black underline font-bold hover:text-[#FF6A00]">karthik@partsly.in</a>)
            </div>
          </div>
        </div>

        {/* Bottom Divider & Legal Links */}
        <div className="pt-4 border-t border-[#E5E7EB] flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-black font-heading font-bold text-center lg:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 whitespace-nowrap">
            <span>&copy; {new Date().getFullYear()} Partsly Technologies. All rights reserved.</span>
            <span className="hidden sm:inline">&bull;</span>
            <span>Hyderabad, Telangana, India</span>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-x-4 sm:gap-x-5 gap-y-2 font-bold text-black">
            <Link href="/about" className="hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              About Us
            </Link>
            <Link href="/contact" className="hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Contact Us
            </Link>
            <Link href="/faq" className="hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              FAQ
            </Link>
            <Link href="/build" className="hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Build Studio
            </Link>
            <Link href="/shipping" className="hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Shipping Policy
            </Link>
            <Link href="/returns" className="hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Return Policy
            </Link>
            <Link href="/privacy" className="hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Terms of Service
            </Link>
            <Link href="/sitemap.xml" className="hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};