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
} from "lucide-react";
import { useRex } from "@/context/RexContext";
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
    desc: "Browse all 103 hardware SKUs",
    count: 103,
    icon: Cpu,
  },
  {
    name: "Development Boards",
    href: "/catalog?category=Development+Boards",
    desc: "ESP32, RP2040, Arduino, Pi",
    count: 21,
    icon: Cpu,
  },
  {
    name: "Sensors & Telemetry",
    href: "/catalog?category=Sensors",
    desc: "BME280, IMU, Optical, Sound",
    count: 25,
    icon: Radio,
  },
  {
    name: "Modules & Wireless",
    href: "/catalog?category=Modules",
    desc: "Wi-Fi, Bluetooth, Relays, LoRa",
    count: 16,
    icon: Zap,
  },
  {
    name: "Motors & Actuators",
    href: "/catalog?category=Motors",
    desc: "Steppers, Servos, Motor Drivers",
    count: 12,
    icon: Wrench,
  },
  {
    name: "Tools & Accessories",
    href: "/catalog?category=Tools+%26+Accessories",
    desc: "Breadboards, Jumpers, Connectors",
    count: 10,
    icon: Wrench,
  },
  {
    name: "OLED & LCD Displays",
    href: "/catalog?category=Displays",
    desc: "0.96 I2C, 1602 LCD, TFT Color",
    count: 8,
    icon: Tv,
  },
  {
    name: "Power & Battery",
    href: "/catalog?category=Power",
    desc: "Buck Converters, BMS, Chargers",
    count: 6,
    icon: BatteryCharging,
  },
  {
    name: "Microcontrollers & ICs",
    href: "/catalog?category=Microcontrollers",
    desc: "ATmega, STM32, Logic Regulators",
    count: 5,
    icon: Cpu,
  },
];

interface LabItem {
  name: string;
  href: string;
  desc: string;
  badge: string;
  icon: React.ElementType;
  isRex?: boolean;
}

const LAB_SERVICES: LabItem[] = [
  {
    name: "PCB Fabrication Desk",
    href: "/pcb",
    desc: "Instant DRC check, 48hr delivery",
    badge: "Live",
    icon: Layers,
  },
  {
    name: "3D Printing Desk",
    href: "/3d-printing",
    desc: "Automated STL slicing & instant quote",
    badge: "Rapid",
    icon: Box,
  },
  {
    name: "BOM Sourcing RFQ",
    href: "/sourcing",
    desc: "Bulk part matching & volume rates",
    badge: "Volume",
    icon: FileSpreadsheet,
  },
  {
    name: "Rex AI Hardware Copilot",
    href: "/projects",
    desc: "Circuit diagnostics & pinout assistant",
    badge: "AI",
    icon: Sparkles,
    isRex: true,
  },
];

export const MobileCategoryDrawer: React.FC<MobileCategoryDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const { openRex } = useRex();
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
      className="fixed inset-0 z-50 flex justify-start bg-black/50 backdrop-blur-xs select-none animate-in fade-in duration-200"
    >
      {/* Sliding Drawer Container */}
      <div
        data-testid="mobile-category-drawer-panel"
        onClick={(e) => e.stopPropagation()}
        className="relative w-[85vw] max-w-[340px] h-full bg-white flex flex-col justify-between border-r border-[#171717]/10 shadow-[0_0_50px_rgba(0,0,0,0.18)] animate-in slide-in-from-left duration-250 ease-out overflow-hidden"
      >
        {/* Soft Ambient Glow Halo at top */}
        <div className="pointer-events-none absolute -top-8 left-0 right-0 h-32 bg-gradient-to-b from-[#FFF0E4] to-transparent opacity-80" />

        {/* ----------------------------------------------------------------- */}
        {/* DRAWER HEADER                                                     */}
        {/* ----------------------------------------------------------------- */}
        <div className="relative z-10 flex items-center justify-between px-4 py-3.5 border-b border-[#171717]/8 bg-white/95 backdrop-blur-md">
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
        {/* DRAWER BODY (SCROLLABLE)                                          */}
        {/* ----------------------------------------------------------------- */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 py-4 space-y-4">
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
                    103 SKUs
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#737373] group-hover:text-[#FF6A00] transition-colors" />
                </div>
              </button>

              {/* Department 2 Card: Engineering Labs & Desks */}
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
                        Engineering Labs
                      </h4>
                    </div>
                    <p className="text-[11px] text-[#737373] truncate">
                      PCB Fab, 3D Print, BOM Sourcing, Rex AI
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="px-2 py-0.5 rounded-full bg-[#FFF0E4] text-[#FF6A00] text-[10px] font-heading font-extrabold border border-[#FF6A00]/20">
                    4 Desks
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#737373] group-hover:text-[#FF6A00] transition-colors" />
                </div>
              </button>

              {/* Quick Shortcuts Section */}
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
                      <span>Browse All 103 Components</span>
                    </div>
                    <span className="text-[10px] text-[#737373] font-mono">Catalog &rarr;</span>
                  </Link>

                  <button
                    onClick={() => {
                      onClose();
                      openRex();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#FFF0E4]/60 text-xs font-heading font-bold text-[#171717] hover:text-[#FF6A00] transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-[#FF6A00]" />
                      <span>Rex AI Hardware Copilot</span>
                    </div>
                    <span className="px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-extrabold">
                      Live
                    </span>
                  </button>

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
                  103 Verified Hardware SKUs in stock for express dispatch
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

          {/* LEVEL 2: ENGINEERING LABS SERVICES */}
          {activeDepartment === "labs" && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="p-3 rounded-2xl bg-gradient-to-r from-[#FFFBF8] to-[#FFF0E4] border border-[#FF6A00]/25">
                <span className="text-[9px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00] block mb-0.5">
                  Department
                </span>
                <h3 className="font-heading font-extrabold text-sm text-[#171717]">
                  Engineering Labs &amp; Desks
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
                      onClick={(e) => {
                        onClose();
                        if (lab.isRex) {
                          e.preventDefault();
                          openRex();
                        }
                      }}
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
        {/* DRAWER FOOTER (SAFE AREA COMPLIANT)                               */}
        {/* ----------------------------------------------------------------- */}
        <div className="relative z-10 p-4 border-t border-[#171717]/8 bg-[#FFFBF8] pb-[max(1rem,env(safe-area-inset-bottom))] space-y-2">
          <div className="flex items-center gap-2 text-[10px] text-[#525252] font-heading">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>100% Genuine Components &bull; Same-Day Dispatch</span>
          </div>
          <div className="text-[10px] text-[#737373] font-mono">
            Partsly Maker Marketplace &bull; Express Dispatch
          </div>
        </div>
      </div>
    </div>
  );
};
