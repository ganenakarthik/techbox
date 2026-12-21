"use client";

import React, { useEffect, useMemo } from "react";
import { attemptChunkReloadOnce, isChunkLoadError } from "@/lib/chunkRecovery";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkError = useMemo(() => isChunkLoadError(error), [error]);

  useEffect(() => {
    console.error("Partsly Root Global Error:", error);
    if (isChunkError) {
      attemptChunkReloadOnce();
    }
  }, [error, isChunkError]);

  return (
    <html lang="en">
      <body className="bg-[#FAF9F6] text-[#171717] font-sans antialiased">
        <div className="min-h-screen flex items-center justify-center px-4 py-16">
          <div className="max-w-md w-full text-center space-y-5 bg-white rounded-3xl border border-[#171717]/10 p-8 shadow-sm">
            <h1 className="text-2xl font-bold text-[#171717]">
              {isChunkError ? "Refreshing Storefront Assets" : "Hardware Glitch Detected"}
            </h1>
            <p className="text-xs text-[#737373] leading-relaxed">
              {isChunkError
                ? "A newer deployment updated page bundles. Reload to load the latest version."
                : "An unexpected error interrupted this request. Please reload the page to continue."}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => (isChunkError ? window.location.reload() : reset())}
                className="w-full px-5 py-3 rounded-2xl bg-[#FF6A00] text-white font-bold text-xs cursor-pointer"
              >
                {isChunkError ? "Reload Page" : "Retry"}
              </button>
              <a
                href="/"
                className="w-full px-5 py-3 rounded-2xl bg-[#F8F9FA] text-[#171717] font-bold text-xs border border-[#171717]/10"
              >
                Return Home
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
