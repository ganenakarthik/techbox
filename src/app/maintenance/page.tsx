import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Scheduled Maintenance | Partsly",
  description: "Partsly is currently undergoing scheduled maintenance and catalog updates.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function MaintenancePage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#FAF7F2] text-[#111827] px-4">
      <div className="max-w-lg w-full bg-white border border-neutral-200 rounded-2xl p-8 shadow-sm text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium mb-6">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          Scheduled Maintenance
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-tight mb-3">
          Partsly is currently under maintenance
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-6">
          We are updating our component catalog and platform infrastructure. We will be back online shortly.
        </p>
        <div className="text-xs text-neutral-500 border-t border-neutral-100 pt-4">
          For urgent engineering or order inquiries, please reach out to{" "}
          <a href="mailto:support@partsly.in" className="text-[#111827] font-medium underline">
            support@partsly.in
          </a>
        </div>
      </div>
    </main>
  );
}
