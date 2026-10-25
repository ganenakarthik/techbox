"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const Footer: React.FC = () => {
  const pathname = usePathname();

  if (pathname === "/maintenance") {
    return null;
  }

  return (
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
            <li><Link href="/orders" className="hover:text-[#FF6A00] underline font-bold">Track Your Order →</Link></li>
          </ul>
        </div>

        {/* Trust & Legal */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#101010]">
            Trust &amp; Enterprise
          </h4>
          <ul className="space-y-1.5 text-[11px]">
            <li><Link href="/returns" className="hover:text-[#FF6A00]">7-Day Easy Return / Replacement Policy</Link></li>
            <li><Link href="/shipping" className="hover:text-[#FF6A00]">Shipping &amp; Pan-India Transit Rates</Link></li>
            <li><Link href="/terms" className="hover:text-[#FF6A00]">Terms of Commercial Service</Link></li>
            <li><Link href="/privacy" className="hover:text-[#FF6A00]">Customer Data Privacy Policy</Link></li>
            <li><Link href="/admin" className="text-neutral-400 hover:text-neutral-600">Operations Portal (Admin)</Link></li>
          </ul>
        </div>
      </div>

      <div className="pt-6 border-t border-[var(--line)] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
        <p>&copy; {new Date().getFullYear()} Partsly Inc. All rights reserved. Registered Indian Technology &amp; Hardware Enterprise.</p>
        <div className="flex items-center gap-4 text-neutral-400">
          <span>Made for Indian Hardware Makers &amp; Engineers</span>
          <span>⚡</span>
        </div>
      </div>
    </footer>
  );
};
