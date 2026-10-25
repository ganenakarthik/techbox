"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

export default function HomePage() {
  const { cart, setIsCartOpen } = useCart();

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#101010] flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full p-8 rounded-3xl bg-white border border-[#E7E9ED] shadow-sm space-y-4">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FF6A00] text-white flex items-center justify-center font-black text-xl shadow-md shadow-[#FF6A00]/25">
          P
        </div>
        <h1 className="text-2xl font-black text-[#101010] tracking-tight">
          Partsly — Ready for Stitch UI
        </h1>
        <p className="text-xs text-neutral-500 leading-relaxed">
          The previous temporary UI has been cleared. Backend APIs, database sessions, and cart logic remain fully active.
        </p>

        <div className="pt-2 flex flex-col gap-2">
          <Link
            href="/catalog"
            className="w-full py-2.5 rounded-xl bg-[#FF6A00] text-white text-xs font-bold hover:bg-[#E55F00] transition-colors"
          >
            Open Catalog (/catalog)
          </Link>
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full py-2.5 rounded-xl border border-[#E7E9ED] bg-neutral-50 text-[#101010] text-xs font-bold hover:bg-neutral-100 transition-colors"
          >
            Open Cart Drawer ({cart.length} items)
          </button>
        </div>
      </div>
    </div>
  );
}
