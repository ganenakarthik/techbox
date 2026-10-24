"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { SearchModal } from "@/components/SearchModal";
import { AuthModal } from "@/components/AuthModal";

function Mark() {
  return (
    <span className="brand-mark shrink-0" aria-hidden="true">
      <img src="/logo.png" alt="Partsly Emblem" className="h-full w-full object-contain rounded-md" />
    </span>
  );
}

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { cart, wishlist, pincode, setPincode, setIsCartOpen, grandTotal } = useCart();
  const { user, isAdmin, openAuthModal, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isPincodeModalOpen, setIsPincodeModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [tempPincode, setTempPincode] = useState(pincode);
  const [selectedSearchCategory, setSelectedSearchCategory] = useState("All");
  const [isDevBypass, setIsDevBypass] = useState(false);

  React.useEffect(() => {
    if (typeof document !== "undefined") {
      setIsDevBypass(document.cookie.includes("partsly_dev_bypass=true"));
    }
  }, []);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const subNavLinks = [
    { href: "/catalog", label: "🏬 All Hardware Catalog" },
    { href: "/catalog?category=Microcontrollers", label: "⚡ Microcontrollers" },
    { href: "/catalog?category=Sensors", label: "📡 Sensors & Modules" },
    { href: "/catalog?category=Motors", label: "⚙️ Motors & Actuators" },
    { href: "/pcb", label: "⚡ PCB Instant Quote" },
    { href: "/3d-printing", label: "🧊 3D Printing Quote" },
    { href: "/sourcing", label: "📋 BOM Sourcing" },
  ];

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempPincode.length === 6) {
      setPincode(tempPincode);
      setIsPincodeModalOpen(false);
    }
  };

  if (pathname === "/maintenance") {
    return null;
  }

  return (
    <>
      {/* 👑 Developer Preview Mode Indicator (shown only when owner has bypassed maintenance mode) */}
      {isDevBypass && (
        <div className="bg-amber-400 text-black py-1.5 px-4 text-xs font-black shadow-md border-b border-amber-500">
          <div className="wrap flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <span>👑</span>
              <span>Developer Preview Active — Public visitors are redirected to the Maintenance Page</span>
            </span>
            <a
              href="/api/bypass?logout=true"
              className="rounded bg-black px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-neutral-800 transition-colors"
            >
              Test Public Maintenance Mode →
            </a>
          </div>
        </div>
      )}

      {/* 🚀 Top Announcement & Customer Desk Bar */}
      <div className="bg-[#0f1115] border-b border-neutral-800 text-neutral-300 py-1.5 px-4 text-[11px] font-medium hidden sm:block">
        <div className="wrap flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-amber-400 font-bold">
              <span>⚡</span> <span>SAME-DAY DISPATCH ACROSS INDIA</span>
            </span>
            <span className="text-neutral-500">|</span>
            <span className="text-neutral-400">
              WhatsApp Support: <strong className="text-white">+91 70326 35858</strong>
            </span>
            <span className="text-neutral-500">|</span>
            <span className="text-neutral-400">
              Orders Desk: <strong className="text-white">orders@partsly.in</strong>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-neutral-400">100% Genuine Certified Hardware</span>
            <span className="text-neutral-500">|</span>
            <span className="text-emerald-400 font-bold">GST B2B Invoicing Ready</span>
          </div>
        </div>
      </div>

      <header className="border-b border-[var(--line)] bg-[var(--surface)] shadow-md sticky top-0 z-40">
        {/* Main Header Bar */}
        <div className="wrap flex items-center justify-between gap-3 sm:gap-4 py-2.5 sm:py-3">
          {/* Left: Mobile Hamburger & Logo Lockup */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Mobile Menu Hamburger Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)]"
              aria-label="Toggle mobile menu"
            >
              <svg className="w-5 h-5 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>

            {/* Exact Partsly Brand Lockup */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <Mark />
              <div className="flex flex-col line-height-1">
                <div className="flex items-baseline">
                  <span className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text)]">
                    partsly
                  </span>
                  <span className="text-xs sm:text-sm font-black text-[var(--accent)] ml-0.5">
                    .in
                  </span>
                </div>
                <span className="text-[10px] sm:text-[11px] font-bold text-[#0080ff] tracking-wider uppercase">
                  hardware network
                </span>
              </div>
            </Link>

            {/* Admin Control Pill (for Ganen Karthik only) */}
            {isAdmin && (
              <Link
                href="/admin"
                className="hidden xl:flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 px-3 py-1 text-xs font-black text-amber-500 hover:bg-amber-500 hover:text-black transition-all shadow-sm"
              >
                <span>👑</span>
                <span>Admin Desk</span>
              </Link>
            )}
          </div>

          {/* Delivery Pincode Picker */}
          <button
            onClick={() => setIsPincodeModalOpen(true)}
            className="hidden md:flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] transition-all shrink-0"
          >
            <span className="text-base text-[var(--accent)]">📍</span>
            <div className="text-left leading-none">
              <div className="text-[10px] text-[var(--muted)] font-normal">Deliver to</div>
              <div className="font-bold text-[var(--text)]">{pincode} India</div>
            </div>
          </button>

          {/* Amazon / Flipkart Style Search Bar */}
          <div className="flex-1 max-w-2xl hidden sm:flex items-center rounded-xl border border-[var(--line)] bg-[var(--surface-2)] focus-within:border-[var(--accent)] transition-all overflow-hidden shadow-inner">
            <select
              value={selectedSearchCategory}
              onChange={(e) => setSelectedSearchCategory(e.target.value)}
              className="bg-[var(--surface-2)] border-r border-[var(--line)] px-3 py-2.5 text-xs font-bold text-[var(--muted)] focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              <option value="Microcontrollers">MCUs & Boards</option>
              <option value="Sensors">Sensors & IMU</option>
              <option value="Motors">Motors & Drivers</option>
              <option value="3D Printing">3D Filament</option>
            </select>

            <div
              onClick={() => setIsSearchOpen(true)}
              className="flex-1 flex items-center gap-2 px-3 py-2 text-xs text-[var(--muted)] cursor-pointer"
            >
              <svg className="w-4 h-4 fill-none stroke-current stroke-2 text-[var(--muted)]" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <span className="flex-1 font-medium truncate">Search ESP32, STM32, NEMA 17, PETG, ICs...</span>
              <kbd className="hidden lg:inline-block rounded border border-[var(--line)] bg-[var(--bg)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--muted)]">
                Ctrl K
              </kbd>
            </div>

            <button
              onClick={() => setIsSearchOpen(true)}
              className="bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white hover:opacity-90 transition-opacity"
            >
              Search
            </button>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Wishlist Link */}
            <Link
              href="/account"
              className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-[var(--text)] hover:text-[var(--accent)] transition-colors"
            >
              <span>♡ Wishlist</span>
              {wishlist.length > 0 && (
                <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] text-white font-black">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Auth / Account Link */}
            {user ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  href={isAdmin ? "/admin" : "/account"}
                  className="flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-2.5 sm:px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:border-[var(--accent)] transition-all"
                >
                  <span>{isAdmin ? "👑" : "👤"}</span>
                  <div className="text-left hidden md:block leading-none">
                    <div className="text-[10px] text-[var(--muted)] font-normal truncate max-w-[100px]">
                      {user.email || user.phone}
                    </div>
                    <div className="font-extrabold text-[var(--accent)]">
                      {isAdmin ? "Sole Admin" : "Customer"}
                    </div>
                  </div>
                </Link>
                <button
                  onClick={logout}
                  title="Sign Out"
                  className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-2 text-xs font-bold text-[var(--muted)] hover:text-red-400 hover:border-red-400"
                >
                  🚪
                </button>
              </div>
            ) : (
              <button
                onClick={() => openAuthModal("login")}
                className="flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:border-[var(--accent)] transition-all"
              >
                <span>🔑</span>
                <div className="text-left hidden md:block leading-none">
                  <div className="text-[10px] text-[var(--muted)] font-normal">Hello, Sign In</div>
                  <div className="font-extrabold">Login / Sign Up</div>
                </div>
              </button>
            )}

            {/* Theme Toggle */}
            <button
              className="theme-toggle shrink-0 hidden sm:flex"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {theme === "dark" ? (
                  <>
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                  </>
                ) : (
                  <path d="M20 15.2A8.2 8.2 0 0 1 8.8 4 8.2 8.2 0 1 0 20 15.2Z" />
                )}
              </svg>
              <span className="hidden md:inline">{theme === "dark" ? "Light" : "Dark"}</span>
            </button>

            {/* Shopping Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative shrink-0 flex items-center gap-2 rounded-xl bg-[var(--accent)] px-3 sm:px-3.5 py-2 text-xs font-bold text-white shadow-md hover:opacity-95 transition-opacity"
            >
              🛒 <span className="hidden xs:inline">Cart</span>
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white text-[11px] font-black text-[var(--accent)]">
                {totalItems}
              </span>
              <span className="hidden md:inline font-mono font-bold border-l border-white/30 pl-2">
                ₹{grandTotal.toLocaleString()}
              </span>
            </button>
          </div>
        </div>

        {/* Sub-Header Category Navigation Bar (Desktop) */}
        <nav className="bg-[var(--surface-2)] border-t border-[var(--line)] hidden sm:block">
          <div className="wrap flex items-center gap-1 overflow-x-auto py-2 text-xs font-bold uppercase tracking-wider scrollbar-none">
            {subNavLinks.map((link) => {
              const isActive = pathname === link.href;
              if (pathname === "/maintenance") {
    return null;
  }

  return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`shrink-0 rounded-lg px-3 py-1.5 whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-[var(--accent)] text-white font-bold"
                      : "text-[var(--text)] hover:bg-[var(--surface)] hover:text-[var(--accent)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            {isAdmin && (
              <Link
                href="/admin"
                className="shrink-0 rounded-lg bg-amber-500/20 text-amber-500 border border-amber-500/40 px-3 py-1.5 font-black whitespace-nowrap hover:bg-amber-500 hover:text-black transition-all ml-auto"
              >
                👑 Sole Admin Desk
              </Link>
            )}
          </div>
        </nav>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-[var(--line)] bg-[var(--surface)] px-4 py-4 space-y-4 animate-fadeIn">
            {/* Mobile Pincode Selector */}
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsPincodeModalOpen(true);
              }}
              className="w-full flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-xs text-[var(--text)]"
            >
              <span className="flex items-center gap-2 font-bold">
                <span>📍</span> Deliver to {pincode} India
              </span>
              <span className="text-xs text-[var(--accent)] font-bold">Change →</span>
            </button>

            {/* Mobile Nav Links */}
            <div className="grid grid-cols-1 gap-1 text-xs font-bold">
              {subNavLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-[var(--text)] hover:bg-[var(--surface-2)] hover:text-[var(--accent)] transition-colors flex items-center justify-between"
                >
                  <span>{link.label}</span>
                  <span>→</span>
                </Link>
              ))}
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 bg-amber-500/20 text-amber-500 border border-amber-500/40 font-black mt-2 block"
                >
                  👑 Exclusive Admin Desk
                </Link>
              )}

              {/* Mobile Drawer Theme Switcher */}
              <div className="flex items-center justify-between pt-3 mt-2 border-t border-[var(--line)]">
                <span className="text-xs font-bold text-[var(--muted)]">Appearance</span>
                <button
                  onClick={toggleTheme}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] text-xs font-bold text-[var(--text)] hover:border-[var(--accent)]"
                >
                  <span>{theme === "dark" ? "☀️ Switch to Light" : "🌙 Switch to Dark"}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Quick Search Bar (Prominent e-commerce search on mobile) */}
        <div className="sm:hidden px-3 pb-2 pt-1 border-t border-[var(--line)]/60 bg-[var(--surface)]">
          <div
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--muted)] cursor-pointer shadow-inner"
          >
            <svg className="w-4 h-4 fill-none stroke-current stroke-2 text-[var(--accent)] shrink-0" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <span className="truncate flex-1 font-medium text-[11px]">Search ESP32, STM32, Sensors, ICs...</span>
            <span className="text-[10px] bg-[var(--accent)] text-white font-bold px-2 py-0.5 rounded-lg shrink-0">Search</span>
          </div>
        </div>
      </header>

      {/* App-like Sticky Bottom Bar for Mobile Devices */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[var(--surface)]/95 backdrop-blur-md border-t border-[var(--line)] px-2 py-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-around sm:hidden shadow-lg">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-bold transition-colors ${
            pathname === "/" ? "text-[var(--accent)]" : "text-[var(--muted)] hover:text-[var(--text)]"
          }`}
        >
          <span className="text-base">🏠</span>
          <span>Home</span>
        </Link>
        <Link
          href="/catalog"
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-bold transition-colors ${
            pathname.startsWith("/catalog") ? "text-[var(--accent)]" : "text-[var(--muted)] hover:text-[var(--text)]"
          }`}
        >
          <span className="text-base">🏬</span>
          <span>Store</span>
        </Link>
        <Link
          href="/pcb"
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-bold transition-colors ${
            pathname === "/pcb" ? "text-[var(--accent)]" : "text-[var(--muted)] hover:text-[var(--text)]"
          }`}
        >
          <span className="text-base">⚡</span>
          <span>Fab Quotes</span>
        </Link>
        <button
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-bold text-[var(--muted)] hover:text-[var(--text)]"
        >
          <span className="text-base">🛒</span>
          {totalItems > 0 && (
            <span className="absolute top-0 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)] text-[9px] font-black text-white">
              {totalItems}
            </span>
          )}
          <span>Cart</span>
        </button>
        <Link
          href={isAdmin ? "/admin" : user ? "/account" : "/login"}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-bold transition-colors ${
            pathname === "/account" || pathname === "/admin" || pathname === "/login"
              ? "text-[var(--accent)]"
              : "text-[var(--muted)] hover:text-[var(--text)]"
          }`}
        >
          <span className="text-base">{isAdmin ? "👑" : "👤"}</span>
          <span>{isAdmin ? "Admin" : user ? "Account" : "Login"}</span>
        </Link>
      </nav>

      {/* Auth Modal */}
      <AuthModal />

      {/* Pincode Modal */}
      {isPincodeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-3 mb-4">
              <h3 className="text-sm font-bold text-[var(--text)]">📍 Choose your Delivery Location</h3>
              <button
                onClick={() => setIsPincodeModalOpen(false)}
                className="text-xs font-bold text-[var(--muted)] hover:text-[var(--text)]"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-[var(--muted)] mb-4">
              Delivery options, express lead times, and dispatch availability will be updated for your location.
            </p>
            <form onSubmit={handlePincodeSubmit} className="space-y-4">
              <input
                type="text"
                maxLength={6}
                value={tempPincode}
                onChange={(e) => setTempPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit Indian Pincode (e.g. 560001)"
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3 text-center text-sm font-mono font-bold text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[var(--accent)] py-2.5 text-xs font-bold text-white hover:opacity-90"
              >
                Apply Pincode Location
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Global Search Palette Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={(product) => {
          setIsSearchOpen(false);
          router.push(`/product/${product.id}`);
        }}
      />
    </>
  );
};
