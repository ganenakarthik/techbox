"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";

export const CartDrawerGlobal: React.FC = () => {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    isCartOpen,
    setIsCartOpen,
    subtotal,
    shippingFee,
    grandTotal,
    promoCode,
    applyPromoCode,
    discountAmount,
    clearCart,
  } = useCart();
  const router = useRouter();

  const [inputCoupon, setInputCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const freeShippingThreshold = 1000;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon.trim()) return;
    const ok = applyPromoCode(inputCoupon.trim());
    if (ok) {
      setCouponMessage("Coupon applied successfully!");
    } else {
      setCouponMessage("Invalid code. Try 'PARTSLY10' or 'MAKER10'");
    }
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    router.push("/cart");
  };

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-[#f9f9ff] text-[#161c27] border-l border-[#dee2f2] flex flex-col justify-between h-full shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-5 bg-white border-b border-[#dee2f2]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ff6a00] text-xl">shopping_cart</span>
            <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#161c27]">
              Hardware Cart
            </h3>
            <span className="rounded-full bg-[#ff6a00]/15 text-[#a14000] font-['Space_Grotesk'] font-bold text-xs px-2.5 py-0.5">
              {totalItems} items
            </span>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 rounded-lg text-[#5e5e64] hover:text-[#161c27] hover:bg-[#f1f3ff] transition-colors"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Free Shipping Progress Indicator */}
          <div className="rounded-xl bg-[#f1f3ff] border border-[#dee2f2] p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-['Space_Grotesk'] text-[#161c27]">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#ff6a00] text-base">local_shipping</span>
                {amountNeededForFreeShipping === 0 ? (
                  <span className="text-emerald-700 font-bold uppercase">You unlocked FREE Express Delivery!</span>
                ) : (
                  <span>
                    Add <strong className="text-[#a14000] font-bold">₹{amountNeededForFreeShipping}</strong> more for <strong className="text-emerald-700">FREE shipping</strong>
                  </span>
                )}
              </span>
              <span className="text-[11px] text-[#5e5e64] font-mono">₹{subtotal}/₹1,000</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#dee2f2] overflow-hidden">
              <div
                className="h-full bg-[#ff6a00] transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {cart.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#e9edfe] flex items-center justify-center text-3xl text-[#5e5e64]">
                <span className="material-symbols-outlined text-3xl text-[#ff6a00]">inventory_2</span>
              </div>
              <p className="text-sm font-['Space_Grotesk'] font-bold text-[#161c27]">Your shopping cart is empty</p>
              <p className="text-xs text-[#5e5e64] max-w-xs mx-auto">
                Explore our catalog for genuine development boards, sensors, and robotics modules.
              </p>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  router.push("/catalog");
                }}
                className="inline-block mt-2 px-5 py-2.5 rounded-xl bg-[#ff6a00] text-white font-['Space_Grotesk'] text-xs font-bold shadow hover:bg-[#ff6a00]/90 transition-all"
              >
                Browse Catalog &rarr;
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl p-3.5 border border-[#dee2f2] flex items-center justify-between gap-3 shadow-sm hover:shadow transition-shadow"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-16 h-16 rounded-lg bg-[#f1f3ff] p-1 flex-shrink-0 flex items-center justify-center overflow-hidden">
                      <img
                        src={item.image || "https://lh3.googleusercontent.com/aida-public/AB6AXuBsUrpGYkwglWYMfXJ4IrG1dLRMJeKQE8Z-erH_WXemLnGfWlAlr8lqKsH96Y_uAbASr5NitfUXH0rcFf5amWPIwy5j_FWXowZ3XamOLod4Ht0HuCjctAoLIjKXhjGaSLEXtkSeONLx0tcFN-iQohs4fteBDPAk56rjLVOuWpZYvc4My9rWFqgwryreM0ACPZXymNCu4phSz6X6jFcYou3EmBaWUFwrgUF4exqjxf7o86kdhXPuGJdq"}
                        alt={item.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-['Space_Grotesk'] text-xs font-bold text-[#161c27] truncate">
                        {item.name}
                      </h4>
                      {item.specs && (
                        <p className="text-[10px] text-[#5e5e64] truncate mt-0.5">{item.specs}</p>
                      )}
                      <div className="font-['Space_Grotesk'] font-bold text-xs text-[#161c27] mt-1 font-mono">
                        ₹{item.price}
                      </div>
                    </div>
                  </div>

                  {/* Quantity Stepper & Remove */}
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-[#5e5e64] hover:text-[#ba1a1a] p-1 rounded transition-colors"
                      title="Remove"
                    >
                      <span className="material-symbols-outlined text-base">delete_outline</span>
                    </button>
                    <div className="flex items-center bg-[#f1f3ff] rounded-lg p-0.5 border border-[#dee2f2]">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-5 h-5 flex items-center justify-center rounded bg-white text-[#161c27] hover:bg-[#e9edfe] text-xs font-bold"
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-xs font-bold font-mono">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-5 h-5 flex items-center justify-center rounded bg-white text-[#161c27] hover:bg-[#e9edfe] text-xs font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex justify-end pt-1">
                <button
                  onClick={clearCart}
                  className="text-[11px] font-['Space_Grotesk'] text-[#5e5e64] hover:text-[#ba1a1a] flex items-center gap-1 transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">delete_sweep</span>
                  <span>Clear Cart</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer / Summary */}
        {cart.length > 0 && (
          <div className="p-5 bg-white border-t border-[#dee2f2] space-y-3 shadow-lg">
            {/* Promo Code Input */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                type="text"
                value={inputCoupon}
                onChange={(e) => setInputCoupon(e.target.value)}
                placeholder="Discount Code (e.g. MAKER10)"
                className="flex-1 bg-[#f1f3ff] px-3 py-1.5 rounded-lg text-xs text-[#161c27] uppercase placeholder:normal-case placeholder:text-[#5e5e64] focus:outline-none focus:bg-[#e9edfe] transition-colors"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-[#e9edfe] hover:bg-[#dee2f2] text-[#161c27] rounded-lg text-xs font-['Space_Grotesk'] font-bold transition-colors"
              >
                Apply
              </button>
            </form>
            {couponMessage && (
              <p className="text-[11px] text-emerald-700 font-['Space_Grotesk'] font-semibold">{couponMessage}</p>
            )}

            {/* Calculations */}
            <div className="space-y-1.5 pt-2 border-t border-[#dee2f2] text-xs">
              <div className="flex justify-between text-[#5e5e64]">
                <span>Subtotal</span>
                <span className="font-mono text-[#161c27] font-semibold">₹{subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Maker Discount</span>
                  <span className="font-mono">-₹{discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5e5e64]">
                <span>Shipping</span>
                <span className="font-mono text-[#161c27] font-semibold">
                  {shippingFee === 0 ? "FREE" : `₹${shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-['Space_Grotesk'] font-bold text-[#161c27] pt-1 border-t border-[#dee2f2]">
                <span>Grand Total</span>
                <span className="text-[#a14000] font-mono text-base font-bold">₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Checkout Action */}
            <button
              onClick={handleProceedToCheckout}
              className="w-full flex items-center justify-center gap-2 bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white py-3 px-4 rounded-xl font-['Space_Grotesk'] text-sm font-bold shadow-[0_0_24px_-4px_rgba(255,106,0,0.4)] active:scale-[0.98] transition-all"
            >
              <span>Proceed to Dispatch &amp; Checkout</span>
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </button>
            <div className="text-center text-[10px] text-[#5e5e64]">
              🔒 256-bit Encrypted Silicon Checkout · Partsly Guarantee
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
