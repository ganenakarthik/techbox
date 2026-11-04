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

            {/* VIP Early Access / Launch Waitlist Box */}
            <div className="w-full max-w-lg rounded-3xl border border-[#FF6A00]/25 bg-white/90 p-5 sm:p-6 shadow-[0_8px_30px_rgba(255,106,0,0.08)] backdrop-blur-md space-y-3.5 text-left">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#FF6A00] animate-ping" />
                  <span className="font-['Space_Grotesk'] text-xs font-bold text-[#FF6A00] uppercase tracking-wider">
                    Opening December 2026
                  </span>
                </div>
                <span className="text-[10px] font-heading font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  ₹200 Welcome Gift
                </span>
              </div>

              <div>
                <h3 className="font-['Space_Grotesk'] text-base sm:text-lg font-extrabold text-[#111827] leading-snug">
                  Get Early Access &amp; ₹200 Launch Credit
                </h3>
                <p className="font-['Inter'] text-xs text-[#6B7280] mt-1">
                  Be the first to order factory-direct microcontrollers, ICs, and PCB fabrication the moment we launch.
                </p>
              </div>

              {waitlistStatus === "success" ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-['Inter'] text-emerald-800 space-y-1 animate-in zoom-in-95 duration-200">
                  <div className="flex items-center gap-2 font-bold text-emerald-900">
                    <span className="material-symbols-outlined text-base">check_circle</span>
                    <span>VIP Spot Reserved!</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 leading-relaxed">
                    {waitlistMsg}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleWaitlistSubmit} className="space-y-2">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      required
                      value={waitlistContact}
                      onChange={(e) => setWaitlistContact(e.target.value)}
                      placeholder="Email or WhatsApp number"
                      className="flex-1 rounded-xl border border-neutral-200 bg-[#FAF7F2] px-3.5 py-2.5 text-xs text-[#111827] placeholder:text-neutral-400 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 focus:bg-white focus:outline-none transition-all"
                    />
                    <button
                      type="submit"
                      disabled={waitlistStatus === "loading"}
                      className="rounded-xl bg-[#FF6A00] hover:bg-[#E65F00] text-white px-5 py-2.5 text-xs font-['Space_Grotesk'] font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <span>{waitlistStatus === "loading" ? "Joining..." : "Get Invite"}</span>
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                  </div>
                  {waitlistStatus === "error" && (
                    <p className="text-[11px] text-red-600 font-medium">{waitlistMsg}</p>
                  )}
                  <div className="flex items-center gap-3 text-[10px] text-[#9A8F82] font-medium pt-0.5">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs text-emerald-600">verified</span>
                      <span>No spam ever</span>
                    </span>
                    <span>&bull;</span>
                    <span>One-time launch alert</span>
                  </div>
                </form>
              )}
            </div>

            {/* Reassurance Heart Note */}
            <div className="flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 text-xs sm:text-sm text-[#6B7280] font-medium pt-0.5 sm:pt-1">
              <span className="text-[#FF6A00] text-sm sm:text-base leading-none">♡</span>
              <span>Hardware engineers never stop building. See you in December!</span>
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

          {/* Right Column: Seamless 3D Robot Mascot (Responsive on Mobile) */}
          <div className="lg:col-span-6 xl:col-span-6 relative flex items-center justify-center order-first lg:order-last">
            <div className="relative w-full max-w-[290px] sm:max-w-[390px] lg:max-w-[480px] flex items-center justify-center">
              <img
                src="/maintenance/robot-clean.png"
                alt="Partsly Robot Technician"
                className="w-full h-auto object-contain select-none pointer-events-none drop-shadow-md"
              />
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

        {/* Developer Bypass Toggle */}
        <div className="flex items-center justify-between w-full text-[10px] sm:text-[11px] text-[#9A8F82] font-['Space_Grotesk'] pt-0.5 sm:pt-1">
          <span>&copy; {new Date().getFullYear()} Partsly Inc. All rights reserved.</span>
          <button
            onClick={() => setShowDevModal(true)}
            className="hover:text-[#FF6A00] transition-colors flex items-center gap-1 cursor-pointer"
            title="Authorized Engineering Access"
          >
            <span className="material-symbols-outlined text-xs">lock</span>
            <span>Staff Access</span>
          </button>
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
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
