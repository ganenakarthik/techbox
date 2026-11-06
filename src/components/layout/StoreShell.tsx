"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawerGlobal } from "@/components/layout/CartDrawerGlobal";
import { RexWorkbench } from "@/components/RexWorkbench";
import { CookieBanner } from "@/components/ui/CookieBanner";

export function StoreShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isMaintenance = pathname === "/maintenance" || pathname?.startsWith("/maintenance/");

  // On the standalone maintenance page, isolate completely: zero store navbars, zero cart, zero duplicate headers
  if (isMaintenance) {
    return (
      <div className="min-h-screen bg-[#FFFDF9] flex flex-col justify-between">
        <main>{children}</main>
      </div>
    );
  }

  return (
    <div className="site-shell min-h-screen flex flex-col justify-between">
      <div>
        <Navbar />
        <main className="pb-28 sm:pb-0 page-enter">{children}</main>
      </div>

      {/* Commercial E-Commerce Footer */}
      <Footer />

      {/* Persistent Cart & Checkout Drawer */}
      <CartDrawerGlobal />

      {/* Global Rex AI Hardware Workbench (Bottom-Right Widget + Mascot) */}
      <RexWorkbench />

      {/* Privacy & Cookie Notice Banner */}
      <CookieBanner />
    </div>
  );
}
