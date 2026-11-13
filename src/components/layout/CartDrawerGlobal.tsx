"use client";

import React, { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { ShoppingCart, X, Truck, Trash2, ArrowRight, ShieldCheck } from "lucide-react";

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
    discountAmount,
    clearCart,
  } = useCart();
  const router = useRouter();

  const [inputCoupon, setInputCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const freeShippingThreshold = 1000;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon.trim()) return;
    const ok = applyPromoCode(inputCoupon.trim());
    if (ok) {
      setCouponMessage("✓ Code applied! 10% Maker discount added.");
    } else {
      setCouponMessage("Invalid code. Try 'PARTSLY10' or 'MAKER10'");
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
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-md animate-in fade-in duration-300 select-none"
    >
      {/* Sliding Pure White Drawer */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-md bg-white text-[#171717] border-l border-[#FF6A00]/20 flex flex-col justify-between h-full shadow-2xl animate-in slide-in-from-right duration-300 ease-out overflow-hidden"
      >
        {/* Soft Ambient Glow Backlight behind drawer */}
        <div className="pointer-events-none absolute -left-20 top-1/4 w-40 h-80 rounded-full bg-[#FF6A00]/10 blur-3xl" />

        {/* ===================================================================== */}
        {/* DRAWER HEADER                                                         */}
        {/* ===================================================================== */}
        <div className="flex items-center justify-between p-4 sm:p-6 bg-white border-b border-[#171717]/8 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FFF0E4] to-[#FFE2CE] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25 shadow-xs flex-shrink-0">
              <ShoppingCart className="w-5 h-5 text-[#FF6A00]" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-extrabold text-[#171717] tracking-tight">
                Your Hardware Cart
              </h3>
              <p className="text-[11px] text-[#737373] font-mono">
                {totalItems} component{totalItems !== 1 ? "s" : ""} selected for express dispatch
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-[11px] font-heading font-bold text-[#737373] hover:text-rose-600 px-2.5 py-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer flex items-center gap-1"
                title="Empty Entire Cart"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Empty Cart</span>
              </button>
            )}
            <button
              onClick={() => setIsCartOpen(false)}
              className="w-9 h-9 rounded-full bg-[#171717]/5 hover:bg-[#FFF0E4] hover:text-[#FF6A00] text-[#737373] flex items-center justify-center transition-colors cursor-pointer"
              title="Close Cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* DRAWER ITEMS BODY                                                     */}
        {/* ===================================================================== */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3.5 relative z-10 bg-white">
          {/* Free Shipping Dynamic Progress Indicator */}
          <div className="rounded-2xl bg-gradient-to-br from-[#FFFBF8] to-[#FFF4EB] border border-[#FF6A00]/20 p-4 space-y-2.5 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-heading text-[#171717]">
              <span className="flex items-center gap-1.5 font-bold">
                <Truck className="w-4 h-4 text-[#FF6A00]" />
                {amountNeededForFreeShipping === 0 ? (
                  <span className="text-emerald-700 font-extrabold uppercase tracking-wider text-[11px] flex items-center gap-1">
                    <svg className="w-3.5 h-3.5 text-emerald-600 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Unlocked FREE Express Shipping</span>
                  </span>
                ) : (
                  <span>
                    Add <strong className="text-[#FF6A00] font-mono">₹{amountNeededForFreeShipping.toLocaleString("en-IN")}</strong> for <strong className="text-emerald-700">FREE shipping</strong>
                  </span>
                )}
              </span>
              <span className="text-[11px] text-[#737373] font-mono font-bold">
                ₹{subtotal.toLocaleString("en-IN")}/₹1,000
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#171717]/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FF6A00] via-[#FF8A24] to-[#FFA756] transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          {cart.length === 0 ? (
            <div className="py-20 text-center space-y-4">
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
              {cart.map((item) => (
                <div
                  key={item.id}
                  className={`bg-white rounded-[22px] p-4 border border-[#171717]/8 flex items-center justify-between gap-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.02)] hover:border-[#FF6A00]/40 hover:shadow-[0_8px_24px_rgba(255,106,0,0.08)] transition-all signature-surface ${
                    removingId === item.id ? "opacity-0 scale-95 duration-200" : "opacity-100 duration-200"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-gradient-to-b from-[#FAF8F5] to-[#F5EFE8] p-2 flex-shrink-0 flex items-center justify-center overflow-hidden border border-[#171717]/6">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain mix-blend-multiply drop-shadow-xs"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/product/${item.id}`}
                        onClick={() => setIsCartOpen(false)}
                        className="font-heading text-xs sm:text-sm font-extrabold text-[#171717] hover:text-[#FF6A00] transition-colors line-clamp-2 leading-snug"
                      >
                        {item.name}
                      </Link>
                      {item.specs && (
                        <p className="text-[10px] text-[#737373] truncate font-sans mt-0.5">
                          {item.specs}
                        </p>
                      )}
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="font-heading font-extrabold text-sm text-[#FF6A00] tabular-nums price-scannable">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </span>
                        <span className="text-[10px] text-[#94A3B8] font-mono">
                          (₹{item.price.toLocaleString("en-IN")} each)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quantity Stepper & Remove */}
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="w-8 h-8 rounded-lg hover:bg-red-50 text-[#94A3B8] hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                      title="Remove from Cart"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex items-center bg-[#FAF8F5] rounded-xl p-1 border border-[#171717]/10 shadow-2xs">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        disabled={item.quantity <= 1}
                        className="w-9 h-9 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg bg-white text-[#171717] hover:bg-[#FFF0E4] hover:text-[#FF6A00] disabled:opacity-30 disabled:cursor-not-allowed text-sm font-heading font-extrabold shadow-2xs cursor-pointer active:scale-90 transition-all"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-xs font-heading font-extrabold text-[#171717] tabular-nums inline-flex items-center justify-center">
                        <RollingNumber value={item.quantity} />
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        disabled={item.quantity >= 99}
                        className="w-9 h-9 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg bg-white text-[#171717] hover:bg-[#FFF0E4] hover:text-[#FF6A00] disabled:opacity-30 disabled:cursor-not-allowed text-sm font-heading font-extrabold shadow-2xs cursor-pointer active:scale-90 transition-all"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex justify-between items-center pt-2 px-1">
                <span className="text-[11px] font-mono text-[#737373]">
                  Subtotal: ₹{subtotal.toLocaleString("en-IN")}
                </span>
                <button
                  onClick={clearCart}
                  className="text-[11px] font-heading font-semibold text-[#737373] hover:text-red-600 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Cart</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ===================================================================== */}
        {/* DRAWER FOOTER / CHECKOUT ACTION                                       */}
        {/* ===================================================================== */}
        {cart.length > 0 && (
          <div className="p-4 sm:p-6 bg-white border-t border-[#FF6A00]/20 space-y-3 shadow-xl relative z-10 overflow-hidden pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {/* Soft Orange Ambient Lighting behind totals */}
            <div className="ambient-glow-orange -bottom-10 right-0 w-48 h-48 opacity-25 pointer-events-none" />

            {/* Coupon Code Input */}
            <form onSubmit={handleApplyCoupon} className="space-y-1.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputCoupon}
                  onChange={(e) => setInputCoupon(e.target.value)}
                  placeholder="Promo code (e.g. PARTSLY10)"
                  className="flex-1 bg-[#FAF8F5] border border-[#171717]/10 px-3.5 py-2 rounded-xl text-xs text-[#171717] uppercase placeholder:normal-case placeholder:text-[#94A3B8] focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 font-mono"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#FF6A00] hover:bg-[#E65F00] text-white rounded-xl text-xs font-heading font-extrabold transition-all cursor-pointer active:scale-95 shadow-xs"
                >
                  Apply
                </button>
              </div>
              {couponMessage && (
                <p className="text-[11px] font-heading font-bold text-emerald-700 pl-1">
                  {couponMessage}
                </p>
              )}
            </form>

            {/* Price Calculations */}
            <div className="space-y-1.5 pt-2 border-t border-[#171717]/8 text-xs font-heading">
              <div className="flex justify-between text-[#737373]">
                <span className="font-sans">Subtotal ({totalItems} items)</span>
                <span className="tabular-nums text-[#171717] font-semibold">
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span className="font-sans">Maker Promo Discount</span>
                  <span className="tabular-nums">-₹{discountAmount.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between text-[#737373]">
                <span className="font-sans">Includes 18% GST</span>
                <span className="tabular-nums text-[#171717] font-semibold">
                  ₹{gstAmount.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between text-[#737373]">
                <span className="font-sans">Hyderabad Express Shipping</span>
                <span className="tabular-nums text-emerald-700 font-extrabold">
                  {shippingFee === 0 ? "FREE" : `₹${shippingFee.toLocaleString("en-IN")}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#171717] pt-2 border-t border-[#171717]/8">
                <span>Total Amount</span>
                <span className="tabular-nums text-xl font-black text-[#FF6A00] price-scannable">
                  ₹{grandTotal.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Direct Checkout CTA Button with Light Sweep */}
            <button
              onClick={handleProceedToCheckout}
              className="btn-electric-sweep btn-light-sweep w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white py-4 px-5 rounded-2xl font-heading text-sm font-extrabold shadow-[0_8px_24px_rgba(255,106,0,0.35)] active:scale-98 transition-all cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Payment & Security Badges */}
            <div className="flex items-center justify-center gap-3 pt-1 text-[11px] text-[#737373] font-heading font-medium">
              <span className="flex items-center gap-1 text-emerald-700 font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Secure Checkout by Razorpay
              </span>
              <span>&bull;</span>
              <span>Instant UPI</span>
              <span>&bull;</span>
              <span>NetBanking / Cards</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
