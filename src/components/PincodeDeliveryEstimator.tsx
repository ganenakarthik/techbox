"use client";

import React, { useState, useEffect } from "react";
import { Truck, MapPin, CheckCircle2, ShieldCheck, Clock, FileText } from "lucide-react";

export interface PincodeDeliveryInfo {
  pincode: string;
  city: string;
  state: string;
  deliveryDate: string;
  isExpress: boolean;
  shippingFeeText: string;
}

export function calculateDeliveryEstimate(pincode: string): PincodeDeliveryInfo | null {
  const cleanPin = pincode.trim().replace(/\D/g, "");
  if (cleanPin.length !== 6) return null;

  const prefix2 = cleanPin.substring(0, 2);
  const now = new Date();

  // Hyderabad & Telangana: Same-Day / Next-Day
  if (prefix2 === "50") {
    const delivery = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    return {
      pincode: cleanPin,
      city: "Hyderabad / Secunderabad",
      state: "Telangana",
      deliveryDate: delivery.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
      isExpress: true,
      shippingFeeText: "FREE Express Shipping",
    };
  }

  // Bengaluru & Karnataka: 1-2 Days
  if (prefix2 === "56" || prefix2 === "57" || prefix2 === "58" || prefix2 === "59") {
    const delivery = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    return {
      pincode: cleanPin,
      city: "Bengaluru & Karnataka",
      state: "Karnataka",
      deliveryDate: delivery.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
      isExpress: true,
      shippingFeeText: "Fast Surface Express",
    };
  }

  // Chennai & Tamil Nadu, Andhra Pradesh: 2 Days
  if (prefix2 === "60" || prefix2 === "61" || prefix2 === "62" || prefix2 === "63" || prefix2 === "64" || prefix2 === "51" || prefix2 === "52" || prefix2 === "53") {
    const delivery = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    return {
      pincode: cleanPin,
      city: "South India Hubs",
      state: "Tamil Nadu / Andhra Pradesh",
      deliveryDate: delivery.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
      isExpress: true,
      shippingFeeText: "Express Air Delivery",
    };
  }

  // Mumbai, Pune & Maharashtra: 2-3 Days
  if (prefix2 === "40" || prefix2 === "41" || prefix2 === "42" || prefix2 === "43" || prefix2 === "44") {
    const delivery = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    return {
      pincode: cleanPin,
      city: "Mumbai & Maharashtra",
      state: "Maharashtra",
      deliveryDate: delivery.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
      isExpress: true,
      shippingFeeText: "Express Air Delivery",
    };
  }

  // Delhi NCR & North: 2-3 Days
  if (prefix2 === "11" || prefix2 === "12" || prefix2 === "20") {
    const delivery = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    return {
      pincode: cleanPin,
      city: "Delhi NCR",
      state: "North Hub",
      deliveryDate: delivery.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
      isExpress: true,
      shippingFeeText: "Express Air Delivery",
    };
  }

  // Rest of India: 3-4 Days
  const delivery = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);
  return {
    pincode: cleanPin,
    city: "All India Serviceable",
    state: "India",
    deliveryDate: delivery.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
    isExpress: false,
    shippingFeeText: "Standard Inspected Express",
  };
}

interface PincodeDeliveryEstimatorProps {
  className?: string;
  compact?: boolean;
}

export const PincodeDeliveryEstimator: React.FC<PincodeDeliveryEstimatorProps> = ({
  className = "",
  compact = false,
}) => {
  const [pincodeInput, setPincodeInput] = useState("500001");
  const [estimate, setEstimate] = useState<PincodeDeliveryInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Load persisted pincode or default to Hyderabad
    const savedPin = typeof window !== "undefined" ? localStorage.getItem("partsly_pincode") : null;
    const initialPin = savedPin || "500001";
    setPincodeInput(initialPin);
    const est = calculateDeliveryEstimate(initialPin);
    setEstimate(est);
  }, []);

  const handleCheck = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    const cleanPin = pincodeInput.trim().replace(/\D/g, "");
    if (cleanPin.length !== 6) {
      setError("Please enter a valid 6-digit postal pincode.");
      return;
    }

    const est = calculateDeliveryEstimate(cleanPin);
    if (!est) {
      setError("Could not verify pincode. Please check and try again.");
      return;
    }

    setEstimate(est);
    if (typeof window !== "undefined") {
      localStorage.setItem("partsly_pincode", cleanPin);
    }
  };

  return (
    <div
      className={`rounded-2xl border border-[#171717]/10 bg-white p-4 text-xs font-sans shadow-xs transition-all ${className}`}
    >
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 font-heading font-extrabold text-[#171717]">
          <Truck className="w-4 h-4 text-[#FF6A00]" />
          <span>Delivery Options &amp; Serviceability</span>
        </div>
        {estimate?.isExpress && (
          <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
            ⚡ Express Route
          </span>
        )}
      </div>

      <form onSubmit={handleCheck} className="flex items-center gap-2 mb-3">
        <div className="relative flex-1">
          <MapPin className="w-3.5 h-3.5 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            maxLength={6}
            value={pincodeInput}
            onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ""))}
            placeholder="Enter 6-digit Pincode"
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#171717]/15 font-mono text-xs text-[#171717] focus:outline-none focus:border-[#FF6A00] bg-[#FAF9F6]"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#171717] hover:bg-[#262626] text-white font-heading font-bold text-xs transition-all cursor-pointer shadow-xs active:scale-95 shrink-0"
        >
          Check
        </button>
      </form>

      {error && <div className="text-[11px] text-rose-600 font-medium mb-2">{error}</div>}

      {estimate && (
        <div className="space-y-2 pt-1 border-t border-[#171717]/8">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#525252]">Estimated Delivery:</span>
            <span className="font-heading font-bold text-[#171717] text-right">
              {estimate.deliveryDate}{" "}
              <span className="text-[10px] text-emerald-700 font-mono block sm:inline">
                ({estimate.city})
              </span>
            </span>
          </div>

          {!compact && (
            <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-[#525252]">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Free Shipping &gt; ₹1,000</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>100% Tested Genuine</span>
              </div>
              <div className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>GST Tax Invoice</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
                <span>Dispatched in 24h</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
