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
      <body>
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
                        <span className="brand-mark shrink-0" aria-hidden="true">
                          <img src="/logo.png" alt="Partsly" className="h-full w-full object-contain rounded-md" />
                        </span>
                        <div className="flex flex-col leading-none">
                          <span className="text-xl font-black text-[var(--text)]">
                            partsly<span className="text-[var(--accent)]">.in</span>
                          </span>
                          <span className="text-[10px] font-bold text-[#0080ff] tracking-wider uppercase">
                            hardware network
                          </span>
                        </div>
                      </div>
                      <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                        India&apos;s commercial hardware procurement desk. Factory-direct silicon, custom 1-6 layer PCB fabrication, and on-demand 3D printing.
                      </p>
                      <div className="text-[11px] text-emerald-400 font-bold flex items-center gap-1.5">
                        <span>✓</span> <span>100% Genuine Tested Components</span>
                      </div>
                    </div>

                    {/* Hardware & Fab Services */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                        Manufacturing &amp; Store
                      </h4>
                      <ul className="space-y-1.5 text-[11px]">
                        <li><Link href="/catalog" className="hover:text-[var(--accent)]">Hardware Catalog</Link></li>
                        <li><Link href="/catalog?category=Microcontrollers" className="hover:text-[var(--accent)]">Microcontrollers &amp; MCUs</Link></li>
                        <li><Link href="/catalog?category=Sensors" className="hover:text-[var(--accent)]">Sensors &amp; IMU Modules</Link></li>
                        <li><Link href="/pcb" className="hover:text-[var(--accent)] font-semibold text-[var(--accent)]">Custom PCB Instant Quote</Link></li>
                        <li><Link href="/3d-printing" className="hover:text-[var(--accent)] font-semibold text-[var(--accent)]">3D Printing STL Service</Link></li>
                        <li><Link href="/sourcing" className="hover:text-[var(--accent)]">BOM Sourcing Tool</Link></li>
                      </ul>
                    </div>

                    {/* Customer Support Desk */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                        Engineering Desk
                      </h4>
                      <ul className="space-y-1.5 text-[11px]">
                        <li><strong className="text-[var(--text)]">WhatsApp:</strong> +91 70326 35858</li>
                        <li><strong className="text-[var(--text)]">Orders Desk:</strong> orders@partsly.in</li>
                        <li><strong className="text-[var(--text)]">Fulfillment:</strong> Electronic City, Bangalore</li>
                        <li><Link href="/account" className="hover:text-[var(--accent)] underline font-bold">Track Your Order →</Link></li>
                        <li><Link href="/shipping" className="hover:text-[var(--accent)]">15-30 Min Campus Delivery</Link></li>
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
