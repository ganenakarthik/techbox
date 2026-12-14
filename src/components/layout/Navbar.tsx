"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
  Shield,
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

interface HardwareTab {
  label: string;
  href: string;
  icon: string;
  queryCat?: string;
  querySearch?: string;
}

const HARDWARE_TABS: HardwareTab[] = [
  { label: "Raspberry Pi", href: "/catalog?search=Raspberry+Pi", icon: "developer_board", querySearch: "Raspberry Pi" },
  { label: "Arduino", href: "/catalog?search=Arduino", icon: "developer_board", querySearch: "Arduino" },
  { label: "ESP32", href: "/catalog?search=ESP32", icon: "memory", querySearch: "ESP32" },
  { label: "Dev Boards", href: "/catalog?category=Development+Boards", icon: "developer_board", queryCat: "Development Boards" },
  { label: "Sensors & IoT", href: "/catalog?category=Sensors", icon: "sensors", queryCat: "Sensors" },
  { label: "Motors", href: "/catalog?category=Motors", icon: "precision_manufacturing", queryCat: "Motors" },
  { label: "Drones", href: "/catalog?search=drone", icon: "rocket_launch", querySearch: "drone" },
  { label: "Power", href: "/catalog?category=Power", icon: "bolt", queryCat: "Power" },
  { label: "Displays", href: "/catalog?category=Displays", icon: "tv", queryCat: "Displays" },
];

function isHardwareTabActive(
  tab: HardwareTab,
  pathname: string,
  categoryParam: string | null,
  searchParam: string | null
): boolean {
  if (pathname !== "/catalog") {
    return pathname.startsWith(tab.href);
  }
  const normalizedCat = (categoryParam || "").trim().toLowerCase();
  const normalizedSearch = (searchParam || "").trim().toLowerCase();

  if (tab.querySearch) {
    return (
      (!normalizedCat || normalizedCat === "all categories") &&
      normalizedSearch === tab.querySearch.toLowerCase()
    );
  }
  if (tab.queryCat) {
    return !normalizedSearch && normalizedCat === tab.queryCat.toLowerCase();
  }
  return false;
}

