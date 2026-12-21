"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { attemptChunkReloadOnce, isChunkLoadError } from "@/lib/chunkRecovery";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkError = useMemo(() => isChunkLoadError(error), [error]);

  useEffect(() => {
    console.error("Partsly Uncaught Exception:", error);
    if (isChunkError) {
      attemptChunkReloadOnce();
    }
  }, [error, isChunkError]);

  const handleRetry = () => {
    if (isChunkError && typeof window !== "undefined") {
      window.location.reload();
      return;
    }
    reset();
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-[#FAF9F6] px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6 bg-white rounded-3xl border border-[#171717]/8 p-8 shadow-sm">
        {/* Warning Icon Badge */}
        <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200/60 shadow-xs">
          <AlertTriangle className="w-8 h-8" />
        </div>

        {/* Text Details */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-700 bg-amber-100/70 px-2.5 py-0.5 rounded-full">
            {isChunkError ? "App Update Sync" : "Circuit Overload • 500"}
          </span>
          <h1 className="text-2xl font-heading font-extrabold text-[#171717]">
            {isChunkError ? "Refreshing Storefront Assets" : "Hardware Glitch Detected"}
          </h1>
          <p className="text-xs text-[#737373] font-sans leading-relaxed">
            {isChunkError
              ? "A newer deployment updated page bundles. Reload this page to fetch the latest product view."
              : "An unexpected error interrupted this request. Our engineering telemetry has logged the anomaly."}
          </p>
          {error.digest && (
            <p className="text-[10px] font-mono text-[#94A3B8] pt-1">
              Ref ID: {error.digest}
            </p>
          )}
        </div>

        {/* Retry & Home Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            onClick={handleRetry}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white font-heading font-bold text-xs shadow-[0_4px_16px_rgba(255,106,0,0.25)] hover:shadow-[0_6px_20px_rgba(255,106,0,0.35)] transition-all cursor-pointer active:scale-98"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{isChunkError ? "Reload Page" : "Re-energize & Retry"}</span>
          </button>

          <Link
            href="/"
            className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#F8F9FA] hover:bg-neutral-100 text-[#171717] font-heading font-bold text-xs transition-colors border border-[#171717]/8"
          >
            <Home className="w-4 h-4 text-[#737373]" />
            <span>Return Home</span>
          </Link>
        </div>

        {/* Support Link */}
        <div className="pt-4 border-t border-[#171717]/8 text-[11px] text-[#737373]">
          Persistent issue? Reach out on{" "}
          <Link href="/contact" className="text-[#FF6A00] font-bold underline">
            Partsly Support Desk
          </Link>
        </div>
      </div>
    </div>
  );
}
