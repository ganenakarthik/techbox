"use client";

import React, { useState, useEffect } from "react";
import {
  Truck,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Loader2,
} from "lucide-react";

export interface PincodeDeliveryInfo {
  pincode: string;
  city: string;
  state: string;
  deliveryDate: string;
  isExpress: boolean;
  shippingFeeText: string;
}

const VALID_INDIA_POST_PREFIXES = new Set([
  // Delhi, Haryana, Punjab, Chandigarh, HP, J&K, Ladakh
  "11", "12", "13", "14", "15", "16", "17", "18", "19",
  // Uttar Pradesh, Uttarakhand
  "20", "21", "22", "23", "24", "25", "26", "27", "28",
  // Rajasthan, Gujarat, Daman & Diu, Dadra & Nagar Haveli
  "30", "31", "32", "33", "34", "36", "37", "38", "39",
  // Maharashtra, Goa, Madhya Pradesh, Chhattisgarh
  "40", "41", "42", "43", "44", "45", "46", "47", "48", "49",
  // Telangana, Andhra Pradesh, Karnataka
  "50", "51", "52", "53", "56", "57", "58", "59",
  // Tamil Nadu, Puducherry, Kerala, Lakshadweep
  "60", "61", "62", "63", "64", "67", "68", "69",
  // West Bengal, Sikkim, Odisha, Assam, North East India
  "70", "71", "72", "73", "74", "75", "76", "77", "78", "79",
  // Bihar, Jharkhand
  "80", "81", "82", "83", "84", "85",
]);

const SYNTHETIC_INVALID_PINS = new Set([
  "111111",
  "222222",
  "333333",
  "444444",
  "555555",
  "666666",
  "777777",
  "888888",
  "123456",
  "654321",
]);

export function calculateDeliveryEstimate(
  pincode: string
): PincodeDeliveryInfo | null {
  const cleanPin = pincode.trim();
  if (!/^[1-8][0-9]{5}$/.test(cleanPin)) return null;
  if (SYNTHETIC_INVALID_PINS.has(cleanPin)) return null;

  const prefix2 = cleanPin.substring(0, 2);
  if (!VALID_INDIA_POST_PREFIXES.has(prefix2)) return null;

  const now = new Date();

  // Hyderabad & Telangana: Same-Day / Next-Day
  if (prefix2 === "50") {
    const delivery = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    return {
      pincode: cleanPin,
      city: "Hyderabad / Secunderabad",
      state: "Telangana",
      deliveryDate: delivery.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
      isExpress: true,
      shippingFeeText: "Same / Next-Day Dispatch",
    };
  }

  // Bengaluru & Karnataka: 1-2 Days
  if (
    prefix2 === "56" ||
    prefix2 === "57" ||
    prefix2 === "58" ||
    prefix2 === "59"
  ) {
    const delivery = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    return {
      pincode: cleanPin,
      city: "Bengaluru & Karnataka",
      state: "Karnataka",
      deliveryDate: delivery.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
      isExpress: true,
      shippingFeeText: "Fast Surface Express",
    };
  }

  // Chennai & Tamil Nadu, Andhra Pradesh: 2 Days
  if (
    prefix2 === "60" ||
    prefix2 === "61" ||
    prefix2 === "62" ||
    prefix2 === "63" ||
    prefix2 === "64" ||
    prefix2 === "51" ||
    prefix2 === "52" ||
    prefix2 === "53"
  ) {
    const delivery = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    return {
      pincode: cleanPin,
      city: "South India Hubs",
      state: "Tamil Nadu / Andhra Pradesh",
      deliveryDate: delivery.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
      isExpress: true,
      shippingFeeText: "Express Air Delivery",
    };
  }

  // Mumbai, Pune & Maharashtra: 2-3 Days
  if (
    prefix2 === "40" ||
    prefix2 === "41" ||
    prefix2 === "42" ||
    prefix2 === "43" ||
    prefix2 === "44"
  ) {
    const delivery = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    return {
      pincode: cleanPin,
      city: "Mumbai & Maharashtra",
      state: "Maharashtra",
      deliveryDate: delivery.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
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
      deliveryDate: delivery.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
      isExpress: true,
      shippingFeeText: "Express Air Delivery",
    };
  }

  // Rest of serviceable India: 3-4 Days
  const delivery = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);
  return {
    pincode: cleanPin,
    city: "All India Serviceable",
    state: "India",
    deliveryDate: delivery.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }),
    isExpress: false,
    shippingFeeText: "Standard Tracked Express",
  };
}

