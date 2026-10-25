"use client";

import React, { useState } from "react";

export default function MaintenancePage() {
  const [passkey, setPasskey] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [showDevModal, setShowDevModal] = useState(false);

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
        setErrorMsg(data.message || "Incorrect passkey. Authorized engineering team only.");
      }
    } catch {
      setErrorMsg("Network error verifying passkey. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FAF7F2] flex flex-col justify-between items-center selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      {/* Top spacing */}
      <div className="w-full flex-shrink-0 h-2 sm:h-4" />

      {/* 100% Exact High-Definition Maintenance Surface */}
      <main className="w-full max-w-[1400px] flex-1 flex items-center justify-center px-2 sm:px-6 my-auto">
        <div className="relative w-full flex items-center justify-center">
          <img
            src="/maintenance/maintenance-perfect.png"
            alt="Partsly - Site Under Maintenance"
            className="w-full h-auto max-h-[90vh] object-contain select-none pointer-events-none drop-shadow-sm"
          />
        </div>
      </main>

      {/* Bottom Bar with Subtle Staff Access */}
      <footer className="w-full max-w-[1360px] px-6 py-3 flex items-center justify-between text-[11px] text-[#9A8F82]/70 font-['Space_Grotesk']">
        <span>&copy; {new Date().getFullYear()} Partsly Inc. All rights reserved.</span>
        <button
          onClick={() => setShowDevModal(true)}
          className="hover:text-[#FF6A00] transition-colors flex items-center gap-1 cursor-pointer"
          title="Staff Access"
        >
          <span className="material-symbols-outlined text-xs">lock</span>
          <span>Staff Access</span>
        </button>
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
