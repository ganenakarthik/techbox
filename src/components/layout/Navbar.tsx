"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { SearchModal } from "@/components/SearchModal";
import { AuthModal } from "@/components/AuthModal";
import { TopUtilityBar } from "./TopUtilityBar";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { cart, wishlist, setIsCartOpen } = useCart();
  const { user, openAuthModal } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchCategory, setSearchCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [isDevBypass, setIsDevBypass] = useState(false);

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
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (pathname === "/maintenance") {
    return null;
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/catalog?q=${encodeURIComponent(searchQuery.trim())}&cat=${searchCategory}`);
    } else {
      setIsSearchOpen(true);
    }
  };

  return (
    <>
      {isDevBypass && (
        <div className="bg-amber-400 text-neutral-900 py-1 px-4 text-xs font-semibold border-b border-amber-500 z-50 relative">
          <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-900 animate-pulse" />
              <span>Dev Preview Active &mdash; Public traffic directed to Maintenance Gate</span>
            </span>
            <a
              href="/api/bypass?logout=true"
              className="rounded-md bg-neutral-900 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-neutral-800 transition-colors"
            >
              Test Public Maintenance Mode &rarr;
            </a>
          </div>
        </div>
      )}

      {/* Top Location & Delivery Utility Ribbon */}
      <TopUtilityBar />

      {/* Main Commercial Marketplace Header */}
      <header className="sticky top-0 left-0 right-0 w-full z-40 bg-[#08090b]/95 backdrop-blur-md border-b border-white/[0.08] text-white">
        <div className="h-18 sm:h-20 max-w-[1360px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-6">
          {/* Brand Logo Lockup */}
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-[#ff6a00] text-white flex items-center justify-center shadow-[0_0_20px_rgba(255,106,0,0.4)] group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-2xl font-bold">bolt</span>
            </div>
            <div className="flex flex-col">
              <span className="font-['Space_Grotesk'] text-xl font-bold tracking-tight uppercase text-white leading-none">
                PARTSLY
              </span>
              <span className="text-[9px] font-['Space_Grotesk'] tracking-widest text-[#ff6a00] uppercase font-bold mt-0.5">
                SILICON LABS
              </span>
            </div>
          </Link>

          {/* Amazon / Flipkart Style Integrated Search Bar */}
          <div className="flex-1 max-w-2xl hidden md:block">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center bg-[#16181d] rounded-xl border border-white/10 hover:border-white/20 focus-within:border-[#ff6a00] transition-all overflow-hidden shadow-inner">
              {/* Category Dropdown inside Search Input */}
              <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="bg-[#1f2229] text-xs text-[#d5daea] font-['Space_Grotesk'] px-3 py-2.5 border-r border-white/10 focus:outline-none cursor-pointer hover:text-white"
              >
                <option value="all">All Departments</option>
                <option value="Development Boards">Dev Boards</option>
                <option value="Sensors">Sensors</option>
                <option value="Modules">Modules</option>
                <option value="Microcontrollers">Microcontrollers</option>
                <option value="Motors">Motors &amp; Drivers</option>
                <option value="Displays">Displays</option>
                <option value="Robotics">Robotics Kits</option>
              </select>

              {/* Main Text Input */}
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  if (!searchQuery) setIsSearchOpen(true);
                }}
                placeholder="Search components, MPN, sensors, ICs (e.g. ESP32, DHT11, CP2102)..."
                className="flex-1 bg-transparent px-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none"
              />

              {/* Ctrl + K Shortcut Badge */}
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="hidden lg:flex items-center gap-0.5 bg-white/10 px-2 py-1 rounded text-[10px] font-['Space_Grotesk'] text-white/60 mr-2 select-none hover:bg-white/20 transition-colors"
              >
                <span>Ctrl</span>
                <span>+</span>
                <span>K</span>
              </button>

              {/* Search Submit Button */}
              <button
                type="submit"
                className="bg-[#ff6a00] hover:bg-[#ff7b1a] text-white px-4 py-2.5 flex items-center justify-center transition-colors shadow-sm"
                title="Search Store"
              >
                <span className="material-symbols-outlined text-lg">search</span>
              </button>
            </form>
          </div>

          {/* Right Action Icons & Badges */}
          <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
            {/* Mobile Search Button */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="md:hidden p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              title="Search"
            >
              <span className="material-symbols-outlined text-xl">search</span>
            </button>

            {/* Rex AI Studio Shortcut */}
            <Link
              href="/projects"
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/90 border border-white/10 text-xs font-['Space_Grotesk'] transition-all"
            >
              <span className="material-symbols-outlined text-[#ff6a00] text-sm animate-pulse">auto_awesome</span>
              <span>Rex AI Studio</span>
            </Link>

            {/* User Account / Profile */}
            {user ? (
              <Link
                href="/account"
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-white/10 transition-colors"
                title="Account Dashboard"
              >
                <div className="w-8 h-8 rounded-full bg-[#ff6a00] text-white font-['Space_Grotesk'] font-bold text-xs flex items-center justify-center shadow-sm">
                  {user.name?.[0]?.toUpperCase() || "M"}
                </div>
                <div className="hidden xl:flex flex-col text-left">
                  <span className="text-[10px] text-white/50 leading-none">Hello,</span>
                  <span className="text-xs font-['Space_Grotesk'] font-bold text-white truncate max-w-[90px]">
                    {user.name?.split(" ")[0]}
                  </span>
                </div>
              </Link>
            ) : (
              <button
                onClick={() => openAuthModal("login")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-['Space_Grotesk'] font-semibold text-white/90 hover:text-white hover:bg-white/10 transition-colors"
              >
                <span className="material-symbols-outlined text-lg">person</span>
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {/* Wishlist Button */}
            <Link
              href="/catalog?wishlist=true"
              className="relative p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              title="Wishlist"
            >
              <span className="material-symbols-outlined text-xl">favorite</span>
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-[#ff6a00] text-white font-['Space_Grotesk'] text-[10px] font-bold flex items-center justify-center rounded-full">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Commercial Cart Drawer CTA */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 bg-[#ff6a00] hover:bg-[#ff7b1a] text-white px-3.5 py-2 rounded-xl font-['Space_Grotesk'] text-xs font-bold transition-transform active:scale-95 shadow-[0_0_24px_-4px_rgba(255,106,0,0.45)]"
            >
              <span className="material-symbols-outlined text-lg">shopping_cart</span>
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-white text-[#161c27] px-1.5 py-0.2 rounded-full text-[11px] font-bold font-mono">
                {totalCartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Secondary Department Navigation Strip (Amazon / Flipkart Style) */}
        <div className="w-full bg-[#101216] border-t border-white/[0.06] text-xs font-['Space_Grotesk'] overflow-x-auto scrollbar-none">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-10 flex items-center gap-4 sm:gap-6 whitespace-nowrap">
            {/* All Categories Flyout */}
            <div className="relative">
              <button
                onClick={() => setIsCategoryMenuOpen(!isCategoryMenuOpen)}
                className="flex items-center gap-1.5 text-white font-bold hover:text-[#ff6a00] transition-colors py-1"
              >
                <span className="material-symbols-outlined text-base">menu</span>
                <span>All Departments</span>
              </button>

              {isCategoryMenuOpen && (
                <div
                  onMouseLeave={() => setIsCategoryMenuOpen(false)}
                  className="absolute top-8 left-0 w-64 bg-[#16181d] rounded-2xl border border-white/10 shadow-2xl p-2 z-50 flex flex-col gap-1 animate-in fade-in zoom-in-95 duration-150"
                >
                  {[
                    { label: "Development Boards", href: "/catalog?category=Development+Boards", icon: "memory" },
                    { label: "Sensors & Modules", href: "/catalog?category=Sensors", icon: "sensors" },
                    { label: "Microcontrollers", href: "/catalog?category=Microcontrollers", icon: "developer_board" },
                    { label: "Motors & Drivers", href: "/catalog?category=Motors", icon: "precision_manufacturing" },
                    { label: "OLED & LCD Displays", href: "/catalog?category=Displays", icon: "tv" },
                    { label: "Robotics & DIY Kits", href: "/catalog?category=Robotics", icon: "smart_toy" },
                    { label: "Custom PCB Fabrication", href: "/pcb", icon: "layers" },
                    { label: "3D Printing Service", href: "/3d-printing", icon: "view_in_ar" },
                  ].map((cat) => (
                    <Link
                      key={cat.label}
                      href={cat.href}
                      onClick={() => setIsCategoryMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors text-xs"
                    >
                      <span className="material-symbols-outlined text-base text-[#ff6a00]">{cat.icon}</span>
                      <span>{cat.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="h-4 w-px bg-white/10 hidden sm:block" />

            <Link href="/catalog?filter=bestsellers" className="text-white/80 hover:text-white transition-colors">
              Bestsellers
            </Link>
            <Link href="/catalog?filter=deals" className="text-white/80 hover:text-[#ff6a00] transition-colors flex items-center gap-1">
              <span className="text-[#ff6a00]">🔥</span>
              <span>Today&apos;s Deals</span>
            </Link>
            <Link href="/catalog?category=Development+Boards" className="text-white/80 hover:text-white transition-colors">
              Dev Boards
            </Link>
            <Link href="/catalog?category=Sensors" className="text-white/80 hover:text-white transition-colors">
              Sensors &amp; Modules
            </Link>
            <Link href="/catalog?category=Motors" className="text-white/80 hover:text-white transition-colors">
              Robotics
            </Link>
            <Link href="/pcb" className="text-white/80 hover:text-white transition-colors">
              PCB Fab
            </Link>
            <Link href="/3d-printing" className="text-white/80 hover:text-white transition-colors">
              3D Print
            </Link>
            <Link href="/projects" className="text-white/80 hover:text-white transition-colors">
              Rex AI Assistant
            </Link>
          </div>
        </div>
      </header>

      {/* Global Typeahead Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <AuthModal />
    </>
  );
};
