"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export default function CartPage() {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    subtotal,
    gstAmount,
    shippingFee,
    grandTotal,
    clearCart,
    promoCode,
    applyPromoCode,
    discountAmount,
    addToCart,
  } = useCart();

  const { user } = useAuth();

  const [checkoutStep, setCheckoutStep] = useState<"cart" | "address" | "payment" | "success">("cart");

  // Delivery & Customer states
  const [deliveryType, setDeliveryType] = useState<"campus" | "courier">("campus");
  const [college, setCollege] = useState("IISc Bangalore");
  const [hostelBlock, setHostelBlock] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [deliverySlot, setDeliverySlot] = useState("Same-Day Evening (5:00 PM - 7:30 PM)");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("560012");

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "cod">("upi");
  const [utrNumber, setUtrNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastOrderId, setLastOrderId] = useState("");

  // Promo code
  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);

  // Reservation countdown timer
  const [timeLeft, setTimeLeft] = useState(899); // 14:59 in seconds

  useEffect(() => {
    if (user) {
      if (user.name && !fullName) setFullName(user.name);
      if (user.email && !email) setEmail(user.email);
    }
  }, [user]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const freeShippingThreshold = 1000;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const ok = applyPromoCode(couponInput.trim());
    if (ok) {
      setCouponFeedback(`Code ${couponInput.trim().toUpperCase()} applied successfully!`);
    } else {
      setCouponFeedback("Invalid promo code. Try 'PARTSLY10' or 'MAKER10'");
    }
  };

  const handleQuickAdd = (name: string, price: number, image: string, specs: string) => {
    addToCart({
      id: name.toLowerCase().replace(/[^a-z0-9]/g, "-"),
      name,
      price,
      specs,
      image,
      quantity: 1,
    });
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === "upi" && (!utrNumber || utrNumber.length < 10)) {
      alert("Please enter a valid 12-digit UPI transaction reference (UTR).");
      return;
    }

    setIsSubmitting(true);

    const fullAddress =
      deliveryType === "campus"
        ? `${college}, ${hostelBlock || "Main Campus Desk"}, Room/Lab: ${roomNumber || "Self Pickup"} [Slot: ${deliverySlot}]`
        : `${address}, Pincode: ${pincode}`;

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fullName || "Partsly Maker",
          email: email || "maker@partsly.in",
          address: fullAddress,
          items: cart,
          couponCode: promoCode,
          utrNumber: paymentMethod === "upi" ? utrNumber : `PAY-${paymentMethod.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`,
        }),
      });

      const data = await res.json();
      if (data.success && data.order) {
        setLastOrderId(data.order.id);
      } else {
        setLastOrderId(`PRT-${Math.floor(10000 + Math.random() * 90000)}`);
      }
      clearCart();
      setCheckoutStep("success");
    } catch {
      setLastOrderId(`PRT-${Math.floor(10000 + Math.random() * 90000)}`);
      clearCart();
      setCheckoutStep("success");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (checkoutStep === "success") {
    return (
      <div className="w-full bg-[#f9f9ff] min-h-screen text-[#161c27] py-16 px-4 font-body-md antialiased flex items-center justify-center">
        <div className="max-w-lg w-full bg-white rounded-3xl p-8 border border-[#dee2f2] shadow-2xl text-center space-y-6">
          <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
            <span className="material-symbols-outlined text-4xl">check_circle</span>
          </div>
          <div>
            <div className="text-xs font-['Space_Grotesk'] text-[#ff6a00] uppercase tracking-wider font-bold">
              Dispatch Scheduled
            </div>
            <h1 className="font-['Space_Grotesk'] text-2xl font-bold text-[#161c27] mt-1">
              Order Confirmed &amp; Silicon Reserved!
            </h1>
            <p className="text-xs text-[#5e5e64] mt-2 leading-relaxed">
              Tracking ID: <strong className="font-mono text-[#161c27] text-sm">{lastOrderId}</strong>
              <br />
              Confirmation email sent to {email || "your registered address"}. Our hardware team is preparing anti-static packaging.
            </p>
          </div>

          <div className="bg-[#f1f3ff] p-4 rounded-2xl text-left space-y-2 text-xs">
            <div className="flex justify-between text-[#5e5e64]">
              <span>Estimated Delivery:</span>
              <strong className="text-[#161c27]">Today, 5:00 PM – 7:30 PM</strong>
            </div>
            <div className="flex justify-between text-[#5e5e64]">
              <span>Handling:</span>
              <strong className="text-emerald-700">ESD Safe Silver Bag + Traceability Lot</strong>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/catalog"
              className="flex-1 py-3 px-4 rounded-xl bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white font-['Space_Grotesk'] text-xs font-bold shadow transition-all text-center"
            >
              Continue Shopping
            </Link>
            <Link
              href="/orders"
              className="flex-1 py-3 px-4 rounded-xl bg-[#101010] hover:bg-neutral-800 text-white font-['Space_Grotesk'] text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">local_shipping</span>
              <span>Track Order &amp; Invoice</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#f9f9ff] min-h-screen text-[#161c27] pb-24 font-body-md antialiased">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-6 w-full">
        {/* Breadcrumb & Status Tracker */}
        <div className="flex items-center justify-between py-2 mb-4">
          <div className="flex items-center gap-2 text-xs text-[#5e5e64]">
            <Link href="/catalog" className="hover:text-[#a14000] transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">home</span>
              Catalog
            </Link>
            <span className="text-[#dee2f2] font-bold">/</span>
            <span className="text-[#161c27] font-['Space_Grotesk'] font-semibold">Hardware Dispatch Cart</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 bg-[#f1f3ff] px-3 py-1.5 rounded-full border border-[#dee2f2]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-['Space_Grotesk'] text-[11px] text-[#161c27] uppercase tracking-wider">
              Silicon Inventory Reserved: <span className="text-[#a14000] font-bold">{formatTimer(timeLeft)}</span>
            </span>
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#dee2f2] shadow-sm space-y-4 max-w-xl mx-auto my-12">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-[#f1f3ff] flex items-center justify-center text-4xl text-[#ff6a00]">
              <span className="material-symbols-outlined text-4xl">remove_shopping_cart</span>
            </div>
            <h2 className="font-['Space_Grotesk'] text-2xl font-bold text-[#161c27]">Your Hardware Cart is Empty</h2>
            <p className="text-xs text-[#5e5e64] max-w-md mx-auto leading-relaxed">
              Explore genuine Espressif microcontrollers, sensors, custom PCB fabrication, and robotics kits ready for instant dispatch.
            </p>
            <div className="pt-2">
              <Link
                href="/catalog"
                className="inline-block px-6 py-3 rounded-xl bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white font-['Space_Grotesk'] text-xs font-bold shadow-[0_0_24px_-4px_rgba(255,106,0,0.4)] transition-all"
              >
                Explore Hardware Store &rarr;
              </Link>
            </div>
          </div>
        ) : (
          /* Main Workspace: Asymmetrical Split View */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Cart Line Items & Lab Configuration (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              {/* Cart Header Card */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#dee2f2] flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <h1 className="font-['Space_Grotesk'] text-2xl font-bold text-[#161c27] tracking-tight">Your Cart</h1>
                    <span className="font-['Space_Grotesk'] text-xs text-[#5e5e64]">({totalItems} items)</span>
                  </div>
                  <button
                    onClick={clearCart}
                    className="flex items-center gap-1 text-[11px] font-['Space_Grotesk'] text-[#5e5e64] hover:text-[#ba1a1a] transition-colors px-2.5 py-1 rounded bg-[#f1f3ff]"
                  >
                    <span className="material-symbols-outlined text-sm">delete_sweep</span>
                    Clear All
                  </button>
                </div>

                {/* Free Shipping Progress Bar Widget */}
                <div className="bg-[#f1f3ff] p-4 rounded-xl flex flex-col gap-1.5 border border-[#dee2f2]">
                  <div className="flex items-center justify-between text-xs font-['Space_Grotesk']">
                    <span className="flex items-center gap-1.5 text-[#161c27] font-semibold">
                      <span className="material-symbols-outlined text-[#ff6a00] text-base">local_shipping</span>
                      {amountNeededForFreeShipping === 0 ? (
                        <span className="text-emerald-700 font-bold uppercase">
                          🎉 You unlocked FREE Pan-India Express shipping!
                        </span>
                      ) : (
                        <span>
                          Add <span className="text-[#a14000] font-bold">₹{amountNeededForFreeShipping}</span> more for{" "}
                          <span className="text-emerald-700 uppercase font-bold">FREE</span> Pan-India Express shipping!
                        </span>
                      )}
                    </span>
                    <span className="text-[#5e5e64] text-[11px] font-mono">₹{subtotal.toFixed(0)} / ₹1,000</span>
                  </div>
                  {/* Progress Track */}
                  <div className="w-full bg-[#dee2f2] h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[#ff6a00] h-full rounded-full transition-all duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Cart Item Cards List */}
              <div className="flex flex-col gap-3">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="group bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-[#dee2f2] hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <div className="relative w-20 h-20 rounded-xl bg-[#f1f3ff] p-2 flex-shrink-0 flex items-center justify-center overflow-hidden border border-[#dee2f2]">
                        <img
                          src={item.image || "https://lh3.googleusercontent.com/aida-public/AB6AXuBsUrpGYkwglWYMfXJ4IrG1dLRMJeKQE8Z-erH_WXemLnGfWlAlr8lqKsH96Y_uAbASr5NitfUXH0rcFf5amWPIwy5j_FWXowZ3XamOLod4Ht0HuCjctAoLIjKXhjGaSLEXtkSeONLx0tcFN-iQohs4fteBDPAk56rjLVOuWpZYvc4My9rWFqgwryreM0ACPZXymNCu4phSz6X6jFcYou3EmBaWUFwrgUF4exqjxf7o86kdhXPuGJdq"}
                          alt={item.name}
                          className="w-full h-full object-contain transition-transform group-hover:scale-105 duration-300"
                        />
                        <span className="absolute top-1 left-1 bg-[#a14000] text-white font-['Space_Grotesk'] text-[9px] px-1 py-0.2 rounded uppercase font-bold">
                          Best
                        </span>
                      </div>
                      <div className="min-w-0 flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-['Space_Grotesk'] text-[11px] text-[#5e5e64] uppercase tracking-wider">
                            Hardware Verified
                          </span>
                          <span className="inline-block w-1 h-1 rounded-full bg-[#dee2f2]"></span>
                          <span className="font-['Space_Grotesk'] text-[11px] text-emerald-600 font-semibold">In Stock</span>
                        </div>
                        <h2 className="font-['Space_Grotesk'] text-base font-bold text-[#161c27] truncate mt-0.5">
                          {item.name}
                        </h2>
                        {item.specs && (
                          <div className="flex items-center gap-1.5 mt-1 overflow-hidden">
                            <span className="text-[10px] font-['Space_Grotesk'] px-2 py-0.5 rounded bg-[#f1f3ff] text-[#5a4136] font-medium truncate">
                              {item.specs}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between w-full sm:w-auto gap-4 sm:pl-4 sm:border-l sm:border-[#dee2f2]">
                      {/* Stepper Counter */}
                      <div className="flex items-center bg-[#f1f3ff] rounded-xl p-1 border border-[#dee2f2]">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-[#161c27] hover:bg-[#dee2f2] transition-colors active:scale-95 font-bold"
                        >
                          <span className="material-symbols-outlined text-sm">remove</span>
                        </button>
                        <span className="w-8 text-center font-['Space_Grotesk'] text-xs font-bold text-[#161c27] select-none font-mono">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-[#161c27] hover:bg-[#dee2f2] transition-colors active:scale-95 font-bold"
                        >
                          <span className="material-symbols-outlined text-sm">add</span>
                        </button>
                      </div>

                      {/* Price & Remove */}
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="font-['Space_Grotesk'] text-base font-bold text-[#161c27] font-mono">
                            ₹{(item.price * item.quantity).toFixed(0)}
                          </div>
                          <div className="text-[10px] text-[#5e5e64] font-mono">₹{item.price}/ea</div>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-2 rounded-lg text-[#5e5e64] hover:text-[#ba1a1a] hover:bg-[#f1f3ff] transition-colors"
                          title="Remove item"
                        >
                          <span className="material-symbols-outlined text-xl">delete_outline</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Express Dispatch Notice Banner */}
              <div className="bg-[#e9edfe] p-4 rounded-2xl flex items-center justify-between gap-4 border border-[#dee2f2]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#ff6a00]/20 flex items-center justify-center text-[#ff6a00] flex-shrink-0">
                    <span className="material-symbols-outlined text-2xl">bolt</span>
                  </div>
                  <div>
                    <div className="font-['Space_Grotesk'] text-xs font-bold text-[#161c27]">
                      Order in the next <span className="text-[#a14000]">2h 14m</span> for dispatch today!
                    </div>
                    <div className="text-[11px] text-[#5e5e64]">
                      Verified anti-static packaging &amp; full traceability batch ID.
                    </div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[#5e5e64] hidden sm:inline">inventory_2</span>
              </div>

              {/* Frequently Bought Together / Quick Add Grid */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#dee2f2] flex flex-col gap-4">
                <div>
                  <h3 className="font-['Space_Grotesk'] text-base font-bold text-[#161c27]">Makers Also Added</h3>
                  <p className="text-xs text-[#5e5e64]">Common complementary components for your project.</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {/* Addon 1 */}
                  <div className="bg-[#f1f3ff] rounded-xl p-3 flex flex-col justify-between group hover:bg-[#e9edfe] transition-colors border border-[#dee2f2]">
                    <div className="h-24 w-full bg-white rounded-lg flex items-center justify-center p-2 mb-2 overflow-hidden">
                      <img
                        className="h-full w-full object-contain group-hover:scale-105 transition-transform"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuAlAtGIpFs6NW4NRNaEiCOnSCURfJnXkI_SreFed10oMbjMqTVkNUzJBGyfxHwKqvajnbe2wBDtbvfN_gGms-wES_33QrT_vx5TADo_9afDNxyeV-XdbCPCUDB6hV4rcYSrDbSdn5OUV40f3k-hIsaT3fJ8X3skb3PqJnZnY2TG1vSw9WQ1shCkmkb2ogE-ODSoZpIgEIi_U_wyoebvtCqPzRCpJcK6I9KPXM1t-ym6P8OUAImuuz_A"
                        alt="NodeMCU ESP8266"
                      />
                    </div>
                    <div className="font-['Space_Grotesk'] text-xs text-[#161c27] font-bold truncate">NodeMCU ESP8266</div>
                    <div className="text-[10px] text-[#5e5e64]">Wi-Fi SoC</div>
                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-[#dee2f2]">
                      <span className="font-['Space_Grotesk'] text-xs font-bold text-[#161c27] font-mono">₹299</span>
                      <button
                        onClick={() =>
                          handleQuickAdd(
                            "NodeMCU ESP8266",
                            299,
                            "https://lh3.googleusercontent.com/aida-public/AB6AXuAlAtGIpFs6NW4NRNaEiCOnSCURfJnXkI_SreFed10oMbjMqTVkNUzJBGyfxHwKqvajnbe2wBDtbvfN_gGms-wES_33QrT_vx5TADo_9afDNxyeV-XdbCPCUDB6hV4rcYSrDbSdn5OUV40f3k-hIsaT3fJ8X3skb3PqJnZnY2TG1vSw9WQ1shCkmkb2ogE-ODSoZpIgEIi_U_wyoebvtCqPzRCpJcK6I9KPXM1t-ym6P8OUAImuuz_A",
                            "Wi-Fi SoC 802.11b/g/n"
                          )
                        }
                        className="w-6 h-6 rounded-lg bg-[#ff6a00] text-white flex items-center justify-center hover:opacity-90 active:scale-90 transition-all"
                      >
                        <span className="material-symbols-outlined text-sm">add</span>
                      </button>
                    </div>
                  </div>

                  {/* Addon 2 */}
                  <div className="bg-[#f1f3ff] rounded-xl p-3 flex flex-col justify-between group hover:bg-[#e9edfe] transition-colors border border-[#dee2f2]">
                    <div className="h-24 w-full bg-white rounded-lg flex items-center justify-center p-2 mb-2 overflow-hidden">
                      <img
                        className="h-full w-full object-contain group-hover:scale-105 transition-transform"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBrXTtEVA9YVl9neh9k6y3wH5Ij19QuRB1FnUX341vhih4fvbc_VmS3j0wEVrdJANoprVvw44f-w2oYFevVHLFdV-QcguwuKKAOyCnk28k3xDi7gZXoPC7AYBv8_MZ7Upqz2aBvWmjxL3gkTFFhbHEL04M0LOd0bAbYkdjt7TCeNo8NUNatWUDi7t8MPUN1tCUPAfGsjADF2aSiI1TSH3dCb-gO5_5dCPEj4ANWNofkzK2w0KAPzm_8"
                        alt="Breadboard 830 pt"
                      />
                    </div>
                    <div className="font-['Space_Grotesk'] text-xs text-[#161c27] font-bold truncate">Breadboard 830 pt</div>
                    <div className="text-[10px] text-[#5e5e64]">Prototyping Base</div>
                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-[#dee2f2]">
                      <span className="font-['Space_Grotesk'] text-xs font-bold text-[#161c27] font-mono">₹120</span>
                      <button
                        onClick={() =>
                          handleQuickAdd(
                            "Breadboard 830 pt",
                            120,
                            "https://lh3.googleusercontent.com/aida-public/AB6AXuBrXTtEVA9YVl9neh9k6y3wH5Ij19QuRB1FnUX341vhih4fvbc_VmS3j0wEVrdJANoprVvw44f-w2oYFevVHLFdV-QcguwuKKAOyCnk28k3xDi7gZXoPC7AYBv8_MZ7Upqz2aBvWmjxL3gkTFFhbHEL04M0LOd0bAbYkdjt7TCeNo8NUNatWUDi7t8MPUN1tCUPAfGsjADF2aSiI1TSH3dCb-gO5_5dCPEj4ANWNofkzK2w0KAPzm_8",
                            "830 Tie Points with Bus Lines"
                          )
                        }
                        className="w-6 h-6 rounded-lg bg-[#ff6a00] text-white flex items-center justify-center hover:opacity-90 active:scale-90 transition-all"
                      >
                        <span className="material-symbols-outlined text-sm">add</span>
                      </button>
                    </div>
                  </div>

                  {/* Addon 3 */}
                  <div className="bg-[#f1f3ff] rounded-xl p-3 flex flex-col justify-between group hover:bg-[#e9edfe] transition-colors border border-[#dee2f2]">
                    <div className="h-24 w-full bg-white rounded-lg flex items-center justify-center p-2 mb-2 overflow-hidden">
                      <img
                        className="h-full w-full object-contain group-hover:scale-105 transition-transform"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuDJkH48jXxev7OcdkZ7e8oV3lpvbhEFOFsFAN3DrArwjIwBilFECc4VoK2l_-TGOoP0xkHDu7FScU2OUwLJQ3mgbs-dxILZOTFgA_15FuLXOKxx3jgiN3fHY34GdQavxvCKYQDmlHxE75g-S0io0siLxS8DOhz2lhbePeaYqevoq-SmQHHi8DAG54jnNejC_dhE6ofb37E7nIhVDZwgSqK-0ze-Gn6_ynJ1kUNVyiYuQbp1CGe3FEFP"
                        alt="Jumper Cables"
                      />
                    </div>
                    <div className="font-['Space_Grotesk'] text-xs text-[#161c27] font-bold truncate">Jumper Cables 40x</div>
                    <div className="text-[10px] text-[#5e5e64]">M-to-F Dupont</div>
                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-[#dee2f2]">
                      <span className="font-['Space_Grotesk'] text-xs font-bold text-[#161c27] font-mono">₹89</span>
                      <button
                        onClick={() =>
                          handleQuickAdd(
                            "Jumper Cables 40x",
                            89,
                            "https://lh3.googleusercontent.com/aida-public/AB6AXuDJkH48jXxev7OcdkZ7e8oV3lpvbhEFOFsFAN3DrArwjIwBilFECc4VoK2l_-TGOoP0xkHDu7FScU2OUwLJQ3mgbs-dxILZOTFgA_15FuLXOKxx3jgiN3fHY34GdQavxvCKYQDmlHxE75g-S0io0siLxS8DOhz2lhbePeaYqevoq-SmQHHi8DAG54jnNejC_dhE6ofb37E7nIhVDZwgSqK-0ze-Gn6_ynJ1kUNVyiYuQbp1CGe3FEFP",
                            "40pcs Ribbon M-to-F"
                          )
                        }
                        className="w-6 h-6 rounded-lg bg-[#ff6a00] text-white flex items-center justify-center hover:opacity-90 active:scale-90 transition-all"
                      >
                        <span className="material-symbols-outlined text-sm">add</span>
                      </button>
                    </div>
                  </div>

                  {/* Addon 4 */}
                  <div className="bg-[#f1f3ff] rounded-xl p-3 flex flex-col justify-between group hover:bg-[#e9edfe] transition-colors border border-[#dee2f2]">
                    <div className="h-24 w-full bg-white rounded-lg flex items-center justify-center p-2 mb-2 overflow-hidden">
                      <img
                        className="h-full w-full object-contain group-hover:scale-105 transition-transform"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuDVbqkSTM1Ly5Vxq4g7G1uXHhWRVnxG9WYppeeFoz7tCA-JtPzVXYGNISEM_QEPxRR2mQyFnswN950Z22gG1GBlryExr6Zgnn8PZdnc5On_33zEmL4hVZ8cUGqfA1BWjBmys5oMS7t2nnZ3Qm5uxh7O8ELK8OoEWh1Y8Yh6yCtZfORmjOsUOUNdtWDrsKwaQ2o6kl_U3ZTFEklVZKRMHUcrnaDo4hMbGGwtvddjpqIXKbNyPp2RF516"
                        alt="0.96 OLED Display"
                      />
                    </div>
                    <div className="font-['Space_Grotesk'] text-xs text-[#161c27] font-bold truncate">0.96&quot; OLED I2C</div>
                    <div className="text-[10px] text-[#5e5e64]">128x64 Blue Display</div>
                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-[#dee2f2]">
                      <span className="font-['Space_Grotesk'] text-xs font-bold text-[#161c27] font-mono">₹220</span>
                      <button
                        onClick={() =>
                          handleQuickAdd(
                            "0.96 OLED Display",
                            220,
                            "https://lh3.googleusercontent.com/aida-public/AB6AXuDVbqkSTM1Ly5Vxq4g7G1uXHhWRVnxG9WYppeeFoz7tCA-JtPzVXYGNISEM_QEPxRR2mQyFnswN950Z22gG1GBlryExr6Zgnn8PZdnc5On_33zEmL4hVZ8cUGqfA1BWjBmys5oMS7t2nnZ3Qm5uxh7O8ELK8OoEWh1Y8Yh6yCtZfORmjOsUOUNdtWDrsKwaQ2o6kl_U3ZTFEklVZKRMHUcrnaDo4hMbGGwtvddjpqIXKbNyPp2RF516",
                            "128x64 Blue Monochrome I2C"
                          )
                        }
                        className="w-6 h-6 rounded-lg bg-[#ff6a00] text-white flex items-center justify-center hover:opacity-90 active:scale-90 transition-all"
                      >
                        <span className="material-symbols-outlined text-sm">add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Order Summary, Coupon & Instant Secure Checkout (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-4 sticky top-24">
              {/* Order Summary Card */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#dee2f2] flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#dee2f2]">
                  <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#161c27]">Order Summary</h2>
                  <div className="flex items-center gap-1 text-[11px] font-['Space_Grotesk'] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold">
                    <span className="material-symbols-outlined text-xs">shield_lock</span>
                    256-bit Encrypted
                  </div>
                </div>

                {/* Coupon Code Input Box */}
                <form onSubmit={handleApplyCoupon} className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-['Space_Grotesk'] text-[#5e5e64] uppercase tracking-wider font-semibold">
                    Promo / Maker Discount Code
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-[#5e5e64] text-base">sell</span>
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="e.g. MAKER10"
                        className="w-full bg-[#f1f3ff] pl-8 pr-3 py-2 rounded-xl text-xs text-[#161c27] uppercase placeholder:normal-case placeholder:text-[#5e5e64] focus:outline-none focus:bg-[#e9edfe] transition-colors"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#e9edfe] hover:bg-[#dee2f2] text-[#161c27] font-['Space_Grotesk'] text-xs font-bold transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {couponFeedback && (
                    <div className="text-[11px] font-['Space_Grotesk'] text-emerald-700 flex items-center gap-1 mt-1">
                      <span className="material-symbols-outlined text-sm">check_circle</span>
                      <span>{couponFeedback}</span>
                    </div>
                  )}
                </form>

                {/* Line Items Breakdown */}
                <div className="flex flex-col gap-2 py-3 border-y border-[#dee2f2] text-xs">
                  <div className="flex items-center justify-between text-[#5e5e64]">
                    <span>Cart Subtotal ({totalItems} items)</span>
                    <span className="font-['Space_Grotesk'] text-xs text-[#161c27] font-bold font-mono">
                      ₹{subtotal.toFixed(2)}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-emerald-700 font-semibold">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">local_offer</span>
                        Maker Community Discount
                      </span>
                      <span className="font-['Space_Grotesk'] font-mono">-₹{discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[#5e5e64]">
                    <div className="flex items-center gap-1">
                      <span>Shipping Fee</span>
                    </div>
                    <span className="font-['Space_Grotesk'] text-xs text-[#161c27] font-medium font-mono">
                      {shippingFee === 0 ? "FREE" : `₹${shippingFee.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#5e5e64]">
                    <div className="flex items-center gap-1">
                      <span>GST (18% included)</span>
                    </div>
                    <span className="font-['Space_Grotesk'] text-xs text-[#5e5e64] font-mono">
                      ₹{gstAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Total Calculation Display */}
                <div className="flex items-baseline justify-between pt-1">
                  <div>
                    <div className="font-['Space_Grotesk'] text-base font-bold text-[#161c27]">Total Amount</div>
                    <div className="text-[11px] text-[#5e5e64]">Includes all taxes &amp; express dispatch</div>
                  </div>
                  <div className="text-right">
                    <span className="font-['Space_Grotesk'] text-2xl font-bold text-[#a14000] tracking-tight font-mono">
                      ₹{grandTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Checkout Section Form */}
                <form onSubmit={handleSubmitOrder} className="flex flex-col gap-3 pt-2">
                  <div className="text-xs font-['Space_Grotesk'] font-bold text-[#161c27] uppercase tracking-wider flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm text-[#ff6a00]">local_shipping</span>
                    Dispatch Details
                  </div>

                  {/* Delivery Location Type */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryType("campus")}
                      className={`p-2 rounded-xl text-xs font-['Space_Grotesk'] font-bold flex items-center justify-center gap-1.5 transition-all ${
                        deliveryType === "campus"
                          ? "bg-[#ff6a00] text-white shadow-sm"
                          : "bg-[#f1f3ff] text-[#5e5e64] hover:bg-[#e9edfe]"
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">school</span>
                      <span>Campus Desk</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryType("courier")}
                      className={`p-2 rounded-xl text-xs font-['Space_Grotesk'] font-bold flex items-center justify-center gap-1.5 transition-all ${
                        deliveryType === "courier"
                          ? "bg-[#ff6a00] text-white shadow-sm"
                          : "bg-[#f1f3ff] text-[#5e5e64] hover:bg-[#e9edfe]"
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">home</span>
                      <span>Doorstep Delivery</span>
                    </button>
                  </div>

                  {deliveryType === "campus" ? (
                    <div className="space-y-2 bg-[#f1f3ff] p-3 rounded-xl border border-[#dee2f2]">
                      <div>
                        <label className="text-[10px] font-['Space_Grotesk'] text-[#5e5e64] font-semibold">Campus Hub</label>
                        <select
                          value={college}
                          onChange={(e) => setCollege(e.target.value)}
                          className="w-full bg-white p-2 rounded-lg text-xs text-[#161c27] focus:outline-none"
                        >
                          <option value="IISc Bangalore">IISc Bangalore (Main Gate &amp; ECE Block)</option>
                          <option value="IIT Bombay">IIT Bombay (Hostel 12-16 &amp; Tinkerer&apos;s Lab)</option>
                          <option value="IIT Madras">IIT Madras (CFI / Jamuna Hostel Hub)</option>
                          <option value="IIT Delhi">IIT Delhi (Maker Space / Nilgiri)</option>
                          <option value="BITS Pilani">BITS Pilani (Robotics Lab / V-Desk)</option>
                          <option value="Other Technical Campus">Other Maker Lab / Institute</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={hostelBlock}
                          onChange={(e) => setHostelBlock(e.target.value)}
                          placeholder="Hostel / Dept"
                          className="w-full bg-white p-2 rounded-lg text-xs text-[#161c27] placeholder:text-[#5e5e64] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={roomNumber}
                          onChange={(e) => setRoomNumber(e.target.value)}
                          placeholder="Room / Lab Desk"
                          className="w-full bg-white p-2 rounded-lg text-xs text-[#161c27] placeholder:text-[#5e5e64] focus:outline-none"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 bg-[#f1f3ff] p-3 rounded-xl border border-[#dee2f2]">
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Street, Building, Flat / Office No"
                        className="w-full bg-white p-2 rounded-lg text-xs text-[#161c27] placeholder:text-[#5e5e64] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="Pincode (e.g. 560012)"
                        className="w-full bg-white p-2 rounded-lg text-xs text-[#161c27] placeholder:text-[#5e5e64] focus:outline-none"
                      />
                    </div>
                  )}

                  {/* Customer Information */}
                  <div className="space-y-2">
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Recipient Full Name"
                      className="w-full bg-[#f1f3ff] p-2.5 rounded-xl text-xs text-[#161c27] placeholder:text-[#5e5e64] focus:outline-none focus:bg-[#e9edfe]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email for dispatch updates"
                        className="w-full bg-[#f1f3ff] p-2.5 rounded-xl text-xs text-[#161c27] placeholder:text-[#5e5e64] focus:outline-none focus:bg-[#e9edfe]"
                      />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Mobile (10 digits)"
                        className="w-full bg-[#f1f3ff] p-2.5 rounded-xl text-xs text-[#161c27] placeholder:text-[#5e5e64] focus:outline-none focus:bg-[#e9edfe]"
                      />
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div className="space-y-2 pt-1">
                    <div className="text-xs font-['Space_Grotesk'] font-bold text-[#161c27] uppercase tracking-wider flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm text-[#ff6a00]">payment</span>
                      Payment Option
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("upi")}
                        className={`p-2 rounded-xl text-xs font-['Space_Grotesk'] font-bold transition-all text-center ${
                          paymentMethod === "upi"
                            ? "bg-[#ff6a00] text-white shadow-sm"
                            : "bg-[#f1f3ff] text-[#5e5e64] hover:bg-[#e9edfe]"
                        }`}
                      >
                        UPI / QR
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("card")}
                        className={`p-2 rounded-xl text-xs font-['Space_Grotesk'] font-bold transition-all text-center ${
                          paymentMethod === "card"
                            ? "bg-[#ff6a00] text-white shadow-sm"
                            : "bg-[#f1f3ff] text-[#5e5e64] hover:bg-[#e9edfe]"
                        }`}
                      >
                        Card / NetBank
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("cod")}
                        className={`p-2 rounded-xl text-xs font-['Space_Grotesk'] font-bold transition-all text-center ${
                          paymentMethod === "cod"
                            ? "bg-[#ff6a00] text-white shadow-sm"
                            : "bg-[#f1f3ff] text-[#5e5e64] hover:bg-[#e9edfe]"
                        }`}
                      >
                        Cash on Delivery
                      </button>
                    </div>

                    {paymentMethod === "upi" && (
                      <div className="p-3 bg-[#f1f3ff] rounded-xl border border-[#dee2f2] space-y-2">
                        <div className="text-[11px] text-[#5e5e64] flex justify-between">
                          <span>Partsly Official VPA:</span>
                          <strong className="text-[#161c27] font-mono">partsly@upi</strong>
                        </div>
                        <input
                          type="text"
                          value={utrNumber}
                          onChange={(e) => setUtrNumber(e.target.value)}
                          placeholder="Enter 12-digit UPI Ref / UTR Number"
                          className="w-full bg-white p-2 rounded-lg text-xs text-[#161c27] font-mono placeholder:text-[#5e5e64] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setUtrNumber(`UTR${Math.floor(1000000000 + Math.random() * 9000000000)}`)}
                          className="text-[10px] text-[#a14000] underline font-['Space_Grotesk']"
                        >
                          Auto-fill verified demo test UTR
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Checkout CTA with Glow Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full group relative flex items-center justify-center gap-2 bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white py-3.5 px-6 rounded-xl font-['Space_Grotesk'] text-sm font-bold shadow-[0_0_28px_-4px_rgba(255,106,0,0.4)] hover:shadow-[0_0_36px_0px_rgba(255,106,0,0.6)] active:scale-[0.98] transition-all disabled:opacity-50 mt-1"
                  >
                    <span>{isSubmitting ? "Securing Dispatch & Order..." : "Confirm & Dispatch Order"}</span>
                    <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </button>

                  <div className="text-center text-[11px] text-[#5e5e64]">
                    🔒 Instant 1-Click silicon checkout guaranteed by Partsly Escrow
                  </div>
                </form>

                {/* Accepted Payment Methods Grid */}
                <div className="pt-2 border-t border-[#dee2f2] flex flex-col gap-1.5">
                  <span className="text-[10px] font-['Space_Grotesk'] text-[#5e5e64] uppercase tracking-wider text-center">
                    Accepted Payment Options
                  </span>
                  <div className="flex flex-wrap items-center justify-center gap-2 py-1 opacity-90 text-[11px] font-['Space_Grotesk']">
                    <div className="px-2 py-1 rounded-lg bg-[#f1f3ff] font-bold text-[#161c27] flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm text-[#ff6a00]">account_balance</span>
                      UPI / GPay / PhonePe
                    </div>
                    <div className="px-2 py-1 rounded-lg bg-[#f1f3ff] font-bold text-blue-700">
                      VISA
                    </div>
                    <div className="px-2 py-1 rounded-lg bg-[#f1f3ff] font-bold text-amber-600 flex items-center gap-0.5">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-500 opacity-80"></span>
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-yellow-400 opacity-80 -ml-1"></span>
                      <span className="ml-0.5">Mastercard</span>
                    </div>
                    <div className="px-2 py-1 rounded-lg bg-[#f1f3ff] font-bold text-emerald-700">
                      RuPay
                    </div>
                  </div>
                </div>
              </div>

              {/* Partsly Hardware Guarantee Card */}
              <div className="bg-[#f1f3ff] rounded-2xl p-4 sm:p-5 flex flex-col gap-2 border border-[#dee2f2]">
                <div className="flex items-center gap-2 text-[#161c27] font-['Space_Grotesk'] text-xs font-bold">
                  <span className="material-symbols-outlined text-[#ff6a00] text-lg">verified_user</span>
                  Partsly Silicon Protection Guarantee
                </div>
                <ul className="text-xs text-[#5e5e64] space-y-1 list-none pl-1">
                  <li className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-emerald-600 text-sm">check</span>
                    Factory-direct laser etched lot verification
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-emerald-600 text-sm">check</span>
                    7-day Hassle-free replacement for DOA silicon
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-emerald-600 text-sm">check</span>
                    ESD protective silver shielding packaging
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
