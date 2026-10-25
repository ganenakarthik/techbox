"use client";

import React, { useState } from "react";

export default function MaintenancePage() {
  const [passkey, setPasskey] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [showDevLogin, setShowDevLogin] = useState(false);

  const [isVerifying, setIsVerifying] = useState(false);

  const handleBypassSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passkey.trim()) return;
    setIsVerifying(true);
    setErrorMsg("");

    try {
      const res = await fetch(`/api/bypass?secret=${encodeURIComponent(passkey.trim())}`);
      const data = await res.json();
      if (res.ok && data.success) {
        window.location.href = "/";
      } else {
        setErrorMsg(data.message || "Incorrect authorization passkey. Access restricted to Partsly engineering team.");
      }
    } catch {
      setErrorMsg("Network error verifying passkey. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div data-maintenance="true" className="min-h-screen bg-[#f8f9fa] text-[#0f172a] flex flex-col justify-between p-4 sm:p-8 font-sans antialiased">
      {/* Top Brand Bar */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between py-4 border-b border-neutral-200">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-white border border-neutral-200 p-1.5 shadow-sm flex items-center justify-center">
            <img src="/logo.png" alt="Partsly Logo" className="h-full w-full object-contain rounded-md" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900">
              Partsly
            </span>
            <span className="text-[10px] font-semibold text-[#0070f3] tracking-normal mt-0.5">
              hardware network
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 px-3 py-1 text-[11px] font-bold text-amber-700">
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            <span>Scheduled Upgrade</span>
          </span>
        </div>
      </header>

      {/* Main Content Showcase */}
      <main className="max-w-3xl w-full mx-auto my-auto py-12 text-center space-y-8">
        {/* Centered Large Emblem Badge */}
        <div className="flex justify-center">
          <div className="h-20 w-20 rounded-2xl bg-white border border-neutral-200 p-3 shadow-md flex items-center justify-center">
            <img src="/logo.png" alt="Partsly Emblem" className="h-full w-full object-contain rounded-lg" />
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-neutral-900 leading-tight">
            We are Calibrating the Next Generation of{" "}
            <span className="text-[var(--accent)]">Partsly.</span>
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 max-w-xl mx-auto leading-relaxed">
            Partsly is undergoing a full infrastructure and catalog upgrade. We are loading over{" "}
            <strong className="text-neutral-900 font-bold">50,000+ factory-direct electronic components</strong>, verified Robu/ST/Espressif technical datasheets, instant Gerber PCB quoting, and 15&ndash;30 min campus delivery hubs.
          </p>
        </div>

        {/* Live Systems Status Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto text-left">
          <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-600">
              <span>● Online</span>
              <span>⚡</span>
            </div>
            <div className="text-xs font-bold text-neutral-900">PCB &amp; 3D Fab Quotes</div>
            <p className="text-[11px] text-neutral-500">Direct instant manufacturing engine active.</p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-amber-600">
              <span>● Synchronizing</span>
              <span>🔄</span>
            </div>
            <div className="text-xs font-bold text-neutral-900">Electronics Catalog</div>
            <p className="text-[11px] text-neutral-500">Integrating verified pinouts and component pricing.</p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-600">
              <span>● Active</span>
              <span>📦</span>
            </div>
            <div className="text-xs font-bold text-neutral-900">Bangalore Dispatch Hub</div>
            <p className="text-[11px] text-neutral-500">Same-day courier dispatch operating as normal.</p>
          </div>
        </div>

        {/* Urgent Orders & Prototype Desk Box */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 max-w-xl mx-auto shadow-sm space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-neutral-900">
              Need Urgent Hardware for Engineering Projects or Prototypes?
            </h3>
            <p className="text-xs text-neutral-500">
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
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-5 py-2.5 text-xs font-bold text-neutral-800 hover:border-neutral-300 transition-colors"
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
              className="text-[11px] font-medium text-neutral-400 hover:text-neutral-600 transition-colors"
            >
              🔒 Authorized Engineering Team &amp; Owner Portal
            </button>
          ) : (
            <div className="max-w-sm mx-auto rounded-2xl border border-neutral-300 bg-white p-5 shadow-lg space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-800 border-b border-neutral-100 pb-2">
                <span>🔑 Owner &amp; Developer Bypass</span>
                <button
                  onClick={() => setShowDevLogin(false)}
                  className="text-neutral-400 hover:text-neutral-600 text-xs font-bold"
                >
                  ✕
                </button>
              </div>

              <p className="text-[11px] text-neutral-500 text-left">
                Enter your passkey to bypass maintenance mode and browse the development site:
              </p>

              <form onSubmit={handleBypassSubmit} className="space-y-3">
                <input
                  type="password"
                  placeholder="Enter dev passkey"
                  value={passkey}
                  onChange={(e) => setPasskey(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs font-mono text-neutral-900 focus:outline-none focus:border-[var(--accent)]"
                />

                {errorMsg && (
                  <div className="text-[10px] text-red-500 font-medium text-left">
                    ⚠️ {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[var(--accent)] py-2 text-xs font-bold text-white hover:bg-[var(--accent-hover)] transition-colors shadow-sm"
                >
                  Unlock Development View &rarr;
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl w-full mx-auto py-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-500">
        <div>&copy; 2026 Partsly TechBox Inc. All rights reserved. &bull; ISO 9001 Certified Quality</div>
        <div className="font-mono text-[11px]">Bangalore &bull; Hyderabad &bull; Delhi NCR</div>
      </footer>
    </div>
  );
}
