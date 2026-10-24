"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function MaintenancePage() {
  const router = useRouter();
  const [passkey, setPasskey] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [showDevLogin, setShowDevLogin] = useState(false);

  const handleBypassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const VALID = ["ganen2026", "partsly2026", "ganen", "admin123", "9014808515"];
    if (VALID.includes(passkey.trim().toLowerCase())) {
      window.location.href = `/api/bypass?secret=${encodeURIComponent(passkey.trim())}`;
    } else {
      setErrorMsg("Incorrect authorization passkey. Access restricted to Partsly engineering team.");
    }
  };

  return (
    <div data-maintenance="true" className="min-h-screen bg-[#f8f9fa] text-[#1a1e24] flex flex-col justify-between p-4 sm:p-8 font-sans antialiased">
      {/* Top Brand Bar */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between py-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white border border-slate-200 p-1.5 shadow-sm flex items-center justify-center">
            <img src="/logo.png" alt="Partsly Logo" className="h-full w-full object-contain" />
          </div>
          <div className="flex flex-col leading-none">
            <div className="flex items-baseline">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                partsly
              </span>
              <span className="text-sm font-black text-[#ff4b17] ml-0.5">.in</span>
            </div>
            <span className="text-[10px] font-bold text-[#0080ff] tracking-wider uppercase">
              hardware network
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 px-3 py-1 text-[11px] font-bold text-amber-600">
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            <span>Scheduled Upgrade</span>
          </span>
        </div>
      </header>

      {/* Main Content Showcase */}
      <main className="max-w-3xl w-full mx-auto my-auto py-12 text-center space-y-8">
        {/* Centered Large Emblem Badge */}
        <div className="flex justify-center">
          <div className="h-20 w-20 rounded-2xl bg-white border border-slate-200 p-3 shadow-md flex items-center justify-center">
            <img src="/logo.png" alt="Partsly Emblem" className="h-full w-full object-contain" />
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 leading-tight">
            We are Calibrating the Next Generation of{" "}
            <span className="text-[#ff4b17]">Partsly.</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            Partsly is undergoing a full infrastructure and catalog upgrade. We are loading over{" "}
            <strong className="text-slate-900 font-bold">50,000+ factory-direct electronic components</strong>, verified Robu/ST/Espressif technical datasheets, instant Gerber PCB quoting, and 15–30 min campus delivery hubs.
          </p>
        </div>

        {/* Live Systems Status Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto text-left">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-600">
              <span>● Online</span>
              <span>⚡</span>
            </div>
            <div className="text-xs font-bold text-slate-900">PCB &amp; 3D Fab Quotes</div>
            <p className="text-[11px] text-slate-500">Direct instant manufacturing engine active.</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-amber-600">
              <span>● Synchronizing</span>
              <span>📦</span>
            </div>
            <div className="text-xs font-bold text-slate-900">Electronics Catalog</div>
            <p className="text-[11px] text-slate-500">Integrating verified pinouts and component pricing.</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-600">
              <span>● Active</span>
              <span>🚚</span>
            </div>
            <div className="text-xs font-bold text-slate-900">Bangalore Dispatch Hub</div>
            <p className="text-[11px] text-slate-500">Same-day courier dispatch operating as normal.</p>
          </div>
        </div>

        {/* Urgent Orders & Prototype Desk Box */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 max-w-xl mx-auto shadow-sm space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900">
              Need Urgent Hardware for Engineering Projects or Prototypes?
            </h3>
            <p className="text-xs text-slate-500">
              Our Bangalore orders and university dispatch desk is accepting custom Bill of Materials (BOM) orders via WhatsApp and email.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <a
              href="https://wa.me/917032635858?text=Hello%20Partsly%20Team%2C%20I%20need%20urgent%20hardware%20components%20support."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <span>💬</span>
              <span>Chat on WhatsApp (+91 70326 35858)</span>
            </a>

            <a
              href="mailto:orders@partsly.in?subject=Urgent%20Hardware%20BOM%20Procurement"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-800 hover:border-slate-300 transition-colors"
            >
              <span>✉️</span>
              <span>orders@partsly.in</span>
            </a>
          </div>
        </div>

        {/* Hidden / Discrete Developer Portal Toggle */}
        <div className="pt-4">
          {!showDevLogin ? (
            <button
              onClick={() => setShowDevLogin(true)}
              className="text-[11px] font-medium text-slate-400 hover:text-slate-600 transition-colors"
            >
              🔒 Authorized Engineering Team &amp; Owner Portal
            </button>
          ) : (
            <div className="max-w-sm mx-auto rounded-2xl border border-slate-300 bg-white p-5 shadow-lg space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800 border-b border-slate-100 pb-2">
                <span>👑 Owner &amp; Developer Bypass</span>
                <button
                  onClick={() => setShowDevLogin(false)}
                  className="text-slate-400 hover:text-slate-600 text-xs"
                >
                  ✕
                </button>
              </div>

              <p className="text-[11px] text-slate-500 text-left">
                Enter your passkey or sign in to bypass maintenance mode and browse the development site:
              </p>

              <form onSubmit={handleBypassSubmit} className="space-y-3">
                <input
                  type="password"
                  placeholder="Enter dev passkey"
                  value={passkey}
                  onChange={(e) => setPasskey(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#ff4b17]"
                />

                {errorMsg && (
                  <div className="text-[10px] text-red-500 font-medium text-left">
                    ⚠️ {errorMsg}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-[#ff4b17] py-2 text-xs font-bold text-white hover:opacity-90"
                  >
                    Unlock Web App →
                  </button>
                  <Link
                    href="/login"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:border-slate-300"
                  >
                    Admin Login
                  </Link>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl w-full mx-auto text-center py-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
        <p>© 2026 Partsly TechBox Inc. Official Hardware Procurement Desk.</p>
        <p className="text-[11px] text-slate-400">
          Electronic City, Bangalore • GST B2B Input Invoicing Enabled • ISO 9001 Compliant
        </p>
      </footer>
    </div>
  );
}
