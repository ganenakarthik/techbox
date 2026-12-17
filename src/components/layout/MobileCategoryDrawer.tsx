"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  Home,
  ShoppingBag,
  User,
  Settings,
  LogIn,
} from "lucide-react";
import { CATALOG_TOTAL_COUNT } from "@/lib/catalogTypes";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

function useSafeAuth() {
  try {
    return useAuth();
  } catch {
    return { user: null, openAuthModal: () => {} };
  }
}

function useSafeCart() {
  try {
    return useCart();
  } catch {
    return { cart: [], wishlist: [], setIsCartOpen: () => {} };
  }
}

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
    desc: `Browse all ${CATALOG_TOTAL_COUNT} hardware SKUs`,
    count: CATALOG_TOTAL_COUNT,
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
    desc: "Gerber DRC & fast-turn fabrication",
    badge: "Active",
    icon: Layers,
  },
  {
    name: "Rapid 3D Printing",
    href: "/3d-printing",
    desc: "STL slicing, FDM & SLA precision resin",
    badge: "Active",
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
  const rawPathname = usePathname();
  const pathname = rawPathname || "";
  const auth = useSafeAuth();
  const user = auth?.user || null;
  const openAuthModal = auth?.openAuthModal || (() => {});
  const cartCtx = useSafeCart();
  const cart = cartCtx?.cart || [];
  const wishlist = cartCtx?.wishlist || [];
  const setIsCartOpen = cartCtx?.setIsCartOpen || (() => {});
  const [activeDepartment, setActiveDepartment] = useState<DepartmentId>(null);

  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const wishlistCount = wishlist.length;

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

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <div
      data-testid="mobile-category-drawer-backdrop"
      aria-modal="true"
      role="dialog"
      aria-label="Mobile Navigation Drawer"
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-start bg-black/75 backdrop-blur-md select-none animate-in fade-in duration-200"
    >
      {/* Sliding Drawer Container with Crisp White & Black Palette */}
      <div
        data-testid="mobile-category-drawer-panel"
        onClick={(e) => e.stopPropagation()}
        className="relative w-[88vw] sm:w-[380px] max-w-[390px] h-[100dvh] bg-white text-black flex flex-col justify-between border-r border-neutral-200 shadow-[0_0_60px_rgba(0,0,0,0.25)] animate-in slide-in-from-left duration-250 ease-out overflow-hidden"
      >
        {/* ----------------------------------------------------------------- */}
        {/* DRAWER HEADER: REAL AUTHENTICATED PROFILE OR CLEAN GUEST STATE   */}
        {/* ----------------------------------------------------------------- */}
        <div className="relative z-10 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4 border-b border-neutral-200 bg-white">
          <div className="flex items-center justify-between gap-3">
            {activeDepartment ? (
              <button
                onClick={() => setActiveDepartment(null)}
                data-testid="drawer-back-button"
                className="flex items-center gap-1.5 text-xs font-heading font-extrabold text-black bg-white hover:bg-[#171717] hover:text-white border border-[#171717] px-2.5 py-1.5 -ml-2 rounded-xl transition-all cursor-pointer active:scale-95"
              >
                <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
                <span>All Departments</span>
              </button>
            ) : user ? (
              /* Authenticated User Profile */
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name || "User avatar"}
                      width={44}
                      height={44}
                      decoding="async"
                      className="w-11 h-11 rounded-full object-cover ring-2 ring-neutral-200 shadow-sm"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#171717] text-white font-heading font-black text-lg flex items-center justify-center ring-2 ring-neutral-200 shadow-sm">
                      {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-heading font-black text-sm text-black truncate leading-tight">
                    {user.name}
                  </h3>
                  <p className="text-[11px] text-neutral-600 font-sans truncate">
                    {user.role === "admin" ? "Admin / Operations" : user.email}
                  </p>
                </div>
              </div>
            ) : (
              /* Guest User State */
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-neutral-100 border border-neutral-300 text-black flex items-center justify-center shrink-0 shadow-2xs">
                  <User className="w-5 h-5 text-black" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-heading font-black text-sm text-black truncate leading-tight">
                    Welcome, Maker
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      openAuthModal("login");
                    }}
                    className="mt-0.5 text-[11px] text-black hover:text-neutral-600 font-heading font-bold flex items-center gap-1 cursor-pointer transition-colors underline underline-offset-2"
                  >
                    <LogIn className="w-3 h-3" />
                    <span>Sign In / Register</span>
                  </button>
                </div>
              </div>
            )}

            {/* Close Button */}
            <button
              onClick={onClose}
              data-testid="drawer-close-button"
              aria-label="Close menu"
              className="w-8 h-8 rounded-full bg-white hover:bg-[#171717] border border-neutral-300 text-black hover:text-white flex items-center justify-center transition-all cursor-pointer active:scale-90 shrink-0"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* ----------------------------------------------------------------- */}
        {/* DRAWER BODY: INDEPENDENTLY SCROLLABLE, ZERO OVERLAP              */}
        {/* ----------------------------------------------------------------- */}
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-4 pb-8 space-y-5">
          {/* LEVEL 1: MAIN NAVIGATION & DEPARTMENTS */}
          {activeDepartment === null && (
            <div className="space-y-5 animate-in fade-in duration-200">
              
              {/* SECTION A: PROFILE & SHOPPING */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-neutral-500 px-2">
                  Profile &amp; Orders
                </span>
                <div className="space-y-1">
                  {/* Cart / Basket */}
                  <Link
                    href="/cart"
                    onClick={() => {
                      onClose();
                      setIsCartOpen(true);
                    }}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      isRouteActive("/cart")
                        ? "bg-[#171717] text-white font-black shadow-sm"
                        : "text-black hover:bg-neutral-100 active:scale-[0.99]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <ShoppingBag className={`w-4.5 h-4.5 ${isRouteActive("/cart") ? "text-white" : "text-black"}`} />
                      <span className="text-xs font-heading font-bold">My Basket</span>
                    </div>
                    {cartCount > 0 ? (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-heading font-black ${
                        isRouteActive("/cart") ? "bg-white text-black" : "bg-[#171717] text-white"
                      }`}>
                        {cartCount}
                      </span>
                    ) : (
                      <span className={`text-[10px] font-mono ${isRouteActive("/cart") ? "text-neutral-300" : "text-neutral-500"}`}>0</span>
                    )}
                  </Link>

                  {/* Favourites / Saved Components */}
                  <Link
                    href="/catalog?wishlist=true"
                    onClick={onClose}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      pathname.includes("wishlist=true")
                        ? "bg-[#171717] text-white font-black shadow-sm"
                        : "text-black hover:bg-neutral-100 active:scale-[0.99]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Heart className={`w-4.5 h-4.5 ${pathname.includes("wishlist=true") ? "text-white" : "text-black"}`} />
                      <div>
                        <span className="text-xs font-heading font-bold block">Favourites</span>
                        <span className={`text-[10px] block ${pathname.includes("wishlist=true") ? "text-neutral-300" : "text-neutral-500"}`}>Saved Components</span>
                      </div>
                    </div>
                    {wishlistCount > 0 ? (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-heading font-black ${
                        pathname.includes("wishlist=true") ? "bg-white text-black" : "bg-[#171717] text-white"
                      }`}>
                        {wishlistCount}
                      </span>
                    ) : (
                      <span className={`text-[10px] font-mono ${pathname.includes("wishlist=true") ? "text-neutral-300" : "text-neutral-500"}`}>0</span>
                    )}
                  </Link>

                  {/* My Orders / Track Orders & Dispatch */}
                  <Link
                    href="/orders"
                    onClick={onClose}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      isRouteActive("/orders")
                        ? "bg-[#171717] text-white font-black shadow-sm"
                        : "text-black hover:bg-neutral-100 active:scale-[0.99]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Truck className={`w-4.5 h-4.5 ${isRouteActive("/orders") ? "text-white" : "text-black"}`} />
                      <span className="text-xs font-heading font-bold">Track Orders &amp; Dispatch</span>
                    </div>
                    <span className={`text-[11px] ${isRouteActive("/orders") ? "text-neutral-300" : "text-neutral-500"}`}>&rarr;</span>
                  </Link>

                  {/* Edit Profile / Account / GSTIN */}
                  <Link
                    href="/account"
                    onClick={onClose}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      isRouteActive("/account")
                        ? "bg-[#171717] text-white font-black shadow-sm"
                        : "text-black hover:bg-neutral-100 active:scale-[0.99]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Settings className={`w-4.5 h-4.5 ${isRouteActive("/account") ? "text-white" : "text-black"}`} />
                      <span className="text-xs font-heading font-bold">Edit Profile &amp; GSTIN</span>
                    </div>
                    <span className={`text-[11px] ${isRouteActive("/account") ? "text-neutral-300" : "text-neutral-500"}`}>&rarr;</span>
                  </Link>
                </div>
              </div>

              {/* SECTION B: QUICK ACCESS & MENU */}
              <div className="space-y-1.5 pt-3 border-t border-neutral-200">
                <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-neutral-500 px-2">
                  Quick Access &amp; Menu
                </span>
                <div className="space-y-1">
                  {/* Home */}
                  <Link
                    href="/"
                    onClick={onClose}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      isRouteActive("/")
                        ? "bg-[#171717] text-white font-black shadow-sm"
                        : "text-black hover:bg-neutral-100 active:scale-[0.99]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Home className={`w-4.5 h-4.5 ${isRouteActive("/") ? "text-white" : "text-black"}`} />
                      <span className="text-xs font-heading font-bold">Home</span>
                    </div>
                  </Link>

                  {/* Catalog - Derived count from CATALOG_TOTAL_COUNT */}
                  <Link
                    href="/catalog"
                    onClick={onClose}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      isRouteActive("/catalog") && !pathname.includes("wishlist=true")
                        ? "bg-[#171717] text-white font-black shadow-sm"
                        : "text-black hover:bg-neutral-100 active:scale-[0.99]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Cpu className={`w-4.5 h-4.5 ${isRouteActive("/catalog") && !pathname.includes("wishlist=true") ? "text-white" : "text-black"}`} />
                      <span className="text-xs font-heading font-bold">Browse All 4,460+ Components</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-heading font-black border ${
                      isRouteActive("/catalog") && !pathname.includes("wishlist=true")
                        ? "bg-white text-black border-white"
                        : "bg-neutral-100 text-black border-neutral-200"
                    }`}>
                      {CATALOG_TOTAL_COUNT} Parts
                    </span>
                  </Link>

                  {/* Custom PCB Fabrication */}
                  <Link
                    href="/pcb"
                    onClick={onClose}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      isRouteActive("/pcb")
                        ? "bg-[#171717] text-white font-black shadow-sm"
                        : "text-black hover:bg-neutral-100 active:scale-[0.99]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Layers className={`w-4.5 h-4.5 ${isRouteActive("/pcb") ? "text-white" : "text-black"}`} />
                      <span className="text-xs font-heading font-bold">Custom PCB Fabrication</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-heading font-bold border ${
                      isRouteActive("/pcb")
                        ? "bg-white text-black border-white"
                        : "bg-neutral-100 text-black border-neutral-200"
                    }`}>
                      Live DRC
                    </span>
                  </Link>

                  {/* Rapid 3D Printing */}
                  <Link
                    href="/3d-printing"
                    onClick={onClose}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      isRouteActive("/3d-printing")
                        ? "bg-[#171717] text-white font-black shadow-sm"
                        : "text-black hover:bg-neutral-100 active:scale-[0.99]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Box className={`w-4.5 h-4.5 ${isRouteActive("/3d-printing") ? "text-white" : "text-black"}`} />
                      <span className="text-xs font-heading font-bold">Rapid 3D Printing</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-heading font-bold border ${
                      isRouteActive("/3d-printing")
                        ? "bg-white text-black border-white"
                        : "bg-neutral-100 text-black border-neutral-200"
                    }`}>
                      Rapid
                    </span>
                  </Link>

                  {/* Enterprise BOM Sourcing */}
                  <Link
                    href="/sourcing"
                    onClick={onClose}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      isRouteActive("/sourcing")
                        ? "bg-[#171717] text-white font-black shadow-sm"
                        : "text-black hover:bg-neutral-100 active:scale-[0.99]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <FileSpreadsheet className={`w-4.5 h-4.5 ${isRouteActive("/sourcing") ? "text-white" : "text-black"}`} />
                      <span className="text-xs font-heading font-bold">BOM Sourcing &amp; Procurement</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-heading font-bold border ${
                      isRouteActive("/sourcing")
                        ? "bg-white text-black border-white"
                        : "bg-neutral-100 text-black border-neutral-200"
                    }`}>
                      Volume
                    </span>
                  </Link>

                  {/* Hardware Project Recipes */}
                  <Link
                    href="/projects"
                    onClick={onClose}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      isRouteActive("/projects")
                        ? "bg-[#171717] text-white font-black shadow-sm"
                        : "text-black hover:bg-neutral-100 active:scale-[0.99]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Sparkles className={`w-4.5 h-4.5 ${isRouteActive("/projects") ? "text-white" : "text-black"}`} />
                      <span className="text-xs font-heading font-bold">Hardware Project Recipes</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-heading font-bold border ${
                      isRouteActive("/projects")
                        ? "bg-white text-black border-white"
                        : "bg-neutral-100 text-black border-neutral-200"
                    }`}>
                      Guides
                    </span>
                  </Link>
                </div>
              </div>

              {/* SECTION C: DEPARTMENTS DRILL-DOWN TOGGLES (White & Black) */}
              <div className="space-y-2 pt-3 border-t border-neutral-200">
                <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-neutral-500 px-2">
                  Hardware Departments
                </span>

                {/* Department 1: Electronic Components */}
                <button
                  type="button"
                  onClick={() => setActiveDepartment("silicon")}
                  data-testid="dept-silicon-trigger"
                  className="w-full flex items-center justify-between p-3 rounded-2xl bg-white hover:bg-neutral-50 border border-[#171717]/20 hover:border-[#171717] transition-all text-left group shadow-2xs cursor-pointer active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#171717] text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                      <Cpu className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading font-extrabold text-xs text-black transition-colors">
                        Electronic Components
                      </h4>
                      <p className="text-[10.5px] text-neutral-600 truncate">
                        Dev Boards, Sensors, Microcontrollers
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-neutral-100 text-black text-[10px] font-heading font-extrabold border border-neutral-200">
                      4,460+ SKUs
                    </span>
                    <ChevronRight className="w-4 h-4 text-black group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>

                {/* Department 2: Engineering Services */}
                <button
                  type="button"
                  onClick={() => setActiveDepartment("labs")}
                  data-testid="dept-labs-trigger"
                  className="w-full flex items-center justify-between p-3 rounded-2xl bg-white hover:bg-neutral-50 border border-[#171717]/20 hover:border-[#171717] transition-all text-left group shadow-2xs cursor-pointer active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#171717] text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading font-extrabold text-xs text-black transition-colors">
                        Engineering Services
                      </h4>
                      <p className="text-[10.5px] text-neutral-600 truncate">
                        PCB Fab, 3D Print, BOM Sourcing, Project Guides
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-neutral-100 text-black text-[10px] font-heading font-extrabold border border-neutral-200">
                      4 Services
                    </span>
                    <ChevronRight className="w-4 h-4 text-black group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              </div>

              {/* SECTION D: DEDICATED BUSINESS & INSTITUTIONAL SOLUTIONS */}
              <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-md bg-[#171717] text-white flex items-center justify-center">
                      <Building2 className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[10.5px] font-heading font-extrabold uppercase tracking-wider text-black">
                      Business Solutions
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-black font-bold bg-white px-2 py-0.5 rounded-full border border-neutral-300">
                    GST Invoiced
                  </span>
                </div>
                <p className="text-[11px] text-neutral-700 leading-snug font-sans">
                  Automated BOM matching, volume price breaks &amp; institutional procurement for labs &amp; OEMs.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    href="/sourcing"
                    onClick={onClose}
                    className="text-center py-2 px-2.5 rounded-xl bg-[#171717] hover:bg-neutral-800 text-white text-[11px] font-heading font-black shadow-2xs active:scale-95 transition-all"
                  >
                    Upload BOM &rarr;
                  </Link>
                  <Link
                    href="/account"
                    onClick={onClose}
                    className="text-center py-2 px-2.5 rounded-xl bg-white border border-[#171717] hover:bg-neutral-100 text-[11px] font-heading font-extrabold text-black shadow-2xs active:scale-95 transition-all"
                  >
                    GSTIN Profile
                  </Link>
                </div>
              </div>

            </div>
          )}

          {/* LEVEL 2: ELECTRONICS DEPARTMENT CATEGORIES DRILLDOWN */}
          {activeDepartment === "silicon" && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="p-3 rounded-2xl bg-neutral-50 border border-neutral-200">
                <span className="text-[9px] font-heading font-extrabold uppercase tracking-wider text-neutral-500 block mb-0.5">
                  Department
                </span>
                <h3 className="font-heading font-extrabold text-sm text-black">
                  Electronic Components
                </h3>
                <p className="text-[11px] text-neutral-600">
                  {CATALOG_TOTAL_COUNT} Verified Hardware SKUs in stock for express dispatch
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
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-neutral-100 border border-transparent hover:border-neutral-200 transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-neutral-100 group-hover:bg-[#171717] text-black group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h5 className="font-heading font-bold text-xs text-black transition-colors truncate">
                            {cat.name}
                          </h5>
                          <p className="text-[10px] text-neutral-500 truncate">
                            {cat.desc}
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-neutral-100 border border-neutral-200 text-black text-[10px] font-heading font-bold transition-colors shrink-0">
                        {cat.count}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* LEVEL 2: ENGINEERING SERVICES DRILLDOWN */}
          {activeDepartment === "labs" && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="p-3 rounded-2xl bg-neutral-50 border border-neutral-200">
                <span className="text-[9px] font-heading font-extrabold uppercase tracking-wider text-neutral-500 block mb-0.5">
                  Department
                </span>
                <h3 className="font-heading font-extrabold text-sm text-black">
                  Engineering Services
                </h3>
                <p className="text-[11px] text-neutral-600">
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
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-neutral-100 border border-transparent hover:border-neutral-200 transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-neutral-100 group-hover:bg-[#171717] text-black group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h5 className="font-heading font-bold text-xs text-black transition-colors truncate">
                            {lab.name}
                          </h5>
                          <p className="text-[10px] text-neutral-500 truncate">
                            {lab.desc}
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-neutral-100 border border-neutral-200 text-black text-[9px] font-heading font-extrabold shrink-0">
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
        {/* DRAWER FOOTER: TRUST & COMPONENT ASSURANCE                        */}
        {/* ----------------------------------------------------------------- */}
        <div className="relative z-10 px-4 py-3 border-t border-neutral-200 bg-white pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2 shrink-0">
          <div className="grid grid-cols-2 gap-2 text-[10.5px] font-heading">
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-neutral-50 border border-neutral-200 shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-black shrink-0" />
              <div className="min-w-0">
                <span className="text-black font-extrabold block text-[10px] truncate">Official GST Invoices</span>
                <span className="text-[9px] text-neutral-600 block truncate">Input Tax Credit</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-neutral-50 border border-neutral-200 shadow-2xs">
              <Box className="w-4 h-4 text-black shrink-0" />
              <div className="min-w-0">
                <span className="text-black font-extrabold block text-[10px] truncate">ESD Safe Handling</span>
                <span className="text-[9px] text-neutral-600 block truncate">Antistatic Protection</span>
              </div>
            </div>
          </div>

          <div className="pt-1 border-t border-neutral-200 flex items-center justify-between text-[9.5px] text-neutral-600 font-mono">
            <span>Partsly Hardware Procurement</span>
            <span>Verified Components</span>
          </div>
        </div>

      </div>
    </div>
  );
};
