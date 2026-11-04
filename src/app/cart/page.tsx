"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingCart,
  Trash2,
  Check,
  Lock,
  QrCode,
  CreditCard,
  Building2,
  Truck,
  ShieldCheck,
  Tag,
  ArrowRight,
  AlertCircle,
  Clock,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { RollingNumber } from "@/components/ui/RollingNumber";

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

  const [checkoutStep, setCheckoutStep] = useState<"details" | "success">("details");

  // Delivery & Customer states
  const [deliveryType, setDeliveryType] = useState<"campus" | "courier">("campus");
  const [college, setCollege] = useState("IISc Bangalore");
  const [hostelBlock, setHostelBlock] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [deliverySlot, setDeliverySlot] = useState("Same-Day Evening (5:00 PM - 7:30 PM)");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Bangalore");
  const [pincode, setPincode] = useState("560012");

  // Card simulator states
  const [cardNumber, setCardNumber] = useState("4532 •••• •••• 8824");
  const [cardHolder, setCardHolder] = useState("MOHAN SHARMA");
  const [cardExpiry, setCardExpiry] = useState("10/28");
  const [cardCvv, setCardCvv] = useState("•••");

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "cod">("upi");
  const [utrNumber, setUtrNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastOrderId, setLastOrderId] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  // Promo code
  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [vpaCopied, setVpaCopied] = useState(false);

  // Reservation timer (14:59)
  const [timeLeft, setTimeLeft] = useState(899);

  // Mobile order summary collapse toggle
  const [isMobileSummaryOpen, setIsMobileSummaryOpen] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.name) {
        const parts = user.name.split(" ");
        setFirstName(parts[0] || "");
        setLastName(parts.slice(1).join(" ") || "");
        setCardHolder(user.name.toUpperCase());
      }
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
      setCouponFeedback(`✓ Code "${couponInput.trim().toUpperCase()}" applied! 10% Maker discount added.`);
    } else {
      setCouponFeedback("Invalid promo code. Try 'PARTSLY10' or 'MAKER10'");
    }
  };

  const handleApplyQuickCoupon = (code: string) => {
    setCouponInput(code);
    const ok = applyPromoCode(code);
    if (ok) {
      setCouponFeedback(`✓ Code "${code}" applied! 10% Maker discount added.`);
    }
  };

  const handleCopyVpa = () => {
    navigator.clipboard?.writeText("partsly@icici");
    setVpaCopied(true);
    setTimeout(() => setVpaCopied(false), 2000);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (paymentMethod === "upi" && (!utrNumber || utrNumber.length < 6)) {
      setValidationError("Please enter your 12-digit UPI transaction reference (UTR) to confirm order verification.");
      return;
    }

    setIsSubmitting(true);

    const customerFullName = `${firstName} ${lastName}`.trim() || "Partsly Maker";
    const fullAddress =
      deliveryType === "campus"
        ? `${college}, ${hostelBlock || "Main Campus Desk"}, Room/Lab: ${roomNumber || "Self Pickup"} [Slot: ${deliverySlot}]`
        : `${address}, ${city}, Pincode: ${pincode}`;

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerFullName,
          email: email || "maker@partsly.in",
          address: fullAddress,
          items: cart,
          couponCode: promoCode,
          utrNumber:
            paymentMethod === "upi"
              ? utrNumber
              : `PAY-${paymentMethod.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success && data.order) {
        setLastOrderId(data.order.id);
        clearCart();
        setCheckoutStep("success");
      } else {
        setValidationError(data.error || "Failed to confirm order with payment ledger. Please verify details.");
      }
    } catch {
      setValidationError("Network connection timeout while submitting order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // =========================================================================
  // SUCCESS / CONFIRMATION STATE
  // =========================================================================
  if (checkoutStep === "success") {
    return (
      <div className="relative w-full min-h-screen bg-white text-[#171717] py-16 px-4 font-sans flex items-center justify-center selection:bg-[#FF6A00]/20 selection:text-[#FF6A00] overflow-hidden">
        {/* Soft Radial Ambient Lighting */}
        <div className="pointer-events-none absolute inset-0 bg-radial from-[#FF6A00]/12 via-white to-white blur-3xl" />

        <div className="relative z-10 max-w-lg w-full bg-white/95 backdrop-blur-2xl rounded-[32px] p-8 sm:p-10 border border-[#FF6A00]/25 shadow-[0_24px_60px_rgba(255,106,0,0.16)] text-center space-y-6 animate-in zoom-in-95 duration-300">
          {/* Glowing Animated Success Icon */}
          <div className="relative w-20 h-20 mx-auto rounded-full bg-gradient-to-tr from-[#FF6A00] to-[#FFA756] flex items-center justify-center text-white shadow-[0_8px_30px_rgba(255,106,0,0.4)]">
            <Check className="w-10 h-10 stroke-[3]" />
            <div className="absolute inset-0 rounded-full bg-[#FF6A00] animate-ping opacity-25" />
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-heading text-[#FF6A00] uppercase tracking-wider font-extrabold bg-[#FFF0E4] inline-block px-3.5 py-1 rounded-full border border-[#FF6A00]/25">
              Hardware Lot Reserved &amp; Scheduled
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight">
              Order Confirmed Successfully!
            </h1>
            <p className="text-xs sm:text-sm text-[#737373] leading-relaxed max-w-md mx-auto">
              Tracking Reference:{" "}
              <strong className="font-mono text-[#171717] font-extrabold bg-[#FAF8F5] px-2.5 py-1 rounded-lg border border-[#171717]/8 inline-block mt-1">
                {lastOrderId}
              </strong>
            </p>
          </div>

          {/* Logistics Assurance Card */}
          <div className="bg-[#FAF8F5] p-5 rounded-2xl text-left space-y-2.5 text-xs border border-[#171717]/8 shadow-2xs">
            <div className="flex justify-between items-center text-[#525252]">
              <span className="font-heading font-medium">Estimated Delivery:</span>
              <strong className="text-[#171717] font-heading font-bold">
                {deliveryType === "campus" ? "Today, 5:00 PM – 7:30 PM (Campus Desk)" : "Sub-48hr Pan-India Express"}
              </strong>
            </div>
            <div className="flex justify-between items-center text-[#525252]">
              <span className="font-heading font-medium">Packaging:</span>
              <strong className="text-emerald-700 font-heading font-bold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Anti-Static ESD Silver Bag + Tax Invoice</span>
              </strong>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/catalog"
              className="btn-electric-sweep flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white font-heading text-xs font-extrabold shadow-sm transition-all text-center active:scale-95"
            >
              Explore Components
            </Link>
            <Link
              href="/orders"
              className="flex-1 py-3.5 px-5 rounded-2xl bg-[#171717] hover:bg-[#FF6A00] text-white font-heading text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <Truck className="w-4 h-4" />
              <span>Track Orders</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // EMPTY CART STATE
  // =========================================================================
  if (cart.length === 0) {
    return (
      <div className="w-full bg-white min-h-[80vh] text-[#171717] py-20 px-4 flex items-center justify-center selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
        <div className="max-w-lg w-full bg-white rounded-[32px] p-8 sm:p-12 text-center border border-[#171717]/8 shadow-[0_8px_32px_rgba(0,0,0,0.03)] space-y-6">
          <div className="relative w-20 h-20 mx-auto rounded-3xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/20 shadow-xs">
            <ShoppingCart className="w-9 h-9" />
          </div>
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight">
              Your Hardware Cart is Empty
            </h2>
            <p className="text-xs sm:text-sm text-[#737373] max-w-sm mx-auto font-sans mt-2 leading-relaxed">
              Explore authentic microcontrollers, tested sensors, precision robotics parts, and custom 48hr PCB fabrication ready for express dispatch.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/catalog"
              className="btn-electric-sweep inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white font-heading text-xs sm:text-sm font-extrabold shadow-[0_6px_24px_rgba(255,106,0,0.3)] transition-all active:scale-95 cursor-pointer"
            >
              <span>Explore Hardware Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // UPI Dynamic QR Code URL using standard URI payload
  const upiPayload = `upi://pay?pa=partsly@icici&pn=Partsly&am=${grandTotal}&cu=INR`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(upiPayload)}`;

  // =========================================================================
  // MAIN CHECKOUT WORKSPACE
  // =========================================================================
  return (
    <div className="relative w-full min-h-screen bg-[#FAFAFA] text-[#171717] pb-24 selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      {/* Mobile Collapsible Sticky Top Bar */}
      <div className="lg:hidden sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-[#171717]/8 px-4 py-2.5 flex items-center justify-between shadow-2xs">
        <button
          onClick={() => setIsMobileSummaryOpen(!isMobileSummaryOpen)}
          className="flex items-center gap-2 text-xs font-heading font-extrabold text-[#171717]"
        >
          <ShoppingCart className="w-4 h-4 text-[#FF6A00]" />
          <span>{isMobileSummaryOpen ? "Hide Order Items" : `View ${totalItems} Item${totalItems !== 1 ? "s" : ""}`}</span>
          <span className="text-[10px] text-[#737373]">({isMobileSummaryOpen ? "▲" : "▼"})</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#737373] font-sans">Total:</span>
          <span className="font-heading font-black text-sm text-[#FF6A00] price-scannable">
            ₹{grandTotal.toLocaleString("en-IN")}
          </span>
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-4 sm:pt-8 w-full">
        {/* Top 3-Step Clean Progress Strip */}
        <div className="flex items-center justify-center py-3 mb-6 sm:mb-8">
          <div className="flex items-center gap-2 sm:gap-6 text-xs font-heading font-extrabold select-none">
            <div className="flex items-center gap-2 text-[#FF6A00]">
              <span className="w-7 h-7 rounded-full bg-[#FF6A00] text-white flex items-center justify-center shadow-xs text-xs">
                1
              </span>
              <span className="hidden sm:inline">Delivery Info</span>
              <span className="sm:hidden">Delivery</span>
            </div>
            <div className="w-6 sm:w-16 h-0.5 bg-[#FF6A00]/30" />
            <div className="flex items-center gap-2 text-[#FF6A00]">
              <span className="w-7 h-7 rounded-full bg-[#FF6A00] text-white flex items-center justify-center shadow-xs text-xs">
                2
              </span>
              <span className="hidden sm:inline">Payment Method</span>
              <span className="sm:hidden">Payment</span>
            </div>
            <div className="w-6 sm:w-16 h-0.5 bg-[#171717]/15" />
            <div className="flex items-center gap-2 text-[#94A3B8]">
              <span className="w-7 h-7 rounded-full bg-[#FAF8F5] text-[#737373] flex items-center justify-center border border-[#171717]/10 text-xs">
                3
              </span>
              <span className="hidden sm:inline">Dispatch Confirmation</span>
              <span className="sm:hidden">Done</span>
            </div>
          </div>
        </div>

        {/* 2-Column Split: Form (Left 7) | Order Summary (Right 5) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          
          {/* =================================================================== */}
          {/* LEFT COLUMN: Customer Details, Delivery & Payment Forms (7 cols)    */}
          {/* =================================================================== */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <form onSubmit={handleSubmitOrder} className="space-y-6">

              {/* 1. Contact Information Card */}
              <div className="bg-white rounded-[24px] sm:rounded-[28px] p-5 sm:p-7 border border-[#171717]/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#171717]/6">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center font-heading font-black text-xs">
                      1
                    </span>
                    <h2 className="font-heading text-base sm:text-lg font-extrabold text-[#171717]">
                      Contact Details
                    </h2>
                  </div>
                  <span className="text-[11px] font-heading font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Verified Checkout</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                      First Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="e.g. Rahul"
                      className="w-full bg-[#FAF8F5] p-3 rounded-xl text-xs sm:text-sm text-[#171717] placeholder:text-[#94A3B8] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 focus:bg-white transition-all font-sans"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="e.g. Sharma"
                      className="w-full bg-[#FAF8F5] p-3 rounded-xl text-xs sm:text-sm text-[#171717] placeholder:text-[#94A3B8] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 focus:bg-white transition-all font-sans"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                      Email Address * (For GST Invoice &amp; Tracking)
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="maker@college.edu"
                      className="w-full bg-[#FAF8F5] p-3 rounded-xl text-xs sm:text-sm text-[#171717] placeholder:text-[#94A3B8] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 focus:bg-white transition-all font-sans"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                      Mobile Number * (For Courier SMS updates)
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-[#FAF8F5] p-3 rounded-xl text-xs sm:text-sm text-[#171717] placeholder:text-[#94A3B8] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 focus:bg-white transition-all font-sans"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Delivery Destination Card */}
              <div className="bg-white rounded-[24px] sm:rounded-[28px] p-5 sm:p-7 border border-[#171717]/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#171717]/6">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center font-heading font-black text-xs">
                      2
                    </span>
                    <h2 className="font-heading text-base sm:text-lg font-extrabold text-[#171717]">
                      Delivery Destination
                    </h2>
                  </div>

                  {/* Delivery Mode Toggle */}
                  <div className="flex rounded-xl bg-[#FAF8F5] p-1 border border-[#171717]/10 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setDeliveryType("campus")}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-heading font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                        deliveryType === "campus"
                          ? "bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white shadow-xs"
                          : "text-[#737373] hover:text-[#171717]"
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Campus Hub (Free)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryType("courier")}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-heading font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                        deliveryType === "courier"
                          ? "bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white shadow-xs"
                          : "text-[#737373] hover:text-[#171717]"
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Doorstep Courier</span>
                    </button>
                  </div>
                </div>

                {deliveryType === "campus" ? (
                  <div className="space-y-3.5 bg-[#FFFBF8] p-4 sm:p-5 rounded-2xl border border-[#FF6A00]/20">
                    <div className="flex items-center gap-2 text-xs text-[#FF6A00] font-heading font-bold">
                      <Sparkles className="w-4 h-4" />
                      <span>Direct-to-Campus Express Desk: Sub-24hr dispatch directly to university maker spaces.</span>
                    </div>

                    <div>
                      <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                        Select Campus Hub *
                      </label>
                      <select
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        className="w-full bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] border border-[#171717]/10 font-heading font-bold focus:outline-none focus:border-[#FF6A00] shadow-2xs"
                      >
                        <option value="IISc Bangalore">IISc Bangalore (Main Gate &amp; ECE Block)</option>
                        <option value="IIT Bombay">IIT Bombay (Hostel 12-16 &amp; Tinkerer&apos;s Lab)</option>
                        <option value="IIT Madras">IIT Madras (CFI / Jamuna Hostel Hub)</option>
                        <option value="IIT Delhi">IIT Delhi (Maker Space / Nilgiri)</option>
                        <option value="BITS Pilani">BITS Pilani (Robotics Lab / V-Desk)</option>
                        <option value="Other Technical Campus">Other Maker Lab / Institute</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                          Hostel / Dept / Lab Name
                        </label>
                        <input
                          type="text"
                          value={hostelBlock}
                          onChange={(e) => setHostelBlock(e.target.value)}
                          placeholder="e.g. Block D / ECE Robotics Lab"
                          className="w-full bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] font-sans"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                          Room / Bench Number
                        </label>
                        <input
                          type="text"
                          value={roomNumber}
                          onChange={(e) => setRoomNumber(e.target.value)}
                          placeholder="e.g. Room 204 / Bench 3"
                          className="w-full bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] font-sans"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5 bg-[#FAF8F5] p-4 sm:p-5 rounded-2xl border border-[#171717]/8">
                    <div>
                      <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                        Full Street Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House / Flat / Company, Street, Landmark"
                        className="w-full bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] font-sans"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                          City *
                        </label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="City (e.g. Bangalore)"
                          className="w-full bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] font-sans"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                          Pincode *
                        </label>
                        <input
                          type="text"
                          required
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value)}
                          placeholder="560012"
                          className="w-full bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] font-sans"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Payment Method Card with Dynamic UPI QR Code */}
              <div className="bg-white rounded-[24px] sm:rounded-[28px] p-5 sm:p-7 border border-[#171717]/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-5">
                <div className="flex items-center justify-between pb-2 border-b border-[#171717]/6">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center font-heading font-black text-xs">
                      3
                    </span>
                    <h2 className="font-heading text-base sm:text-lg font-extrabold text-[#171717]">
                      Payment Method
                    </h2>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-[#737373] font-mono">
                    <Lock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>256-bit Encrypted</span>
                  </div>
                </div>

                {/* Payment Option Selector Pills */}
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("upi")}
                    className={`p-3 rounded-2xl text-xs font-heading font-extrabold transition-all cursor-pointer flex flex-col items-center gap-1.5 border ${
                      paymentMethod === "upi"
                        ? "bg-[#FFF0E4] border-[#FF6A00] text-[#FF6A00] shadow-xs ring-2 ring-[#FF6A00]/20"
                        : "bg-[#FAF8F5] border-[#171717]/8 text-[#737373] hover:text-[#171717]"
                    }`}
                  >
                    <QrCode className="w-5 h-5 text-[#FF6A00]" />
                    <span>Instant UPI / QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`p-3 rounded-2xl text-xs font-heading font-extrabold transition-all cursor-pointer flex flex-col items-center gap-1.5 border ${
                      paymentMethod === "card"
                        ? "bg-[#FFF0E4] border-[#FF6A00] text-[#FF6A00] shadow-xs ring-2 ring-[#FF6A00]/20"
                        : "bg-[#FAF8F5] border-[#171717]/8 text-[#737373] hover:text-[#171717]"
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Card Pay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`p-3 rounded-2xl text-xs font-heading font-extrabold transition-all cursor-pointer flex flex-col items-center gap-1.5 border ${
                      paymentMethod === "cod"
                        ? "bg-[#FFF0E4] border-[#FF6A00] text-[#FF6A00] shadow-xs ring-2 ring-[#FF6A00]/20"
                        : "bg-[#FAF8F5] border-[#171717]/8 text-[#737373] hover:text-[#171717]"
                    }`}
                  >
                    <Building2 className="w-5 h-5" />
                    <span>Campus COD</span>
                  </button>
                </div>

                {/* Interactive Dynamic UPI QR Code Box */}
                {paymentMethod === "upi" && (
                  <div className="bg-[#FFFBF8] p-5 rounded-2xl border border-[#FF6A00]/25 space-y-4">
                    <div className="flex flex-col sm:flex-row items-center gap-5">
                      {/* Dynamic Scannable QR Code */}
                      <div className="p-3 bg-white rounded-2xl border border-[#FF6A00]/30 shadow-md flex flex-col items-center flex-shrink-0">
                        <img
                          src={qrCodeUrl}
                          alt="Partsly UPI QR Code"
                          className="w-36 h-36 rounded-lg object-contain"
                        />
                        <span className="text-[10px] font-mono font-bold text-[#737373] mt-2 flex items-center gap-1">
                          <Lock className="w-3 h-3 text-emerald-600" />
                          <span>Scan with any UPI App</span>
                        </span>
                      </div>

                      {/* Payment Details & VPA Copy */}
                      <div className="flex-1 space-y-3 text-center sm:text-left">
                        <div>
                          <div className="text-xs font-heading font-extrabold text-[#171717]">
                            Commercial UPI ID:
                          </div>
                          <div className="flex items-center justify-center sm:justify-start gap-2 mt-1">
                            <span className="font-mono font-black text-sm text-[#FF6A00] bg-white px-2.5 py-1 rounded-lg border border-[#FF6A00]/25">
                              partsly@icici
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyVpa}
                              className="px-2.5 py-1 rounded-lg bg-white border border-[#171717]/10 text-xs font-heading font-bold text-[#525252] hover:text-[#FF6A00] hover:border-[#FF6A00]/30 transition-all cursor-pointer shadow-2xs"
                            >
                              {vpaCopied ? "✓ Copied" : "Copy VPA"}
                            </button>
                          </div>
                        </div>

                        <div className="text-xs text-[#525252] leading-relaxed">
                          Scan using <strong>Google Pay</strong>, <strong>PhonePe</strong>, <strong>Paytm</strong>, or <strong>BHIM</strong>. Exact order amount of <strong className="text-[#FF6A00]">₹{grandTotal.toLocaleString("en-IN")}</strong> is auto-filled.
                        </div>

                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 pt-1">
                          <span className="px-2 py-0.5 rounded-md bg-white border border-[#171717]/10 text-[10px] font-bold text-[#525252]">GPay</span>
                          <span className="px-2 py-0.5 rounded-md bg-white border border-[#171717]/10 text-[10px] font-bold text-[#525252]">PhonePe</span>
                          <span className="px-2 py-0.5 rounded-md bg-white border border-[#171717]/10 text-[10px] font-bold text-[#525252]">Paytm</span>
                          <span className="px-2 py-0.5 rounded-md bg-white border border-[#171717]/10 text-[10px] font-bold text-[#525252]">BHIM UPI</span>
                        </div>
                      </div>
                    </div>

                    {/* Transaction Reference Input */}
                    <div className="pt-2 border-t border-[#FF6A00]/15">
                      <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                        Enter 12-Digit UPI Transaction Reference (UTR Number) *
                      </label>
                      <input
                        type="text"
                        required
                        value={utrNumber}
                        onChange={(e) => {
                          setUtrNumber(e.target.value);
                          if (validationError) setValidationError(null);
                        }}
                        placeholder="e.g. 429381029384"
                        className="w-full bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] placeholder:text-[#94A3B8] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 font-mono font-bold"
                      />
                    </div>
                  </div>
                )}

                {/* Sub-form for Card */}
                {paymentMethod === "card" && (
                  <div className="space-y-4">
                    {/* Realistic Gold/Amber Card Preview */}
                    <div className="w-full max-w-sm mx-auto rounded-3xl p-5 text-white bg-gradient-to-tr from-[#FF6A00] via-[#FF8A24] to-[#FFA756] shadow-[0_12px_30px_rgba(255,106,0,0.35)] space-y-4 select-none">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-7 rounded-md bg-amber-200/80 border border-amber-300 shadow-inner" />
                        <span className="font-heading font-black text-sm tracking-wider uppercase opacity-90">
                          Partsly Pay
                        </span>
                      </div>
                      <div className="font-mono text-base tracking-widest pt-2">
                        {cardNumber}
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono uppercase">
                        <div>
                          <div className="text-[9px] opacity-75">Card Holder</div>
                          <div className="font-bold">{cardHolder}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[9px] opacity-75">Expires</div>
                          <div className="font-bold">{cardExpiry}</div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 bg-[#FAF8F5] p-4 rounded-2xl border border-[#171717]/8">
                      <div>
                        <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                          Card Number
                        </label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4532 0000 0000 0000"
                          className="w-full bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                            Expiry Date
                          </label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM/YY"
                            className="w-full bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-heading font-bold text-[#737373] uppercase mb-1 block">
                            CVV Code
                          </label>
                          <input
                            type="password"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="•••"
                            className="w-full bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub-form for COD */}
                {paymentMethod === "cod" && (
                  <div className="bg-[#FAF8F5] p-5 rounded-2xl border border-[#171717]/8 space-y-2 text-xs">
                    <div className="font-heading font-bold text-[#171717]">
                      Campus Desk Cash on Delivery
                    </div>
                    <p className="text-[#737373] leading-relaxed">
                      Pay via Cash or UPI upon receiving and inspecting the package at your campus desk or laboratory hub.
                    </p>
                  </div>
                )}

                {/* Inline Validation Error Banner */}
                {validationError && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 animate-in fade-in">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>{validationError}</span>
                  </div>
                )}

                {/* Place Order & Pay Primary Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-electric-sweep w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white font-heading text-sm font-extrabold shadow-[0_8px_30px_rgba(255,106,0,0.38)] active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Encrypting &amp; Confirming Order...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Place Order &bull; ₹{grandTotal.toLocaleString("en-IN")}</span>
                    </>
                  )}
                </button>

                {/* Reassurance Footer Badges */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#171717]/6 text-center text-[10px] text-[#737373] font-heading font-medium">
                  <div className="flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>100% Genuine</span>
                  </div>
                  <div className="flex items-center justify-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-[#FF6A00]" />
                    <span>48hr Express</span>
                  </div>
                  <div className="flex items-center justify-center gap-1">
                    <Check className="w-3.5 h-3.5 text-blue-600" />
                    <span>GST Invoiced</span>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* =================================================================== */}
          {/* RIGHT COLUMN: Your Order Summary (5 cols)                           */}
          {/* =================================================================== */}
          <div className={`lg:col-span-5 flex flex-col gap-6 sticky top-24 ${isMobileSummaryOpen ? "block" : "hidden lg:flex"}`}>
            <div className="bg-white rounded-[24px] sm:rounded-[28px] p-5 sm:p-7 border border-[#171717]/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-5">
              <div className="flex items-center justify-between pb-3.5 border-b border-[#171717]/8">
                <div>
                  <h3 className="font-heading text-base sm:text-lg font-extrabold text-[#171717]">
                    Order Summary
                  </h3>
                  <p className="text-[11px] text-[#737373] font-mono mt-0.5">
                    {totalItems} component{totalItems !== 1 ? "s" : ""} in cart
                  </p>
                </div>
                <div className="text-[11px] font-heading font-extrabold text-[#FF6A00] bg-[#FFF0E4] px-2.5 py-1 rounded-full border border-[#FF6A00]/25 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Reserved: {formatTimer(timeLeft)}</span>
                </div>
              </div>

              {/* Order Items List */}
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#FAF8F5] border border-[#171717]/6 hover:border-[#FF6A00]/30 transition-all group"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-14 h-14 rounded-xl bg-white p-1 flex items-center justify-center border border-[#171717]/6 flex-shrink-0 shadow-2xs overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-heading text-xs font-extrabold text-[#171717] truncate group-hover:text-[#FF6A00] transition-colors">
                          {item.name}
                        </h4>
                        {item.specs && (
                          <div className="text-[10px] text-[#737373] truncate font-sans">
                            {item.specs}
                          </div>
                        )}
                        <div className="text-xs font-heading font-black text-[#FF6A00] mt-0.5 price-scannable">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="flex items-center bg-white rounded-full p-0.5 border border-[#171717]/10 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                          disabled={item.quantity <= 1}
                          className="w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold hover:bg-[#FFF0E4] hover:text-[#FF6A00] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-xs font-mono font-bold inline-flex items-center justify-center">
                          <RollingNumber value={item.quantity} />
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          disabled={item.quantity >= 99}
                          className="w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold hover:bg-[#FFF0E4] hover:text-[#FF6A00] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="w-7 h-7 rounded-lg hover:bg-red-50 text-[#94A3B8] hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Free Express Shipping Meter */}
              <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-[#171717]/6 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-heading">
                  <span className="flex items-center gap-1.5 font-extrabold text-[#171717]">
                    <Truck className="w-4 h-4 text-[#FF6A00]" />
                    {amountNeededForFreeShipping === 0 ? "FREE Express Dispatch Unlocked!" : `Add ₹${amountNeededForFreeShipping.toLocaleString("en-IN")} for FREE delivery`}
                  </span>
                  <span className="text-[11px] font-mono text-[#737373]">₹{subtotal.toLocaleString("en-IN")}/₹1,000</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#171717]/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Promo Coupon Form with 1-Click Chip */}
              <div className="space-y-2">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code (e.g. PARTSLY10)"
                    className="flex-1 bg-[#FAF8F5] border border-[#171717]/10 px-3.5 py-2.5 rounded-xl text-xs text-[#171717] uppercase placeholder:normal-case placeholder:text-[#94A3B8] focus:outline-none focus:border-[#FF6A00] font-mono"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-[#171717] hover:bg-[#FF6A00] text-white rounded-xl text-xs font-heading font-extrabold transition-colors cursor-pointer active:scale-95 shadow-2xs"
                  >
                    Apply
                  </button>
                </form>

                {/* 1-Click Available Coupon Pill */}
                {!promoCode && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-[10px] text-[#737373] font-medium">Available:</span>
                    <button
                      type="button"
                      onClick={() => handleApplyQuickCoupon("PARTSLY10")}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF0E4] hover:bg-[#FFE2CE] text-[#FF6A00] border border-[#FF6A00]/25 text-[10px] font-mono font-bold transition-all cursor-pointer"
                    >
                      <Tag className="w-3 h-3" />
                      <span>PARTSLY10 (10% OFF)</span>
                    </button>
                  </div>
                )}

                {couponFeedback && (
                  <p className="text-[11px] font-heading font-bold text-emerald-700 pl-1">
                    {couponFeedback}
                  </p>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2.5 pt-3 border-t border-[#171717]/8 text-xs font-heading">
                <div className="flex justify-between text-[#737373]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#171717] font-bold">
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Maker Coupon Discount (10%)</span>
                    <span className="tabular-nums">-₹{discountAmount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#737373]">
                  <span>Express Delivery</span>
                  <span className="tabular-nums text-emerald-700 font-extrabold">
                    {shippingFee === 0 ? "FREE" : `₹${shippingFee.toLocaleString("en-IN")}`}
                  </span>
                </div>
                <div className="flex justify-between text-[#737373]">
                  <span>GST (18% inclusive)</span>
                  <span className="tabular-nums text-[#737373] font-mono">
                    ₹{gstAmount.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline text-base font-extrabold text-[#171717] pt-3 border-t border-[#171717]/8">
                  <span>Grand Total</span>
                  <span className="tabular-nums text-2xl font-black text-[#FF6A00] price-scannable">
                    ₹{grandTotal.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
