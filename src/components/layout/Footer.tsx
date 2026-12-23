"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Phone, ArrowRight, AtSign, CheckCircle2 } from "lucide-react";
import { PartslyLogo } from "@/components/ui/PartslyLogo";
import { SocialLinks } from "@/components/ui/SocialLinks";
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
            <div className="flex items-center gap-3 pt-1">
              <SocialLinks linkClassName="w-11 h-11 rounded-full bg-white border border-[#171717]/10 hover:border-[#FF6A00] hover:text-[#FF6A00] flex items-center justify-center text-black transition-colors shadow-2xs" />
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
            <ul className="space-y-1 text-xs sm:text-sm text-black font-medium font-sans">
              <li>
                <Link href="/hub/esp32-wifi-bluetooth-iot-boards-india" className="inline-flex items-center py-1.5 hover:text-[#FF6A00] transition-colors">
                  ESP32 &amp; Wi-Fi IoT
                </Link>
              </li>
              <li>
                <Link href="/hub/buy-raspberry-pi-online-india" className="inline-flex items-center py-1.5 hover:text-[#FF6A00] transition-colors">
                  Raspberry Pi &amp; Pico
                </Link>
              </li>
              <li>
                <Link href="/hub/iot-sensors-modules-india" className="inline-flex items-center py-1.5 hover:text-[#FF6A00] transition-colors">
                  IoT &amp; Industrial Sensors
                </Link>
              </li>
              <li>
                <Link href="/hub/robotics-motors-servos-drivers-india" className="inline-flex items-center py-1.5 hover:text-[#FF6A00] transition-colors">
                  Stepper Motors &amp; Drivers
                </Link>
              </li>
              <li>
                <Link href="/hub/hmi-uart-tft-oled-displays-india" className="inline-flex items-center py-1.5 hover:text-[#FF6A00] transition-colors">
                  HMI, E-Paper &amp; OLED
                </Link>
              </li>
              <li>
                <Link href="/hub/agricultural-drones-uav-parts-india" className="inline-flex items-center py-1.5 hover:text-[#FF6A00] transition-colors">
                  Drones &amp; Carbon Fiber
                </Link>
              </li>
              <li>
                <Link href="/catalog" className="inline-flex items-center py-1.5 text-black font-heading font-bold hover:text-[#FF6A00] hover:underline transition-all">
                  Browse 4,390+ Electronic Components &rarr;
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. Manufacturing & Desks (Col 2) */}
          <details open className="lg:col-span-2 space-y-3 group">
            <summary className="text-xs font-heading font-extrabold uppercase tracking-wider text-black cursor-pointer list-none flex items-center justify-between sm:cursor-default py-1">
              <span>Manufacturing</span>
              <span className="sm:hidden text-black text-xs">▾</span>
            </summary>
            <ul className="space-y-1 text-xs sm:text-sm text-black font-medium font-sans">
              <li>
                <Link href="/pcb" className="py-1.5 hover:text-[#FF6A00] transition-colors flex items-center gap-1">
                  <span>Custom PCB Fabrication</span>
                </Link>
              </li>
              <li>
                <Link href="/3d-printing" className="py-1.5 hover:text-[#FF6A00] transition-colors flex items-center gap-1">
                  <span>3D Print Prototyping</span>
                </Link>
              </li>
              <li>
                <Link href="/sourcing" className="inline-flex items-center py-1.5 hover:text-[#FF6A00] transition-colors">
                  BOM Excel Procurement RFQ
                </Link>
              </li>
              <li>
                <Link href="/projects" className="inline-flex items-center py-1.5 hover:text-[#FF6A00] transition-colors">
                  Hardware Project Recipes
                </Link>
              </li>
              <li>
                <Link href="/orders" className="inline-flex items-center py-1.5 hover:text-[#FF6A00] transition-colors">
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
              <strong className="text-black font-heading font-bold">Partsly Private Limited</strong> &bull; Hyderabad, Telangana, India
            </div>
            <div>
              <strong className="text-black font-heading font-bold">Grievance Officer:</strong> Ganena Karthik (<a href="mailto:karthik@partsly.in" className="text-black underline font-bold hover:text-[#FF6A00]">karthik@partsly.in</a>)
            </div>
          </div>
        </div>

        {/* Bottom Divider & Legal Links */}
        <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-center text-xs text-black font-heading font-bold text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-6 gap-y-2 font-bold text-black">
            <Link href="/about" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              About Us
            </Link>
            <Link href="/contact" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Contact Us
            </Link>
            <Link href="/faq" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              FAQ
            </Link>
            <Link href="/build" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Build Studio
            </Link>
            <Link href="/shipping" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Shipping Policy
            </Link>
            <Link href="/returns" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Return Policy
            </Link>
            <Link href="/privacy" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Privacy Policy
            </Link>
            <Link href="/terms" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Terms of Service
            </Link>
            <Link href="/sitemap.xml" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 hover:text-[#FF6A00] transition-colors font-bold text-black whitespace-nowrap">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};