"use client";

import React, { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { decodeHtmlEntities } from "@/lib/sanitize";
import {
  ShoppingCart,
  X,
  Truck,
  Trash2,
  ArrowRight,
  ShieldCheck,
  ChevronUp,
  ChevronDown,
  Tag,
  CheckCircle2,
} from "lucide-react";

export const CartDrawerGlobal: React.FC = () => {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    isCartOpen,
    setIsCartOpen,
    subtotal,
    gstAmount,
    shippingFee,
    grandTotal,
    applyPromoCode,
    removeCoupon,
    promoCode,
    discountAmount,
    clearCart,
  } = useCart();
  const router = useRouter();

  const [inputCoupon, setInputCoupon] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{ text: string; isError: boolean } | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [isPriceBreakdownOpen, setIsPriceBreakdownOpen] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const freeShippingThreshold = 1000;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = inputCoupon.trim().toUpperCase();
    if (!code) return;
    const ok = applyPromoCode(code);
    if (ok) {
      setCouponFeedback({ text: `Code "${code}" applied to your cart.`, isError: false });
      setInputCoupon("");
    } else {
      setCouponFeedback({ text: "Invalid code. Try 'PARTSLY10' or 'MAKER10'.", isError: true });
    }
  };

  const handleRemove = (id: string) => {
    setRemovingId(id);
    setTimeout(() => {
      removeFromCart(id);
      setRemovingId(null);
    }, 200);
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    router.push("/cart");
  };

  if (!isCartOpen) return null;

  return (
    <div
      onClick={() => setIsCartOpen(false)}
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-md animate-in fade-in duration-200 select-none"
    >
      {/* Sliding Pure White Drawer */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-md bg-white text-[#171717] border-l border-[#FF6A00]/20 flex flex-col justify-between h-full shadow-2xl animate-in slide-in-from-right duration-250 ease-out overflow-hidden"
      >
        {/* Soft Ambient Glow Backlight behind drawer */}
        <div className="pointer-events-none absolute -left-20 top-1/4 w-40 h-80 rounded-full bg-[#FF6A00]/10 blur-3xl" />

        {/* ===================================================================== */}
        {/* DRAWER HEADER                                                         */}
        {/* ===================================================================== */}
        <div className="flex items-center justify-between gap-2 px-4 py-3.5 sm:px-5 sm:py-4 bg-white border-b border-[#171717]/8 relative z-10 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FFF0E4] to-[#FFE2CE] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25 shadow-xs shrink-0">
              <ShoppingCart className="w-5 h-5 text-[#FF6A00]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-heading text-base sm:text-lg font-extrabold text-[#171717] tracking-tight truncate">
                Your Hardware Cart
              </h3>
              <p className="text-[11px] text-[#737373] font-mono truncate">
                {totalItems} component{totalItems !== 1 ? "s" : ""} &middot; Express dispatch
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-[11px] font-heading font-bold text-[#737373] hover:text-rose-600 px-2.5 py-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
                title="Empty Entire Cart"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span>Clear</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              aria-label="Close cart"
              className="w-9 h-9 rounded-full bg-[#171717]/5 hover:bg-[#FFF0E4] hover:text-[#FF6A00] text-[#737373] flex items-center justify-center transition-colors cursor-pointer active:scale-95 shrink-0"
              title="Close Cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* DRAWER ITEMS BODY (Independent Scrolling)                              */}
        {/* ===================================================================== */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3 relative z-10 bg-[#FAFAFA]">
          {/* Free Shipping Dynamic Progress Indicator */}
          <div
            className={`rounded-2xl border p-3 space-y-2 shadow-2xs ${
              amountNeededForFreeShipping === 0
                ? "bg-emerald-50/70 border-emerald-200"
                : "bg-gradient-to-br from-[#FFFBF8] to-[#FFF4EB] border-[#FF6A00]/20"
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-heading text-[#171717]">
              <span className="flex items-center gap-1.5 font-bold min-w-0">
                <Truck
                  className={`w-4 h-4 shrink-0 ${
                    amountNeededForFreeShipping === 0 ? "text-emerald-600" : "text-[#FF6A00]"
                  }`}
                />
                {amountNeededForFreeShipping === 0 ? (
                  <span className="text-emerald-700 font-extrabold uppercase tracking-wider text-[11px] flex items-center gap-1 truncate">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">Unlocked FREE Express Shipping</span>
                  </span>
                ) : (
                  <span className="truncate text-[11.5px]">
                    Add <strong className="text-[#FF6A00] font-mono">₹{amountNeededForFreeShipping.toLocaleString("en-IN")}</strong> for FREE shipping
                  </span>
                )}
              </span>
              <span className="text-[11px] text-[#737373] font-mono font-bold whitespace-nowrap shrink-0">
                {amountNeededForFreeShipping === 0
                  ? "₹1,000+ qualified"
                  : `₹${subtotal.toLocaleString("en-IN")} / ₹1,000`}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#171717]/10 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 rounded-full ${
                  amountNeededForFreeShipping === 0
                    ? "bg-gradient-to-r from-emerald-500 to-emerald-600"
                    : "bg-gradient-to-r from-[#FF6A00] via-[#FF8A24] to-[#FFA756]"
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="relative w-20 h-20 mx-auto rounded-3xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/20 shadow-xs">
                <ShoppingCart className="w-8 h-8 opacity-60" />
                <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white border border-[#FF6A00]/30 text-[#FF6A00] text-xs font-mono font-bold flex items-center justify-center">
                  0
                </span>
              </div>
              <div>
                <h4 className="text-base font-heading font-extrabold text-[#171717]">Your Cart is Empty</h4>
                <p className="text-xs text-[#737373] max-w-xs mx-auto font-sans mt-1">
                  Discover genuine microcontrollers, sensors, custom PCBs, and robotics kits ready for express dispatch.
                </p>
              </div>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  router.push("/catalog");
                }}
                className="btn-electric-sweep px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white font-heading text-xs font-extrabold shadow-sm transition-all cursor-pointer active:scale-95"
              >
                Explore Components &rarr;
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => {
                const displayName = decodeHtmlEntities(item.name);
                const displaySpecs = decodeHtmlEntities(item.specs);

                return (
                  <div
                    key={item.id}
                    className={`bg-white rounded-2xl p-3 sm:p-3.5 border border-[#171717]/8 flex flex-col gap-2 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:border-[#FF6A00]/40 hover:shadow-[0_6px_20px_rgba(255,106,0,0.07)] transition-all signature-surface ${
                      removingId === item.id ? "opacity-0 scale-95 duration-200" : "opacity-100 duration-200"
                    }`}
                  >
                    {/* Top Row: Image, Decoded Product Name, and Delete Button */}
                    <div className="flex items-start gap-3">
                      <Link
                        href={`/product/${item.id}`}
                        onClick={() => setIsCartOpen(false)}
                        className="w-14 h-14 rounded-xl bg-[#F4F5F6] p-1.5 flex-shrink-0 flex items-center justify-center overflow-hidden border border-[#171717]/6"
                      >
                        <img
                          src={item.image}
                          alt={displayName}
                          width={56}
                          height={56}
                          loading="lazy"
                          decoding="async"
                          className="max-h-full max-w-full object-contain mix-blend-multiply drop-shadow-xs"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/product/${item.id}`}
                            onClick={() => setIsCartOpen(false)}
                            className="font-heading text-xs sm:text-[13px] font-bold text-[#171717] hover:text-[#FF6A00] transition-colors line-clamp-2 leading-snug"
                          >
                            {displayName}
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleRemove(item.id)}
                            className="w-7 h-7 -mr-1 -mt-1 rounded-lg hover:bg-rose-50 text-[#94A3B8] hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                            title="Remove from Cart"
                            aria-label={`Remove ${displayName} from cart`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {displaySpecs && (
                          <p className="text-[10.5px] text-[#737373] truncate font-mono mt-0.5">
                            {displaySpecs}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Bottom Row: Clear Price Breakdown & Un-cramped Quantity Controls */}
                    <div className="flex items-center justify-between pt-2 border-t border-[#171717]/5 gap-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-heading font-black text-sm sm:text-base text-[#171717] tabular-nums">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </span>
                        <span className="text-[10px] text-[#737373] font-mono">
                          (₹{item.price.toLocaleString("en-IN")} each)
                        </span>
                      </div>

                      <div className="flex items-center bg-[#FAF8F5] rounded-xl p-0.5 border border-[#171717]/10 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                          disabled={item.quantity <= 1}
                          className="w-7 h-7 min-w-[28px] min-h-[28px] flex items-center justify-center rounded-lg bg-white text-[#171717] hover:bg-[#FFF0E4] hover:text-[#FF6A00] disabled:opacity-30 disabled:cursor-not-allowed text-sm font-heading font-extrabold shadow-2xs cursor-pointer active:scale-90 transition-all"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-7 text-center text-xs font-heading font-extrabold text-[#171717] tabular-nums inline-flex items-center justify-center">
                          <RollingNumber value={item.quantity} />
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          disabled={item.quantity >= 99}
                          className="w-7 h-7 min-w-[28px] min-h-[28px] flex items-center justify-center rounded-lg bg-white text-[#171717] hover:bg-[#FFF0E4] hover:text-[#FF6A00] disabled:opacity-30 disabled:cursor-not-allowed text-sm font-heading font-extrabold shadow-2xs cursor-pointer active:scale-90 transition-all"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ===================================================================== */}
        {/* COMPACT STICKY BOTTOM CHECKOUT PANEL WITH EXPANDABLE BREAKDOWN         */}
        {/* ===================================================================== */}
        {cart.length > 0 && (
          <div className="shrink-0 bg-white border-t border-[#FF6A00]/20 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] relative z-20 pb-[max(1rem,env(safe-area-inset-bottom))]">
            
            {/* Expandable Breakdown Drawer (Toggled by user or visible on detail) */}
            {isPriceBreakdownOpen && (
              <div className="p-4 sm:p-5 border-b border-[#171717]/8 bg-[#FFFDFB] space-y-3 animate-in slide-in-from-bottom-2 duration-200">
                {/* Promo Code Input */}
                <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inputCoupon}
                      onChange={(e) => setInputCoupon(e.target.value)}
                      placeholder="Promo code (e.g. PARTSLY10)"
                      className="flex-1 bg-white border border-[#171717]/15 px-3 py-2 rounded-xl text-xs text-[#171717] uppercase placeholder:normal-case placeholder:text-[#94A3B8] focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 font-mono shadow-2xs"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#FF6A00] hover:bg-[#E65F00] text-white rounded-xl text-xs font-heading font-extrabold transition-all cursor-pointer active:scale-95 shadow-xs"
                    >
                      Apply
                    </button>
                  </div>
                  {promoCode && removeCoupon && (
                    <div className="flex items-center justify-between text-[11px] font-mono bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg border border-emerald-200">
                      <span className="flex items-center gap-1 font-bold">
                        <Tag className="w-3 h-3" />
                        <span>{promoCode} applied</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          removeCoupon();
                          setCouponFeedback(null);
                        }}
                        className="text-emerald-700 hover:text-rose-600 font-bold underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  {couponFeedback && (
                    <p
                      className={`text-[11px] font-heading font-bold pl-1 ${
                        couponFeedback.isError ? "text-rose-600" : "text-emerald-700"
                      }`}
                    >
                      {couponFeedback.text}
                    </p>
                  )}
                </form>

                {/* Transparent Detailed Price Calculations */}
                <div className="space-y-2 pt-1 text-xs font-heading">
                  <div className="flex justify-between text-[#525252]">
                    <span className="font-sans">Items Subtotal ({totalItems} items)</span>
                    <span className="tabular-nums text-[#171717] font-bold">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span className="font-sans">Maker Promo Discount ({promoCode || "Applied"})</span>
                      <span className="tabular-nums">-₹{discountAmount.toLocaleString("en-IN")}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-[#737373] text-[11px]">
                    <span className="font-sans flex items-center gap-1.5">
                      <span>GST (18% inclusive)</span>
                      <span className="text-[10px] text-emerald-700 font-extrabold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                        Included in prices
                      </span>
                    </span>
                    <span className="tabular-nums text-[#737373] font-mono">
                      ₹{gstAmount.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between text-[#525252]">
                    <span className="font-sans">Hyderabad Express Delivery</span>
                    <span className="tabular-nums text-emerald-700 font-extrabold">
                      {shippingFee === 0 ? "FREE" : `₹${shippingFee.toLocaleString("en-IN")}`}
                    </span>
                  </div>
                </div>

                {/* Assurance footer inside breakdown */}
                <div className="pt-2 border-t border-[#171717]/6 flex items-center justify-between text-[10px] text-[#737373]">
                  <span className="flex items-center gap-1 text-emerald-700 font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Razorpay 256-Bit SSL Encrypted</span>
                  </span>
                  <span>Tracked Delivery</span>
                </div>
              </div>
            )}

            {/* Compact Sticky Bar (Always visible, ~70px, never obscures the cart items!) */}
            <div className="px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3 bg-white">
              <div className="min-w-0">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-heading font-black text-lg sm:text-xl text-[#171717] tabular-nums tracking-tight">
                    ₹{grandTotal.toLocaleString("en-IN")}
                  </span>
                  {shippingFee === 0 && (
                    <span className="text-[9.5px] font-heading font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                      FREE Ship
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIsPriceBreakdownOpen(!isPriceBreakdownOpen)}
                  className="text-[11px] font-heading font-extrabold text-[#C44D00] hover:text-[#A83D00] flex items-center gap-0.5 cursor-pointer transition-colors mt-0.5"
                >
                  <span>{isPriceBreakdownOpen ? "Hide Breakdown" : "View Breakdown & GST"}</span>
                  <ChevronUp
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isPriceBreakdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              {/* Direct Checkout CTA Button */}
              <button
                onClick={handleProceedToCheckout}
                className="btn-electric-sweep flex items-center justify-center gap-2 bg-[#FF6A00] hover:bg-[#E65F00] text-white py-3 px-5 sm:px-6 rounded-2xl font-heading text-xs sm:text-sm font-extrabold shadow-[0_4px_16px_rgba(255,106,0,0.32)] active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
