"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { SearchModal } from "@/components/SearchModal";
import { AuthModal } from "@/components/AuthModal";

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
  const [isDevBypass, setIsDevBypass] = useState(false);

  useEffect(() => {
    if (typeof document !== "undefined") {
      setIsDevBypass(document.cookie.includes("partsly_dev_bypass=true"));
    }
  }, []);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navLinks = [
    { href: "/catalog", label: "Catalog" },
    { href: "/catalog?category=Microcontrollers", label: "Microcontrollers" },
    { href: "/catalog?category=Sensors", label: "Sensors" },
    { href: "/pcb", label: "PCB Fab" },
    { href: "/3d-printing", label: "3D Printing" },
    { href: "/sourcing", label: "BOM Sourcing" },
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
      {/* Developer Preview Banner for Owner (only when dev cookie is active) */}
      {isDevBypass && (
        <div className="bg-amber-400 text-neutral-900 py-1.5 px-4 text-xs font-semibold border-b border-amber-500">
          <div className="wrap flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-900 animate-pulse" />
              <span>Owner Dev Mode &mdash; Public traffic is directed to the Maintenance Page</span>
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

      {/* Main Clean White Header */}
      <header className="sticky top-0 z-40 bg-[var(--surface)] border-b border-[var(--line)] shadow-sm backdrop-blur-md">
        <div className="wrap flex items-center justify-between gap-3 md:gap-6 h-16 sm:h-[70px]">
          {/* Left: Hamburger & Brand Lockup */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg border border-[var(--line)] text-[var(--text)] hover:bg-[var(--surface-2)]"
              aria-label="Toggle navigation menu"
            >
              <svg className="w-5 h-5 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>

            {/* Official Logo Lockup */}
            <Link href="/" className="flex items-center gap-2.5 select-none group">
              <span className="brand-mark shrink-0 shadow-sm transition-transform group-hover:scale-105">
                <img src="/logo.png" alt="Partsly Emblem" className="h-full w-full object-contain rounded-md" />
              </span>
              <div className="flex flex-col justify-center leading-none">
                <span className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                  Partsly
                </span>
                <span className="text-[11px] font-semibold text-[#0070f3] tracking-normal mt-0.5">
                  hardware network
                </span>
              </div>
            </Link>

            {/* Admin Badge (Ganen Karthik) */}
            {isAdmin && (
              <Link
                href="/admin"
                className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-orange-100 text-[var(--accent)] border border-orange-200 px-3 py-1 text-xs font-bold hover:bg-[var(--accent)] hover:text-white transition-all shadow-sm"
              >
                <span>Admin</span>
              </Link>
            )}
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-sm font-semibold text-[var(--muted)]">
            <Link
              href="/catalog"
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                pathname === "/catalog" ? "text-[var(--text)] font-bold bg-[var(--surface-2)]" : "hover:text-[var(--text)] hover:bg-[var(--surface-2)]"
              }`}
            >
              Catalog
            </Link>
            <Link
              href="/pcb"
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                pathname === "/pcb" ? "text-[var(--text)] font-bold bg-[var(--surface-2)]" : "hover:text-[var(--text)] hover:bg-[var(--surface-2)]"
              }`}
            >
              PCB Fab
            </Link>
            <Link
              href="/3d-printing"
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                pathname === "/3d-printing" ? "text-[var(--text)] font-bold bg-[var(--surface-2)]" : "hover:text-[var(--text)] hover:bg-[var(--surface-2)]"
              }`}
            >
              3D Printing
            </Link>
            <Link
              href="/sourcing"
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                pathname === "/sourcing" ? "text-[var(--text)] font-bold bg-[var(--surface-2)]" : "hover:text-[var(--text)] hover:bg-[var(--surface-2)]"
              }`}
            >
              BOM Sourcing
            </Link>
          </nav>

          {/* Center Search Input Trigger (Matches UI mockup) */}
          <div className="flex-1 max-w-md hidden sm:block">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-full flex items-center justify-between gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-4 py-2 text-xs text-[var(--muted)] hover:border-[var(--accent)] transition-all shadow-inner"
            >
              <div className="flex items-center gap-2.5 truncate">
                <svg className="w-4 h-4 text-[var(--muted)] shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
                <span className="truncate">Search components, modules, ICs, tools...</span>
              </div>
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[var(--accent)] text-white shrink-0 hover:bg-[var(--accent-hover)] transition-colors">
                <svg className="w-3.5 h-3.5 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </span>
            </button>
          </div>

          {/* Right: Deliver Pincode, Orders, Cart, Account, Theme */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Deliver Pincode Pill */}
            <button
              onClick={() => setIsPincodeModalOpen(true)}
              className="hidden xl:flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
            >
              <svg className="w-3.5 h-3.5 text-[var(--accent)]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>{pincode}</span>
            </button>

            {/* Orders link */}
            <Link
              href={user ? "/account" : "#"}
              onClick={(e) => {
                if (!user) {
                  e.preventDefault();
                  openAuthModal("login");
                }
              }}
              className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)] px-2.5 py-1.5 rounded-lg hover:bg-[var(--surface-2)] transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
              </svg>
              <span>Orders</span>
            </Link>

            {/* User Account / Sign In */}
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  href={isAdmin ? "/admin" : "/account"}
                  className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:border-[var(--accent)] transition-all"
                >
                  <span className="w-5 h-5 rounded-full bg-[var(--accent)] text-white text-[10px] flex items-center justify-center font-bold">
                    {(user.name || user.email || "U")[0].toUpperCase()}
                  </span>
                  <span className="hidden sm:inline max-w-[90px] truncate">{user.name || "Account"}</span>
                </Link>
                <button
                  onClick={logout}
                  title="Sign Out"
                  className="p-1.5 text-[var(--muted)] hover:text-red-500 rounded-lg hover:bg-[var(--surface-2)] transition-colors"
                  aria-label="Sign Out"
                >
                  <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                  </svg>
                </button>
              </div>
            ) : (
              <button
                onClick={() => openAuthModal("login")}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
              >
                <svg className="w-4 h-4 text-[var(--muted)]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span>Sign In</span>
              </button>
            )}

            {/* Shopping Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 rounded-full bg-[var(--accent)] text-white px-3.5 py-1.5 text-xs font-bold shadow-sm hover:bg-[var(--accent-hover)] transition-all"
              aria-label="Shopping Cart"
            >
              <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white text-[10px] font-black text-[var(--accent)] px-1">
                {totalItems}
              </span>
              <span className="hidden md:inline font-mono border-l border-white/30 pl-2">
                ₹{grandTotal.toLocaleString()}
              </span>
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors hidden sm:flex items-center justify-center"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                {theme === "dark" ? (
                  <>
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                  </>
                ) : (
                  <path d="M20 15.2A8.2 8.2 0 0 1 8.8 4 8.2 8.2 0 1 0 20 15.2Z" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar Row */}
        <div className="sm:hidden px-4 pb-2.5">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="w-full flex items-center justify-between rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-1.5 text-xs text-[var(--muted)]"
          >
            <div className="flex items-center gap-2 truncate">
              <svg className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <span className="truncate text-[11px]">Search components, ICs, tools...</span>
            </div>
            <span className="text-[10px] bg-[var(--accent)] text-white font-bold px-2 py-0.5 rounded-full shrink-0">Search</span>
          </button>
        </div>

        {/* Mobile Dropdown Menu Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--line)] bg-[var(--surface)] px-4 py-3 space-y-2 animate-fadeIn">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 text-sm font-semibold text-[var(--text)] hover:text-[var(--accent)] border-b border-[var(--line)]/50 last:border-none"
              >
                <span>{link.label}</span>
                <span className="text-xs text-[var(--muted)]">&rarr;</span>
              </Link>
            ))}
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-2 text-sm font-bold text-[var(--accent)]"
              >
                Admin Panel &rarr;
              </Link>
            )}
          </div>
        )}
      </header>

      {/* Clean Mobile App Bottom Bar (Matches media_1791349848075.jpg) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[var(--surface)]/95 backdrop-blur-md border-t border-[var(--line)] px-2 py-2 flex items-center justify-around sm:hidden shadow-lg">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center text-[10px] font-semibold transition-colors ${
            pathname === "/" ? "text-[var(--accent)] font-bold" : "text-[var(--muted)]"
          }`}
        >
          <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>Home</span>
        </Link>
        <Link
          href="/catalog"
          className={`flex flex-col items-center justify-center text-[10px] font-semibold transition-colors ${
            pathname.startsWith("/catalog") ? "text-[var(--accent)] font-bold" : "text-[var(--muted)]"
          }`}
        >
          <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
          </svg>
          <span>Shop</span>
        </Link>
        <button
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center text-[10px] font-semibold text-[var(--muted)]"
        >
          <div className="relative">
            <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--accent)] text-white text-[9px] font-bold px-1">
                {totalItems}
              </span>
            )}
          </div>
          <span>Cart</span>
        </button>
        <Link
          href={user ? "/account" : "#"}
          onClick={(e) => {
            if (!user) {
              e.preventDefault();
              openAuthModal("login");
            }
          }}
          className={`flex flex-col items-center justify-center text-[10px] font-semibold transition-colors ${
            pathname === "/account" ? "text-[var(--accent)] font-bold" : "text-[var(--muted)]"
          }`}
        >
          <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <span>Account</span>
        </Link>
      </nav>

      {/* Pincode Change Modal */}
      {isPincodeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--text)]">Choose Delivery Location</h3>
              <button
                onClick={() => setIsPincodeModalOpen(false)}
                className="text-[var(--muted)] hover:text-[var(--text)] text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Enter your 6-digit India postal code to check delivery availability and instant shipping slots.
            </p>
            <form onSubmit={handlePincodeSubmit} className="space-y-3">
              <input
                type="text"
                pattern="[0-9]{6}"
                maxLength={6}
                value={tempPincode}
                onChange={(e) => setTempPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit Pincode (e.g. 500081)"
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5 text-sm font-mono text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                required
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsPincodeModalOpen(false)}
                  className="flex-1 rounded-xl border border-[var(--line)] py-2 text-xs font-semibold text-[var(--muted)] hover:bg-[var(--surface-2)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={tempPincode.length !== 6}
                  className="flex-1 rounded-xl bg-[var(--accent)] py-2 text-xs font-bold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  Apply Pincode
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modals */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={(p) => {
          router.push(`/product/${p.id}`);
          setIsSearchOpen(false);
        }}
      />
      <AuthModal />
    </>
  );
};
