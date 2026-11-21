"use client";

import React from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CookieBanner } from "@/components/ui/CookieBanner";
import { NetworkStatusBanner } from "@/components/ui/NetworkStatusBanner";

const CartDrawerGlobal = dynamic(
  () => import("@/components/layout/CartDrawerGlobal").then((m) => m.CartDrawerGlobal),
  { ssr: false }
);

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
        <main className="page-enter min-h-[calc(100vh-80px)]">{children}</main>
      </div>

      {/* Commercial E-Commerce Footer */}
      <Footer />

      {/* Persistent Cart & Checkout Drawer */}
      <CartDrawerGlobal />

      {/* Privacy & Cookie Notice Banner */}
      <CookieBanner />

      {/* Network & Offline Status Banner */}
      <NetworkStatusBanner />
    </div>
  );
}
