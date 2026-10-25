"use client";

import React from "react";
import Link from "next/link";

export default function ProjectsPage() {
  return (
    <div className="wrap py-16 text-center space-y-4 max-w-lg">
      <h1 className="text-2xl font-black text-[#101010] tracking-tight">Project Builder</h1>
      <p className="text-xs text-neutral-500 leading-relaxed">
        Ready for Stitch Project UI integration.
      </p>
      <Link
        href="/catalog"
        className="inline-block px-5 py-2.5 rounded-xl bg-[#FF6A00] text-white text-xs font-bold hover:bg-[#E55F00] transition-colors"
      >
        View Catalog &rarr;
      </Link>
    </div>
  );
}
