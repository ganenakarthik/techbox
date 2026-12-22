"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CartLogoIcon } from "@/components/ui/CartLogoIcon";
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
    <div className="flex-1 flex items-center justify-start xl:justify-between gap-0.5 lg:gap-0.5 xl:gap-1 overflow-x-auto xl:overflow-visible no-scrollbar scroll-smooth py-0.5 whitespace-nowrap min-w-0">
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
              className={`rounded-full px-2 lg:px-1.5 xl:px-2.5 py-1 text-[11px] xl:text-xs font-heading transition-all flex items-center gap-1 flex-shrink-0 cursor-pointer ${
              isActive
                ? "bg-[#2C2C2C] text-white font-extrabold border border-white/25 shadow-xs"
                : "text-neutral-200 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/15 font-semibold"
            }`}
          >
            <TabIcon
              className={`w-3 xl:w-3.5 h-3 xl:h-3.5 shrink-0 ${
                isActive ? "text-white" : "text-neutral-400"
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
  const { cart, isCartOpen, setIsCartOpen } = useCart();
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
      <header className="sticky top-0 left-0 right-0 w-full z-40 bg-white border-b border-neutral-200/80 transition-all overflow-visible shadow-xs">
        {/* Slim Top Announcement Bar */}
        <div
          data-testid="top-announcement-bar"
          className="w-full bg-[#171717] text-white border-b border-[#FF6A00]/30 py-1.5 select-none"
        >
          <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            {/* Left: Clickable Social Media Logos */}
            <div className="flex items-center gap-2.5 shrink-0">
              <a
                href="https://x.com/partsly_"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Partsly on X"
                title="X (@partsly_)"
                className="text-white hover:text-[#FF6A00] transition-colors flex items-center justify-center"
              >
                <svg aria-hidden="true" className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/in/partsly-in-9b26a3446"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Partsly on LinkedIn"
                title="LinkedIn (Partsly India)"
                className="text-white hover:text-[#FF6A00] transition-colors flex items-center justify-center"
              >
                <svg aria-hidden="true" className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/partsly.in"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Partsly on Instagram"
                title="Instagram (@partsly.in)"
                className="text-white hover:text-[#FF6A00] transition-colors flex items-center justify-center"
              >
                <svg aria-hidden="true" className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
            </div>

            {/* Center: Highlighted Dispatch Banner */}
            <p className="hidden md:block text-[11px] sm:text-xs font-heading font-semibold tracking-wide text-white leading-snug text-center truncate min-w-0">
              <span className="text-[#FF6A00] font-extrabold">Fast Hyderabad Dispatch</span>{" "}
              &bull; Safe &amp; Secure Delivery &bull; 100% Tested Hardware
            </p>

            {/* Right: 2 White Vertical Lines with Scrolling Launch Notice */}
            <div
              data-testid="launch-ticker"
              className="border-l-2 border-r-2 border-white px-3 h-5 overflow-hidden w-48 sm:w-56 shrink-0 leading-none flex items-center"
            >
              <span className="animate-launch-ticker whitespace-nowrap inline-block text-[10.5px] sm:text-xs font-heading font-bold tracking-wide text-white">
                <span className="text-[#FF6A00]">Official Launch</span> on Jan 1st
              </span>
            </div>
          </div>
        </div>

        <div className="h-16 sm:h-18 max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6 relative z-10">
          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Mobile Menu / Category Drawer Trigger (White & Black) */}
            <button
              onClick={() => setIsMobileCategoryDrawerOpen(true)}
              aria-label="Open mobile category drawer"
              data-testid="mobile-category-drawer-trigger"
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl bg-white hover:bg-neutral-100 border border-[#171717] text-black transition-colors active:scale-95 cursor-pointer flex-shrink-0"
              title="Departments & Categories"
            >
              <Menu className="w-5 h-5 text-black" />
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
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl bg-white hover:bg-neutral-100 border border-[#171717] text-black active:scale-95 transition-all cursor-pointer shadow-2xs"
              title="Search components"
            >
              <Search className="w-4.5 h-4.5 text-black stroke-[2.2]" />
            </button>

            {/* Staff Admin Portal Pill */}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="hidden lg:flex items-center gap-1.5 h-10 lg:h-11 px-3 lg:px-3.5 rounded-full bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-heading font-extrabold transition-all cursor-pointer shadow-2xs"
                title="Executive Control Panel"
              >
                <Shield className="w-3.5 h-3.5 text-red-600" />
                <span>Admin</span>
              </Link>
            )}

            {/* Orders Tracker Icon (Shown only for authenticated users) */}
            {user && (
              <Link
                href="/orders"
                aria-label="Orders"
                title="View & Track Your Orders"
                className="hidden lg:flex relative h-10 lg:h-11 w-10 lg:w-11 rounded-full items-center justify-center bg-white hover:bg-[#FFF0E4] border border-[#FF6A00]/20 hover:border-[#FF6A00] text-[#171717] hover:text-[#FF6A00] transition-all cursor-pointer shadow-2xs"
              >
                <Truck className="w-4 h-4" />
              </Link>
            )}

            {/* User Account / Profile Icon (Desktop only — on mobile, accessible in bottom floating dock) */}
            {user ? (
              <Link
                href="/account"
                aria-label="Account Dashboard & Orders"
                title="Account Dashboard & Orders"
                className="hidden md:flex relative h-10 lg:h-11 w-10 lg:w-11 rounded-full items-center justify-center bg-white hover:bg-[#FFF0E4] border border-[#FF6A00]/25 hover:border-[#FF6A00] text-[#171717] hover:text-[#FF6A00] transition-all cursor-pointer shadow-2xs"
              >
                <User className="w-4 h-4" />
              </Link>
            ) : (
              <button
                onClick={() => openAuthModal("login")}
                aria-label="Sign In to Partsly"
                title="Sign In to Partsly"
                className="hidden md:flex relative h-10 lg:h-11 w-10 lg:w-11 rounded-full items-center justify-center bg-white hover:bg-[#FFF0E4] border border-[#FF6A00]/30 hover:border-[#FF6A00] text-[#171717] hover:text-[#FF6A00] transition-all cursor-pointer shadow-2xs"
              >
                <User className="w-4 h-4" />
              </button>
            )}

            {/* Wishlist Icon */}
            <Link
              href="/catalog?wishlist=true"
              className="hidden md:flex relative h-10 lg:h-11 w-10 lg:w-11 rounded-full items-center justify-center text-[#171717] hover:text-[#FF6A00] hover:bg-[#FFF0E4] border border-[#FF6A00]/20 hover:border-[#FF6A00] transition-all cursor-pointer shadow-2xs bg-white group"
              title="Wishlist (Saved Components)"
              aria-label="Wishlist (Saved Components)"
            >
              <Heart className="w-4 h-4 group-hover:scale-110 transition-transform" />
            </Link>

            {/* Cart Icon Button (Desktop only — on mobile, accessible in bottom floating dock) */}
            <button
              onClick={() => setIsCartOpen(true)}
              aria-label={`Shopping Cart with ${totalCartCount} items`}
              title="Shopping Cart"
              className="hidden md:flex relative h-10 lg:h-11 w-10 lg:w-11 rounded-full items-center justify-center bg-white hover:bg-[#FFF5EC] border border-neutral-200 hover:border-[#FF6A00] transition-all shadow-xs hover:shadow active:scale-95 cursor-pointer"
            >
              <CartLogoIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Desktop Category Bar: Sleek Black & White Hardware Discovery Rail */}
        <div className="hidden md:block w-full bg-[#171717] text-white border-t border-neutral-800 border-b border-neutral-900 py-2 select-none">
          <div className="max-w-[1360px] mx-auto px-3 sm:px-5 xl:px-6 flex items-center justify-between gap-2 xl:gap-3">
            {/* 1. All Departments Capsule Trigger */}
            <div className="relative flex-shrink-0">
              <button
                onClick={() => setIsCategoryMenuOpen(!isCategoryMenuOpen)}
                aria-expanded={isCategoryMenuOpen}
                aria-label="Toggle All Departments Menu"
                className={`flex items-center gap-1.5 rounded-full px-3 xl:px-3.5 py-1.5 text-[11px] xl:text-xs font-heading font-extrabold transition-all cursor-pointer shadow-xs whitespace-nowrap ${
                  isCategoryMenuOpen
                    ? "bg-white text-[#171717] border border-white shadow-sm"
                    : "bg-white/10 hover:bg-white/20 text-white border border-white/15"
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
                  className="absolute top-11 left-0 w-[540px] max-w-[calc(100vw-2rem)] bg-white text-[#171717] rounded-3xl border border-neutral-200 shadow-[0_24px_60px_rgba(0,0,0,0.12)] p-5 z-50 animate-in fade-in zoom-in-95 duration-150"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Column 1: Boards & Silicon */}
                    <div className="space-y-2">
                      <div className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#171717] flex items-center gap-1.5 pb-1.5 border-b border-neutral-200">
                        <Cpu className="w-3.5 h-3.5 text-[#FF6A00]" />
                        <span>Boards & Silicon</span>
                      </div>
                      <div className="space-y-1">
                        {[
                          { label: "Raspberry Pi", href: "/catalog?search=Raspberry+Pi", desc: "Pi 4, 5, Zero, Pico", icon: "developer_board" },
                          { label: "Arduino", href: "/catalog?search=Arduino", desc: "Uno, Nano, Mega & Shields", icon: "developer_board" },
                          { label: "ESP32", href: "/catalog?search=ESP32", desc: "WROOM, S3, C3 & Wi-Fi", icon: "wifi" },
                          { label: "Dev Boards", href: "/catalog?category=Development+Boards", desc: "STM32, Jetson, XIAO & SBCs", icon: "developer_board" },
                          { label: "Build Studio", href: "/build", desc: "Custom PCB & 3D Prototyping", icon: "build" },
                        ].map((cat) => {
                          const IconComp = TAB_ICONS[cat.icon] || Cpu;
                          return (
                            <Link
                              key={cat.label}
                              href={cat.href}
                              onClick={() => setIsCategoryMenuOpen(false)}
                              className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-[#FF6A00] text-[#171717] hover:text-white transition-all group cursor-pointer"
                            >
                              <div className="w-7 h-7 rounded-lg bg-neutral-100 group-hover:bg-white/20 border border-neutral-200 group-hover:border-white/30 flex items-center justify-center text-[#171717] group-hover:text-white transition-colors shrink-0">
                                <IconComp className="w-3.5 h-3.5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-heading font-bold text-[#171717] group-hover:text-white truncate">
                                  {cat.label}
                                </div>
                                <div className="text-[10px] text-neutral-500 group-hover:text-white/90 truncate leading-tight">
                                  {cat.desc}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    {/* Column 2: Hardware & Parts */}
                    <div className="space-y-2">
                      <div className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#171717] flex items-center gap-1.5 pb-1.5 border-b border-neutral-200">
                        <Layers className="w-3.5 h-3.5 text-[#FF6A00]" />
                        <span>Hardware & Parts</span>
                      </div>
                      <div className="space-y-1">
                        {[
                          { label: "Sensors & IoT", href: "/catalog?category=Sensors", desc: "IMU, Gas, Temp, Optical", icon: "sensors" },
                          { label: "Motors", href: "/catalog?category=Motors", desc: "Steppers, Servos & Drivers", icon: "precision_manufacturing" },
                          { label: "Drones", href: "/catalog?search=drone", desc: "Frames, ESCs, Props & Motors", icon: "rocket_launch" },
                          { label: "Power", href: "/catalog?category=Power", desc: "LiPo, Li-Ion, BMS & Chargers", icon: "bolt" },
                          { label: "Displays", href: "/catalog?category=Displays", desc: "OLED, LCD, TFT & HMI", icon: "tv" },
                        ].map((cat) => {
                          const IconComp = TAB_ICONS[cat.icon] || Cpu;
                          return (
                            <Link
                              key={cat.label}
                              href={cat.href}
                              onClick={() => setIsCategoryMenuOpen(false)}
                              className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-[#FF6A00] text-[#171717] hover:text-white transition-all group cursor-pointer"
                            >
                              <div className="w-7 h-7 rounded-lg bg-neutral-100 group-hover:bg-white/20 border border-neutral-200 group-hover:border-white/30 flex items-center justify-center text-[#171717] group-hover:text-white transition-colors shrink-0">
                                <IconComp className="w-3.5 h-3.5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-heading font-bold text-[#171717] group-hover:text-white truncate">
                                  {cat.label}
                                </div>
                                <div className="text-[10px] text-neutral-500 group-hover:text-white/90 truncate leading-tight">
                                  {cat.desc}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Assurance Banner in Flyout */}
                  <div className="mt-4 px-3.5 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-xs font-heading font-bold text-[#171717] flex items-center justify-center gap-2 shadow-2xs">
                    <CheckCircle2 className="w-4 h-4 text-[#171717] shrink-0" />
                    <span>GST Invoicing &bull; Express Hardware Dispatch</span>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Middle: Hardware Component Categories Rail */}
            <Suspense
              fallback={
                <div className="flex-1 flex items-center justify-start xl:justify-between gap-0.5 lg:gap-0.5 xl:gap-1 overflow-x-auto xl:overflow-visible no-scrollbar scroll-smooth py-0.5 whitespace-nowrap min-w-0">
                  {HARDWARE_TABS.map((tab) => {
                    const TabIcon = TAB_ICONS[tab.icon] || Cpu;
                    return (
                      <Link
                        key={tab.label}
                        href={tab.href}
                        className="rounded-full px-2 lg:px-1.5 xl:px-2.5 py-1 text-[11px] xl:text-xs font-heading transition-all flex items-center gap-1 flex-shrink-0 cursor-pointer text-neutral-200 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/15 font-semibold"
                      >
                        <TabIcon className="w-3 xl:w-3.5 h-3 xl:h-3.5 shrink-0 text-neutral-400" />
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

            {/* 3. Right: Build Studio Shortcut (Visible on desktop displays) */}
            <div className="hidden lg:flex items-center gap-1.5 pl-2.5 xl:pl-3 border-l border-white/15 flex-shrink-0">
              <Link
                href="/build"
                aria-current={pathname === "/build" ? "page" : undefined}
                className={`flex items-center gap-1.5 px-2.5 xl:px-3 py-1 rounded-full text-[11px] xl:text-xs font-heading transition-all cursor-pointer whitespace-nowrap ${
                  pathname === "/build"
                    ? "bg-[#2C2C2C] text-white font-extrabold border border-white/25 shadow-xs"
                    : "text-neutral-200 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/15 font-semibold"
                }`}
              >
                <Cpu className="w-3.5 h-3.5 leading-none shrink-0" />
                <span>Build Studio</span>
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
                <span
                  className={`block w-[25px] h-[25px] rounded-full overflow-hidden flex-shrink-0 transition-all duration-200 ${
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
                </span>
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
      {isSearchOpen && (
        <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      )}
      <AuthModal />
      <MobileCategoryDrawer
        isOpen={isMobileCategoryDrawerOpen}
        onClose={() => setIsMobileCategoryDrawerOpen(false)}
      />
    </>
  );
};
