"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ArrowRight, ShieldCheck, Tag, Sparkles } from "lucide-react";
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
    couponCode,
    applyCoupon,
    discountAmount,
  } = useCart();
  const router = useRouter();

  const [inputCoupon, setInputCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const freeShippingThreshold = 1000;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon.trim()) return;
    const ok = applyCoupon(inputCoupon.trim());
    if (ok) {
      setCouponMessage("Coupon applied successfully!");
    } else {
      setCouponMessage("Invalid coupon code. Try 'PARTSLY10' or 'FIRST50'");
    }
  };

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white border-l border-[#E7E9ED] flex flex-col justify-between h-full shadow-2xl animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#E7E9ED]">
          <div className="flex items-center gap-2">
            <h3 className="text-base sm:text-lg font-black text-[#101010]">
              Your Cart
            </h3>
            <span className="rounded-full bg-[#FF6A00]/10 text-[#FF6A00] font-bold text-xs px-2.5 py-0.5">
              {totalItems}
            </span>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Free Shipping Progress Indicator */}
          <div className="rounded-2xl bg-[#FFF7F2] border border-[#FF6A00]/20 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#101010]">
              <span className="flex items-center gap-1.5">
                <span>📦</span>
                {amountNeededForFreeShipping === 0 ? (
                  <span className="text-emerald-600">You unlocked FREE Delivery!</span>
                ) : (
                  <span>
                    Add <strong className="text-[#FF6A00]">₹{amountNeededForFreeShipping}</strong> more for FREE shipping!
                  </span>
                )}
              </span>
              <span className="text-[11px] text-neutral-500 font-mono">₹{subtotal}/₹1,000</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-neutral-200 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FFA149] to-[#FF6A00] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {cart.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-neutral-100 flex items-center justify-center text-2xl">
                🛒
              </div>
              <p className="text-sm font-bold text-[#101010]">Your shopping cart is empty</p>
              <p className="text-xs text-neutral-500 max-w-xs mx-auto">
                Explore our catalog for genuine development boards, sensors, and robotics modules.
              </p>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  router.push("/catalog");
                }}
                className="rounded-xl bg-[#FF6A00] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#E55F00] transition-colors"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            <div className="space-y-3 divide-y divide-[#E7E9ED]">
              {cart.map((item) => (
                <div key={item.id} className="pt-3 first:pt-0 flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-contain bg-neutral-50 p-1.5 border border-[#E7E9ED] shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <h4 className="text-xs font-bold text-[#101010] truncate">{item.name}</h4>
                    <div className="text-xs font-mono font-bold text-[#FF6A00]">₹{item.price}</div>
                    
                    {/* Quantity controls */}
                    <div className="flex items-center gap-2 pt-0.5">
                      <div className="flex items-center border border-[#E7E9ED] rounded-lg bg-neutral-50">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 hover:text-[#FF6A00] transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-bold font-mono text-neutral-800">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 hover:text-[#FF6A00] transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 text-neutral-400 hover:text-red-500 transition-colors shrink-0"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Coupon Code Section */}
          {cart.length > 0 && (
            <div className="pt-2 border-t border-[#E7E9ED]">
              <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                <label className="text-[11px] font-bold text-neutral-600">Have a coupon code?</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={inputCoupon}
                    onChange={(e) => setInputCoupon(e.target.value.toUpperCase())}
                    placeholder="e.g. PARTSLY10"
                    className="flex-1 rounded-xl border border-[#E7E9ED] bg-neutral-50 px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:border-[#FF6A00]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl border border-[#E7E9ED] bg-white text-xs font-bold text-[#101010] hover:bg-neutral-50 transition-colors shrink-0"
                  >
                    Apply
                  </button>
                </div>
                {couponMessage && (
                  <p className="text-[11px] text-[#FF6A00] font-medium">{couponMessage}</p>
                )}
              </form>
            </div>
          )}

          {/* Recently Viewed Carousel (Matches Reference Mockup) */}
          <div className="pt-3 border-t border-[#E7E9ED] space-y-2">
            <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Recently Viewed</span>
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {[
                { id: "esp32-devkit-v1", img: "/products/esp32-trending-hd.png" },
                { id: "hc-sr04-ultrasonic", img: "/products/ultrasonic-trending-hd.png" },
                { id: "dht11-sensor-module", img: "/products/dht11-trending-hd.png" },
                { id: "arduino-uno-r3", img: "/products/arduino-trending-hd.png" },
              ].map((r) => (
                <Link
                  key={r.id}
                  href={`/product/${r.id}`}
                  onClick={() => setIsCartOpen(false)}
                  className="w-14 h-14 rounded-xl border border-[#E7E9ED] bg-[#F8F9FA] p-1.5 flex items-center justify-center shrink-0 hover:border-[#FF6A00] hover:scale-105 transition-all"
                >
                  <img src={r.img} alt="Recently viewed" className="w-full h-full object-contain" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Pricing Summary & Checkout Button */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-[#E7E9ED] bg-[#F8F9FA] space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-mono font-bold text-neutral-900">₹{subtotal}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-600">
                  <span>Discount ({couponCode})</span>
                  <span className="font-mono font-bold">-₹{discountAmount}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-neutral-600">
                <span>Shipping</span>
                <span className="font-mono font-bold text-emerald-600">
                  {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm font-black text-[#101010] pt-2 border-t border-[#E7E9ED]">
                <span>Total</span>
                <span className="font-mono text-base text-[#FF6A00]">₹{grandTotal}</span>
              </div>
            </div>

            <button
              onClick={() => {
                setIsCartOpen(false);
                router.push("/cart");
              }}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#FF6A00] py-3.5 text-sm font-bold text-white hover:bg-[#E55F00] transition-all shadow-md hover:shadow-lg"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Supported Payment Badges */}
            <div className="flex items-center justify-center gap-3 text-[10px] font-bold text-neutral-400 font-mono pt-1">
              <span>UPI</span>
              <span>•</span>
              <span>VISA</span>
              <span>•</span>
              <span>Mastercard</span>
              <span>•</span>
              <span>RuPay</span>
              <span>•</span>
              <span>NetBanking</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
