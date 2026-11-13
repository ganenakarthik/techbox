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

      {/* Futuristic Frosted Liquid Glass Navbar */}
      <header className="sticky top-0 left-0 right-0 w-full z-40 liquid-glass-navbar transition-all overflow-visible">
        {/* Ambient Orange Atmospheric Under-Glow Halo */}
        <div className="pointer-events-none absolute -top-8 left-1/3 -translate-x-1/2 w-[550px] h-24 bg-gradient-to-r from-transparent via-[#FF6A00]/22 to-[#FFA24C]/10 blur-3xl opacity-85" />
        <div className="pointer-events-none absolute top-0 right-10 w-72 h-16 bg-[#FF6A00]/12 blur-2xl" />

        <div className="h-16 sm:h-20 max-w-[1360px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-6 relative z-10">
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Mobile Menu / Category Drawer Trigger */}
            <button
              onClick={() => setIsMobileCategoryDrawerOpen(true)}
              aria-label="Open mobile category drawer"
              data-testid="mobile-category-drawer-trigger"
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-full bg-white hover:bg-[#FFF0E4] border border-[#FF6A00]/25 text-[#171717] hover:text-[#FF6A00] transition-colors shadow-2xs active:scale-95 cursor-pointer flex-shrink-0"
              title="Departments & Categories"
            >
              <Menu className="w-5 h-5 text-[#171717]" />
            </button>

            {/* Brand Logo Lockup (Crisp Vector SVG with Zero Gray Compression Artifacts) */}
            <Link href="/" className="flex-shrink-0">
              <PartslyLogo />
            </Link>
          </div>

          {/* Seamless Integrated Liquid-Glass Search Capsule with Live Autocomplete */}
          <div className="flex-1 max-w-lg lg:max-w-xl hidden md:block relative z-50">
            <SearchAutocomplete initialCategory={searchCategory} />
          </div>

          {/* Right Action Controls: Uniform Height & Capsule Geometry */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            {/* Rex AI Pill Button with Cute Mascot (AI Parts Assistant) */}
            <button
              onClick={() => openRex()}
              aria-label="Rex AI: Parts & BOM Hardware Assistant"
              className="flex items-center gap-1.5 sm:gap-2 h-9 sm:h-11 px-2.5 sm:px-3 rounded-full bg-gradient-to-r from-[#FFF0E4] via-white to-[#FFF7F0] border border-[#FF6A00]/30 hover:border-[#FF6A00] text-[#171717] hover:text-[#FF6A00] font-heading font-extrabold text-xs transition-all shadow-2xs hover:shadow-[0_4px_16px_rgba(255,106,0,0.2)] cursor-pointer group"
              title="Rex AI: Parts & BOM Hardware Assistant (Ctrl+J)"
            >
              <CuteRexMascot mood="waving" size="sm" />
              <div className="flex flex-col text-left leading-tight hidden sm:flex">
                <span className="text-xs font-black font-heading text-[#171717] group-hover:text-[#FF6A00] transition-colors">
                  Rex AI
                </span>
                <span className="text-[9px] font-heading font-bold text-[#FF6A00] hidden lg:inline -mt-0.5">
                  Parts Assistant
                </span>
              </div>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse ml-0.5" />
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

      {/* Docked Mobile Bottom Navigation Bar (100% Solid Opaque Background to Prevent Orange Bleed) */}
      {pathname !== "/cart" && (
        <nav
          aria-label="Mobile navigation bar"
          className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-[#171717]/10 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] px-1 pt-1 pb-[max(0.6rem,env(safe-area-inset-bottom))] flex items-center justify-around select-none"
        >
          <Link
            href="/"
            aria-label="Home page"
            className={`flex flex-col items-center justify-center min-w-[54px] min-h-[48px] py-1 px-2 rounded-xl transition-all ${
              pathname === "/"
                ? "text-[#CC4E00] font-heading font-black"
                : "text-[#525252] hover:text-[#CC4E00] font-heading font-bold"
            }`}
          >
            <Home className="w-5 h-5 leading-none" />
            <span className="text-[10px] mt-0.5 tracking-tight">Home</span>
          </Link>

          <Link
            href="/catalog"
            aria-label="Components catalog"
            className={`flex flex-col items-center justify-center min-w-[54px] min-h-[48px] py-1 px-2 rounded-xl transition-all ${
              pathname.startsWith("/catalog") && !pathname.includes("wishlist")
                ? "text-[#CC4E00] font-heading font-black"
                : "text-[#525252] hover:text-[#CC4E00] font-heading font-bold"
            }`}
          >
            <LayoutGrid className="w-5 h-5 leading-none" />
            <span className="text-[10px] mt-0.5 tracking-tight">Catalog</span>
          </Link>

          <button
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search components"
            className="flex flex-col items-center justify-center min-w-[54px] min-h-[48px] py-1 px-2 rounded-xl text-[#525252] hover:text-[#CC4E00] transition-all cursor-pointer font-heading font-bold"
          >
            <Search className="w-5 h-5 leading-none" />
            <span className="text-[10px] mt-0.5 tracking-tight">Search</span>
          </button>

          <Link
            href="/catalog?wishlist=true"
            aria-label="Saved components"
            className={`flex flex-col items-center justify-center min-w-[54px] min-h-[48px] py-1 px-2 rounded-xl transition-all relative ${
              pathname.includes("wishlist")
                ? "text-[#CC4E00] font-heading font-black"
                : "text-[#525252] hover:text-[#CC4E00] font-heading font-bold"
            }`}
          >
            <Heart className="w-5 h-5 leading-none" />
            {wishlist.length > 0 && (
              <span
                key={wishlist.length}
                className="absolute top-1 right-2 w-4 h-4 bg-[#FF6A00] text-white text-[9px] font-black rounded-full flex items-center justify-center animate-badge-bump"
              >
                {wishlist.length}
              </span>
            )}
            <span className="text-[10px] mt-0.5 tracking-tight">Saved</span>
          </Link>

          <button
            onClick={() => setIsCartOpen(true)}
            aria-label={`Shopping cart with ${totalCartCount} items`}
            className="flex flex-col items-center justify-center min-w-[54px] min-h-[48px] py-1 px-2 rounded-xl text-[#525252] hover:text-[#CC4E00] relative transition-all cursor-pointer font-heading font-bold"
          >
            <ShoppingCart className="w-5 h-5 leading-none" />
            {totalCartCount > 0 && (
              <span
                key={totalCartCount}
                className="absolute top-1 right-2 w-4 h-4 bg-[#FF6A00] text-white text-[9px] font-black rounded-full flex items-center justify-center animate-cart-bump"
              >
                {totalCartCount}
              </span>
            )}
            <span className="text-[10px] mt-0.5 tracking-tight">Cart</span>
          </button>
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
