"use client";

import React, { useState, useEffect } from "react";
import { WifiOff, Wifi, RefreshCw } from "lucide-react";

export function NetworkStatusBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const [wasOffline, setWasOffline] = useState(false);
  const [isSlow, setIsSlow] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleOnline = () => {
      setIsOffline(false);
      setWasOffline(true);
      const timer = setTimeout(() => {
        setWasOffline(false);
      }, 3500);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOffline(true);
      setWasOffline(false);
    };

    // Initial check
    if (!navigator.onLine) {
      setIsOffline(true);
    }

    // Network Information API (detect 2G / high RTT)
    const nav = navigator as any;
    if (nav.connection) {
      const checkConnectionSpeed = () => {
        const conn = nav.connection;
        if (conn.effectiveType === "slow-2g" || conn.effectiveType === "2g" || conn.rtt > 1500) {
          setIsSlow(true);
        } else {
          setIsSlow(false);
        }
      };
      checkConnectionSpeed();
      nav.connection.addEventListener?.("change", checkConnectionSpeed);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleManualCheck = async () => {
    setIsChecking(true);
    try {
      const res = await fetch("/api/health", { method: "HEAD", cache: "no-store" });
      if (res.ok) {
        setIsOffline(false);
        setWasOffline(true);
        setTimeout(() => setWasOffline(false), 3000);
      } else {
        setIsOffline(true);
      }
    } catch {
      setIsOffline(true);
    } finally {
      setIsChecking(false);
    }
  };

  // 1. Offline Alert Banner (Fixed top)
  if (isOffline) {
    return (
      <aside
        data-testid="network-offline-banner"
        role="alert"
        aria-live="assertive"
        className="fixed top-0 left-0 right-0 z-[100] bg-neutral-900 text-white px-4 py-2 border-b border-red-500/40 shadow-lg flex items-center justify-between gap-3 text-xs font-heading animate-in slide-in-from-top duration-200"
      >
        <div className="flex items-center gap-2.5 max-w-[1360px] mx-auto w-full justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
            <WifiOff className="w-4 h-4 text-red-400 shrink-0" />
            <span className="font-bold">No Internet Connection</span>
            <span className="text-neutral-400 hidden sm:inline">
              &bull; Hardware procurement &amp; checkout paused until network recovers
            </span>
          </div>

          <button
            onClick={handleManualCheck}
            disabled={isChecking}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold transition-all cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${isChecking ? "animate-spin" : ""}`} />
            <span>{isChecking ? "Checking..." : "Retry Connection"}</span>
          </button>
        </div>
      </aside>
    );
  }

  // 2. Restored Connection Toast (Auto-dismisses)
  if (wasOffline) {
    return (
      <aside
        data-testid="network-restored-banner"
        role="status"
        aria-live="polite"
        className="fixed top-0 left-0 right-0 z-[100] bg-emerald-950 text-white px-4 py-1.5 border-b border-emerald-500/40 shadow-md flex items-center justify-center gap-2 text-xs font-heading animate-in slide-in-from-top duration-200"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
        <Wifi className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span className="font-bold text-emerald-100">Back Online</span>
        <span className="text-emerald-300/80 text-[11px]">&bull; Connection restored successfully</span>
      </aside>
    );
  }

  // 3. Slow Network Latency Indicator (Subtle, non-blocking)
  if (isSlow) {
    return (
      <aside
        data-testid="network-slow-banner"
        role="status"
        aria-live="polite"
        className="fixed bottom-16 md:bottom-3 right-3 z-40 bg-amber-950/90 backdrop-blur-md text-amber-200 border border-amber-500/30 px-3 py-1.5 rounded-full shadow-md text-[11px] font-heading flex items-center gap-2 animate-in fade-in"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping shrink-0" />
        <span>Slow network detected &bull; High latency</span>
      </aside>
    );
  }

  return null;
}
