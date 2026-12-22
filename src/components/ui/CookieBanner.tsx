"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";

export const CookieBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem("partsly_cookie_consent");
      if (!consent) {
        const w = window as Window & {
          requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
          cancelIdleCallback?: (id: number) => void;
        };
        if (typeof w.requestIdleCallback === "function") {
          const id = w.requestIdleCallback(() => setIsVisible(true), { timeout: 2200 });
          return () => w.cancelIdleCallback?.(id);
        }
        const timer = setTimeout(() => setIsVisible(true), 1800);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore localStorage access restrictions
    }
  }, []);

  const handleAccept = () => {
    try {
      localStorage.setItem("partsly_cookie_consent", "true");
    } catch {
      // Ignore
    }
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent banner"
      className="fixed bottom-24 md:bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div className="bg-[#171717]/95 backdrop-blur-md text-white p-4 sm:p-4.5 rounded-2xl border border-white/10 shadow-[0_16px_48px_rgba(0,0,0,0.35)] flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#FF6A00]/15 text-[#FF6A00] flex items-center justify-center shrink-0 border border-[#FF6A00]/25">
            <Cookie className="w-4 h-4" />
          </div>
          <div className="flex-1 text-xs text-white/80 font-sans leading-relaxed">
            We use essential cookies and local storage to preserve your cart, workbench preferences, and analyze site performance. Read our{" "}
            <Link href="/privacy" className="text-[#FF6A00] underline font-medium hover:text-white transition-colors">
              Privacy Policy
            </Link>.
          </div>
          <button
            onClick={handleAccept}
            aria-label="Dismiss cookie notice"
            className="text-white/50 hover:text-white transition-colors p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/10">
          <button
            onClick={handleAccept}
            className="px-4 py-1.5 rounded-xl bg-[#B33E00] hover:bg-[#8F3200] text-white font-heading font-bold text-xs shadow-xs transition-all cursor-pointer active:scale-95"
          >
            Accept &amp; Continue
          </button>
        </div>
      </div>
    </div>
  );
};
