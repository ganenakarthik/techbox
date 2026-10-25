"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  Sparkles,
  Zap,
  Home,
  Grid,
  Layers,
  Bot,
  Menu,
  X,
  LogOut,
  ShieldAlert,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { SearchModal } from "@/components/SearchModal";
import { AuthModal } from "@/components/AuthModal";
import { RexAssistantModal } from "@/components/RexAssistantModal";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { cart, wishlist, setIsCartOpen } = useCart();
  const { user, isAdmin, openAuthModal, logout } = useAuth();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isRexOpen, setIsRexOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDevBypass, setIsDevBypass] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (typeof document !== "undefined") {
      setIsDevBypass(document.cookie.includes("partsly_dev_bypass=true"));
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Keyboard shortcut Ctrl+K / Cmd+K to open search
  useEffect(() => {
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

  const navLinks = [
    { href: "/catalog", label: "Shop" },
    { href: "/projects", label: "Projects" },
    { href: "/sourcing", label: "Resources" },
    { href: "/account", label: "Community" },
  ];

  const isHome = pathname === "/";

  return (
    <>
      {/* Developer Preview Banner for Owner */}
      {isDevBypass && (
        <div className="bg-amber-400 text-neutral-900 py-1 px-4 text-xs font-semibold border-b border-amber-500 z-50 relative">
          <div className="wrap flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-900 animate-pulse" />
              <span>Dev Preview Gate Active &mdash; Public traffic directed to Maintenance</span>
            </span>
            <a
              href="/api/bypass?logout=true"
              className="rounded-md bg-neutral-900 px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-neutral-800 transition-colors"
            >
              Test Public Maintenance Mode &rarr;
            </a>
          </div>
        </div>
      )}

      {/* Main Desktop & Tablet Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          isHome && !isScrolled
            ? "bg-[#08090B]/95 border-b border-white/10 text-white backdrop-blur-md"
            : "bg-white/95 border-b border-[#E7E9ED] text-[#101010] shadow-sm backdrop-blur-md"
        }`}
      >
        <div className="wrap flex items-center justify-between gap-4 h-16 sm:h-[72px]">
          {/* Left: Brand Logo & Navigation Links */}
          <div className="flex items-center gap-8 shrink-0">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#FF6A00] text-white shadow-md shadow-[#FF6A00]/25 group-hover:scale-105 transition-transform">
                <Zap className="w-5 h-5 fill-white stroke-white" />
              </div>
              <span
                className={`text-xl font-black tracking-tight ${
                  isHome && !isScrolled ? "text-white" : "text-[#101010]"
                }`}
              >
                Partsly
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href === "/catalog" && pathname.startsWith("/product"));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative text-xs sm:text-sm font-bold transition-colors py-1 ${
                      isHome && !isScrolled
                        ? isActive
                          ? "text-white"
                          : "text-neutral-400 hover:text-white"
                        : isActive
                        ? "text-[#FF6A00]"
                        : "text-neutral-600 hover:text-[#101010]"
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Center-Right Search Pill */}
          <div className="flex-1 max-w-md hidden sm:block">
            <button
              onClick={() => setIsSearchOpen(true)}
              className={`w-full flex items-center justify-between px-4 py-2 rounded-full text-xs transition-all border ${
                isHome && !isScrolled
                  ? "bg-white/5 border-white/10 text-neutral-400 hover:border-white/20 hover:bg-white/10"
                  : "bg-[#F5F6F8] border-[#E7E9ED] text-neutral-500 hover:border-[#FF6A00]/40 hover:bg-white shadow-inner"
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Search className="w-4 h-4 shrink-0 text-neutral-400" />
                <span className="truncate">Search for components, boards, sensors...</span>
              </span>
              <kbd
                className={`hidden md:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                  isHome && !isScrolled
                    ? "bg-white/10 border-white/15 text-neutral-300"
                    : "bg-white border-neutral-300 text-neutral-500 shadow-sm"
                }`}
              >
                Ctrl K
              </kbd>
            </button>
          </div>

          {/* Right Action Icons: Rex AI, Wishlist, Cart, Profile */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Mobile Search Button */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className={`sm:hidden p-2 rounded-xl transition-colors ${
                isHome && !isScrolled
                  ? "text-neutral-300 hover:text-white hover:bg-white/10"
                  : "text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100"
              }`}
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Rex AI Assistant Trigger */}
            <button
              onClick={() => setIsRexOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#FF6A00]/15 to-[#FF852E]/15 border border-[#FF6A00]/30 hover:border-[#FF6A00] transition-all group"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF6A00] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF6A00]" />
              </span>
              <span className="text-xs font-bold text-[#FF6A00] group-hover:text-[#E55F00] transition-colors">
                Rex
              </span>
            </button>

            {/* Wishlist Link */}
            <Link
              href="/catalog?wishlist=true"
              className={`relative p-2 rounded-xl transition-colors hidden md:flex ${
                isHome && !isScrolled
                  ? "text-neutral-300 hover:text-white hover:bg-white/10"
                  : "text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100"
              }`}
              title="Saved components"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FF6A00]" />
              )}
            </Link>

            {/* Cart Button with Count Badge */}
            <button
              onClick={() => setIsCartOpen(true)}
              className={`relative flex items-center justify-center p-2 rounded-xl transition-colors ${
                isHome && !isScrolled
                  ? "text-neutral-300 hover:text-white hover:bg-white/10"
                  : "text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100"
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-[#FF6A00] text-white text-[10px] font-black shadow-md">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Account Profile / Login Button */}
            {user ? (
              <div className="relative group">
                <button
                  onClick={() => router.push("/account")}
                  className="flex items-center gap-2 p-1.5 rounded-full hover:ring-2 hover:ring-[#FF6A00]/50 transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-[#FF6A00] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                    {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                  </div>
                </button>
              </div>
            ) : (
              <button
                onClick={() => openAuthModal("login")}
                className={`p-2 rounded-xl transition-colors ${
                  isHome && !isScrolled
                    ? "text-neutral-300 hover:text-white hover:bg-white/10"
                    : "text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100"
                }`}
              >
                <User className="w-5 h-5" />
              </button>
            )}

            {/* Admin Dashboard shortcut if admin */}
            {isAdmin && (
              <Link
                href="/admin"
                className="hidden lg:flex items-center gap-1 rounded-full bg-red-500/10 border border-red-500/20 px-2.5 py-1 text-[11px] font-bold text-red-500 hover:bg-red-500 hover:text-white transition-colors"
              >
                Admin
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Fixed Navigation Bar (Matches Reference Image) */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 border-t border-[#E7E9ED] shadow-lg backdrop-blur-md px-2 py-1.5 flex items-center justify-around safe-bottom">
        <Link
          href="/"
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-colors ${
            pathname === "/" ? "text-[#FF6A00]" : "text-neutral-500"
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-bold">Home</span>
        </Link>

        <Link
          href="/catalog"
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-colors ${
            pathname.startsWith("/catalog") ? "text-[#FF6A00]" : "text-neutral-500"
          }`}
        >
          <Grid className="w-5 h-5" />
          <span className="text-[10px] font-bold">Categories</span>
        </Link>

        <Link
          href="/projects"
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-colors ${
            pathname.startsWith("/projects") ? "text-[#FF6A00]" : "text-neutral-500"
          }`}
        >
          <Layers className="w-5 h-5" />
          <span className="text-[10px] font-bold">Projects</span>
        </Link>

        <button
          onClick={() => setIsRexOpen(true)}
          className="flex flex-col items-center gap-1 py-1 px-3 rounded-xl text-[#FF6A00]"
        >
          <div className="relative">
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#FF6A00] to-[#FFA149] flex items-center justify-center text-white text-[11px] font-bold shadow-sm">
              R
            </div>
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#FF6A00] ring-2 ring-white animate-pulse" />
          </div>
          <span className="text-[10px] font-bold">Rex</span>
        </button>

        <button
          onClick={() => setIsCartOpen(true)}
          className="flex flex-col items-center gap-1 py-1 px-3 rounded-xl text-neutral-500 relative"
        >
          <ShoppingCart className="w-5 h-5" />
          {totalCartCount > 0 && (
            <span className="absolute top-0 right-2 w-4 h-4 rounded-full bg-[#FF6A00] text-white text-[9px] font-bold flex items-center justify-center">
              {totalCartCount}
            </span>
          )}
          <span className="text-[10px] font-bold">Cart</span>
        </button>
      </nav>

      {/* Global Modals */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={(p) => router.push(`/product/${p.id}`)}
      />
      <AuthModal />
      <RexAssistantModal isOpen={isRexOpen} onClose={() => setIsRexOpen(false)} />
    </>
  );
};
