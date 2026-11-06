import React from "react";
import type { Metadata } from "next";
import { Inter, Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { RexProvider } from "@/context/RexContext";
import { StoreShell } from "@/components/layout/StoreShell";
import { Analytics } from "@/components/Analytics";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
});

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
    images: [
      {
        url: "/og-image.png",
        width: 1024,
        height: 1024,
        alt: "Partsly Official Monogram Mark",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Partsly | Hardware Procurement Desk",
    description: "100% Genuine Silicon Guarantee & Rapid Manufacturing for Indian Makers.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png" },
      { url: "/icon.png", type: "image/png" },
      { url: "/brand/partsly-logo.png", type: "image/png" },
      { url: "/pa-logo.png", type: "image/png" },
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
    <html lang="en" className={`${inter.variable} ${manrope.variable} ${spaceGrotesk.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Early LCP Image Preload Hint for Mobile Preload Scanner */}
        <link
          rel="preload"
          as="image"
          href="/products/raspberry-pi-4-clean.png"
          type="image/png"
          // @ts-expect-error fetchPriority attribute for high-priority LCP discovery
          fetchpriority="high"
        />
        {/* Asynchronous Non-Blocking Material Symbols Icon Stylesheet */}
        <link
          rel="preload"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
          as="style"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
      </head>
      <body className="bg-[#FFFFFF] text-[#171717] font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <RexProvider>
                <StoreShell>{children}</StoreShell>
                {/* Production Web Analytics */}
                <Analytics />
              </RexProvider>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
