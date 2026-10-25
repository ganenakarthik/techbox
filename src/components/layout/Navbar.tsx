"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { SearchModal } from "@/components/SearchModal";
import { AuthModal } from "@/components/AuthModal";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { cart, wishlist, setIsCartOpen } = useCart();
  const { user, openAuthModal } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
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

  const navLinks = [
    { href: "/catalog", label: "Shop" },
    { href: "/projects", label: "Projects" },
    { href: "/sourcing", label: "Resources" },
    { href: "/account", label: "Community" },
  ];

  return (
    <>
      {isDevBypass && (
        <div className="bg-amber-400 text-neutral-900 py-1 px-4 text-xs font-semibold border-b border-amber-500 z-50 relative">
          <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-900 animate-pulse" />
              <span>Dev Preview Active &mdash; Public traffic directed to Maintenance</span>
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

      {/* Stitch Design System Precision Header */}
      <header className="fixed top-0 left-0 right-0 w-full z-40 bg-surface-container-lowest/80 backdrop-blur-md shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-20 max-w-[1360px] mx-auto px-margin flex items-center justify-between gap-gutter">
          <div className="flex items-center gap-space-lg flex-shrink-0">
            <Link className="flex items-center gap-space-sm group" href="/">
              <div className="w-8 h-8 rounded-xl bg-primary-container text-on-primary-fixed flex items-center justify-center font-black text-sm shadow-sm group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-lg">bolt</span>
              </div>
              <span className="font-headline-md text-headline-md tracking-tight uppercase text-on-surface">
                PARTSLY
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-space-md">
              {navLinks.map((link) => {
                const isActive =
                  pathname === link.href ||
                  (link.href === "/catalog" && pathname.startsWith("/product"));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`font-label-lg text-label-lg px-space-xs py-space-xs transition-colors ${
                      isActive
                        ? "text-primary font-bold"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-lg hidden md:block">
            <div
              onClick={() => setIsSearchOpen(true)}
              className="relative flex items-center cursor-pointer"
            >
              <span className="material-symbols-outlined absolute left-space-md text-secondary text-lg pointer-events-none">
                search
              </span>
              <input
                className="w-full bg-surface-container-low pl-10 pr-16 py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-secondary focus:outline-none focus:bg-surface-container transition-all cursor-pointer"
                placeholder="Search components, boards, sensors, ICs..."
                readOnly
                type="text"
              />
              <div className="absolute right-space-sm flex items-center gap-0.5 bg-surface-container-high px-space-xs py-0.5 rounded text-[10px] font-label-sm text-on-surface-variant select-none">
                <span>Ctrl</span>
                <span>+</span>
                <span>K</span>
              </div>
            </div>
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-space-md flex-shrink-0">
            <Link
              href="/catalog"
              aria-label="Wishlist"
              className="relative p-space-sm rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-xl">favorite</span>
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-on-primary font-label-sm text-[10px] flex items-center justify-center rounded-full">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-space-xs bg-primary-container text-on-primary-fixed px-space-md py-space-sm rounded-lg font-label-lg text-label-lg transition-transform active:scale-95 shadow-[0_0_28px_-4px_rgba(255,106,0,0.35)]"
            >
              <span className="material-symbols-outlined text-lg text-on-primary-fixed">
                shopping_cart
              </span>
              <span className="hidden sm:inline font-bold">Cart</span>
              <span className="bg-surface-container-lowest text-on-surface px-1.5 py-0.5 rounded-full text-xs font-label-sm">
                {totalCartCount}
              </span>
            </button>

            <div className="flex items-center pl-space-xs">
              <button
                onClick={() => openAuthModal()}
                className="flex items-center rounded-full ring-2 ring-primary-fixed focus:outline-none"
                title={user ? user.email : "Sign In"}
              >
                <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface font-bold text-xs">
                  {user ? user.email[0].toUpperCase() : (
                    <span className="material-symbols-outlined text-base">person</span>
                  )}
                </div>
              </button>
            </div>
          </div>
        </div>
      </header>

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <AuthModal />
    </>
  );
};
