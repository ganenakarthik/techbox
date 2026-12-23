"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Cpu,
  ArrowLeft,
  Search,
  Layers,
  Box,
  Truck,
  HelpCircle,
  FileSpreadsheet,
} from "lucide-react";

export function NotFoundClient() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  const POPULAR_SEARCHES = [
    { label: "ESP32 DevKit", query: "ESP32" },
    { label: "Arduino Uno", query: "Arduino" },
    { label: "Raspberry Pi", query: "Raspberry Pi" },
    { label: "OLED Display", query: "OLED" },
    { label: "Buck Converter", query: "LM2596" },
    { label: "Ultrasonic Sensor", query: "HC-SR04" },
  ];

  const CORE_HUBS = [
    {
      title: "Silicon & Sensor Catalog",
      desc: "Browse 4,300+ maker microcontrollers, ICs, modules, and power boards.",
      href: "/catalog",
      icon: Cpu,
      color: "text-amber-600 bg-amber-50 border-amber-200/60",
    },
    {
      title: "Custom PCB Fabrication",
      desc: "Instant Gerber CAM preview, multi-layer stackups & pilot budget estimator.",
      href: "/pcb",
      icon: Layers,
      color: "text-emerald-600 bg-emerald-50 border-emerald-200/60",
    },
    {
      title: "3D Printing Prototyping",
      desc: "Upload STL/STEP files for instant slicer telemetry and pilot prototyping estimates.",
      href: "/3d-printing",
      icon: Box,
      color: "text-blue-600 bg-blue-50 border-blue-200/60",
    },
    {
      title: "BOM Excel Sourcing RFQ",
      desc: "Upload CSV bills of materials for franchised component kitting.",
      href: "/sourcing",
      icon: FileSpreadsheet,
      color: "text-purple-600 bg-purple-50 border-purple-200/60",
    },
  ];

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-[#FAF9F6] px-4 py-12 sm:py-20">
      <div className="max-w-2xl w-full text-center space-y-8">
        
        {/* Animated Visual Die */}
        <div className="relative mx-auto w-24 h-24 rounded-3xl bg-gradient-to-br from-[#FFF0E4] to-[#FFE2CE] border border-[#FF6A00]/25 flex items-center justify-center shadow-lg shadow-[#FF6A00]/10">
          <Cpu className="w-12 h-12 text-[#FF6A00] animate-pulse" />
          <span className="absolute -top-2 -right-2 px-2.5 py-0.5 rounded-full bg-[#171717] text-[#FF6A00] text-[10px] font-mono font-bold border border-[#FF6A00]/30 shadow-xs">
            ERR 404
          </span>
        </div>

        {/* Text Header Details */}
        <div className="space-y-2">
          <p className="text-xs font-heading font-extrabold text-[#FF6A00] uppercase tracking-widest">
            Pin Disconnected &bull; Route Open Circuit
          </p>
          <h1 className="text-3xl sm:text-4xl font-heading font-black text-[#171717] tracking-tight">
            Component or Page Not Found
          </h1>
          <p className="text-sm text-[#737373] font-sans max-w-md mx-auto leading-relaxed">
            The schematic trace you followed doesn&apos;t connect to any active page or component datasheet. Search our verified hardware inventory or jump into an engineering desk below.
          </p>
        </div>

        {/* Interactive Search Bar */}
        <form onSubmit={handleSearch} className="relative max-w-lg mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search parts catalog (e.g. ESP32, STM32, Servo, Sensor)..."
            className="w-full bg-white border border-[#171717]/15 rounded-2xl pl-11 pr-24 py-3.5 text-xs sm:text-sm text-[#171717] placeholder:text-[#94A3B8] shadow-xs focus:outline-none focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 transition-all font-sans"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 rounded-xl bg-[#FF6A00] hover:bg-[#E65F00] text-white text-xs font-heading font-bold shadow-xs transition-colors cursor-pointer"
          >
            Find Part
          </button>
        </form>

        {/* Popular Search Badges */}
        <div className="space-y-2">
          <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#94A3B8]">
            Popular Hardware Inquiries
          </span>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {POPULAR_SEARCHES.map((item) => (
              <Link
                key={item.label}
                href={`/catalog?search=${encodeURIComponent(item.query)}`}
                className="px-3 py-1 rounded-full bg-white border border-[#171717]/10 hover:border-[#FF6A00] hover:text-[#FF6A00] text-[11px] font-heading font-medium text-[#525252] transition-colors shadow-2xs"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Core Hardware Desks Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left pt-2">
          {CORE_HUBS.map((hub) => {
            const Icon = hub.icon;
            return (
              <Link
                key={hub.title}
                href={hub.href}
                className="p-4 rounded-2xl bg-white border border-[#171717]/10 hover:border-[#FF6A00]/40 transition-all shadow-2xs group flex items-start gap-3.5"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${hub.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <h4 className="font-heading font-bold text-xs sm:text-sm text-[#171717] group-hover:text-[#FF6A00] transition-colors">
                    {hub.title}
                  </h4>
                  <p className="text-[11px] text-[#737373] font-sans leading-tight">
                    {hub.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Bottom Utility Navigation */}
        <div className="pt-4 border-t border-[#171717]/10 flex flex-wrap items-center justify-center gap-4 text-xs text-[#525252] font-heading font-semibold">
          <Link href="/" className="hover:text-[#FF6A00] transition-colors inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Hardware Home</span>
          </Link>
          <span>&bull;</span>
          <Link href="/orders" className="hover:text-[#FF6A00] transition-colors inline-flex items-center gap-1">
            <Truck className="w-3.5 h-3.5" />
            <span>Track Order</span>
          </Link>
          <span>&bull;</span>
          <Link href="/faq" className="hover:text-[#FF6A00] transition-colors inline-flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Knowledge Base / FAQ</span>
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
