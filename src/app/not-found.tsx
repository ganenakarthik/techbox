import React from "react";
import Link from "next/link";
import { Cpu, ArrowLeft, Search, ShoppingBag } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-[#FAF9F6] px-4 py-16">
      <div className="max-w-lg w-full text-center space-y-6">
        
        {/* Silicon Die Visual */}
        <div className="relative mx-auto w-24 h-24 rounded-3xl bg-gradient-to-br from-[#FFF0E4] to-[#FFE2CE] border border-[#FF6A00]/25 flex items-center justify-center shadow-lg shadow-[#FF6A00]/10">
          <Cpu className="w-12 h-12 text-[#FF6A00] animate-pulse" />
          <span className="absolute -top-2 -right-2 px-2.5 py-0.5 rounded-full bg-[#171717] text-[#FF6A00] text-[10px] font-mono font-bold border border-[#FF6A00]/30 shadow-xs">
            ERR 404
          </span>
        </div>

        {/* Text Details */}
        <div className="space-y-2">
          <p className="text-xs font-heading font-extrabold text-[#FF6A00] uppercase tracking-widest">
            Pin Disconnected &bull; Route Open Circuit
          </p>
          <h1 className="text-3xl sm:text-4xl font-heading font-black text-[#171717] tracking-tight">
            Component Not Found
          </h1>
          <p className="text-sm text-[#737373] font-sans max-w-sm mx-auto leading-relaxed">
            The schematic trace you followed doesn&apos;t connect to any active page or component datasheet. It may have been relocated or phased out.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/catalog"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white font-heading font-bold text-xs shadow-[0_4px_16px_rgba(255,106,0,0.25)] hover:shadow-[0_6px_20px_rgba(255,106,0,0.35)] active:scale-98 transition-all cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>Search Parts Catalog</span>
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white border border-[#171717]/10 text-[#171717] hover:bg-neutral-50 font-heading font-bold text-xs transition-all shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#737373]" />
            <span>Back to Hardware Desk</span>
          </Link>
        </div>

        {/* Quick Links */}
        <div className="pt-6 border-t border-[#171717]/8 text-xs text-[#737373] flex flex-wrap items-center justify-center gap-4 font-heading font-semibold">
          <Link href="/catalog?category=Development+Boards" className="hover:text-[#FF6A00] transition-colors">
            ESP32 &amp; MCUs
          </Link>
          <span>&bull;</span>
          <Link href="/pcb" className="hover:text-[#FF6A00] transition-colors">
            Custom PCB Fabrication
          </Link>
          <span>&bull;</span>
          <Link href="/3d-printing" className="hover:text-[#FF6A00] transition-colors">
            3D Print Desk
          </Link>
          <span>&bull;</span>
          <Link href="/contact" className="hover:text-[#FF6A00] transition-colors">
            Contact Support
          </Link>
        </div>

      </div>
    </div>
  );
}
