"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Layers,
  Radio,
  Tv,
  Wrench,
  BatteryCharging,
  Sparkles,
  Box,
  FileSpreadsheet,
  Truck,
  Heart,
  ShieldCheck,
  Zap,
  Building2,
} from "lucide-react";
import { PartslyLogo } from "@/components/ui/PartslyLogo";

interface MobileCategoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

type DepartmentId = "silicon" | "labs" | null;

interface CategoryItem {
  name: string;
  href: string;
  desc: string;
  count: number | string;
  icon: React.ElementType;
}

const SILICON_CATEGORIES: CategoryItem[] = [
  {
    name: "All Electronic Components",
    href: "/catalog",
    desc: "Browse all 228 hardware SKUs",
    count: 228,
    icon: Cpu,
  },
  {
    name: "Development Boards",
    href: "/catalog?category=Development+Boards",
    desc: "ESP32, RP2040, Arduino, Pi",
    count: 20,
    icon: Cpu,
  },
  {
    name: "Sensors & Telemetry",
    href: "/catalog?category=Sensors",
    desc: "BME280, IMU, Optical, Sound",
    count: 61,
    icon: Radio,
  },
  {
    name: "Modules & Wireless",
    href: "/catalog?category=Modules",
    desc: "Wi-Fi, Bluetooth, Relays, LoRa",
    count: 48,
    icon: Zap,
  },
  {
    name: "Motors & Actuators",
    href: "/catalog?category=Motors",
    desc: "Steppers, Servos, Gear Motors",
    count: 24,
    icon: Wrench,
  },
  {
    name: "Tools & Accessories",
    href: "/catalog?category=Tools+%26+Accessories",
    desc: "Breadboards, Jumpers, Resistors",
    count: 39,
    icon: Wrench,
  },
  {
    name: "OLED & LCD Displays",
    href: "/catalog?category=Displays",
    desc: "0.96 I2C, 1602 LCD, TFT Color",
    count: 20,
    icon: Tv,
  },
  {
    name: "Power & Battery",
    href: "/catalog?category=Power",
    desc: "Buck Converters, BMS, Chargers",
    count: 16,
    icon: BatteryCharging,
  },
];

interface LabItem {
  name: string;
  href: string;
  desc: string;
  badge: string;
  icon: React.ElementType;
}

const LAB_SERVICES: LabItem[] = [
  {
    name: "Custom PCB Fabrication",
    href: "/pcb",
    desc: "Instant DRC check, 2–6 layers, 48–72hr fab",
    badge: "Live",
    icon: Layers,
  },
  {
    name: "Rapid 3D Printing",
    href: "/3d-printing",
    desc: "Automated STL slicing & instant quote",
    badge: "Rapid",
    icon: Box,
  },
  {
    name: "Enterprise BOM Sourcing",
    href: "/sourcing",
    desc: "Bulk part matching & volume rates",
    badge: "Volume",
    icon: FileSpreadsheet,
  },
  {
    name: "Hardware Project Recipes",
    href: "/projects",
    desc: "Schematics, pinouts & circuit tutorials",
    badge: "Guides",
    icon: Sparkles,
  },
];

