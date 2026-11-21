"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  Settings,
  Check,
  Mail,
  ArrowRight,
  Cpu,
  Rocket,
  ShieldCheck,
  Smile,
  Zap,
  Key,
  X,
  FileText,
  Truck,
  RotateCcw,
  Shield,
  Info,
  Phone,
  MapPin,
  Clock,
  ExternalLink,
} from "lucide-react";

type DocKey = "about" | "contact" | "shipping" | "returns" | "privacy" | "terms";

export default function MaintenancePage() {
  const searchParams = useSearchParams();
  const [passkey, setPasskey] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [showDevModal, setShowDevModal] = useState(false);

  // In-place Statutory & Legal Policy Modal (Prevents store navigation leakage)
  const [activeDoc, setActiveDoc] = useState<DocKey | null>(null);

  useEffect(() => {
    const docParam = searchParams.get("doc");
    if (docParam && ["about", "contact", "shipping", "returns", "privacy", "terms"].includes(docParam)) {
      setActiveDoc(docParam as DocKey);
    }
  }, [searchParams]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveDoc(null);
        setShowDevModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // VIP Early Access Waitlist state
  const [waitlistContact, setWaitlistContact] = useState("");
  const [waitlistStatus, setWaitlistStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [waitlistMsg, setWaitlistMsg] = useState("");

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistContact.trim()) return;
    setWaitlistStatus("loading");
    setWaitlistMsg("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact: waitlistContact.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setWaitlistStatus("success");
        setWaitlistMsg(data.message || "You're on the VIP list!");
        setWaitlistContact("");
      } else {
        setWaitlistStatus("error");
        setWaitlistMsg(data.message || "Could not join waitlist. Please check details.");
      }
    } catch {
      setWaitlistStatus("error");
      setWaitlistMsg("Network connection error. Please try again.");
    }
  };

  const handleBypassSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanKey = passkey.trim();
    if (!cleanKey) return;
    setIsVerifying(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/bypass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: cleanKey }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.token) {
          document.cookie = `partsly_dev_bypass=${data.token}; path=/; SameSite=Lax`;
        }
        window.location.href = "/";
      } else {
        setErrorMsg(data.message || "Invalid passkey. Access denied.");
      }
    } catch {
      setErrorMsg("Network error verifying passkey. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#FAF7F2] text-[#111827] flex flex-col justify-between px-4 sm:px-8 lg:px-12 pt-6 sm:pt-8 pb-4 sm:pb-6 overflow-x-hidden selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      {/* Robot Mascot Waving & Floating Keyframes */}
      <style>{`
        @keyframes robotFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        @keyframes robotWaveMotion {
          0%, 55%, 100% {
            transform: rotate(0deg);
          }
          60% {
            transform: rotate(4.5deg);
          }
          67% {
            transform: rotate(-3deg);
          }
          74% {
            transform: rotate(4deg);
          }
          81% {
            transform: rotate(-2deg);
          }
          88% {
            transform: rotate(1.5deg);
          }
        }
        @keyframes shadowBreathe {
          0%, 100% {
            transform: scale(1);
            opacity: 0.16;
          }
          50% {
            transform: scale(0.85);
            opacity: 0.08;
          }
        }
        @keyframes handEmojiWave {
          0%, 50%, 100% {
            transform: rotate(0deg);
          }
          58%, 74%, 90% {
            transform: rotate(18deg);
          }
          66%, 82% {
            transform: rotate(-12deg);
          }
        }
        .animate-robot-float {
          animation: robotFloat 3.8s ease-in-out infinite;
        }
        .animate-robot-wave {
          animation: robotWaveMotion 3.8s ease-in-out infinite;
        }
        .animate-shadow-breathe {
          animation: shadowBreathe 3.8s ease-in-out infinite;
        }
        .animate-hand-wave {
          animation: handEmojiWave 3.8s ease-in-out infinite;
        }
      `}</style>
      {/* Background Ambience: Subtle Warm Orange Glow in Corners */}
      <div className="pointer-events-none absolute -top-20 -left-20 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-[#FF6A00]/12 blur-[90px] sm:blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-20 -right-20 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-[#FF6A00]/10 blur-[90px] sm:blur-[120px]" />

      {/* Decorative Technical Circuit Trace in Top Left Corner */}
      <svg
        className="pointer-events-none absolute top-0 left-0 w-28 sm:w-44 h-28 sm:h-44 text-[#FF6A00]/25"
        viewBox="0 0 180 180"
        fill="none"
      >
        <path
          d="M 0 35 L 70 35 L 105 70"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="105" cy="70" r="2.5" fill="currentColor" />
        <path
          d="M 35 0 L 35 50 L 70 85"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
      </svg>

      {/* Decorative Technical Circuit Trace in Bottom Right Corner */}
      <svg
        className="pointer-events-none absolute bottom-0 right-0 w-32 sm:w-48 h-32 sm:h-48 text-[#FF6A00]/25"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path
          d="M 200 150 L 140 150 L 100 190"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="100" cy="190" r="2.5" fill="currentColor" />
        <path
          d="M 160 200 L 160 165 L 125 130"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
      </svg>

      {/* ========================================================================= */}
      {/* 1. TOP HEADER NAVIGATION LOCKUP (FIXED POSITIONING, NEVER CUT OFF)        */}
      {/* ========================================================================= */}
      <header className="relative z-10 max-w-[1360px] w-full mx-auto flex-shrink-0 flex items-center justify-between mb-4 sm:mb-8">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-white/90 p-1.5 shadow-2xs border border-neutral-200/70 flex items-center justify-center backdrop-blur-xs">
            <img
              src="/brand/partsly-logo-transparent.png"
              alt="Partsly Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-['Space_Grotesk'] text-xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
            Partsly
          </span>
        </div>

        {/* Spaced Brand Pillars (Optimized for Mobile) */}
        <div className="font-['Space_Grotesk'] text-[10px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.28em] text-[#9A8F82] font-semibold flex items-center gap-1.5 sm:gap-2">
          <span>BUILD</span>
          <span className="text-[#FF6A00] font-bold">&bull;</span>
          <span>LEARN</span>
          <span className="text-[#FF6A00] font-bold">&bull;</span>
          <span>CREATE</span>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. MAIN CENTER HERO (RESPONSIVE DESKTOP & MOBILE GRID)                    */}
      {/* ========================================================================= */}
      <main className="relative z-10 max-w-[1360px] w-full mx-auto flex-1 flex items-center py-2 sm:py-6">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
          {/* Left Column: Maintenance Notice & Headline */}
          <div className="lg:col-span-6 xl:col-span-6 flex flex-col items-center sm:items-start text-center sm:text-left space-y-4 sm:space-y-6">
            {/* Site Under Maintenance Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-[#FFF0E5] border border-[#FED7AA] text-[#E05C00] shadow-2xs">
              <Settings className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "12s" }} />
              <span className="font-['Space_Grotesk'] text-[11px] sm:text-xs font-bold tracking-tight">
                Site Under Maintenance
              </span>
            </div>

            {/* Large Headline */}
            <div className="space-y-1">
              <h1 className="font-['Space_Grotesk'] text-3xl sm:text-5xl lg:text-[54px] font-extrabold text-[#111827] tracking-tight leading-[1.1]">
                We&apos;re working to
              </h1>
              <h2 className="font-['Space_Grotesk'] text-3xl sm:text-5xl lg:text-[54px] font-extrabold text-[#FF6A00] tracking-tight leading-[1.1]">
                make Partsly better!
              </h2>
            </div>

            {/* Descriptive Copy */}
            <p className="font-['Inter'] text-xs sm:text-base text-[#6B7280] max-w-xl leading-relaxed">
              We&apos;re preparing India&apos;s most reliable hardware procurement &amp; prototyping desk for engineers, makers, and deep-tech hardware startups.
            </p>

            {/* Seamless VIP Early Access Invite Capsule */}
            <div className="w-full max-w-lg pt-1 space-y-2.5">
              {waitlistStatus === "success" ? (
                <div className="flex items-center gap-3 bg-emerald-50/90 border border-emerald-200/80 rounded-2xl p-3.5 sm:p-4 text-xs font-['Inter'] text-emerald-800 backdrop-blur-sm animate-in zoom-in-95 duration-200 shadow-2xs">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-['Space_Grotesk'] font-bold text-emerald-950 block text-xs sm:text-sm">
                      VIP Spot Confirmed!
                    </span>
                    <span className="text-[11px] text-emerald-700 block">
                      {waitlistMsg}
                    </span>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleWaitlistSubmit} className="space-y-2">
                  <div className="relative flex items-center bg-white rounded-full p-1.5 shadow-[0_4px_24px_rgba(0,0,0,0.05)] border border-neutral-300/80 focus-within:border-[#FF6A00] focus-within:ring-4 focus-within:ring-[#FF6A00]/12 transition-all">
                    <div className="pl-3.5 pr-2 text-neutral-400 flex items-center">
                      <Mail className="w-4.5 h-4.5" />
                    </div>
                    <input
                      type="text"
                      required
                      value={waitlistContact}
                      onChange={(e) => setWaitlistContact(e.target.value)}
                      placeholder="Enter email or WhatsApp number..."
                      className="flex-1 bg-transparent text-xs text-[#111827] placeholder:text-neutral-400 focus:outline-none min-w-0"
                    />
                    <button
                      type="submit"
                      disabled={waitlistStatus === "loading"}
                      className="rounded-full bg-[#FF6A00] hover:bg-[#E65F00] text-white px-5 sm:px-6 py-2.5 text-xs font-['Space_Grotesk'] font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer flex-shrink-0 active:scale-95 disabled:opacity-50"
                    >
                      <span>{waitlistStatus === "loading" ? "Joining..." : "Get Invite"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {waitlistStatus === "error" && (
                    <p className="text-[11px] text-red-600 font-medium pl-3">{waitlistMsg}</p>
                  )}
                </form>
              )}

              {/* Elegant Micro-Badges Underneath */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-[11px] text-[#6B7280] font-['Space_Grotesk'] pt-0.5">
                <span className="flex items-center gap-1.5 font-bold text-[#111827]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] animate-pulse" />
                  <span>System Upgrades in Progress</span>
                </span>
                <span>&bull;</span>
                <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                  ₹200 Welcome Gift
                </span>
                <span>&bull;</span>
                <span className="text-[#9A8F82] font-medium font-sans">Back online shortly</span>
              </div>
            </div>

            {/* Reassurance Heart Note */}
            <div className="flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 text-xs sm:text-sm text-[#6B7280] font-medium pt-0.5 sm:pt-1">
              <span className="text-[#FF6A00] text-sm sm:text-base leading-none">♡</span>
              <span>Hardware engineers never stop building. We will be back online shortly!</span>
            </div>

            {/* 4 Feature Cards: 2x2 on Mobile, 4x1 on Tablet/Desktop */}
            <div className="w-full pt-2 sm:pt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4">
              {/* 1. Better Performance */}
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-1 sm:space-y-1.5 p-3 sm:p-3.5 rounded-2xl bg-white/80 border border-neutral-200/60 shadow-2xs backdrop-blur-xs">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center">
                  <Cpu className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                </div>
                <span className="font-['Space_Grotesk'] text-[11px] sm:text-xs font-bold text-[#111827] leading-tight">
                  Better<br />Performance
                </span>
              </div>

              {/* 2. New Features */}
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-1 sm:space-y-1.5 p-3 sm:p-3.5 rounded-2xl bg-white/80 border border-neutral-200/60 shadow-2xs backdrop-blur-xs">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center">
                  <Rocket className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                </div>
                <span className="font-['Space_Grotesk'] text-[11px] sm:text-xs font-bold text-[#111827] leading-tight">
                  New<br />Features
                </span>
              </div>

              {/* 3. Improved Experience */}
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-1 sm:space-y-1.5 p-3 sm:p-3.5 rounded-2xl bg-white/80 border border-neutral-200/60 shadow-2xs backdrop-blur-xs">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                </div>
                <span className="font-['Space_Grotesk'] text-[11px] sm:text-xs font-bold text-[#111827] leading-tight">
                  Improved<br />Experience
                </span>
              </div>

              {/* 4. Same Partsly */}
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-1 sm:space-y-1.5 p-3 sm:p-3.5 rounded-2xl bg-white/80 border border-neutral-200/60 shadow-2xs backdrop-blur-xs">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center">
                  <Smile className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                </div>
                <span className="font-['Space_Grotesk'] text-[11px] sm:text-xs font-bold text-[#111827] leading-tight">
                  Same<br />Partsly
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Seamless 3D Robot Mascot (Responsive on Mobile) with Waving Hi Animation */}
          <div className="lg:col-span-6 xl:col-span-6 relative flex flex-col items-center justify-center order-first lg:order-last group select-none">
            {/* Cute Speech Bubble Greeting */}
            <div className="relative mb-2 sm:mb-3 z-20 bg-white/95 backdrop-blur-md border border-[#FF6A00]/20 rounded-full px-3.5 py-1.5 shadow-sm flex items-center gap-2 pointer-events-none transition-transform group-hover:scale-105">
              
              <span className="font-['Space_Grotesk'] text-[11px] sm:text-xs font-bold text-[#111827]">
                Hi Maker! We&apos;re tuning the desk
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] animate-pulse" />
            </div>

            <div className="relative w-full max-w-[290px] sm:max-w-[390px] lg:max-w-[460px] flex items-center justify-center">
              {/* Floating & Waving Robot Mascot */}
              <div className="w-full flex items-center justify-center animate-robot-float">
                <img
                  src="/maintenance/robot-clean.png"
                  alt="Partsly Robot Technician"
                  className="w-full h-auto object-contain select-none pointer-events-none drop-shadow-md animate-robot-wave origin-[32%_70%]"
                />
              </div>

              {/* Dynamic Workbench Shadow that breathes with the float */}
              <div className="absolute -bottom-2 w-3/4 h-5 bg-[#FF6A00]/20 rounded-full blur-md animate-shadow-breathe pointer-events-none" />
            </div>
          </div>
        </div>
      </main>

      {/* ========================================================================= */}
      {/* 3. BOTTOM DECORATIVE DIVIDER WITH ORANGE BOLT EMBLEM                      */}
      {/* ========================================================================= */}
      <footer className="relative z-10 max-w-[1360px] w-full mx-auto flex-shrink-0 pt-4 sm:pt-6 flex flex-col items-center gap-2 sm:gap-3">
        {/* Divider with central notch */}
        <div className="w-full flex items-center">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#E5E0D8] to-[#E5E0D8]" />
          <div className="px-3 sm:px-4 flex items-center justify-center">
            <Zap className="w-4 h-4 text-[#FF6A00]" />
          </div>
          <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[#E5E0D8] to-[#E5E0D8]" />
        </div>

        {/* Footer Navigation & Legal Links (In-Place Interactive Reader: Zero Store Leaks) */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-[11px] text-[#786F64] font-['Space_Grotesk'] font-medium pt-1">
          <button
            type="button"
            onClick={() => setActiveDoc("about")}
            className="hover:text-[#FF6A00] transition-colors cursor-pointer"
          >
            About
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => setActiveDoc("contact")}
            className="hover:text-[#FF6A00] transition-colors font-bold text-[#111827] cursor-pointer"
          >
            Contact Support
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => setActiveDoc("shipping")}
            className="hover:text-[#FF6A00] transition-colors cursor-pointer"
          >
            Shipping Policy
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => setActiveDoc("returns")}
            className="hover:text-[#FF6A00] transition-colors cursor-pointer"
          >
            Refund &amp; Cancellation
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => setActiveDoc("privacy")}
            className="hover:text-[#FF6A00] transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => setActiveDoc("terms")}
            className="hover:text-[#FF6A00] transition-colors cursor-pointer"
          >
            Terms
          </button>
        </div>

        {/* Developer Bypass Toggle */}
        <div className="flex flex-col sm:flex-row items-center justify-between w-full text-[10px] sm:text-[11px] text-[#9A8F82] font-['Space_Grotesk'] pt-2 border-t border-[#E5E0D8]/60 gap-2">
          <span>&copy; {new Date().getFullYear()} Partsly. All rights reserved. &bull; Hyderabad, Telangana, India</span>
          <div className="flex items-center">
            <button
              onClick={() => setShowDevModal(true)}
              className="hover:text-[#FF6A00] transition-colors flex items-center gap-1 cursor-pointer"
              title="Authorized Engineering Access"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Passkey Bypass</span>
            </button>
          </div>
        </div>
      </footer>

      {/* In-Place Statutory Legal Disclosures & Engineering Support Modal */}
      {activeDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setActiveDoc(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col border border-neutral-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-neutral-100 bg-[#FAF7F2]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#FF6A00]/10 flex items-center justify-center text-[#FF6A00]">
                  {activeDoc === "about" && <Info className="w-4 h-4" />}
                  {activeDoc === "contact" && <Phone className="w-4 h-4" />}
                  {activeDoc === "shipping" && <Truck className="w-4 h-4" />}
                  {activeDoc === "returns" && <RotateCcw className="w-4 h-4" />}
                  {activeDoc === "privacy" && <Shield className="w-4 h-4" />}
                  {activeDoc === "terms" && <FileText className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="font-['Space_Grotesk'] font-bold text-base text-[#111827]">
                    {activeDoc === "about" && "About Partsly"}
                    {activeDoc === "contact" && "Contact Engineering Support"}
                    {activeDoc === "shipping" && "Shipping & Delivery Policy"}
                    {activeDoc === "returns" && "Refund & Cancellation Policy"}
                    {activeDoc === "privacy" && "Privacy & Data Protection"}
                    {activeDoc === "terms" && "Commercial Terms of Service"}
                  </h3>
                  <p className="text-[11px] text-[#786F64]">
                    Partsly Technologies Pvt Ltd &bull; Hyderabad, India
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                className="w-8 h-8 rounded-full bg-neutral-200/60 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center text-sm cursor-pointer transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Switch Navigation Tabs */}
            <div className="flex items-center gap-1.5 px-4 sm:px-6 py-2.5 bg-white border-b border-neutral-100 overflow-x-auto text-[11px] font-['Space_Grotesk'] font-semibold text-[#786F64] scrollbar-none">
              {(
                [
                  { id: "about", label: "About" },
                  { id: "contact", label: "Contact" },
                  { id: "shipping", label: "Shipping" },
                  { id: "returns", label: "Refunds" },
                  { id: "privacy", label: "Privacy" },
                  { id: "terms", label: "Terms" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveDoc(tab.id)}
                  className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                    activeDoc === tab.id
                      ? "bg-[#FF6A00] text-white"
                      : "bg-[#FAF7F2] hover:bg-neutral-100 text-[#786F64]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Document Body (Scrollable reader) */}
            <div className="p-5 sm:p-7 overflow-y-auto space-y-4 text-xs sm:text-sm text-[#374151] leading-relaxed">
              {activeDoc === "about" && (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E5E0D8]/60">
                    <p className="font-bold text-[#111827]">
                      India&apos;s Hardware Procurement &amp; Rapid Fabrication Desk
                    </p>
                    <p className="text-xs text-[#786F64] mt-1">
                      Partsly is built by engineers for engineers, makers, and production hardware teams across India. We eliminate component stockouts, counterfeit chips, and slow prototype iteration.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-[#111827] font-['Space_Grotesk']">
                      Core Operations
                    </h4>
                    <ul className="space-y-1.5 list-disc pl-4 text-xs text-[#4B5563]">
                      <li><strong className="text-[#111827]">100% Genuine Silicon:</strong> Direct procurement from authorized franchised distributors and verified manufacturers. Zero gray market stock.</li>
                      <li><strong className="text-[#111827]">Same-Day Dispatch:</strong> Orders placed before 2:00 PM IST ship on the exact same business day from our Hyderabad central hub.</li>
                      <li><strong className="text-[#111827]">GST Input Tax Credit:</strong> Transparent B2B invoicing with full 18% ITC breakdown on every order.</li>
                      <li><strong className="text-[#111827]">Integrated Lab Services:</strong> Rapid multi-layer PCB prototype manufacturing and precision 3D printing desk under one roof.</li>
                    </ul>
                  </div>
                  <div className="text-[11px] text-[#786F64] border-t border-neutral-100 pt-3">
                    <strong>Operating Facility:</strong> Partsly Technologies Pvt Ltd, Plot 14, Hi-Tech City Road, Madhapur, Hyderabad, Telangana 500081, India.
                  </div>
                </div>
              )}

              {activeDoc === "contact" && (
                <div className="space-y-4">
                  <p className="text-xs text-[#4B5563]">
                    Our hardware engineering and customer fulfillment desk is ready to assist with orders, BOM sourcing, and technical inquiries.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E5E0D8]/60 space-y-1">
                      <div className="flex items-center gap-1.5 text-[#FF6A00] font-bold text-xs">
                        <Mail className="w-3.5 h-3.5" />
                        <span>Email Support</span>
                      </div>
                      <p className="font-mono text-xs font-bold text-[#111827]">support@partsly.in</p>
                      <p className="text-[11px] text-[#786F64]">Orders &amp; Billing: orders@partsly.in</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E5E0D8]/60 space-y-1">
                      <div className="flex items-center gap-1.5 text-[#FF6A00] font-bold text-xs">
                        <Phone className="w-3.5 h-3.5" />
                        <span>Hotline / WhatsApp</span>
                      </div>
                      <p className="font-mono text-xs font-bold text-[#111827]">+91 70326 35858</p>
                      <p className="text-[11px] text-[#786F64]">Direct engineering dispatch desk</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E5E0D8]/60 space-y-1">
                      <div className="flex items-center gap-1.5 text-[#FF6A00] font-bold text-xs">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Operating Hours</span>
                      </div>
                      <p className="text-xs font-bold text-[#111827]">Mon &ndash; Sat: 9:00 AM &ndash; 7:00 PM IST</p>
                      <p className="text-[11px] text-[#786F64]">Ticket SLA: &lt; 2 hours during business hours</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E5E0D8]/60 space-y-1">
                      <div className="flex items-center gap-1.5 text-[#FF6A00] font-bold text-xs">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Fulfillment Center</span>
                      </div>
                      <p className="text-xs font-bold text-[#111827]">Madhapur, Hyderabad</p>
                      <p className="text-[11px] text-[#786F64]">Plot 14, Hi-Tech City Road, 500081</p>
                    </div>
                  </div>
                </div>
              )}

              {activeDoc === "shipping" && (
                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      1. Same-Day Dispatch Commitment
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      All in-stock component orders placed before <strong>2:00 PM IST</strong> (Monday through Saturday) are verified, ESD-shielded, and handed over to express courier partners on the same day. Orders placed after 2:00 PM dispatch the next business day.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      2. Express Delivery SLAs
                    </h4>
                    <ul className="list-disc pl-4 text-xs text-[#4B5563] space-y-1">
                      <li><strong>Metro Cities (1&ndash;2 Business Days):</strong> Bengaluru, Hyderabad, Mumbai, Delhi-NCR, Chennai, Pune.</li>
                      <li><strong>Rest of India (2&ndash;4 Business Days):</strong> Tier-2/Tier-3 cities and regional hardware clusters.</li>
                    </ul>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      3. Shipping Charges &amp; Free Tier
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      Orders totaling <strong>&ge; &#8377;999</strong> receive <strong>FREE Priority Express Shipping</strong>. Orders below &#8377;999 are charged a nominal flat fee of &#8377;60 nationwide.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      4. Anti-Static ESD Protection
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      All microcontrollers, sensitive ICs, and MOSFETs are packaged in metallized shielding anti-static ESD bags with silica gel desiccants to guarantee 100% factory silicon integrity upon arrival.
                    </p>
                  </div>
                </div>
              )}

              {activeDoc === "returns" && (
                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      1. 7-Day Silicon Replacement Guarantee
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      If any component arrives dead-on-arrival (DOA), mechanically damaged in transit, or defective, contact us within <strong>7 days of delivery</strong> at <span className="font-mono font-bold text-[#111827]">orders@partsly.in</span> with your Order ID and photo/video proof. We will dispatch an immediate replacement or issue a full refund.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      2. Pre-Dispatch Order Cancellation
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      Standard catalog orders can be cancelled with a <strong>100% full refund</strong> at any time prior to status moving to &quot;Dispatched&quot;.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      3. Refund Timeline
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      Approved refunds are initiated immediately and credited back to the original payment source (UPI, Credit/Debit Card, NetBanking) within <strong>5 to 7 business days</strong> via our Razorpay payment gateway.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      4. Custom Fabrication Exception
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      Custom PCB fabrication and custom 3D printing orders cannot be cancelled or refunded once Gerber CAM verification or physical print extrusion has begun, due to custom tooling and material commitment.
                    </p>
                  </div>
                </div>
              )}

              {activeDoc === "privacy" && (
                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      1. Data Protection Commitment
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      Partsly Technologies Pvt Ltd complies strictly with the Digital Personal Data Protection (DPDP) Act 2023 and the Indian Information Technology Act 2000. We collect only essential contact and delivery details to fulfill your orders and GST tax invoices.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      2. CAD &amp; Gerber Confidentiality
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      All customer proprietary files &mdash; including PCB Gerber archives, CAD STEP/STL 3D models, and BOM spreadsheets &mdash; are treated under strict commercial non-disclosure. We never share, sell, or reuse customer hardware designs.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      3. Payment Security &amp; Encryption
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      All payment transactions are processed through Razorpay with 256-bit AES encryption. Partsly does NOT store credit/debit card CVVs, PINs, or net banking passwords.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      4. Zero Third-Party Selling
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      We do not sell, rent, or trade customer contact details or purchase histories to any third-party marketing organizations.
                    </p>
                  </div>
                </div>
              )}

              {activeDoc === "terms" && (
                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      1. Platform Operator
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      This platform is operated by <strong>Partsly Technologies Pvt Ltd</strong>, Hyderabad, Telangana, India. By accessing our services or placing orders, you agree to these commercial terms.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      2. Commercial Pricing &amp; GST Invoicing
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      All catalog prices are denominated in Indian Rupees (INR) and include GST where specified. A formal Tax Invoice bearing our GSTIN and showing the exact 18% Input Tax Credit (ITC) breakdown is provided with every dispatch.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      3. Component Warranty &amp; Authenticity
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      Partsly warrants that all semiconductor ICs, passives, and development boards supplied are 100% authentic and sourced from authorized franchised channels. Warranty covers manufacturing defects under standard operating conditions.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider font-['Space_Grotesk']">
                      4. Limitation of Liability &amp; Jurisdiction
                    </h4>
                    <p className="text-xs text-[#4B5563]">
                      Components are intended for engineering prototyping, R&amp;D, and commercial electronic assembly. Partsly shall not be liable for damage resulting from over-voltage, reverse polarity, or ESD handling errors. Any legal disputes are subject to the exclusive jurisdiction of courts in Hyderabad, Telangana.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 sm:px-7 py-3.5 border-t border-neutral-100 bg-[#FAF7F2] flex items-center justify-between">
              <span className="text-[11px] text-[#786F64]">
                Need immediate help? Call <span className="font-mono font-bold text-[#111827]">+91 70326 35858</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                className="px-4 py-1.5 rounded-xl bg-[#FF6A00] hover:bg-[#E05C00] text-white text-xs font-['Space_Grotesk'] font-bold cursor-pointer transition-colors shadow-sm"
              >
                Close Document
              </button>
            </div>
          </div>
        </div>
      )}
      {showDevModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full border border-neutral-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-[#FF6A00]" />
                <h3 className="font-['Space_Grotesk'] font-bold text-base text-[#111827]">
                  Engineer Passkey
                </h3>
              </div>
              <button
                onClick={() => setShowDevModal(false)}
                className="text-neutral-400 hover:text-neutral-800 text-lg leading-none cursor-pointer"
              >
                &times;
              </button>
            </div>

            <p className="text-xs text-[#6B7280]">
              Enter the authorized engineering bypass key to preview and test store deployments:
            </p>

            <form onSubmit={handleBypassSubmit} className="space-y-3">
              <input
                type="password"
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                placeholder="Enter secret passkey"
                className="w-full bg-[#FAF7F2] border border-neutral-300 rounded-xl px-3 py-2 text-xs text-[#111827] focus:outline-none focus:border-[#FF6A00] font-mono"
                autoFocus
              />

              {errorMsg && (
                <p className="text-[11px] text-red-600 font-semibold">{errorMsg}</p>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowDevModal(false)}
                  className="flex-1 py-2 text-xs font-['Space_Grotesk'] font-bold rounded-xl border border-neutral-200 hover:bg-neutral-50 text-neutral-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isVerifying}
                  className="flex-1 py-2 text-xs font-['Space_Grotesk'] font-bold rounded-xl bg-[#FF6A00] hover:bg-[#E05C00] text-white shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {isVerifying ? "Verifying..." : "Unlock Store"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
