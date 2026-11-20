"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Truck,
  User,
  Heart,
  ShoppingCart,
  ShoppingBag,
  LayoutGrid,
  Cpu,
  Layers,
  Box,
  FileSpreadsheet,
  CheckCircle2,
  Home,
  ShieldCheck,
  Radio,
  Tv,
  Wrench,
  Menu,
  Zap,
  Sparkles,
  Rocket,
  Lock,
  Compass,
  Terminal,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { PartslyLogo } from "@/components/ui/PartslyLogo";
import { useRex } from "@/context/RexContext";
import dynamic from "next/dynamic";
import { SearchAutocomplete } from "@/components/SearchAutocomplete";

const SearchModal = dynamic(
  () => import("@/components/SearchModal").then((mod) => mod.SearchModal),
  { ssr: false }
);
const AuthModal = dynamic(
  () => import("@/components/AuthModal").then((mod) => mod.AuthModal),
  { ssr: false }
);
const MobileCategoryDrawer = dynamic(
  () => import("@/components/layout/MobileCategoryDrawer").then((mod) => mod.MobileCategoryDrawer),
  { ssr: false }
);
import { CuteRexMascot } from "@/components/ui/CuteRexMascot";

const TAB_ICONS: Record<string, React.ElementType> = {
  memory: Cpu,
  developer_board: Cpu,
  sensors: Radio,
  precision_manufacturing: Wrench,
  tv: Tv,
  layers: Layers,
  box: Box,
  wifi: Radio,
  bolt: Zap,
  build: Wrench,
  view_in_ar: Box,
  assignment: FileSpreadsheet,
  auto_awesome: Sparkles,
  rocket_launch: Rocket,
};