function DesktopCategoryTabs({
  pathname,
  onOpenCart,
}: {
  pathname: string;
  onOpenCart: () => void;
}) {
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const [clientSearch, setClientSearch] = useState(searchParamsString);

  useEffect(() => {
    setClientSearch(searchParamsString);
  }, [searchParamsString]);

  useEffect(() => {
    const syncFromWindow = () => {
      if (typeof window !== "undefined") {
        setClientSearch(window.location.search.replace(/^\?/, ""));
      }
    };
    window.addEventListener("popstate", syncFromWindow);
    window.addEventListener("partsly:urlchange", syncFromWindow);
    return () => {
      window.removeEventListener("popstate", syncFromWindow);
      window.removeEventListener("partsly:urlchange", syncFromWindow);
    };
  }, []);

  const params = new URLSearchParams(clientSearch);
  const activeCategoryParam = params.get("category");
  const activeSearchParam =
    params.get("search") ?? params.get("q") ?? params.get("query");

  useEffect(() => {
    if (params.get("cart") === "open") {
      onOpenCart();
    }
  }, [clientSearch]);

  return (
    <div className="flex-1 flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 whitespace-nowrap min-w-0">
      {HARDWARE_TABS.map((tab) => {
        const isActive = isHardwareTabActive(
          tab,
          pathname,
          activeCategoryParam,
          activeSearchParam
        );
        const TabIcon = TAB_ICONS[tab.icon] || Cpu;

        return (
          <Link
            key={tab.label}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={`rounded-full px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-heading transition-all flex items-center gap-1 sm:gap-1.5 flex-shrink-0 cursor-pointer ${
              isActive
                ? "bg-[#FF6A00] text-white font-extrabold border border-[#FF6A00] shadow-[0_2px_12px_rgba(255,106,0,0.4)]"
                : "text-[#525252] hover:text-[#171717] hover:bg-[#F8F9FA] border border-transparent hover:border-[#171717]/8 font-semibold"
            }`}
          >
            <TabIcon
              className={`w-3 sm:w-3.5 h-3 sm:h-3.5 shrink-0 ${
                isActive ? "text-white" : "text-[#94A3B8]"
              }`}
            />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { cart, wishlist, isCartOpen, setIsCartOpen } = useCart();
  const { user, openAuthModal } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchCategory, setSearchCategory] = useState("all");
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [isMobileCategoryDrawerOpen, setIsMobileCategoryDrawerOpen] = useState(false);
  const [isDevBypass, setIsDevBypass] = useState(false);

  // Active slot for mobile floating liquid glass dock:
  // 0: Home, 1: Catalog, 2: Labs (PCB & 3D Print), 3: Profile
  // (Cart is a separate detached circular floating glass button beside the nav)
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [prevSlot, setPrevSlot] = useState<number>(0);
  const [isWaterFlowing, setIsWaterFlowing] = useState<boolean>(false);
  const [waterDirection, setWaterDirection] = useState<"right" | "left" | "none">("none");
  const [waterRippleKey, setWaterRippleKey] = useState<number>(0);

  const triggerWaterFlow = (fromSlot: number, toSlot: number) => {
    if (fromSlot !== toSlot) {
      setPrevSlot(fromSlot);
      setWaterDirection(toSlot > fromSlot ? "right" : "left");
      setIsWaterFlowing(true);
      setWaterRippleKey((k) => k + 1);

      const waterTimer = setTimeout(() => setIsWaterFlowing(false), 350);
      return () => {
        clearTimeout(waterTimer);
      };
    }
  };

  useEffect(() => {
    let newSlot = activeSlot;
    if (pathname === "/") {
      newSlot = 0;
    } else if (pathname.startsWith("/catalog")) {
      newSlot = 1;
    } else if (pathname.startsWith("/pcb") || pathname.startsWith("/3d-printing") || pathname.startsWith("/build") || pathname.startsWith("/sourcing")) {
      newSlot = 2;
    } else if (pathname.startsWith("/account") || pathname === "/login" || pathname === "/orders") {
      newSlot = 3;
    }

    if (newSlot !== activeSlot) {
      triggerWaterFlow(activeSlot, newSlot);
      setActiveSlot(newSlot);
    }
  }, [pathname]);

  const handleSlotSelect = (index: number) => {
    if (index === activeSlot) return;
    triggerWaterFlow(activeSlot, index);
    setActiveSlot(index);

    if (index === 0) {
      setIsSearchOpen(false);
      if (pathname !== "/") router.push("/");
    } else if (index === 1) {
      setIsSearchOpen(false);
      if (!pathname.startsWith("/catalog")) router.push("/catalog");
    } else if (index === 2) {
      setIsSearchOpen(false);
      if (!pathname.startsWith("/pcb")) router.push("/pcb");
    } else if (index === 3) {
      setIsSearchOpen(false);
      router.push(user ? "/account" : "/login");
    }
  };

  useEffect(() => {
    if (typeof document !== "undefined") {
      setIsDevBypass(document.cookie.includes("partsly_dev_bypass=true"));
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [pathname]);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (pathname === "/maintenance") {
    return null;
  }

  return (
    <>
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

            {/* Staff Admin Portal Pill */}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="hidden xl:flex items-center gap-1.5 h-11 px-3.5 rounded-full bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-heading font-extrabold transition-all cursor-pointer shadow-2xs"
                title="Executive Control Panel"
              >
                <Shield className="w-3.5 h-3.5 text-red-600" />
                <span>Admin</span>
              </Link>
            )}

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

            {/* User Account / Profile Pill (Desktop only — on mobile, accessible in bottom floating dock) */}
            {user ? (
              <Link
                href="/account"
                className="hidden md:flex group items-center gap-1.5 sm:gap-2 h-9 sm:h-11 px-1.5 sm:px-2.5 rounded-full bg-white hover:bg-[#FFF0E4] border border-[#FF6A00]/25 hover:border-[#FF6A00]/50 transition-all cursor-pointer shadow-2xs"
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
                className="hidden md:flex items-center gap-1 sm:gap-1.5 h-9 sm:h-11 px-2.5 sm:px-4 rounded-full border border-[#FF6A00]/30 text-xs font-heading font-bold text-[#171717] hover:border-[#FF6A00] hover:text-[#FF6A00] hover:bg-[#FFF0E4] transition-all cursor-pointer shadow-2xs"
              >
                <User className="w-4 h-4 text-[#171717]" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {/* Wishlist Pill (Hidden on narrow desktop to give Search & Cart breathing room; accessible in mobile dock & 2xl displays) */}
            <Link
              href="/catalog?wishlist=true"
              className="hidden 2xl:flex relative h-11 w-11 rounded-full items-center justify-center text-[#525252] hover:text-[#FF6A00] hover:bg-[#FFF0E4] border border-[#FF6A00]/20 transition-all cursor-pointer shadow-2xs bg-white group"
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

            {/* Cart Capsule Pill (Desktop only — on mobile, accessible in bottom floating dock with instant count badge) */}
            <button
              onClick={() => setIsCartOpen(true)}
              aria-label={`Shopping Cart with ${totalCartCount} items`}
              className="hidden md:flex items-center gap-1.5 sm:gap-2 h-9 sm:h-11 bg-[#FF6A00] hover:bg-[#E65F00] text-white px-3.5 sm:px-5 rounded-full font-heading text-xs sm:text-sm font-extrabold transition-all shadow-xs hover:shadow active:scale-95 cursor-pointer"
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
                          { label: "Motors, Drones & ESCs", href: "/catalog?category=Motors", desc: "Steppers, Servos, BLDC", icon: "precision_manufacturing" },
                          { label: "OLED & LCD Displays", href: "/catalog?category=Displays", desc: "0.96 I2C, 1602, TFT", icon: "tv" },
                          { label: "Power, BMS & Relays", href: "/catalog?category=Power", desc: "LiPo, Boost, Regulators", icon: "bolt" },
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
                          { label: "Custom PCB Fab", href: "/pcb", desc: "Gerber DRC & instant fabrication", icon: "layers", badge: "Instant" },
                          { label: "3D Print Lab", href: "/3d-printing", desc: "STL volume & precision resin", icon: "view_in_ar", badge: "Rapid 3D" },
                          { label: "BOM Sourcing RFQ", href: "/sourcing", desc: "Volume Excel/CSV discount", icon: "assignment", badge: "Bulk" },
                          { label: "Project Recipes", href: "/projects", desc: "Pinouts & circuit guides", icon: "auto_awesome", badge: "Guides" },
                        ].map((lab) => {
                          const IconComp = TAB_ICONS[lab.icon] || Cpu;
                          return (
                            <Link
                              key={lab.label}
                              href={lab.href}
                              onClick={() => {
                                setIsCategoryMenuOpen(false);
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
                                  <span className="px-1.5 py-0.5 rounded-full bg-[#FFF0E4] border border-[#FF6A00]/25 text-[8px] font-heading font-extrabold text-[#FF6A00] whitespace-nowrap shrink-0">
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
                        <span>100% Genuine Components &bull; GST Invoicing</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Middle: Hardware Component Categories Rail with Gradient Edge Mask */}
            <Suspense
              fallback={
                <div className="flex-1 flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 whitespace-nowrap min-w-0">
                  {HARDWARE_TABS.map((tab) => {
                    const TabIcon = TAB_ICONS[tab.icon] || Cpu;
                    return (
                      <Link
                        key={tab.label}
                        href={tab.href}
                        className="rounded-full px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-heading transition-all flex items-center gap-1 sm:gap-1.5 flex-shrink-0 cursor-pointer text-[#525252] hover:text-[#171717] hover:bg-[#F8F9FA] border border-transparent hover:border-[#171717]/8 font-semibold"
                      >
                        <TabIcon className="w-3 sm:w-3.5 h-3 sm:h-3.5 shrink-0 text-[#94A3B8]" />
                        <span>{tab.label}</span>
                      </Link>
                    );
                  })}
                </div>
              }
            >
              <DesktopCategoryTabs
                pathname={pathname}
                onOpenCart={() => setIsCartOpen(true)}
              />
            </Suspense>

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

      {/* Clean Minimalist Floating Glass Dock: Main Pill + Separate Circular Cart Button (as per ref) */}
      {pathname !== "/cart" && (
        <div className="md:hidden fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] inset-x-0 mx-auto w-fit max-w-[calc(100vw-24px)] z-50 flex items-center justify-center gap-2.5 select-none pointer-events-auto">
          {/* 1. Main Navigation Liquid Glass Pill (4 Slots: Home, Catalog, Labs, Profile) */}
          <nav
            aria-label="Mobile navigation bar"
            className="relative h-[56px] w-[260px] real-liquid-glass rounded-full p-1.5 flex items-center"
          >
            {/* Unified Inner Coordinate Track (Guarantees 100% pixel symmetry and 0px drift) */}
            <div className="relative w-full h-full flex items-center">
              {/* Fluid Water Stream Meniscus */}
              {isWaterFlowing && prevSlot !== activeSlot && (
                <div
                  key={`stream-${prevSlot}-${activeSlot}-${waterRippleKey}`}
                  className="absolute top-[4px] h-[36px] pointer-events-none z-0 animate-liquid-stream"
                  style={{
                    left: `${Math.min(prevSlot, activeSlot) * 25 + 2}%`,
                    width: `${(Math.abs(activeSlot - prevSlot) + 1) * 25 - 4}%`,
                  }}
                >
                  <div className="w-full h-full rounded-full bg-gradient-to-r from-white/40 via-[#FF6B35]/20 to-white/40 border border-white/60 shadow-[0_4px_16px_rgba(255,107,53,0.12)]" />
                </div>
              )}

              {/* Concentric Water Droplet Ripple Rings on Arrival */}
              {isWaterFlowing && (
                <div
                  key={`ripple-${waterRippleKey}`}
                  className="absolute top-1/2 -translate-y-1/2 pointer-events-none z-0"
                  style={{
                    left: `${activeSlot * 25 + 12.5}%`,
                  }}
                >
                  <span className="absolute w-[44px] h-[44px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-[#FF6B35]/35 animate-water-ripple-1 pointer-events-none" />
                  <span className="absolute w-[58px] h-[58px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70 animate-water-ripple-2 pointer-events-none" />
                </div>
              )}

              {/* Dynamic Sliding Elevated Liquid Glass Droplet Lens */}
              <div
                className="absolute top-0 bottom-0 left-0 w-1/4 pointer-events-none z-0 transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-center"
                style={{ transform: `translateX(${activeSlot * 100}%)` }}
              >
                <div className="relative w-[48px] h-[40px] rounded-full real-liquid-glass-lens overflow-hidden transition-all">
                  {/* Internal Caustic Water Wave Refraction sweep */}
                  {isWaterFlowing && (
                    <div
                      key={`caustic-${waterRippleKey}`}
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent pointer-events-none animate-water-caustic"
                    />
                  )}

                  {/* Surface specular reflection glint */}
                  <div className="absolute top-1 inset-x-2.5 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-white to-transparent pointer-events-none shadow-[0_1px_2px_rgba(255,255,255,1)]" />
                  <div className="absolute top-1.5 left-2.5 w-1.5 h-1.5 rounded-full bg-white/90 blur-[0.3px] pointer-events-none" />

                  {/* Gentle warm bottom caustic reflection */}
                  <div className="absolute bottom-1 inset-x-2.5 h-[1px] rounded-full bg-gradient-to-r from-transparent via-[#FF6B35]/30 to-transparent pointer-events-none" />
                </div>
              </div>

              {/* Slot 0: Home (No label, active in orange #FF6B35) */}
              <button
                onClick={() => handleSlotSelect(0)}
                aria-label="Home"
                className="relative z-10 w-1/4 h-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform duration-150"
              >
                <Home
                  className={`transition-all duration-200 ${
                    activeSlot === 0
                      ? "w-[21px] h-[21px] text-[#FF6B35] stroke-[2.3] scale-105 drop-shadow-[0_2px_8px_rgba(255,107,53,0.3)]"
                      : "w-[21px] h-[21px] text-neutral-500 hover:text-neutral-800 stroke-[1.9]"
                  }`}
                />
              </button>

              {/* Slot 1: Catalog */}
              <button
                onClick={() => handleSlotSelect(1)}
                aria-label="Catalog"
                className="relative z-10 w-1/4 h-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform duration-150"
              >
                <LayoutGrid
                  className={`transition-all duration-200 ${
                    activeSlot === 1
                      ? "w-[21px] h-[21px] text-[#FF6B35] stroke-[2.3] scale-105 drop-shadow-[0_2px_8px_rgba(255,107,53,0.3)]"
                      : "w-[21px] h-[21px] text-neutral-500 hover:text-neutral-800 stroke-[1.9]"
                  }`}
                />
              </button>

              {/* Slot 2: Labs */}
              <button
                onClick={() => handleSlotSelect(2)}
                aria-label="Rapid Prototyping Labs (PCB & 3D Printing)"
                className="relative z-10 w-1/4 h-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform duration-150"
              >
                <Layers
                  className={`transition-all duration-200 ${
                    activeSlot === 2
                      ? "w-[21px] h-[21px] text-[#FF6B35] stroke-[2.3] scale-105 drop-shadow-[0_2px_8px_rgba(255,107,53,0.3)]"
                      : "w-[21px] h-[21px] text-neutral-500 hover:text-neutral-800 stroke-[1.9]"
                  }`}
                />
              </button>

              {/* Slot 3: Profile */}
              <button
                onClick={() => handleSlotSelect(3)}
                aria-label="Profile and account"
                className="relative z-10 w-1/4 h-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform duration-150"
              >
                <div
                  className={`w-[25px] h-[25px] rounded-full overflow-hidden flex-shrink-0 transition-all duration-200 ${
                    activeSlot === 3
                      ? "ring-2 ring-[#FF6B35] shadow-[0_2px_8px_rgba(255,107,53,0.35)] scale-105"
                      : "ring-1.5 ring-neutral-300 hover:ring-neutral-400"
                  }`}
                >
                  <img
                    src={user?.avatar || "/avatars/avatar-maker-default.jpg"}
                    alt={user?.name || "Profile"}
                    className="w-full h-full object-cover block"
                    width={25}
                    height={25}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </button>
            </div>
          </nav>

          {/* 2. Separate Floating Glass Cart Button (as per ref image) */}
          <button
            onClick={() => setIsCartOpen(true)}
            data-testid="mobile-dock-cart-btn"
            aria-label={`Shopping cart with ${totalCartCount} items`}
            className={`relative w-[56px] h-[56px] rounded-full real-liquid-glass flex items-center justify-center active:scale-92 transition-all cursor-pointer ${
              isCartOpen
                ? "border-[#FF6B35]/50 shadow-[0_16px_36px_-6px_rgba(255,107,53,0.22),inset_0_1.5px_1px_rgba(255,255,255,1)]"
                : "hover:border-[#FF6B35]/30"
            }`}
          >
            <ShoppingCart
              className={`w-[21px] h-[21px] transition-all duration-200 ${
                isCartOpen || totalCartCount > 0
                  ? "text-[#FF6B35] stroke-[2.3] drop-shadow-[0_2px_8px_rgba(255,107,53,0.3)]"
                  : "text-neutral-500 hover:text-neutral-800 stroke-[1.9]"
              }`}
            />
            {totalCartCount > 0 && (
              <span
                key={totalCartCount}
                className="absolute -top-1 -right-1 min-w-[20px] h-[20px] bg-[#EF4444] text-white text-[10px] font-black rounded-full flex items-center justify-center px-1 shadow-[0_2px_8px_rgba(239,68,68,0.5)] ring-2 ring-white/95 animate-cart-bump"
              >
                {totalCartCount > 99 ? "99+" : totalCartCount}
              </span>
            )}
          </button>
        </div>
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