interface PostalApiEntry {
  Status?: string;
  PostOffice?: Array<{
    Name?: string;
    District?: string;
    State?: string;
  }> | null;
}

interface PincodeDeliveryEstimatorProps {
  className?: string;
  compact?: boolean;
}

export const PincodeDeliveryEstimator: React.FC<PincodeDeliveryEstimatorProps> = ({
  className = "",
  compact = false,
}) => {
  const [pincodeInput, setPincodeInput] = useState("");
  const [estimate, setEstimate] = useState<PincodeDeliveryInfo | null>(null);
  const [verifiedArea, setVerifiedArea] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    const savedPin =
      typeof window !== "undefined"
        ? localStorage.getItem("partsly_pincode")
        : null;
    if (savedPin) {
      const est = calculateDeliveryEstimate(savedPin);
      if (est) {
        setPincodeInput(savedPin);
        setEstimate(est);
        setVerifiedArea(`${est.city}, ${est.state}`);
      }
    }
  }, []);

  const handleCheck = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setVerifiedArea(null);

    const cleanPin = pincodeInput.trim().replace(/\D/g, "");
    if (cleanPin.length !== 6) {
      setEstimate(null);
      setError("Please enter a valid 6-digit Indian postal pincode.");
      return;
    }

    const est = calculateDeliveryEstimate(cleanPin);
    if (!est) {
      setEstimate(null);
      setError(
        `Delivery is not available to pincode ${cleanPin}. Please check your postal code.`
      );
      return;
    }

    setIsChecking(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(
        `https://api.postalpincode.in/pincode/${cleanPin}`,
        { signal: controller.signal }
      );
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = (await res.json()) as PostalApiEntry[];
        const first = Array.isArray(data) ? data[0] : null;
        if (first?.Status === "Error") {
          setEstimate(null);
          setError(
            `Delivery is not available to pincode ${cleanPin} (invalid or unserviceable area).`
          );
          return;
        }
        const po = first?.PostOffice?.[0];
        if (po) {
          const areaParts = [po.Name, po.District, po.State]
            .filter(Boolean)
            .join(", ");
          setVerifiedArea(areaParts || `${est.city}, ${est.state}`);
        } else {
          setVerifiedArea(`${est.city}, ${est.state}`);
        }
      } else {
        setVerifiedArea(`${est.city}, ${est.state}`);
      }
    } catch {
      // Fallback to verified offline regional mapping if live postal lookup is unreachable
      setVerifiedArea(`${est.city}, ${est.state}`);
    } finally {
      setIsChecking(false);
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
          <span>Delivery Availability Check</span>
        </div>
        {estimate?.isExpress && (
          <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
            Express Route
          </span>
        )}
      </div>

      <form onSubmit={handleCheck} className="flex items-center gap-2 mb-3">
        <div className="relative flex-1">
          <MapPin className="w-3.5 h-3.5 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pincodeInput}
            onChange={(e) => {
              const next = e.target.value.replace(/\D/g, "");
              setPincodeInput(next);
              setError(null);
              if (estimate && next !== estimate.pincode) {
                setEstimate(null);
                setVerifiedArea(null);
              }
            }}
            placeholder="Enter 6-digit Pincode"
            aria-label="Enter 6-digit delivery pincode"
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#171717]/15 font-mono text-xs text-[#171717] focus:outline-none focus:border-[#FF6A00] bg-[#FAF9F6]"
          />
        </div>
        <button
          type="submit"
          disabled={isChecking}
          className="px-4 py-2 rounded-xl bg-[#171717] hover:bg-[#262626] disabled:opacity-60 text-white font-heading font-bold text-xs transition-all cursor-pointer shadow-xs active:scale-95 shrink-0 inline-flex items-center gap-1.5"
        >
          {isChecking && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>{isChecking ? "Checking" : "Check"}</span>
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700 font-medium"
        >
          <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {estimate && !error && (
        <div className="space-y-2 pt-2 border-t border-[#171717]/8">
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-[11px] text-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <div className="space-y-0.5">
              <div className="font-bold">
                Delivery available to {estimate.pincode}
              </div>
              <div className="text-emerald-700">
                {verifiedArea || `${estimate.city}, ${estimate.state}`}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-[#525252]">Estimated Delivery:</span>
            <span className="font-heading font-bold text-[#171717] text-right">
              {estimate.deliveryDate} ({estimate.shippingFeeText})
            </span>
          </div>

          {!compact && (
            <div className="grid grid-cols-2 gap-2 pt-1.5 text-[11px] text-[#525252]">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
                <span>Same-Day Hyderabad Dispatch</span>
              </div>
              <div className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>GST Tax Invoice</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
