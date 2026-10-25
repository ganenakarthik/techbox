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
      setCouponMessage("Code applied! Discount added.");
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
      <div className="relative w-full max-w-md bg-[#FFFFFF] text-[#101010] border-l border-[#e7e9ed] flex flex-col justify-between h-full shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Header - Matching Reference Exact Lockup: Your Cart (3) */}
        <div className="flex items-center justify-between p-5 bg-white border-b border-[#e7e9ed]">
          <div className="flex items-center gap-2">
            <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#101010]">
              Your Cart
            </h3>
            <span className="font-['Space_Grotesk'] text-xs font-bold text-[#5e5e64]">
              ({totalItems})
            </span>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Free Shipping Progress Indicator (Exact from Reference Mockup) */}
          <div className="rounded-2xl bg-[#fff8f3] border border-[#ff6a00]/20 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-['Space_Grotesk'] text-[#101010]">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#ff6a00] text-base">local_shipping</span>
                {amountNeededForFreeShipping === 0 ? (
                  <span className="text-emerald-700 font-bold uppercase">You unlocked FREE shipping!</span>
                ) : (
                  <span>
                    Add <strong className="text-[#ff6a00]">₹{amountNeededForFreeShipping.toFixed(0)}</strong> more for <strong className="text-emerald-700">FREE shipping!</strong>
                  </span>
                )}
              </span>
              <span className="text-[11px] text-[#5e5e64] font-mono">₹{subtotal.toFixed(0)}/₹1,000</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#f0f2f5] overflow-hidden">
              <div
                className="h-full bg-[#ff6a00] transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {cart.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#f5f6f8] flex items-center justify-center text-3xl text-neutral-400">
                <span className="material-symbols-outlined text-3xl text-[#ff6a00]">remove_shopping_cart</span>
              </div>
              <p className="text-sm font-['Space_Grotesk'] font-bold text-[#101010]">Your cart is empty</p>
              <p className="text-xs text-[#5e5e64] max-w-xs mx-auto">
                Explore our catalog for genuine development boards, sensors, and robotics modules.
              </p>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  router.push("/catalog");
                }}
                className="inline-block mt-2 px-5 py-2.5 rounded-xl bg-[#ff6a00] text-white font-['Space_Grotesk'] text-xs font-bold shadow hover:bg-[#ff7b1a] transition-all"
              >
                Browse Catalog &rarr;
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-3.5 border border-[#e7e9ed] flex items-center justify-between gap-3 shadow-sm hover:shadow transition-shadow"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-16 h-16 rounded-xl bg-[#f8f9fb] p-1 flex-shrink-0 flex items-center justify-center overflow-hidden border border-[#e7e9ed]">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-['Space_Grotesk'] text-xs font-bold text-[#101010] truncate">
                        {item.name}
                      </h4>
                      <div className="font-['Space_Grotesk'] font-bold text-xs text-[#101010] mt-1 font-mono">
                        ₹{item.price}
                      </div>
                    </div>
                  </div>

                  {/* Quantity Stepper & Remove */}
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-neutral-400 hover:text-red-600 transition-colors"
                      title="Remove"
                    >
                      <span className="material-symbols-outlined text-base">delete_outline</span>
                    </button>
                    <div className="flex items-center bg-[#f8f9fb] rounded-lg p-0.5 border border-[#e7e9ed]">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-5 h-5 flex items-center justify-center rounded bg-white text-[#101010] hover:bg-neutral-100 text-xs font-bold shadow-sm"
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-xs font-bold font-mono">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-5 h-5 flex items-center justify-center rounded bg-white text-[#101010] hover:bg-neutral-100 text-xs font-bold shadow-sm"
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
                  className="text-[11px] font-['Space_Grotesk'] text-[#5e5e64] hover:text-red-600 flex items-center gap-1 transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">delete_sweep</span>
                  <span>Clear Cart</span>
                </button>
              </div>
            </div>
          )}

          {/* Recently Viewed Shelf (Exact from Reference Mockup) */}
          <div className="pt-4 border-t border-[#e7e9ed]">
            <h5 className="text-[11px] font-['Space_Grotesk'] font-bold text-[#101010] uppercase tracking-wider mb-2">
              Recently Viewed
            </h5>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {[
                { name: "ESP32 Dev", price: 399, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBsUrpGYkwglWYMfXJ4IrG1dLRMJeKQE8Z-erH_WXemLnGfWlAlr8lqKsH96Y_uAbASr5NitfUXH0rcFf5amWPIwy5j_FWXowZ3XamOLod4Ht0HuCjctAoLIjKXhjGaSLEXtkSeONLx0tcFN-iQohs4fteBDPAk56rjLVOuWpZYvc4My9rWFqgwryreM0ACPZXymNCu4phSz6X6jFcYou3EmBaWUFwrgUF4exqjxf7o86kdhXPuGJdq" },
                { name: "Arduino Uno", price: 499, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBIg3io-HtqloA_42l1pVdiUwKwkTlDEwpRb8lXeRQQdOumJ-xhVdU5V7_SZnqBJ4tXtWL44xgMqiOmVgQPx3Q3rq33JDhiVvp38-8Yp1o5hXNHihz-Y5BngWaKwZYy8bXFxAnXI_d-qrUtpmZ0lhFitq7sWLLqhRM3aRu50o7MDZ_xeqGUBOdCKHXnf-DKiYJRVw8oNRxo7a-rO-qV2lnypIY4GuZfvi2dFruureonE1AZ4JYrOZ1H" },
                { name: "HC-SR04", price: 149, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCWsOLCKmJTeYoSLC3NI1nPvH220K7hrEg77ZXullHMkd0IPBatn7Hglqf9SFjYN7JcSX596c9X6EX_CHummOHIb4Mwn0ovjo83SOm5Uw7MVCW2-xdweZQ0CFfjQtbJzZaue7-8oZ9Jq4vSl5k9e9kw5AeqKDdVIX2TVKhtwhQlcsYudh7JtIZ1_CGj6fUhokiigvm31AGWI0uoExKkZ1twK1oSQMQy8VQo1UVgCUmROhNqxlvQlqUU" },
                { name: "DHT11", price: 79, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDVzcXFoNAoWfgekOhCfWxG4MLZ96UYilVf3-xQTga5oN2dkwYAFMikSgEUTNr73byYLo4cUG-DDoXVP727vr-bTa-CoUTGyLT-Moj5m-MFwCQFjJinLTVYwQuez0wW0xSEAxL9jW6Q_ZegHU2i-7TXSxGKxG8Y88ssgYLu5TO56tWdVEKcHDfWeJCsjWcjygodJMR9P39Gjw0u9Hu28thrPXpayhTIw5I-WSZN6Q_ZaQzAfaZbQ9fs" },
              ].map((item, idx) => (
                <div key={idx} className="w-14 h-14 rounded-xl border border-[#e7e9ed] p-1 flex-shrink-0 bg-[#f8f9fb] flex items-center justify-center">
                  <img src={item.img} alt={item.name} className="max-h-full max-w-full object-contain" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer / Summary - Exact Lockup from Mockup */}
        {cart.length > 0 && (
          <div className="p-5 bg-white border-t border-[#e7e9ed] space-y-3 shadow-xl">
            {/* Coupon Box: Have a coupon code? + Apply */}
            <form onSubmit={handleApplyCoupon} className="space-y-1">
              <label className="text-[11px] font-['Space_Grotesk'] text-[#5e5e64]">Have a coupon code?</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputCoupon}
                  onChange={(e) => setInputCoupon(e.target.value)}
                  placeholder="Enter code (e.g. MAKER10)"
                  className="flex-1 bg-[#f8f9fb] border border-[#e7e9ed] px-3 py-1.5 rounded-xl text-xs text-[#101010] uppercase placeholder:normal-case placeholder:text-neutral-400 focus:outline-none focus:border-[#ff6a00]"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#101010] hover:bg-neutral-800 text-white rounded-xl text-xs font-['Space_Grotesk'] font-bold transition-colors"
                >
                  Apply
                </button>
              </div>
              {couponMessage && (
                <p className="text-[11px] text-emerald-700 font-['Space_Grotesk'] font-semibold">{couponMessage}</p>
              )}
            </form>

            {/* Price Calculations */}
            <div className="space-y-1.5 pt-2 border-t border-[#e7e9ed] text-xs font-['Space_Grotesk']">
              <div className="flex justify-between text-[#5e5e64]">
                <span>Subtotal</span>
                <span className="font-mono text-[#101010] font-semibold">₹{subtotal.toFixed(0)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount</span>
                  <span className="font-mono">-₹{discountAmount.toFixed(0)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5e5e64]">
                <span>Shipping</span>
                <span className="font-mono text-emerald-700 font-bold">
                  {shippingFee === 0 ? "FREE" : `₹${shippingFee.toFixed(0)}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#101010] pt-1 border-t border-[#e7e9ed]">
                <span>Total</span>
                <span className="font-mono text-lg font-bold">₹{grandTotal.toFixed(0)}</span>
              </div>
            </div>

            {/* Exact Orange Proceed to Checkout Button */}
            <button
              onClick={handleProceedToCheckout}
              className="w-full flex items-center justify-center gap-2 bg-[#ff6a00] hover:bg-[#ff7b1a] text-white py-3.5 px-4 rounded-xl font-['Space_Grotesk'] text-sm font-bold shadow-[0_0_24px_-4px_rgba(255,106,0,0.45)] active:scale-[0.98] transition-all"
            >
              <span>Proceed to Checkout</span>
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </button>

            {/* Payment Method Badges from Reference: UPI, VISA, Mastercard, RuPay, Apple Pay */}
            <div className="flex items-center justify-center gap-3 pt-1 text-[11px] text-[#5e5e64] font-['Space_Grotesk'] font-semibold">
              <span className="font-bold text-[#101010]">UPI</span>
              <span className="text-blue-700 font-bold">VISA</span>
              <span className="text-amber-600 font-bold">Mastercard</span>
              <span className="text-emerald-700 font-bold">RuPay</span>
              <span className="text-[#101010] font-bold">Paytm</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
