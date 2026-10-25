import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/layout/Navbar";
import { CartDrawerGlobal } from "@/components/layout/CartDrawerGlobal";

export const metadata: Metadata = {
  metadataBase: new URL("https://partsly.in"),
  title: "Partsly | Hardware Procurement & On-Demand Manufacturing Desk",
  description: "India's engineering hardware distributor. Factory-direct microcontrollers, ICs, sensors, custom 2/4-layer PCB fabrication, 3D printing STL quotes, and bulk BOM sourcing.",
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
    <html lang="en" data-theme="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-background font-body-md text-body-md text-on-surface antialiased">
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <div className="site-shell min-h-screen flex flex-col justify-between">
                <div>
                  <Navbar />
                  <main className="pb-16 sm:pb-0">{children}</main>
                </div>

                {/* Commercial E-Commerce Footer */}
                <footer className="footer wrap text-xs text-[var(--muted)] border-t border-[var(--line)] pt-12 pb-16 mt-20 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand Column */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#FF6A00] text-white shadow-sm">
                          <svg className="w-4 h-4 fill-white stroke-white" viewBox="0 0 24 24">
                            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                          </svg>
                        </div>
                        <span className="text-xl font-black text-[#101010]">
                          Partsly
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 leading-relaxed">
                        India&apos;s commercial hardware procurement desk. Factory-direct silicon, custom PCB fabrication, and on-demand 3D printing.
                      </p>
                      <div className="text-[11px] text-emerald-600 font-bold flex items-center gap-1.5">
                        <span>✓</span> <span>100% Genuine Tested Components</span>
                      </div>
                    </div>

                    {/* Hardware & Fab Services */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#101010]">
                        Store &amp; Discovery
                      </h4>
                      <ul className="space-y-1.5 text-[11px]">
                        <li><Link href="/catalog" className="hover:text-[#FF6A00]">Hardware Catalog</Link></li>
                        <li><Link href="/projects" className="hover:text-[#FF6A00] font-semibold text-[#FF6A00]">Project Discovery &amp; Builder</Link></li>
                        <li><Link href="/catalog?category=Microcontrollers" className="hover:text-[#FF6A00]">Microcontrollers &amp; MCUs</Link></li>
                        <li><Link href="/catalog?category=Sensors" className="hover:text-[#FF6A00]">Sensors &amp; Modules</Link></li>
                        <li><Link href="/pcb" className="hover:text-[#FF6A00]">Custom PCB Instant Quote</Link></li>
                        <li><Link href="/3d-printing" className="hover:text-[#FF6A00]">3D Printing STL Service</Link></li>
                      </ul>
                    </div>

                    {/* Customer Support Desk */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#101010]">
                        Engineering Desk
                      </h4>
                      <ul className="space-y-1.5 text-[11px]">
                        <li><strong className="text-[#101010]">Email:</strong> support@partsly.in</li>
                        <li><strong className="text-[#101010]">Orders Desk:</strong> orders@partsly.in</li>
                        <li><strong className="text-[#101010]">Fulfillment:</strong> Electronic City, Bangalore</li>
                        <li><Link href="/account" className="hover:text-[#FF6A00] underline font-bold">Track Your Order →</Link></li>
                        <li><Link href="/shipping" className="hover:text-[#FF6A00]">Pan-India Express Delivery</Link></li>
                      </ul>
                    </div>

                    {/* Legal & Compliance */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                        Policies &amp; Trust
                      </h4>
                      <ul className="space-y-1.5 text-[11px]">
                        <li><Link href="/privacy" className="hover:text-[var(--accent)]">Privacy Policy (DPDP Act)</Link></li>
                        <li><Link href="/terms" className="hover:text-[var(--accent)]">Terms of Service</Link></li>
                        <li><Link href="/returns" className="hover:text-[var(--accent)]">7-Day DOA &amp; Returns</Link></li>
                        <li><Link href="/shipping" className="hover:text-[var(--accent)]">Shipping &amp; Logistics Policy</Link></li>
                        <li><span className="text-[var(--muted)]">GSTIN Input Invoicing Enabled</span></li>
                      </ul>
                    </div>
                  </div>

                  <div className="border-t border-[var(--line)] pt-6 flex flex-wrap items-center justify-between gap-4 text-[11px]">
                    <div>© 2026 Partsly TechBox Inc. All rights reserved. • ISO 9001 Certified Quality</div>
                    <div className="flex items-center gap-3 font-mono text-[10px] text-[var(--muted)]">
                      <span>UPI</span>
                      <span>•</span>
                      <span>BHIM</span>
                      <span>•</span>
                      <span>RuPay</span>
                      <span>•</span>
                      <span>Mastercard</span>
                      <span>•</span>
                      <span>Visa</span>
                      <span>•</span>
                      <span>NetBanking</span>
                    </div>
                  </div>
                </footer>

                {/* Persistent Cart & Checkout Drawer */}
                <CartDrawerGlobal />
              </div>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
