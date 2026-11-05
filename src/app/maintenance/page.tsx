"use client";

import React, { useState } from "react";

export default function MaintenancePage() {
  const [passkey, setPasskey] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [showDevModal, setShowDevModal] = useState(false);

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
              <span className="material-symbols-outlined text-xs sm:text-sm animate-spin" style={{ animationDuration: "12s" }}>
                settings
              </span>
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
                    <span className="material-symbols-outlined text-lg">check</span>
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
                      <span className="material-symbols-outlined text-lg">mail</span>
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
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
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
                  <span className="material-symbols-outlined text-base sm:text-lg">memory</span>
                </div>
                <span className="font-['Space_Grotesk'] text-[11px] sm:text-xs font-bold text-[#111827] leading-tight">
                  Better<br />Performance
                </span>
              </div>

              {/* 2. New Features */}
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-1 sm:space-y-1.5 p-3 sm:p-3.5 rounded-2xl bg-white/80 border border-neutral-200/60 shadow-2xs backdrop-blur-xs">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center">
                  <span className="material-symbols-outlined text-base sm:text-lg">rocket_launch</span>
                </div>
                <span className="font-['Space_Grotesk'] text-[11px] sm:text-xs font-bold text-[#111827] leading-tight">
                  New<br />Features
                </span>
              </div>

              {/* 3. Improved Experience */}
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-1 sm:space-y-1.5 p-3 sm:p-3.5 rounded-2xl bg-white/80 border border-neutral-200/60 shadow-2xs backdrop-blur-xs">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center">
                  <span className="material-symbols-outlined text-base sm:text-lg">verified_user</span>
                </div>
                <span className="font-['Space_Grotesk'] text-[11px] sm:text-xs font-bold text-[#111827] leading-tight">
                  Improved<br />Experience
                </span>
              </div>

              {/* 4. Same Partsly */}
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-1 sm:space-y-1.5 p-3 sm:p-3.5 rounded-2xl bg-white/80 border border-neutral-200/60 shadow-2xs backdrop-blur-xs">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#FFF0E5] text-[#FF6A00] flex items-center justify-center">
                  <span className="material-symbols-outlined text-base sm:text-lg">sentiment_satisfied</span>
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
              <span className="text-base sm:text-lg inline-block animate-hand-wave origin-bottom-right">👋</span>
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
            <span className="material-symbols-outlined text-sm sm:text-base text-[#FF6A00]">
              bolt
            </span>
          </div>
          <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[#E5E0D8] to-[#E5E0D8]" />
        </div>

        {/* Footer Navigation & Legal Links */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-[11px] text-[#786F64] font-['Space_Grotesk'] font-medium pt-1">
          <a href="/about" className="hover:text-[#FF6A00] transition-colors">
            About
          </a>
          <span>&bull;</span>
          <a href="/contact" className="hover:text-[#FF6A00] transition-colors font-bold text-[#111827]">
            Contact Support
          </a>
          <span>&bull;</span>
          <a href="/shipping" className="hover:text-[#FF6A00] transition-colors">
            Shipping Policy
          </a>
          <span>&bull;</span>
          <a href="/returns" className="hover:text-[#FF6A00] transition-colors">
            Refund &amp; Cancellation
          </a>
          <span>&bull;</span>
          <a href="/privacy" className="hover:text-[#FF6A00] transition-colors">
            Privacy Policy
          </a>
          <span>&bull;</span>
          <a href="/terms" className="hover:text-[#FF6A00] transition-colors">
            Terms
          </a>
        </div>

        {/* Developer Bypass Toggle */}
        <div className="flex flex-col sm:flex-row items-center justify-between w-full text-[10px] sm:text-[11px] text-[#9A8F82] font-['Space_Grotesk'] pt-2 border-t border-[#E5E0D8]/60 gap-2">
          <span>&copy; {new Date().getFullYear()} Partsly. All rights reserved. &bull; Hyderabad, Telangana, India</span>
          <div className="flex items-center gap-3">
            <a
              href="/login"
              className="hover:text-[#FF6A00] transition-colors flex items-center gap-1 font-bold text-[#111827]"
            >
              <span className="material-symbols-outlined text-xs">account_circle</span>
              <span>Staff Login</span>
            </a>
            <span>&bull;</span>
            <button
              onClick={() => setShowDevModal(true)}
              className="hover:text-[#FF6A00] transition-colors flex items-center gap-1 cursor-pointer"
              title="Authorized Engineering Access"
            >
              <span className="material-symbols-outlined text-xs">key</span>
              <span>Passkey Bypass</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Developer Passkey Modal */}
      {showDevModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full border border-neutral-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#FF6A00]">key</span>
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

              <div className="pt-2 text-center border-t border-neutral-100">
                <a
                  href="/login"
                  className="text-[11px] text-[#FF6A00] font-bold hover:underline inline-flex items-center gap-1"
                >
                  <span>Sign in with Staff Account instead &rarr;</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
