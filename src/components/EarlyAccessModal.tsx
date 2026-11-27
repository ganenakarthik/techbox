"use client";

import React, { useState } from "react";
import { X, CheckCircle2, Clock, Sparkles } from "lucide-react";

interface EarlyAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceTitle: string;
  specsSummary: string;
  estimatedPrice: number;
}

export const EarlyAccessModal: React.FC<EarlyAccessModalProps> = ({
  isOpen,
  onClose,
  serviceTitle,
  specsSummary,
  estimatedPrice,
}) => {
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) {
      setErrorMessage("Please enter a valid email or phone number.");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: contact.trim(),
          service: serviceTitle,
          specs: specsSummary,
          estimatedPrice,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatus("success");
      } else {
        setStatus("error");
        setErrorMessage(data.message || "Failed to submit request. Please try again.");
      }
    } catch {
      setStatus("error");
      setErrorMessage("Network error. Please check your connection and try again.");
    }
  };

  const handleClose = () => {
    setStatus("idle");
    setContact("");
    setErrorMessage("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-[#171717]/10 space-y-5">
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F8F9FA] hover:bg-[#E5E7EB] text-[#525252] flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {status === "success" ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-heading text-lg font-black text-[#171717]">
                You&apos;re on the Pilot List!
              </h3>
              <p className="text-xs text-[#525252] leading-relaxed max-w-xs mx-auto">
                We have registered your specifications for <strong>{serviceTitle}</strong>. We will notify you with priority batch access when beta fabrication opens.
              </p>
            </div>
            <button
              onClick={handleClose}
              className="mt-2 w-full py-3 rounded-2xl bg-[#171717] hover:bg-[#262626] text-white font-heading text-xs font-bold transition-all cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-heading font-extrabold uppercase tracking-wider text-amber-800">
                <Clock className="w-3 h-3 text-amber-700" />
                <span>Development Preview &bull; Pilot Program</span>
              </div>
              <h3 className="font-heading text-xl font-black text-[#171717]">
                Request Early Access
              </h3>
              <p className="text-xs text-[#737373] leading-relaxed">
                {serviceTitle} is currently in pilot development. Join the early access queue to receive priority manufacturing slots and trial pricing.
              </p>
            </div>

            {/* Configured Specs Summary */}
            <div className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-[#171717]/6 text-xs space-y-1">
              <span className="text-[10px] font-heading font-bold text-[#737373] uppercase tracking-wider block">
                Configured Job Estimate
              </span>
              <p className="font-heading font-bold text-[#171717] text-xs">
                {specsSummary}
              </p>
              <p className="font-mono text-xs text-[#FF6A00] font-bold">
                Estimated Price: ₹{estimatedPrice.toLocaleString("en-IN")}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-heading font-bold text-[#171717] mb-1">
                  Email or Mobile Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="name@example.com or 10-digit mobile"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#171717]/15 text-xs text-[#171717] placeholder:text-[#A3A3A3] focus:outline-hidden focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 transition-all font-sans"
                />
              </div>

              {errorMessage && (
                <p className="text-[11px] text-red-600 font-sans">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full btn-electric-sweep min-h-[44px] rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white font-heading text-xs font-bold shadow-[0_4px_20px_rgba(255,106,0,0.3)] transition-all active:scale-95 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{status === "loading" ? "Registering..." : "Join Early Access Pilot"}</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
