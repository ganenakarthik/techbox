import React from "react";
import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { RexProvider } from "@/context/RexContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawerGlobal } from "@/components/layout/CartDrawerGlobal";
import { RexWorkbench } from "@/components/RexWorkbench";
import { Analytics } from "@/components/Analytics";
import { CookieBanner } from "@/components/ui/CookieBanner";

export const metadata: Metadata = {
  metadataBase: new URL("https://partsly.in"),
  title: "Partsly | Hardware Procurement & On-Demand Manufacturing Desk",
  description: "India's engineering hardware distributor. Factory-direct microcontrollers, ICs, sensors, custom 2/4-layer PCB fabrication, 3D printing STL quotes, and bulk BOM sourcing.",
  openGraph: {
    title: "Partsly | Hardware Procurement & On-Demand Manufacturing Desk",
    description: "Factory-direct silicon, express same-day dispatch, rapid custom PCB fabrication, and on-demand 3D printing for engineers across India.",
    url: "https://partsly.in",
    siteName: "Partsly",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Partsly | Hardware Procurement Desk",
    description: "100% Genuine Silicon Guarantee & Rapid Manufacturing for Indian Makers.",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png" },
      { url: "/icon.png", type: "image/png" },
      { url: "/pa-logo.png", type: "image/png" }
    ],
    shortcut: ["/favicon.ico"],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet" />
      </head>
      <body className="bg-[#FFFFFF] text-[#171717] font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <RexProvider>
                <div className="site-shell min-h-screen flex flex-col justify-between">
                  <div>
                    <Navbar />
                    <main className="pb-24 sm:pb-0 page-enter">{children}</main>
                  </div>

                  {/* Commercial E-Commerce Footer */}
                  <Footer />

                  {/* Persistent Cart & Checkout Drawer */}
                  <CartDrawerGlobal />

                  {/* Global Rex AI Hardware Workbench (Bottom-Right Widget + Mascot) */}
                  <RexWorkbench />

                  {/* Production Web Analytics */}
                  <Analytics />

                  {/* Privacy & Cookie Notice Banner */}
                  <CookieBanner />
                </div>
              </RexProvider>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
