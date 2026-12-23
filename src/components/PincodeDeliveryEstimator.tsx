"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Truck,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Loader2,
} from "lucide-react";
import {
  fetchPincodeAddress,
  isValidIndianPincode,
  PincodeRequestError,
  sanitizePincodeInput,
  type PostOfficeArea,
} from "@/lib/pincode";

export interface PincodeDeliveryInfo {
  pincode: string;
  city: string;
  state: string;
  deliveryDate: string;
  isExpress: boolean;
  shippingFeeText: string;
}

export function calculateDeliveryEstimate(
  pincode: string
): PincodeDeliveryInfo | null {
  const cleanPin = pincode.trim();
  if (!isValidIndianPincode(cleanPin)) return null;

  const prefix2 = cleanPin.substring(0, 2);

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

interface PincodeDeliveryEstimatorProps {
  className?: string;
  compact?: boolean;
  onAddressResolved?: (details: {
    pincode: string;
    area: string;
    city: string;
    state: string;
    areas: PostOfficeArea[];
  }) => void;
}

export const PincodeDeliveryEstimator: React.FC<PincodeDeliveryEstimatorProps> = ({
  className = "",
  compact = false,
  onAddressResolved,
}) => {
  const [pincodeInput, setPincodeInput] = useState("");
  const [estimate, setEstimate] = useState<PincodeDeliveryInfo | null>(null);
  const [areas, setAreas] = useState<PostOfficeArea[]>([]);
  const [selectedAreaName, setSelectedAreaName] = useState("");
  const [verifiedArea, setVerifiedArea] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestSeqRef = useRef(0);

  const clearLookupState = useCallback(() => {
    setEstimate(null);
    setAreas([]);
    setSelectedAreaName("");
    setVerifiedArea(null);
  }, []);

  const formatAreaLabel = (po: PostOfficeArea) =>
    [po.name, po.district, po.state].filter(Boolean).join(", ");

  const performLookup = useCallback(
    async (rawPin: string, persist = true) => {
      const cleanPin = sanitizePincodeInput(rawPin);
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }

      if (cleanPin.length !== 6) {
        clearLookupState();
        setIsChecking(false);
        setError("Please enter a valid 6-digit Indian postal pincode.");
        return;
      }

      const est = calculateDeliveryEstimate(cleanPin);
      if (!est) {
        clearLookupState();
        setIsChecking(false);
        setError(
          `Delivery is not available to pincode ${cleanPin}. Please check your postal code.`
        );
        return;
      }

      const seq = ++requestSeqRef.current;
      const controller = new AbortController();
      abortRef.current = controller;

      setError(null);
      setIsChecking(true);

      try {
        const result = await fetchPincodeAddress(cleanPin, controller.signal);
        if (controller.signal.aborted || seq !== requestSeqRef.current) return;

        const firstArea = result.areas[0];
        const nextAreaName = result.areas.length === 1 ? firstArea.name : "";
        setAreas(result.areas);
        setSelectedAreaName(nextAreaName);
        setEstimate(est);
        setVerifiedArea(
          result.areas.length === 1
            ? formatAreaLabel(firstArea)
            : [result.city, result.state].filter(Boolean).join(", ")
        );

        if (persist && typeof window !== "undefined") {
          localStorage.setItem("partsly_pincode", cleanPin);
        }

        onAddressResolved?.({
          pincode: cleanPin,
          area: nextAreaName,
          city: result.city,
          state: result.state,
          areas: result.areas,
        });
      } catch (err) {
        if (
          controller.signal.aborted ||
          seq !== requestSeqRef.current ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        clearLookupState();
        if (err instanceof PincodeRequestError) {
          setError(err.message);
        } else {
          setError(
            "Could not verify this pincode right now. Please try again."
          );
        }
      } finally {
        if (seq === requestSeqRef.current) {
          setIsChecking(false);
          if (abortRef.current === controller) {
            abortRef.current = null;
          }
        }
      }
    },
    [clearLookupState, onAddressResolved]
  );

  useEffect(() => {
    const savedPin =
      typeof window !== "undefined"
        ? localStorage.getItem("partsly_pincode")
        : null;
    if (savedPin && isValidIndianPincode(savedPin)) {
      setPincodeInput(savedPin);
      void performLookup(savedPin, false);
    }

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [performLookup]);

  const handleInputChange = (rawValue: string) => {
    const next = sanitizePincodeInput(rawValue);
    setPincodeInput(next);
    setError(null);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    requestSeqRef.current += 1;

    // Immediately clear stale address/estimate data when user clears or edits pincode
    if (!estimate || next !== estimate.pincode) {
      clearLookupState();
    }

    if (next.length < 6) {
      setIsChecking(false);
      return;
    }

    if (!isValidIndianPincode(next)) {
      setIsChecking(false);
      setError(
        `Delivery is not available to pincode ${next}. Please check your postal code.`
      );
      return;
    }

    setIsChecking(true);
    debounceRef.current = setTimeout(() => {
      void performLookup(next, true);
    }, 400);
  };

  const handleAreaSelect = (areaName: string) => {
    setSelectedAreaName(areaName);
    const chosen = areas.find((a) => a.name === areaName);
    if (!chosen || !estimate) return;
    setVerifiedArea(formatAreaLabel(chosen));
    onAddressResolved?.({
      pincode: estimate.pincode,
      area: chosen.name,
      city: chosen.district || "",
      state: chosen.state || "",
      areas,
    });
  };

  const handleCheck = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    await performLookup(pincodeInput, true);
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
            onChange={(e) => handleInputChange(e.target.value)}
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

      {isChecking && (
        <div className="flex items-center gap-2 rounded-xl border border-[#171717]/10 bg-[#FAF9F6] px-3 py-2 text-[11px] text-[#525252] mb-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF6A00] shrink-0" />
          <span>Looking up post office &amp; area details…</span>
        </div>
      )}

      {error && !isChecking && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700 font-medium"
        >
          <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {estimate && !error && !isChecking && (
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

          {areas.length > 1 && (
            <div className="space-y-1">
              <label
                htmlFor="pincode-area-select"
                className="block text-[11px] font-semibold text-[#525252]"
              >
                Select Post Office / Area ({areas.length} found)
              </label>
              <select
                id="pincode-area-select"
                value={selectedAreaName}
                onChange={(e) => handleAreaSelect(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#171717]/15 bg-[#FAF9F6] text-xs text-[#171717] focus:outline-none focus:border-[#FF6A00]"
              >
                <option value="">Choose your locality…</option>
                {areas.map((po) => (
                  <option
                    key={`${po.name}-${po.district}`}
                    value={po.name}
                  >
                    {po.name}
                    {po.district ? ` — ${po.district}` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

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