const HARDWARE_TABS = [
  { label: "Raspberry Pi", href: "/catalog?search=Raspberry+Pi", icon: "developer_board", queryCat: "Raspberry Pi" },
  { label: "Arduino", href: "/catalog?search=Arduino", icon: "developer_board", queryCat: "Arduino" },
  { label: "ESP32", href: "/catalog?search=ESP32", icon: "memory", queryCat: "ESP32" },
  { label: "Dev Boards", href: "/catalog?category=Development+Boards", icon: "developer_board", queryCat: "Development Boards" },
  { label: "Sensors & IoT", href: "/catalog?category=Sensors", icon: "sensors", queryCat: "Sensors" },
  { label: "Robotics & Motors", href: "/catalog?category=Motors", icon: "precision_manufacturing", queryCat: "Motors" },
  { label: "Drones & UAVs", href: "/catalog?search=motor", icon: "rocket_launch" },
  { label: "Industrial & Power", href: "/catalog?category=Power", icon: "bolt", queryCat: "Power" },
  { label: "Displays", href: "/catalog?category=Displays", icon: "tv", queryCat: "Displays" },
  { label: "Build Studio", href: "/build", icon: "precision_manufacturing" },
  { label: "Custom PCB", href: "/pcb", icon: "layers" },
  { label: "3D Printing", href: "/3d-printing", icon: "box" },
  { label: "BOM Sourcing", href: "/sourcing", icon: "assignment" }];

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { cart, wishlist, setIsCartOpen } = useCart();
  const { user, openAuthModal } = useAuth();
  const { openRex } = useRex();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchCategory, setSearchCategory] = useState("all");
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [isMobileCategoryDrawerOpen, setIsMobileCategoryDrawerOpen] = useState(false);
  const [isDevBypass, setIsDevBypass] = useState(false);
  const [activeCategoryParam, setActiveCategoryParam] = useState<string | null>(null);

  useEffect(() => {
    if (typeof document !== "undefined") {
      setIsDevBypass(document.cookie.includes("partsly_dev_bypass=true"));
    }

    const updateActiveParam = () => {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        setActiveCategoryParam(params.get("category"));
        if (params.get("cart") === "open") {
          setIsCartOpen(true);
        }
      }
    };
    updateActiveParam();
    window.addEventListener("popstate", updateActiveParam);

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("popstate", updateActiveParam);
    };
  }, [pathname]);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (pathname === "/maintenance") {
    return null;
  }

  return (
    <>
      {/* Staff Preview Banner with 1-Click Relock */}
      {isDevBypass && (
        <div className="w-full bg-[#171717] text-white text-[11px] py-1 px-4 sm:px-6 flex items-center justify-between z-50 border-b border-amber-500/30">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-heading font-bold text-amber-300">Staff Preview Mode Active</span>
            <span className="text-white/60 hidden sm:inline">• Public visitors see the locked Maintenance Page</span>
          </div>
          <button
            onClick={() => {
              document.cookie = "partsly_dev_bypass=; path=/; max-age=0;";
              window.location.href = "/api/bypass?logout=true";
            }}
            className="text-[11px] text-[#FF6A00] hover:text-white font-heading font-extrabold flex items-center gap-1 cursor-pointer bg-white/10 hover:bg-[#FF6A00] px-3 py-0.5 rounded-full transition-all"
            title="Lock Store and return to Maintenance Screen"
          >
            <span>Lock Store (Exit)</span>
            <Lock className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Sleek Modern Industrial Header (High-contrast, zero gaudy halos) */}
      <header className="sticky top-0 left-0 right-0 w-full z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200/80 transition-all overflow-visible shadow-xs">
        <div className="h-16 sm:h-18 max-w-[1360px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-6 relative z-10">
          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Mobile Menu / Category Drawer Trigger */}
            <button
              onClick={() => setIsMobileCategoryDrawerOpen(true)}
              aria-label="Open mobile category drawer"
              data-testid="mobile-category-drawer-trigger"
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-neutral-800 transition-colors active:scale-95 cursor-pointer flex-shrink-0"
              title="Departments & Categories"
            >
              <Menu className="w-5 h-5 text-neutral-800" />
            </button>

            {/* Brand Logo Lockup */}
            <Link href="/" className="flex-shrink-0">
              <PartslyLogo />
            </Link>
          </div>

          {/* Seamless Integrated Search Capsule with Live Autocomplete */}
          <div className="flex-1 max-w-lg lg:max-w-xl hidden md:block relative z-50">
            <SearchAutocomplete initialCategory={searchCategory} />
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {/* Mobile Top Search Button (Clean, 1-tap search at top) */}
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search components"
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 text-neutral-900 active:scale-95 transition-all cursor-pointer shadow-2xs"
              title="Search components"
            >
              <Search className="w-4.5 h-4.5 text-neutral-900 stroke-[2.2]" />
            </button>

            {/* Desktop-Only AI Copilot Command Pill (On mobile, Rex lives in the bottom nav like Meta AI) */}
            <button
              onClick={() => openRex()}
              aria-label="Rex AI: Parts & BOM Hardware Assistant"
              className="hidden md:flex items-center gap-2 h-9 sm:h-10 px-3 sm:px-3.5 rounded-xl bg-neutral-900 hover:bg-[#EA580C] text-white text-xs font-heading font-bold transition-all shadow-xs cursor-pointer group"
              title="Rex AI: Parts & BOM Hardware Assistant (Ctrl+J)"
            >
              <Terminal className="w-3.5 h-3.5 text-emerald-400 group-hover:text-white transition-colors" />
              <span className="hidden sm:inline font-mono tracking-wider text-[11px]">REX AI</span>
              <span className="hidden lg:inline text-[10px] text-neutral-400 group-hover:text-white/80 font-normal ml-0.5">⌘J</span>
            </button>

            {/* Orders Tracker Pill (Shown only for authenticated users) */}
            {user && (
              <Link
                href="/orders"
                className="hidden xl:flex items-center gap-1.5 h-11 px-3.5 rounded-full hover:bg-[#FFF0E4]/60 border border-transparent hover:border-[#FF6A00]/20 text-[#525252] hover:text-[#171717] text-xs font-heading font-bold transition-all cursor-pointer"
                title="View & Track Your Orders"
              >
                <Truck className="w-4 h-4 text-[#737373]" />
                <span>Orders</span>
              </Link>
            )}

            {/* User Account / Profile Pill */}
            {user ? (
              <Link
                href="/account"
                className="group flex items-center gap-1.5 sm:gap-2 h-9 sm:h-11 px-1.5 sm:px-2.5 rounded-full bg-white hover:bg-[#FFF0E4] border border-[#FF6A00]/25 hover:border-[#FF6A00]/50 transition-all cursor-pointer shadow-2xs"
                title="Account Dashboard & Orders"
              >
                <UserAvatar
                  src={user.avatar}
                  name={user.name}
                  size="sm"
                  ring={true}
                />
                <div className="hidden 2xl:flex flex-col text-left">
                  <span className="text-[10px] text-[#525252] leading-none">Hello,</span>
                  <span className="text-xs font-heading font-bold text-[#171717] truncate max-w-[80px]">
                    {user.name?.split(" ")[0]}
                  </span>
                </div>
              </Link>
            ) : (
              <button
                onClick={() => openAuthModal("login")}
                aria-label="Sign In to Partsly"
                className="flex items-center gap-1 sm:gap-1.5 h-9 sm:h-11 px-2.5 sm:px-4 rounded-full border border-[#FF6A00]/30 text-xs font-heading font-bold text-[#171717] hover:border-[#FF6A00] hover:text-[#FF6A00] hover:bg-[#FFF0E4] transition-all cursor-pointer shadow-2xs"
              >
                <User className="w-4 h-4 text-[#171717]" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {/* Wishlist Pill (With accessible label & tooltip) */}
            <Link
              href="/catalog?wishlist=true"
              className="hidden md:flex relative h-11 w-11 rounded-full items-center justify-center text-[#525252] hover:text-[#FF6A00] hover:bg-[#FFF0E4] border border-[#FF6A00]/20 transition-all cursor-pointer shadow-2xs bg-white group"
              title="Wishlist (Saved Components)"
              aria-label="Wishlist (Saved Components)"
            >
              <Heart className="w-4 h-4 text-[#525252] group-hover:scale-110 transition-transform" />
              {wishlist.length > 0 && (
                <span
                  key={wishlist.length}
                  className="absolute top-1 right-1 w-4 h-4 bg-[#FF6A00] text-white font-heading text-[10px] font-extrabold flex items-center justify-center rounded-full shadow-xs animate-badge-bump"
                >
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart Capsule Pill */}
            <button
              onClick={() => setIsCartOpen(true)}
              aria-label={`Shopping Cart with ${totalCartCount} items`}
              className="flex items-center gap-1.5 sm:gap-2 h-9 sm:h-11 bg-[#FF6A00] hover:bg-[#E65F00] text-white px-3.5 sm:px-5 rounded-full font-heading text-xs sm:text-sm font-extrabold transition-all shadow-xs hover:shadow active:scale-95 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 text-white" />
              <span className="hidden sm:inline">Cart</span>
              <span
                key={totalCartCount}
                className="bg-white text-[#FF6A00] px-1.5 sm:px-2 py-0.2 sm:py-0.5 rounded-full text-[10px] sm:text-[11px] font-black font-mono shadow-2xs animate-cart-bump"
              >
                {totalCartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Category Bar: Precision Hardware Discovery & On-Demand Labs Dock */}
        <div className="hidden md:block w-full liquid-glass-subrail py-2 select-none">
          <div className="max-w-[1360px] mx-auto px-6 flex items-center justify-between gap-4">
            {/* 1. All Departments Obsidian Capsule Trigger */}
            <div className="relative flex-shrink-0">
              <button
                onClick={() => setIsCategoryMenuOpen(!isCategoryMenuOpen)}
                aria-expanded={isCategoryMenuOpen}
                aria-label="Toggle All Departments Menu"
                className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-heading font-extrabold transition-all cursor-pointer shadow-xs ${
                  isCategoryMenuOpen
                    ? "bg-[#FF6A00] text-white shadow-[0_4px_16px_rgba(255,106,0,0.35)]"
                    : "bg-[#FFF0E4] hover:bg-[#FFE4D0] text-[#FF6A00] border border-[#FF6A00]/35 shadow-2xs"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 leading-none shrink-0" />
                <span>All Departments</span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${isCategoryMenuOpen ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Mega-Flyout Hardware Architecture Menu */}
              {isCategoryMenuOpen && (
                <div
                  onMouseLeave={() => setIsCategoryMenuOpen(false)}
                  className="absolute top-11 left-0 w-[720px] bg-white/98 backdrop-blur-2xl rounded-3xl border border-[#FF6A00]/25 shadow-[0_24px_60px_rgba(255,106,0,0.18),0_4px_16px_rgba(0,0,0,0.06)] p-5 z-50 animate-in fade-in zoom-in-95 duration-150 signature-surface"
                >
                  <div className="grid grid-cols-3 gap-4">
                    {/* Column 1: Compute & Ecosystems */}
                    <div className="space-y-2">
                      <div className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00] flex items-center gap-1.5 pb-1 border-b border-[#171717]/8">
                        <Cpu className="w-3.5 h-3.5" />
                        <span>Boards & Silicon</span>
                      </div>
                      <div className="space-y-0.5">
                        {[
                          { label: "Raspberry Pi & CM4", href: "/catalog?search=Raspberry+Pi", desc: "Pi 4, 5, Zero 2W, Pico", icon: "developer_board" },
                          { label: "Arduino Ecosystem", href: "/catalog?search=Arduino", desc: "Uno R3/R4, Nano, Mega", icon: "developer_board" },
                          { label: "ESP32 & Wireless", href: "/catalog?search=ESP32", desc: "WROOM, S3, C3, LoRa", icon: "wifi" },
                          { label: "Development Boards", href: "/catalog?category=Development+Boards", desc: "All 28+ In-Stock Platforms", icon: "developer_board" },
                          { label: "Microcontrollers & ICs", href: "/catalog?category=Microcontrollers", desc: "STM32, Logic, Regulators", icon: "memory" },
                        ].map((cat) => {
                          const IconComp = TAB_ICONS[cat.icon] || Cpu;
                          return (
                            <Link
                              key={cat.label}
                              href={cat.href}
                              onClick={() => setIsCategoryMenuOpen(false)}
                              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-[#FFF4EC] transition-all group cursor-pointer"
                            >
                              <div className="w-6 h-6 rounded-lg bg-[#F8F9FA] group-hover:bg-[#FFF0E4] border border-[#171717]/8 group-hover:border-[#FF6A00]/30 flex items-center justify-center text-[#737373] group-hover:text-[#FF6A00] transition-colors shrink-0">
                                <IconComp className="w-3.5 h-3.5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-heading font-bold text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                                  {cat.label}
                                </div>
                                <div className="text-[9px] text-[#525252] truncate leading-tight">
                                  {cat.desc}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    {/* Column 2: Hardware & Electronics */}
                    <div className="space-y-2">
                      <div className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00] flex items-center gap-1.5 pb-1 border-b border-[#171717]/8">
                        <Layers className="w-3.5 h-3.5" />
                        <span>Hardware & Parts</span>
                      </div>
                      <div className="space-y-0.5">
                        {[
                          { label: "Sensors & Telemetry", href: "/catalog?category=Sensors", desc: "BME280, IMU, Optical", icon: "sensors" },
                          { label: "Motors & Robotics", href: "/catalog?category=Motors", desc: "Steppers, Servos, NEMA", icon: "precision_manufacturing" },
                          { label: "OLED & LCD Displays", href: "/catalog?category=Displays", desc: "0.96 I2C, 1602, TFT", icon: "tv" },
                          { label: "Power & Batteries", href: "/catalog?category=Power", desc: "BMS, Boost, Regulators", icon: "bolt" },
                          { label: "Drones & Motion Hardware", href: "/catalog?category=Motors", desc: "ESC, BLDC, Steppers & Servos", icon: "rocket_launch" },
                          { label: "Industrial Automation & Power", href: "/catalog?category=Power", desc: "Relays, BMS, Modbus & Regulators", icon: "bolt" },
                          { label: "Connectors & Lab Tools", href: "/catalog?category=Tools+%26+Accessories", desc: "Headers, Jumpers, Breadboards", icon: "build" },
                        ].map((cat) => {
                          const IconComp = TAB_ICONS[cat.icon] || Cpu;
                          return (
                            <Link
                              key={cat.label}
                              href={cat.href}
                              onClick={() => setIsCategoryMenuOpen(false)}
                              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-[#FFF4EC] transition-all group cursor-pointer"
                            >
                              <div className="w-6 h-6 rounded-lg bg-[#F8F9FA] group-hover:bg-[#FFF0E4] border border-[#171717]/8 group-hover:border-[#FF6A00]/30 flex items-center justify-center text-[#737373] group-hover:text-[#FF6A00] transition-colors shrink-0">
                                <IconComp className="w-3.5 h-3.5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-heading font-bold text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                                  {cat.label}
                                </div>
                                <div className="text-[9px] text-[#525252] truncate leading-tight">
                                  {cat.desc}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    {/* Column 3: On-Demand Engineering Desks */}
                    <div className="space-y-2">
                      <div className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00] flex items-center gap-1.5 pb-1 border-b border-[#171717]/8">
                        <Rocket className="w-3.5 h-3.5" />
                        <span>Engineering Labs</span>
                      </div>
                      <div className="space-y-0.5">
                        {[
                          { label: "Partsly Build Studio", href: "/build", desc: "Turnkey project builder & BOM", icon: "precision_manufacturing", badge: "Studio" },
                          { label: "Custom PCB Fabrication", href: "/pcb", desc: "Instant DRC & 48–72hr fab", icon: "layers", badge: "Live" },
                          { label: "3D Printing On-Demand", href: "/3d-printing", desc: "Live STL quote & 24–48hr build", icon: "view_in_ar", badge: "Rapid" },
                          { label: "BOM Sourcing RFQ", href: "/sourcing", desc: "Volume Excel/CSV discount", icon: "assignment", badge: "Bulk" },
                          { label: "Rex AI Copilot", href: "/projects", desc: "Pinouts & parts assistant", icon: "auto_awesome", badge: "AI" },
                        ].map((lab) => {
                          const IconComp = TAB_ICONS[lab.icon] || Cpu;
                          return (
                            <Link
                              key={lab.label}
                              href={lab.href}
                              onClick={(e) => {
                                setIsCategoryMenuOpen(false);
                                if (lab.label === "Rex AI Copilot") {
                                  e.preventDefault();
                                  openRex();
                                }
                              }}
                              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-[#FFF4EC] transition-all group cursor-pointer"
                            >
                              <div className="w-6 h-6 rounded-lg bg-[#FFF0E4] border border-[#FF6A00]/25 flex items-center justify-center text-[#FF6A00] shrink-0">
                                <IconComp className="w-3.5 h-3.5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-heading font-bold text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                                    {lab.label}
                                  </span>
                                  <span className="px-1 py-0.2 rounded-full bg-[#FFF0E4] border border-[#FF6A00]/25 text-[8px] font-heading font-extrabold text-[#FF6A00]">
                                    {lab.badge}
                                  </span>
                                </div>
                                <div className="text-[9px] text-[#525252] truncate leading-tight">
                                  {lab.desc}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>

                      {/* Assurance Footer in Flyout */}
                      <div className="mt-3 p-2.5 rounded-2xl bg-gradient-to-r from-[#FFFBF8] to-[#FFF0E4] border border-[#FF6A00]/20 text-[10px] text-[#525252] flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>100% Genuine Components &bull; Same-Day Dispatch</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Middle: Hardware Component Categories Rail with Gradient Edge Mask */}
            <div className="flex-1 flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 whitespace-nowrap min-w-0">
              {HARDWARE_TABS.map((tab) => {
                const isActive = tab.queryCat
                  ? pathname === "/catalog" && activeCategoryParam === tab.queryCat
                  : tab.href === "/catalog"
                  ? pathname === "/catalog" && !activeCategoryParam
                  : pathname.startsWith(tab.href);

                return (
                  <Link
                    key={tab.label}
                    href={tab.href}
                    className={`rounded-full px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-heading transition-all flex items-center gap-1 sm:gap-1.5 flex-shrink-0 cursor-pointer ${
                      isActive
                        ? "bg-[#FFF0E4] text-[#B33E00] font-extrabold border border-[#FF6A00]/40 shadow-[0_2px_12px_rgba(255,106,0,0.18)] ring-1 ring-[#FF6A00]/25"
                        : "text-[#525252] hover:text-[#171717] hover:bg-[#F8F9FA] border border-transparent hover:border-[#171717]/8 font-semibold"
                    }`}
                  >
                    {(() => {
                      const TabIcon = TAB_ICONS[tab.icon] || Cpu;
                      return <TabIcon className={`w-3 sm:w-3.5 h-3 sm:h-3.5 shrink-0 ${isActive ? "text-[#B33E00]" : "text-[#94A3B8]"}`} />;
                    })()}
                    <span>{tab.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* 3. Right: On-Demand Fabrication Desks Dock (Visible on widescreen displays) */}
            <div className="hidden 2xl:flex items-center gap-1.5 pl-3 border-l border-[#171717]/8 flex-shrink-0">
              <Link
                href="/build"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-heading font-extrabold transition-all cursor-pointer ${
                  pathname === "/build"
                    ? "bg-[#FF6A00] text-white shadow-[0_2px_12px_rgba(255,106,0,0.4)]"
                    : "bg-[#FFF0E4] hover:bg-[#FFE2CE] text-[#B33E00] border border-[#FF6A00]/30 shadow-2xs hover:shadow-xs"
                }`}
              >
                <Cpu className="w-3.5 h-3.5 leading-none shrink-0" />
                <span>Build Studio</span>
              </Link>

              <Link
                href="/pcb"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-heading font-extrabold transition-all cursor-pointer ${
                  pathname === "/pcb"
                    ? "bg-[#FF6A00] text-white shadow-[0_2px_12px_rgba(255,106,0,0.4)]"
                    : "bg-[#FFF0E4] hover:bg-[#FFE2CE] text-[#B33E00] border border-[#FF6A00]/30 shadow-2xs hover:shadow-xs"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] animate-pulse" />
                <Layers className="w-3.5 h-3.5 leading-none shrink-0" />
                <span>PCB Desk</span>
              </Link>

              <Link
                href="/3d-printing"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-heading font-bold transition-all cursor-pointer ${
                  pathname === "/3d-printing"
                    ? "bg-[#FF6A00] text-white shadow-[0_2px_12px_rgba(255,106,0,0.4)] font-extrabold"
                    : "text-[#525252] hover:text-[#171717] hover:bg-[#F8F9FA] border border-transparent hover:border-[#171717]/10"
                }`}
              >
                <Box className="w-3.5 h-3.5 leading-none text-[#737373] shrink-0" />
                <span>3D Print</span>
              </Link>

              <Link
                href="/sourcing"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-heading font-bold transition-all cursor-pointer ${
                  pathname === "/sourcing"
                    ? "bg-[#FF6A00] text-white shadow-[0_2px_12px_rgba(255,106,0,0.4)] font-extrabold"
                    : "text-[#525252] hover:text-[#171717] hover:bg-[#F8F9FA] border border-transparent hover:border-[#171717]/10"
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5 leading-none text-[#737373] shrink-0" />
                <span>BOM Sourcing</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Instagram-Style Floating Glass Navigation Dock (No labels, big dark icons, bold active highlight, real face photo, center Rex AI) */}
      {pathname !== "/cart" && (
        <nav
          aria-label="Mobile navigation bar"
          className="md:hidden fixed bottom-4 left-4 right-4 max-w-sm mx-auto z-50 bg-white/80 backdrop-blur-2xl border border-white/60 shadow-[0_16px_40px_rgba(0,0,0,0.16),0_2px_8px_rgba(0,0,0,0.06)] rounded-full px-3.5 py-1.5 flex items-center justify-between select-none"
        >
          {/* 1. Home Tab - Bold Obvious Highlight */}
          <Link
            href="/"
            aria-label="Home page"
            className={`flex items-center justify-center p-2 rounded-2xl active:scale-75 transition-all duration-200 cursor-pointer ${
              pathname === "/"
                ? "bg-[#FFF0E4] text-[#EA580C] shadow-xs"
                : "text-neutral-900 hover:bg-neutral-100/70"
            }`}
          >
            <Home
              className={`w-6 h-6 transition-all ${
                pathname === "/" ? "fill-[#EA580C] stroke-[#EA580C] stroke-[2]" : "stroke-neutral-900 stroke-[2.2]"
              }`}
            />
          </Link>

          {/* 2. Catalog / Explore Tab */}
          <Link
            href="/catalog"
            aria-label="Components catalog"
            className={`flex items-center justify-center p-2 rounded-2xl active:scale-75 transition-all duration-200 cursor-pointer ${
              pathname.startsWith("/catalog") && !pathname.includes("wishlist")
                ? "bg-[#FFF0E4] text-[#EA580C] shadow-xs"
                : "text-neutral-900 hover:bg-neutral-100/70"
            }`}
          >
            <LayoutGrid
              className={`w-6 h-6 transition-all ${
                pathname.startsWith("/catalog") && !pathname.includes("wishlist")
                  ? "text-[#EA580C] stroke-[2.5]"
                  : "stroke-neutral-900 stroke-[2.2]"
              }`}
            />
          </Link>

          {/* 3. Rex AI Copilot (Meta AI / Siri Style Center Glowing Orb) */}
          <button
            onClick={() => openRex()}
            aria-label="Rex AI Hardware Copilot"
            className="relative flex items-center justify-center -my-1.5 group active:scale-75 transition-all duration-200 cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr from-[#EA580C] via-amber-400 to-indigo-500 shadow-[0_4px_16px_rgba(234,88,12,0.4)] group-hover:shadow-[0_4px_20px_rgba(234,88,12,0.6)] transition-all">
              <div className="w-full h-full rounded-full bg-neutral-950 flex items-center justify-center text-white">
                <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
              </div>
            </div>
          </button>

          {/* 4. Cart Tab - With Live Counter Badge */}
          <button
            onClick={() => setIsCartOpen(true)}
            aria-label={`Shopping cart with ${totalCartCount} items`}
            className={`flex items-center justify-center p-2 rounded-2xl active:scale-75 transition-all duration-200 relative cursor-pointer ${
              pathname === "/cart"
                ? "bg-[#FFF0E4] text-[#EA580C] shadow-xs"
                : "text-neutral-900 hover:bg-neutral-100/70"
            }`}
          >
            <div className="relative">
              <ShoppingBag
                className={`w-6 h-6 transition-all ${
                  pathname === "/cart" ? "stroke-[#EA580C] stroke-[2.4]" : "stroke-neutral-900 stroke-[2.2]"
                }`}
              />
              {totalCartCount > 0 && (
                <span
                  key={totalCartCount}
                  className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] bg-[#EA580C] text-white text-[10px] font-black rounded-full flex items-center justify-center px-1 shadow-xs animate-cart-bump"
                >
                  {totalCartCount > 99 ? "99+" : totalCartCount}
                </span>
              )}
            </div>
          </button>

          {/* 5. Profile Tab - Real Face Photo with Active Highlight Ring */}
          <Link
            href={user ? "/account" : "/login"}
            aria-label="Profile and account"
            className="flex items-center justify-center p-1.5 rounded-2xl active:scale-75 transition-all duration-200 cursor-pointer"
          >
            <div
              className={`w-7.5 h-7.5 rounded-full overflow-hidden transition-all ${
                pathname === "/account" || pathname === "/login"
                  ? "ring-2 ring-[#EA580C] ring-offset-2 ring-offset-white shadow-xs"
                  : "ring-1.5 ring-neutral-300 hover:ring-neutral-900"
              }`}
            >
              <img
                src={user?.avatar || "/avatars/avatar-maker-default.jpg"}
                alt={user?.name || "Profile"}
                className="w-full h-full object-cover"
              />
            </div>
          </Link>
        </nav>
      )}

      {/* Global Modals */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <AuthModal />
      <MobileCategoryDrawer
        isOpen={isMobileCategoryDrawerOpen}
        onClose={() => setIsMobileCategoryDrawerOpen(false)}
      />
    </>
  );
};