export const MobileCategoryDrawer: React.FC<MobileCategoryDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeDepartment, setActiveDepartment] = useState<DepartmentId>(null);

  // Reset drill-down state on close
  useEffect(() => {
    if (!isOpen) {
      setActiveDepartment(null);
    }
  }, [isOpen]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  // Handle Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      data-testid="mobile-category-drawer-backdrop"
      aria-modal="true"
      role="dialog"
      aria-label="Mobile Navigation Drawer"
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-start bg-black/75 backdrop-blur-md select-none animate-in fade-in duration-200"
    >
      {/* Sliding Drawer Container */}
      <div
        data-testid="mobile-category-drawer-panel"
        onClick={(e) => e.stopPropagation()}
        className="relative w-[90vw] sm:w-[380px] max-w-[400px] h-[100dvh] bg-white flex flex-col justify-between border-r border-[#171717]/10 shadow-[0_0_60px_rgba(0,0,0,0.28)] animate-in slide-in-from-left duration-250 ease-out overflow-hidden"
      >
        {/* Soft Ambient Glow Halo at top */}
        <div className="pointer-events-none absolute -top-8 left-0 right-0 h-32 bg-gradient-to-b from-[#FFF0E4] to-transparent opacity-80" />

        {/* ----------------------------------------------------------------- */}
        {/* DRAWER HEADER                                                     */}
        {/* ----------------------------------------------------------------- */}
        <div className="relative z-10 flex items-center justify-between px-4 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3.5 border-b border-[#171717]/8 bg-white/95 backdrop-blur-md">
          {activeDepartment ? (
            <button
              onClick={() => setActiveDepartment(null)}
              data-testid="drawer-back-button"
              className="flex items-center gap-1.5 text-xs font-heading font-extrabold text-[#FF6A00] hover:text-[#E65F00] px-2 py-1 -ml-2 rounded-lg hover:bg-[#FFF0E4] transition-colors cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
              <span>All Departments</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <PartslyLogo />
            </div>
          )}

          <button
            onClick={onClose}
            data-testid="drawer-close-button"
            aria-label="Close menu"
            className="w-8 h-8 rounded-full bg-[#171717]/5 hover:bg-[#FFF0E4] hover:text-[#FF6A00] text-[#737373] flex items-center justify-center transition-colors cursor-pointer active:scale-90"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* ----------------------------------------------------------------- */}
        {/* DRAWER BODY (INDEPENDENTLY SCROLLABLE WITH PADDING CLEARANCE)     */}
        {/* ----------------------------------------------------------------- */}
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-8 space-y-4">
          {/* LEVEL 1: ALL DEPARTMENTS LIST */}
          {activeDepartment === null && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="space-y-1">
                <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#737373]">
                  Hardware Departments
                </span>
                <p className="text-xs text-[#171717] font-heading font-bold">
                  Select a department to explore components &amp; labs
                </p>
              </div>

              {/* Department 1 Card: Silicon & Microelectronics */}
              <button
                onClick={() => setActiveDepartment("silicon")}
                data-testid="dept-silicon-trigger"
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-br from-[#FFFBF8] to-[#FFF4EC] border border-[#FF6A00]/25 hover:border-[#FF6A00] transition-all text-left group shadow-2xs hover:shadow-sm cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#FF6A00]/30 text-[#FF6A00] flex items-center justify-center flex-shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <h4 className="font-heading font-extrabold text-sm text-[#171717] group-hover:text-[#FF6A00] transition-colors">
                        Electronic Components
                      </h4>
                    </div>
                    <p className="text-[11px] text-[#737373] truncate">
                      Dev Boards, Sensors, Microcontrollers
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="px-2 py-0.5 rounded-full bg-[#FFF0E4] text-[#FF6A00] text-[10px] font-heading font-extrabold border border-[#FF6A00]/20">
                    228 SKUs
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#737373] group-hover:text-[#FF6A00] transition-colors" />
                </div>
              </button>

              {/* Department 2 Card: Engineering Services */}
              <button
                onClick={() => setActiveDepartment("labs")}
                data-testid="dept-labs-trigger"
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-br from-[#FFFBF8] to-[#FFF4EC] border border-[#FF6A00]/25 hover:border-[#FF6A00] transition-all text-left group shadow-2xs hover:shadow-sm cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#FF6A00]/30 text-[#FF6A00] flex items-center justify-center flex-shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <h4 className="font-heading font-extrabold text-sm text-[#171717] group-hover:text-[#FF6A00] transition-colors">
                        Engineering Services
                      </h4>
                    </div>
                    <p className="text-[11px] text-[#737373] truncate">
                      PCB Fab, 3D Print, BOM Sourcing, Project Guides
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="px-2 py-0.5 rounded-full bg-[#FFF0E4] text-[#FF6A00] text-[10px] font-heading font-extrabold border border-[#FF6A00]/20">
                    4 Services
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#737373] group-hover:text-[#FF6A00] transition-colors" />
                </div>
              </button>

              {/* Quick Shortcuts Section (Primary Navigation) */}
              <div className="pt-2 border-t border-[#171717]/8 space-y-1.5">
                <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#737373] px-1">
                  Quick Access
                </span>
                <div className="space-y-1">
                  <Link
                    href="/catalog"
                    onClick={onClose}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#FFF0E4]/60 text-xs font-heading font-bold text-[#171717] hover:text-[#FF6A00] transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Cpu className="w-4 h-4 text-[#FF6A00]" />
                      <span>Browse All 228 Components</span>
                    </div>
                    <span className="text-[10px] text-[#737373] font-mono">Catalog &rarr;</span>
                  </Link>

                  <Link
                    href="/sourcing"
                    onClick={onClose}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#FFF0E4]/60 text-xs font-heading font-bold text-[#171717] hover:text-[#FF6A00] transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileSpreadsheet className="w-4 h-4 text-[#FF6A00]" />
                      <span>BOM Sourcing &amp; Procurement</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-full bg-[#FFF0E4] text-[#FF6A00] text-[9px] font-extrabold border border-[#FF6A00]/25">
                      Instant Match
                    </span>
                  </Link>

                  <Link
                    href="/projects"
                    onClick={onClose}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#FFF0E4]/60 text-xs font-heading font-bold text-[#171717] hover:text-[#FF6A00] transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-[#FF6A00]" />
                      <span>Hardware Project Recipes</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-full bg-[#FFF0E4] text-[#FF6A00] text-[9px] font-extrabold border border-[#FF6A00]/25">
                      Guides
                    </span>
                  </Link>

                  <Link
                    href="/orders"
                    onClick={onClose}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#FFF0E4]/60 text-xs font-heading font-bold text-[#171717] hover:text-[#FF6A00] transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Truck className="w-4 h-4 text-[#737373]" />
                      <span>Track Orders &amp; Dispatch</span>
                    </div>
                    <span className="text-[10px] text-[#737373]">&rarr;</span>
                  </Link>

                  <Link
                    href="/catalog?wishlist=true"
                    onClick={onClose}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#FFF0E4]/60 text-xs font-heading font-bold text-[#171717] hover:text-[#FF6A00] transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Heart className="w-4 h-4 text-[#737373]" />
                      <span>Saved Components</span>
                    </div>
                    <span className="text-[10px] text-[#737373]">&rarr;</span>
                  </Link>
                </div>
              </div>

              {/* Dedicated Business & Institutional Solutions Entry Point - 100% Partsly Signature Theme */}
              <div className="pt-2 border-t border-[#171717]/8 space-y-2">
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#FFFBF8] via-[#FFF5ED] to-[#FFEBDD] border border-[#FF6A00]/25 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-md bg-[#FFF0E4] border border-[#FF6A00]/30 text-[#FF6A00] flex items-center justify-center">
                        <Building2 className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[10.5px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00]">
                        Business Solutions
                      </span>
                    </div>
                    <span className="text-[9px] font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      GST Invoiced
                    </span>
                  </div>
                  <p className="text-[11px] text-[#525252] leading-snug font-sans">
                    Automated BOM matching, volume price breaks &amp; institutional procurement for labs &amp; OEMs.
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link
                      href="/sourcing"
                      onClick={onClose}
                      className="text-center py-2 px-2.5 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white text-[11px] font-heading font-extrabold shadow-xs hover:opacity-95 active:scale-95 transition-all"
                    >
                      Upload BOM &rarr;
                    </Link>
                    <Link
                      href="/account"
                      onClick={onClose}
                      className="text-center py-2 px-2.5 rounded-xl bg-white border border-[#FF6A00]/30 hover:border-[#FF6A00] text-[11px] font-heading font-extrabold text-[#171717] hover:text-[#FF6A00] shadow-2xs active:scale-95 transition-all"
                    >
                      GSTIN Profile
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* LEVEL 2: ELECTRONICS DEPARTMENT CATEGORIES */}
          {activeDepartment === "silicon" && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="p-3 rounded-2xl bg-gradient-to-r from-[#FFFBF8] to-[#FFF0E4] border border-[#FF6A00]/25">
                <span className="text-[9px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00] block mb-0.5">
                  Department
                </span>
                <h3 className="font-heading font-extrabold text-sm text-[#171717]">
                  Electronic Components
                </h3>
                <p className="text-[11px] text-[#737373]">
                  228 Verified Hardware SKUs in stock for express dispatch
                </p>
              </div>

              <div className="space-y-1">
                {SILICON_CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <Link
                      key={cat.name}
                      href={cat.href}
                      onClick={onClose}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#FFF4EC] border border-transparent hover:border-[#FF6A00]/20 transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#F8F9FA] group-hover:bg-[#FFF0E4] border border-[#171717]/8 group-hover:border-[#FF6A00]/30 text-[#737373] group-hover:text-[#FF6A00] flex items-center justify-center flex-shrink-0 transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h5 className="font-heading font-bold text-xs text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                            {cat.name}
                          </h5>
                          <p className="text-[10px] text-[#737373] truncate">
                            {cat.desc}
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#171717]/5 text-[#737373] group-hover:bg-[#FFF0E4] group-hover:text-[#FF6A00] text-[10px] font-heading font-bold transition-colors flex-shrink-0">
                        {cat.count}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* LEVEL 2: ENGINEERING SERVICES */}
          {activeDepartment === "labs" && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="p-3 rounded-2xl bg-gradient-to-r from-[#FFFBF8] to-[#FFF0E4] border border-[#FF6A00]/25">
                <span className="text-[9px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00] block mb-0.5">
                  Department
                </span>
                <h3 className="font-heading font-extrabold text-sm text-[#171717]">
                  Engineering Services
                </h3>
                <p className="text-[11px] text-[#737373]">
                  Rapid PCB fabrication, 3D printing &amp; enterprise sourcing
                </p>
              </div>

              <div className="space-y-1.5">
                {LAB_SERVICES.map((lab) => {
                  const Icon = lab.icon;
                  return (
                    <Link
                      key={lab.name}
                      href={lab.href}
                      onClick={onClose}
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-[#FFF4EC] border border-transparent hover:border-[#FF6A00]/20 transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#FFF0E4] border border-[#FF6A00]/30 text-[#FF6A00] flex items-center justify-center flex-shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h5 className="font-heading font-bold text-xs text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                            {lab.name}
                          </h5>
                          <p className="text-[10px] text-[#737373] truncate">
                            {lab.desc}
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFF0E4] text-[#FF6A00] text-[9px] font-heading font-extrabold border border-[#FF6A00]/25 flex-shrink-0">
                        {lab.badge}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ----------------------------------------------------------------- */}
        {/* DRAWER FOOTER (COMPACT, MODERN TRUST ROW)                         */}
        {/* ----------------------------------------------------------------- */}
        <div className="relative z-10 px-4 py-3 border-t border-[#171717]/8 bg-[#FFFBF8] pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2 shrink-0 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
          {/* Operational Evidence Trust Badges */}
          <div className="grid grid-cols-2 gap-2 text-[10.5px] font-heading">
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white border border-[#171717]/8 shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <div className="min-w-0">
                <span className="text-[#171717] font-extrabold block text-[10px] truncate">100% Genuine Silicon</span>
                <span className="text-[9px] text-[#737373] block truncate">Lot Traceability</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white border border-[#171717]/8 shadow-2xs">
              <Truck className="w-4 h-4 text-[#FF6A00] flex-shrink-0" />
              <div className="min-w-0">
                <span className="text-[#171717] font-extrabold block text-[10px] truncate">Same-Day Dispatch by 2 PM IST</span>
                <span className="text-[9px] text-[#737373] block truncate">Across India</span>
              </div>
            </div>
          </div>

          {/* Hybrid Platform Positioning */}
          <div className="pt-1.5 border-t border-[#171717]/6 flex items-center justify-between text-[9.5px] text-[#737373] font-mono">
            <span>Partsly Hardware Procurement</span>
            <span>Rapid Labs &bull; In-Stock</span>
          </div>
        </div>
      </div>
    </div>
  );
};
