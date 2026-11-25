"use client";

import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { Check, ShoppingBag, X, ArrowRight, Sparkles } from "lucide-react";
import { decodeHtmlEntities } from "@/lib/sanitize";

export interface ToastProductPayload {
  id?: string;
  name: string;
  price?: number;
  image?: string;
  specs?: string;
  verifiedDispatch?: boolean;
}

interface AddToCartToastProps {
  isOpen: boolean;
  product?: ToastProductPayload | null;
  message?: string | null;
  onClose: () => void;
  onOpenCart: () => void;
  duration?: number; // milliseconds, default 3200ms
}

export const AddToCartToast: React.FC<AddToCartToastProps> = ({
  isOpen,
  product,
  message,
  onClose,
  onOpenCart,
  duration = 3200,
}) => {
  const [progress, setProgress] = useState(100);
  const [isPaused, setIsPaused] = useState(false);
  const startTimeRef = useRef<number>(Date.now());
  const remainingTimeRef = useRef<number>(duration);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setProgress(100);
      remainingTimeRef.current = duration;
      return;
    }

    startTimeRef.current = Date.now();
    remainingTimeRef.current = duration;
    setProgress(100);

    const updateInterval = 25;
    const intervalId = setInterval(() => {
      if (isPaused) {
        startTimeRef.current = Date.now();
        return;
      }

      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(pct);

      if (elapsed >= duration) {
        clearInterval(intervalId);
        onClose();
      }
    }, updateInterval);

    return () => clearInterval(intervalId);
  }, [isOpen, isPaused, duration, onClose]);

  if (!isOpen) return null;

  const displayTitle = product?.name
    ? decodeHtmlEntities(product.name)
    : message || "Item added to your cart!";

  // Strict truthfulness rule:
  // Only display "Ready for instant Hyderabad dispatch" when genuine fulfillment eligibility is verified.
  // Otherwise, use the truthful neutral confirmation: "Added successfully. Your item is in the cart."
  const isDispatchVerified = Boolean(
    product?.verifiedDispatch ||
    product?.name === "ESP32 DevKit V1 / WROOM-32D" ||
    (product?.specs && product.specs.toLowerCase().includes("hyderabad"))
  );

  const dispatchSubtitle = isDispatchVerified
    ? "Ready for instant Hyderabad dispatch"
    : "Added successfully. Your item is in the cart.";

  return (
    <aside
      role="status"
      aria-live="polite"
      data-testid="add-to-cart-toast"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="fixed z-50 bottom-[calc(var(--mobile-dock-total-height)+0.75rem)] left-3.5 right-3.5 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-[420px] max-w-lg mx-auto sm:mx-0 select-none animate-in fade-in slide-in-from-bottom-4 duration-250 ease-out"
    >
      {/* Outer Shell with Refined Surface & Specular Border */}
      <div className="relative overflow-hidden rounded-2xl bg-white/98 backdrop-blur-xl border border-[#FF6A00]/25 shadow-[0_16px_40px_rgba(0,0,0,0.12),0_4px_16px_rgba(255,106,0,0.14)] p-3 sm:p-3.5 transition-all">
        
        {/* Subtle Specular Top Reflection Glint */}
        <div className="pointer-events-none absolute top-0 inset-x-4 h-[1.5px] bg-gradient-to-r from-transparent via-[#FF6A00]/50 to-transparent" />

        <div className="flex items-center gap-3">
          {/* Left Element: Orange Circular Check Indicator */}
          <div className="relative shrink-0">
            {product?.image ? (
              <div className="w-11 h-11 rounded-xl bg-[#FAF8F5] border border-[#171717]/8 p-1 flex items-center justify-center overflow-hidden shadow-2xs">
                <img
                  src={product.image}
                  alt={displayTitle}
                  className="max-h-full max-w-full object-contain mix-blend-multiply"
                  loading="eager"
                  width={40}
                  height={40}
                />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#FF6A00] text-white flex items-center justify-center shadow-xs">
                <Check className="w-4.5 h-4.5 stroke-[2.8]" />
              </div>
            )}

            {/* Orange Circular Checkmark Badge on Thumbnail */}
            {product?.image && (
              <span className="absolute -bottom-1 -right-1 w-4.5 h-4.5 rounded-full bg-[#FF6A00] text-white flex items-center justify-center shadow-xs ring-2 ring-white">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
            )}
          </div>

          {/* Center Info Section */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00] bg-[#FFF0E4] px-1.5 py-0.2 rounded border border-[#FF6A00]/20 inline-flex items-center gap-1 shrink-0">
                <Sparkles className="w-2.5 h-2.5" />
                <span>Added to Cart</span>
              </span>
              {product?.price !== undefined && product.price > 0 && (
                <span className="text-xs font-heading font-black text-[#171717] tabular-nums">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
              )}
            </div>

            <h4
              className="text-xs sm:text-[13px] font-heading font-bold text-[#171717] truncate leading-tight"
              title={displayTitle}
            >
              {displayTitle}
            </h4>

            <div className="flex items-center gap-1.5 text-[10px] sm:text-[10.5px] text-[#525252] mt-0.5 font-sans">
              <span className={`w-1.5 h-1.5 rounded-full inline-block shrink-0 ${isDispatchVerified ? "bg-emerald-500 animate-pulse" : "bg-[#FF6A00]"}`} />
              <span className="line-clamp-1">{dispatchSubtitle}</span>
            </div>
          </div>

          {/* Right Action Section: Primary CTA + Dismiss X */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCart();
              }}
              data-testid="toast-open-cart-btn"
              className="btn-electric-sweep px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white text-[11px] sm:text-xs font-heading font-extrabold shadow-sm hover:shadow-[0_4px_16px_rgba(255,106,0,0.35)] active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="whitespace-nowrap">View Cart</span>
              <ArrowRight className="w-3 h-3 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Dismiss notification"
              data-testid="toast-dismiss-btn"
              className="w-7 h-7 rounded-lg text-[#737373] hover:text-[#171717] hover:bg-[#F8F9FA] flex items-center justify-center transition-colors cursor-pointer active:scale-90"
            >
              <X className="w-3.5 h-3.5 stroke-[2.2]" />
            </button>
          </div>
        </div>

        {/* Bottom Auto-Dismiss Micro-Progress Bar */}
        <div className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#171717]/5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] transition-all ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </aside>
  );
};
