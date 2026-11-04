"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const TopUtilityBar: React.FC = () => {
  const pathname = usePathname();
  const [pincode, setPincode] = useState("560012");
  const [locationName, setLocationName] = useState("Bangalore, Karnataka");
  const [isPincodeModalOpen, setIsPincodeModalOpen] = useState(false);
  const [tempPincode, setTempPincode] = useState("");

  if (pathname === "/maintenance") {
    return null;
  }

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempPincode.length === 6) {
      setPincode(tempPincode);
      if (tempPincode.startsWith("560")) {
        setLocationName("Bangalore, Karnataka");
      } else if (tempPincode.startsWith("110")) {
        setLocationName("New Delhi, Delhi");
      } else if (tempPincode.startsWith("400")) {
        setLocationName("Mumbai, Maharashtra");
      } else if (tempPincode.startsWith("600")) {
        setLocationName("Chennai, Tamil Nadu");
      } else if (tempPincode.startsWith("500")) {
        setLocationName("Hyderabad, Telangana");
      } else {
        setLocationName(`Pincode ${tempPincode}`);
      }
      setIsPincodeModalOpen(false);
      setTempPincode("");
    }
  };

  return (
    <>
      <div className="w-full bg-white/70 backdrop-blur-md text-[#525252] text-[11px] font-heading border-b border-[#FF6A00]/10 hidden md:block select-none">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-8 flex items-center justify-between">
          {/* Location Delivery Selector */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => setIsPincodeModalOpen(true)}
              className="flex items-center gap-1.5 text-[#171717] hover:text-[#FF6A00] transition-all group cursor-pointer bg-[#FFF0E4]/60 hover:bg-[#FFF0E4] px-2.5 py-0.5 rounded-full border border-[#FF6A00]/15"
            >
              <span className="material-symbols-outlined text-[#FF6A00] text-xs group-hover:scale-110 transition-transform">
                location_on
              </span>
              <span>
                Deliver to: <strong className="text-[#171717] font-extrabold">{locationName} ({pincode})</strong>
              </span>
              <span className="text-[10px] text-[#FF6A00] underline font-bold ml-0.5">Change</span>
            </button>
            <span className="text-[#FF6A00]/20">&bull;</span>
            <span className="text-emerald-700 font-semibold flex items-center gap-1.5 text-[10px] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Orders placed before 4:00 PM dispatch today
            </span>
          </div>

          {/* Quick Utility Links */}
          <div className="flex items-center gap-4 font-semibold text-[11px]">
            <Link href="/projects" className="text-[#525252] hover:text-[#FF6A00] transition-colors flex items-center gap-1">
              <span className="text-[#FF6A00] text-xs">✦</span>
              <span>Rex AI Copilot</span>
            </Link>
            <span className="text-[#FF6A00]/20">&bull;</span>
            <Link href="/cart" className="text-[#525252] hover:text-[#FF6A00] transition-colors">
              Campus Lab Desk
            </Link>
            <span className="text-[#FF6A00]/20">&bull;</span>
            <Link href="/sourcing" className="text-[#525252] hover:text-[#FF6A00] transition-colors">
              BOM Sourcing / RFQ
            </Link>
            <span className="text-[#FF6A00]/20">&bull;</span>
            <Link href="/orders" className="text-[#525252] hover:text-[#FF6A00] transition-colors">
              Track Order
            </Link>
            <span className="text-[#FF6A00]/20">&bull;</span>
            <Link href="/contact" className="text-[#525252] hover:text-[#FF6A00] transition-colors">
              Support Hotline
            </Link>
          </div>
        </div>
      </div>

      {/* Pincode Selector Modal */}
      {isPincodeModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="liquid-glass-panel text-[#171717] w-full max-w-sm rounded-3xl p-6 border border-[#FF6A00]/30 shadow-[0_20px_50px_rgba(255,106,0,0.2)] relative animate-in zoom-in-95 duration-150">
            <button
              onClick={() => setIsPincodeModalOpen(false)}
              className="absolute top-4 right-4 text-[#737373] hover:text-[#171717] transition-colors cursor-pointer w-8 h-8 rounded-full bg-[#F8F9FA] flex items-center justify-center border border-[#171717]/8"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
            <div className="flex items-center gap-2 mb-2 text-[#FF6A00]">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF6A00] to-[#FF8A24] text-white flex items-center justify-center shadow-xs">
                <span className="material-symbols-outlined text-xl">local_shipping</span>
              </div>
              <h3 className="font-heading text-lg font-extrabold text-[#171717]">Select Delivery Hub</h3>
            </div>
            <p className="text-xs text-[#525252] mb-4 leading-relaxed font-sans">
              Enter your 6-digit delivery pincode to check express dispatch availability and same-day delivery slots.
            </p>
            <form onSubmit={handlePincodeSubmit} className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={tempPincode}
                  onChange={(e) => setTempPincode(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit Pincode"
                  className="flex-1 bg-white border border-[#FF6A00]/25 rounded-xl px-3.5 py-2 text-xs text-[#171717] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 font-mono font-bold"
                  autoFocus
                />
                <button
                  type="submit"
                  className="btn-electric-sweep px-5 py-2 bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white rounded-xl text-xs font-heading font-extrabold transition-all shadow-xs cursor-pointer active:scale-95"
                >
                  Apply
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {["560012", "110001", "400001", "600001", "500001"].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setTempPincode(code);
                    }}
                    className="text-[11px] font-mono bg-[#FFF7F0] hover:bg-[#FFF0E4] hover:text-[#FF6A00] text-[#525252] px-2.5 py-1 rounded-lg border border-[#FF6A00]/20 transition-colors cursor-pointer"
                  >
                    {code}
                  </button>
                ))}
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
