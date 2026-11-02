"use client";

import React from "react";
import { Print3DCalculator } from "@/components/Print3DCalculator";
import { useCart } from "@/context/CartContext";

export default function Print3DPage() {
  const { addToCart } = useCart();

  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen py-10 px-4 sm:px-6 lg:px-8 font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <div className="max-w-[1360px] mx-auto space-y-8">
        <div className="border-b border-[#171717]/8 pb-6 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-10 -right-10 w-96 h-96 rounded-full bg-gradient-to-br from-[#FF6A00]/10 via-[#FF8A24]/5 to-transparent blur-[80px]" />
          <p className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00] bg-[#FFF0E4] inline-block px-3 py-1 rounded-full border border-[#FF6A00]/20 mb-2">
            Additive Manufacturing &bull; Rapid Prototyping
          </p>
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight text-[#171717]">
            3D Printing On-Demand Slicing Desk
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#525252] max-w-2xl font-sans leading-relaxed">
            Upload .STL, .STEP, or .3MF models for automated geometry volume slicing, infill density analysis, and rapid turn-around manufacturing.
          </p>
        </div>

        <Print3DCalculator onAddToCart={addToCart} />
      </div>
    </div>
  );
}
