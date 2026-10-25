"use client";

import React, { useState } from "react";
import Link from "next/link";

export const TopUtilityBar: React.FC = () => {
  const [pincode, setPincode] = useState("560012");
  const [locationName, setLocationName] = useState("Bangalore, Karnataka");
  const [isPincodeModalOpen, setIsPincodeModalOpen] = useState(false);
  const [tempPincode, setTempPincode] = useState("");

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
      <div className="w-full bg-[#050608] text-[#8e95a5] text-[11px] font-['Inter'] border-b border-white/[0.06] hidden md:block">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-8 flex items-center justify-between">
          {/* Location Delivery Selector (Amazon / Flipkart Style) */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsPincodeModalOpen(true)}
              className="flex items-center gap-1.5 text-white/90 hover:text-[#ff6a00] transition-colors group cursor-pointer"
            >
              <span className="material-symbols-outlined text-[#ff6a00] text-sm group-hover:animate-bounce">
                location_on
              </span>
              <span>
                Deliver to: <strong className="text-white font-semibold">{locationName} ({pincode})</strong>
              </span>
              <span className="text-[10px] text-[#ff6a00] underline font-medium ml-1">Change</span>
            </button>
            <span className="text-white/20">|</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Orders placed before 4:00 PM dispatch today
            </span>
          </div>

          {/* Utility Quick Links */}
          <div className="flex items-center gap-4">
            <Link href="/projects" className="hover:text-white transition-colors flex items-center gap-1">
              <span className="text-[#ff6a00]">✦</span>
              <span>Rex AI Hardware Copilot</span>
            </Link>
            <span className="text-white/20">|</span>
            <Link href="/cart" className="hover:text-white transition-colors">
              Campus Lab Desk
            </Link>
            <span className="text-white/20">|</span>
            <Link href="/sourcing" className="hover:text-white transition-colors">
              Bulk Quote / RFQ
            </Link>
            <span className="text-white/20">|</span>
            <Link href="/account" className="hover:text-white transition-colors">
              Track Order
            </Link>
          </div>
        </div>
      </div>

      {/* Pincode Selector Modal */}
      {isPincodeModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#121316] text-white w-full max-w-sm rounded-2xl p-6 border border-white/10 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsPincodeModalOpen(false)}
              className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
            <div className="flex items-center gap-2 mb-2 text-[#ff6a00]">
              <span className="material-symbols-outlined text-2xl">local_shipping</span>
              <h3 className="font-['Space_Grotesk'] text-lg font-bold text-white">Choose your location</h3>
            </div>
            <p className="text-xs text-[#8e95a5] mb-4">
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
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#ff6a00] font-mono"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white rounded-xl text-xs font-['Space_Grotesk'] font-bold transition-all shadow-[0_0_15px_rgba(255,106,0,0.4)]"
                >
                  Apply
                </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {["560012", "110001", "400001", "600001", "500001"].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setTempPincode(code);
                    }}
                    className="text-[11px] bg-white/5 hover:bg-white/10 text-white/80 px-2.5 py-1 rounded-lg border border-white/5"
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
