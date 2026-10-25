"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart, User, Heart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { AuthModal } from "@/components/AuthModal";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { cart, wishlist, setIsCartOpen } = useCart();
  const { user, openAuthModal } = useAuth();
  const [isDevBypass, setIsDevBypass] = useState(false);

  useEffect(() => {
    if (typeof document !== "undefined") {
      setIsDevBypass(document.cookie.includes("partsly_dev_bypass=true"));
    }
  }, []);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (pathname === "/maintenance") {
    return null;
  }

  return (
    <>
      {isDevBypass && (
        <div className="bg-amber-400 text-neutral-900 py-1 px-4 text-xs font-semibold border-b border-amber-500 z-50 relative">
          <div className="wrap flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-900 animate-pulse" />
              <span>Dev Preview Active (Public users see Maintenance Page)</span>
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

      <header className="sticky top-0 z-40 bg-white/95 border-b border-[#E7E9ED] text-[#101010] shadow-sm backdrop-blur-md">
        <div className="wrap flex items-center justify-between gap-4 h-16">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FF6A00] text-white flex items-center justify-center font-black text-sm shadow-sm">
              P
            </div>
            <span className="text-lg font-black tracking-tight text-[#101010]">
              Partsly
            </span>
          </Link>

          <nav className="flex items-center gap-6 text-xs font-bold text-neutral-600">
            <Link href="/catalog" className="hover:text-[#FF6A00] transition-colors">
              Catalog
            </Link>
            <Link href="/projects" className="hover:text-[#FF6A00] transition-colors">
              Projects
            </Link>
            <Link href="/account" className="hover:text-[#FF6A00] transition-colors">
              Account
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => openAuthModal()}
              className="p-2 rounded-xl text-neutral-600 hover:text-[#FF6A00] hover:bg-neutral-100 transition-colors"
              title={user ? user.email : "Sign In"}
            >
              <User className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 rounded-xl text-neutral-600 hover:text-[#FF6A00] hover:bg-neutral-100 transition-colors"
              title="Open Cart"
            >
              <ShoppingCart className="w-4 h-4" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF6A00] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <AuthModal />
    </>
  );
};
