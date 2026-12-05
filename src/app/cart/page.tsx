"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Script from "next/script";
import {
  ShoppingCart,
  Trash2,
  Check,
  Lock,
  QrCode,
  CreditCard,
  Banknote,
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
import { decodeHtmlEntities } from "@/lib/sanitize";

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

  // Customer & Delivery states
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Hyderabad");
  const [stateName, setStateName] = useState("Telangana");
  const [pincode, setPincode] = useState("500001");

  // Payment states (Razorpay Gateway)
  const [paymentMethod, setPaymentMethod] = useState<"gateway">("gateway");
  const [checkoutStage, setCheckoutStage] = useState<"delivery" | "waiting" | "product">("delivery");
  const [unlockAtMs, setUnlockAtMs] = useState<number | null>(null);
  const [waitSecondsLeft, setWaitSecondsLeft] = useState<number>(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("partsly_shipping_hold");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.unlockAt) {
          const remaining = Math.max(0, Math.ceil((parsed.unlockAt - Date.now()) / 1000));
          setUnlockAtMs(parsed.unlockAt);
          setWaitSecondsLeft(remaining);
          setCheckoutStage(remaining > 0 ? "waiting" : "product");
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (checkoutStage !== "waiting" || !unlockAtMs) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((unlockAtMs - Date.now()) / 1000));
      setWaitSecondsLeft(remaining);
      if (remaining <= 0) {
        setCheckoutStage("product");
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [checkoutStage, unlockAtMs]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastOrderId, setLastOrderId] = useState("");
  const [lastOrder, setLastOrder] = useState<any | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    firstName?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    pincode?: string;
  }>({});

  // Promo code
  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);

  // Flipkart-Style Address Book
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
  const [saveAddressToBook, setSaveAddressToBook] = useState(true);
  const [addressType, setAddressType] = useState<"HOME" | "WORK" | "LAB" | "OTHER">("HOME");

  // Mobile order summary collapse toggle
  const [isMobileSummaryOpen, setIsMobileSummaryOpen] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.name) {
        const parts = user.name.split(" ");
        setFirstName(parts[0] || "");
        setLastName(parts.slice(1).join(" ") || "");
      }
      if (user.email && !email) setEmail(user.email);

      // Fetch user's saved addresses for 1-click checkout
      fetch("/api/user/addresses")
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.addresses) && data.addresses.length > 0) {
            setSavedAddresses(data.addresses);
            const defaultAddr = data.addresses.find((a: any) => a.isDefault) || data.addresses[0];
            if (defaultAddr) {
              setSelectedAddressId(defaultAddr.id);
              setAddress(defaultAddr.addressLine1 + (defaultAddr.addressLine2 ? `, ${defaultAddr.addressLine2}` : ""));
              setCity(defaultAddr.city);
              setStateName(defaultAddr.state);
              setPincode(defaultAddr.pincode);
              if (defaultAddr.phone) setPhone(defaultAddr.phone);
              if (defaultAddr.name) {
                const parts = defaultAddr.name.split(" ");
                setFirstName(parts[0] || "");
                setLastName(parts.slice(1).join(" ") || "");
              }
            }
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const handleSelectAddress = (addr: any) => {
    setSelectedAddressId(addr.id);
    setIsAddingNewAddress(false);
    setAddress(addr.addressLine1 + (addr.addressLine2 ? `, ${addr.addressLine2}` : ""));
    setCity(addr.city);
    setStateName(addr.state);
    setPincode(addr.pincode);
    if (addr.phone) setPhone(addr.phone);
    if (addr.name) {
      const parts = addr.name.split(" ");
      setFirstName(parts[0] || "");
      setLastName(parts.slice(1).join(" ") || "");
    }
  };



  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const freeShippingThreshold = 1000;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  const validateForm = () => {
    const errors: typeof fieldErrors = {};
    if (!firstName.trim()) errors.firstName = "First name is required.";
    if (!email.trim() || !email.includes("@")) errors.email = "Valid email address is required for your invoice.";
    const cleanPhone = phone.trim().replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length < 10) errors.phone = "10-digit mobile number is required.";
    if (!address.trim()) errors.address = "Full delivery address is required.";
    if (!city.trim()) errors.city = "City is required.";
    const cleanPin = pincode.trim().replace(/\D/g, "");
    if (!cleanPin || cleanPin.length !== 6) errors.pincode = "Valid 6-digit postal pincode is required.";

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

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

  const createConfirmedOrder = async (paymentDetails: {
    paymentMethod: string;
    paymentId?: string;
    razorpayOrderId?: string;
    razorpaySignature?: string;
  }) => {
    const customerFullName = `${firstName} ${lastName}`.trim() || user?.name || "Partsly Maker";
    const fullAddress = `${address}, ${city}, ${stateName} - ${pincode}`.trim();

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: customerFullName,
        email: email || user?.email || "maker@partsly.in",
        address: fullAddress,
        items: cart,
        couponCode: promoCode,
        idempotencyKey: paymentDetails.razorpayOrderId || undefined,
        paymentMethod: paymentDetails.paymentMethod,
        paymentId: paymentDetails.paymentId,
        razorpayOrderId: paymentDetails.razorpayOrderId,
        razorpaySignature: paymentDetails.razorpaySignature,
      }),
    });

    const data = await res.json();
    if (res.ok && data.success && data.order) {
      setLastOrderId(data.order.id);
      setLastOrder(data.order);

      // Auto-save address to book if user opted in or new address
      if (user && (isAddingNewAddress || savedAddresses.length === 0) && saveAddressToBook && address.trim()) {
        fetch("/api/user/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: customerFullName,
            phone,
            addressLine1: address,
            city,
            state: stateName,
            pincode,
            addressType,
            isDefault: savedAddresses.length === 0,
          }),
        }).catch(() => {});
      }

      clearCart();
      setCheckoutStep("success");
    } else {
      setValidationError(data.error || "Failed to confirm order with payment ledger. Please try again.");
    }
  };

  const handleSubmitOrder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setValidationError(null);

    if (!validateForm()) {
      setValidationError("Please complete all required fields highlighted in red below.");
      return;
    }

    setIsSubmitting(true);

    const customerFullName = `${firstName} ${lastName}`.trim() || user?.name || "Partsly Maker";

    try {
      if (checkoutStage === "waiting") {
        setIsSubmitting(false);
        return;
      }

      const startWaitingWindow = () => {
        const unlockAt = Date.now() + 10 * 60 * 1000;
        try {
          localStorage.setItem("partsly_shipping_hold", JSON.stringify({ unlockAt }));
        } catch {}
        setUnlockAtMs(unlockAt);
        setWaitSecondsLeft(600);
        setCheckoutStage("waiting");
        setIsSubmitting(false);
      };

      if (checkoutStage === "delivery" && shippingFee <= 0) {
        startWaitingWindow();
        return;
      }

      const paymentPhase = checkoutStage === "delivery" ? "DELIVERY" : "PRODUCT";

      // 1. Authoritative Gateway Order Initiation
      const rzpRes = await fetch("/api/payments/razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart,
          couponCode: promoCode,
          paymentPhase,
        }),
      });

      const rzpData = await rzpRes.json();
      if (!rzpRes.ok || !rzpData.success) {
        setValidationError(rzpData.message || "Failed to initiate payment gateway.");
        setIsSubmitting(false);
        return;
      }

      const onPaymentSuccess = async (response: any) => {
        if (checkoutStage === "delivery") {
          startWaitingWindow();
          return;
        }
        try {
          localStorage.removeItem("partsly_shipping_hold");
        } catch {}
        await createConfirmedOrder({
          paymentMethod: "RAZORPAY",
          paymentId: response.razorpay_payment_id,
          razorpayOrderId: response.razorpay_order_id,
          razorpaySignature: response.razorpay_signature,
        });
      };

      // 2. Launch Razorpay Standard Checkout Modal if live credentials are wired
      if (typeof window !== "undefined" && (window as any).Razorpay && rzpData.keyId && !rzpData.isSimulation) {
        const options = {
          key: rzpData.keyId,
          amount: rzpData.amount,
          currency: "INR",
          name: "Partsly Technologies",
          description: checkoutStage === "delivery" ? "Shipping & Delivery Charges" : "Order Confirmation Payment",
          order_id: rzpData.orderId,
          handler: onPaymentSuccess,
          prefill: {
            name: customerFullName,
            email: email || user?.email || "",
            contact: phone || user?.phone || "",
          },
          theme: {
            color: "#FF6A00",
          },
          modal: {
            ondismiss: function () {
              setValidationError("Payment was cancelled or closed. You can retry checkout anytime.");
              setIsSubmitting(false);
            },
          },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.on("payment.failed", function (response: any) {
          setValidationError(`Payment declined by gateway: ${response.error?.description || "Transaction failed"}`);
          setIsSubmitting(false);
        });
        rzp.open();
      } else {
        // Pre-launch Sandbox / Pending Payment initiation: creates pending order without fake client payment ID
        await createConfirmedOrder({
          paymentMethod: "RAZORPAY",
          razorpayOrderId: rzpData.orderId,
        });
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
    const orderStatus = (lastOrder?.status || "PENDING_PAYMENT").toUpperCase();
    const isPaid = orderStatus === "PAID" || orderStatus === "VERIFIED";
    const isCod = orderStatus === "COD_PENDING";
    const isFailed = orderStatus === "PAYMENT_FAILED";
    const isPending = !isPaid && !isCod && !isFailed;

    let badgeClass = "text-amber-800 bg-amber-50 border-amber-200";
    let badgeText = "Payment Awaiting Verification";
    let headingText = "Order Initiated — Payment Pending";
    let iconNode = <Clock className="w-10 h-10 stroke-[2.5] text-amber-600" />;
    let iconBg = "from-amber-500 to-amber-600 shadow-[0_8px_30px_rgba(245,158,11,0.3)]";

    if (isPaid) {
      badgeClass = "text-emerald-800 bg-emerald-50 border-emerald-200";
      badgeText = "Payment Verified & Queued for Dispatch";
      headingText = "Order Confirmed Successfully!";
      iconNode = <Check className="w-10 h-10 stroke-[3] text-white" />;
      iconBg = "from-[#FF6A00] to-[#FFA756] shadow-[0_8px_30px_rgba(255,106,0,0.4)]";
    } else if (isCod) {
      badgeClass = "text-blue-800 bg-blue-50 border-blue-200";
      badgeText = "Cash on Delivery Placed";
      headingText = "COD Order Placed Successfully!";
      iconNode = <Banknote className="w-10 h-10 stroke-[2.5] text-white" />;
      iconBg = "from-blue-600 to-indigo-600 shadow-[0_8px_30px_rgba(37,99,235,0.3)]";
    } else if (isFailed) {
      badgeClass = "text-rose-800 bg-rose-50 border-rose-200";
      badgeText = "Payment Verification Failed";
      headingText = "Payment Could Not Be Verified";
      iconNode = <AlertCircle className="w-10 h-10 stroke-[2.5] text-white" />;
      iconBg = "from-rose-500 to-red-600 shadow-[0_8px_30px_rgba(225,29,72,0.3)]";
    }

    return (
      <div className="relative w-full min-h-screen bg-white text-[#171717] py-16 px-4 font-sans flex items-center justify-center selection:bg-[#FF6A00]/20 selection:text-[#FF6A00] overflow-hidden">
        {/* Soft Radial Ambient Lighting */}
        <div className="pointer-events-none absolute inset-0 bg-radial from-[#FF6A00]/12 via-white to-white blur-3xl" />

        <div className="relative z-10 max-w-lg w-full bg-white/95 backdrop-blur-2xl rounded-[32px] p-8 sm:p-10 border border-[#FF6A00]/25 shadow-[0_24px_60px_rgba(255,106,0,0.16)] text-center space-y-6 animate-in zoom-in-95 duration-300">
          {/* Animated Status Icon */}
          <div className={`relative w-20 h-20 mx-auto rounded-full bg-gradient-to-tr ${iconBg} flex items-center justify-center`}>
            {iconNode}
            {isPaid && <div className="absolute inset-0 rounded-full bg-[#FF6A00] animate-ping opacity-25" />}
          </div>

          <div className="space-y-2">
            <div className={`text-[11px] font-heading uppercase tracking-wider font-extrabold inline-block px-3.5 py-1 rounded-full border ${badgeClass}`}>
              {badgeText}
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight">
              {headingText}
            </h1>
            <p className="text-xs sm:text-sm text-[#737373] leading-relaxed max-w-md mx-auto">
              Tracking Reference:{" "}
              <strong className="font-mono text-[#171717] font-extrabold bg-[#FAF8F5] px-2.5 py-1 rounded-lg border border-[#171717]/8 inline-block mt-1">
                {lastOrderId}
              </strong>
            </p>
            {isPending && (
              <p className="text-xs text-amber-900 bg-amber-50 p-3 rounded-xl border border-amber-200 mt-2 max-w-md mx-auto text-left leading-relaxed">
                <strong>Payment Awaiting Gateway Confirmation:</strong> Your order request has been logged. Once your payment is verified and captured via Razorpay, your order will automatically proceed to dispatch.
              </p>
            )}
            {!user && (
              <p className="text-xs text-[#737373] bg-[#FAF8F5] p-3 rounded-xl border border-[#171717]/8 mt-2 max-w-md mx-auto text-left">
                Confirmation logged for <strong className="text-[#171717]">{email || "your email"}</strong>. You can <Link href="/login" className="text-[#FF6A00] font-bold underline">create an account</Link> anytime using this email to view all your order invoices and live tracking.
              </p>
            )}
          </div>

          {/* Logistics Assurance Card */}
          <div className="bg-[#FAF8F5] p-5 rounded-2xl text-left space-y-2.5 text-xs border border-[#171717]/8 shadow-2xs">
            <div className="flex justify-between items-center text-[#525252]">
              <span className="font-heading font-medium">Payment Status:</span>
              <strong className={`font-heading font-bold ${isPaid ? "text-emerald-700" : isCod ? "text-blue-700" : isFailed ? "text-rose-700" : "text-amber-700"}`}>
                {isPaid ? "PAID (Verified via Gateway)" : isCod ? "CASH ON DELIVERY (Pending Verification)" : isFailed ? "PAYMENT FAILED" : "PENDING (Awaiting Gateway Capture)"}
              </strong>
            </div>
            <div className="flex justify-between items-center text-[#525252]">
              <span className="font-heading font-medium">Estimated Delivery:</span>
              <strong className="text-[#171717] font-heading font-bold">
                {isPaid || isCod ? "2–4 Business Days (Hyderabad Tracked Express)" : "Scheduled upon payment verification"}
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
              Explore authentic microcontrollers, tested sensors, precision robotics parts, and custom 48–72hr PCB fabrication ready for express dispatch.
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
    <div className="relative w-full min-h-screen bg-[#FAFAFA] text-[#171717] pb-mobile-dock md:pb-24 selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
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
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-heading font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{user ? "Account Checkout" : "Guest Checkout"}</span>
                    </span>
                    {!user && (
                      <Link
                        href="/login?redirect=/cart"
                        className="text-[11px] font-heading font-bold text-[#FF6A00] hover:underline"
                      >
                        Sign In
                      </Link>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                      First Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value);
                        if (fieldErrors.firstName) setFieldErrors((prev) => ({ ...prev, firstName: undefined }));
                      }}
                      placeholder="e.g. Rahul"
                      className={`w-full min-h-[44px] bg-[#FAF8F5] p-3 rounded-xl text-xs sm:text-sm text-[#171717] placeholder:text-[#94A3B8] border ${
                        fieldErrors.firstName ? "border-red-500 bg-red-50/30" : "border-[#171717]/10"
                      } focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 focus:bg-white transition-all font-sans`}
                    />
                    {fieldErrors.firstName && (
                      <p className="text-[11px] font-heading font-bold text-red-600 mt-1">
                        {fieldErrors.firstName}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="e.g. Sharma"
                      className="w-full min-h-[44px] bg-[#FAF8F5] p-3 rounded-xl text-xs sm:text-sm text-[#171717] placeholder:text-[#94A3B8] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 focus:bg-white transition-all font-sans"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                      Email Address * (For GST Invoice &amp; Tracking)
                    </label>
                    <input
                      type="email"
                      required
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="maker@example.com"
                      className={`w-full min-h-[44px] bg-[#FAF8F5] p-3 rounded-xl text-xs sm:text-sm text-[#171717] placeholder:text-[#94A3B8] border ${
                        fieldErrors.email ? "border-red-500 bg-red-50/30" : "border-[#171717]/10"
                      } focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 focus:bg-white transition-all font-sans`}
                    />
                    {fieldErrors.email && (
                      <p className="text-[11px] font-heading font-bold text-red-600 mt-1">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                      Mobile Phone Number * (10-Digit for Courier SMS)
                    </label>
                    <input
                      type="tel"
                      required
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete="tel"
                      maxLength={14}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      placeholder="e.g. 9876543210"
                      className={`w-full min-h-[44px] bg-[#FAF8F5] p-3 rounded-xl text-xs sm:text-sm text-[#171717] placeholder:text-[#94A3B8] border ${
                        fieldErrors.phone ? "border-red-500 bg-red-50/30" : "border-[#171717]/10"
                      } focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 focus:bg-white transition-all font-sans`}
                    />
                    {fieldErrors.phone && (
                      <p className="text-[11px] font-heading font-bold text-red-600 mt-1">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Shipping Address Card */}
              <div className="bg-white rounded-[24px] sm:rounded-[28px] p-5 sm:p-7 border border-[#171717]/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#171717]/6">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center font-heading font-black text-xs">
                      2
                    </span>
                    <h2 className="font-heading text-base sm:text-lg font-extrabold text-[#171717]">
                      Shipping Address
                    </h2>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-heading font-bold">
                    <Truck className="w-4 h-4 text-emerald-600" />
                    <span>Hyderabad Doorstep Delivery</span>
                  </div>
                </div>

                {/* Flipkart-Style Saved Address Book */}
                {user && savedAddresses.length > 0 && !isAddingNewAddress ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-heading font-bold text-[#737373] uppercase tracking-wider">
                        Saved Delivery Addresses ({savedAddresses.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingNewAddress(true);
                          setAddress("");
                          setPincode("500001");
                          setSelectedAddressId(null);
                        }}
                        className="text-xs font-heading font-extrabold text-[#FF6A00] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>+ Add New Address</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {savedAddresses.map((addr) => {
                        const isSelected = selectedAddressId === addr.id;
                        return (
                          <div
                            key={addr.id}
                            onClick={() => handleSelectAddress(addr)}
                            className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                              isSelected
                                ? "border-[#FF6A00] bg-[#FFF8F2] shadow-sm ring-1 ring-[#FF6A00]/20"
                                : "border-[#171717]/10 bg-[#FAF8F5] hover:border-[#171717]/25"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div className="flex items-center gap-2">
                                <span className="font-heading font-bold text-xs text-[#171717]">{addr.name}</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-heading font-black bg-[#FFF0E4] text-[#FF6A00] uppercase tracking-wider">
                                  {addr.addressType || "HOME"}
                                </span>
                                {addr.isDefault && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-neutral-200 text-neutral-700">
                                    Default
                                  </span>
                                )}
                              </div>
                              <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                isSelected ? "border-[#FF6A00] bg-[#FF6A00] text-white" : "border-neutral-300 bg-white"
                              }`}>
                                {isSelected && <Check className="w-2.5 h-2.5 text-white stroke-[3]" />}
                              </div>
                            </div>

                            <p className="text-xs text-[#525252] leading-relaxed line-clamp-2">
                              {addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ""}, {addr.city}, {addr.state} - {addr.pincode}
                            </p>
                            <p className="text-[11px] font-mono font-medium text-[#737373] mt-2">
                              Mobile: {addr.phone}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5 bg-[#FAF8F5] p-4 sm:p-5 rounded-2xl border border-[#171717]/8">
                    {user && savedAddresses.length > 0 && (
                      <div className="flex items-center justify-between pb-2 border-b border-[#171717]/8">
                        <span className="text-xs font-heading font-bold text-[#171717]">
                          Enter New Delivery Address
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingNewAddress(false);
                            if (savedAddresses[0]) handleSelectAddress(savedAddresses[0]);
                          }}
                          className="text-xs font-heading font-bold text-[#737373] hover:text-[#171717] underline cursor-pointer"
                        >
                          Cancel &amp; Use Saved Address
                        </button>
                      </div>
                    )}

                    {/* Address Type Selector */}
                    {user && (
                      <div className="flex items-center gap-2 pb-1">
                        <span className="text-[11px] font-heading font-bold text-[#525252]">Address Tag:</span>
                        {(["HOME", "WORK", "LAB", "OTHER"] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setAddressType(type)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-heading font-bold transition-all cursor-pointer ${
                              addressType === type
                                ? "bg-[#FF6A00] text-white"
                                : "bg-white text-[#737373] border border-[#171717]/10 hover:border-black"
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    )}

                    <div>
                      <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                        Full Street Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => {
                          setAddress(e.target.value);
                          if (fieldErrors.address) setFieldErrors((prev) => ({ ...prev, address: undefined }));
                        }}
                        placeholder="House / Flat / Building name, Street, Area"
                        className={`w-full min-h-[44px] bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] border ${
                          fieldErrors.address ? "border-red-500 bg-red-50/20" : "border-[#171717]/10"
                        } focus:outline-none focus:border-[#FF6A00] font-sans`}
                      />
                      {fieldErrors.address && (
                        <p className="text-[11px] font-heading font-bold text-red-600 mt-1">
                          {fieldErrors.address}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                          City *
                        </label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => {
                            setCity(e.target.value);
                            if (fieldErrors.city) setFieldErrors((prev) => ({ ...prev, city: undefined }));
                          }}
                          placeholder="e.g. Hyderabad"
                          className={`w-full min-h-[44px] bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] border ${
                            fieldErrors.city ? "border-red-500 bg-red-50/20" : "border-[#171717]/10"
                          } focus:outline-none focus:border-[#FF6A00] font-sans`}
                        />
                        {fieldErrors.city && (
                          <p className="text-[11px] font-heading font-bold text-red-600 mt-1">
                            {fieldErrors.city}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                          State *
                        </label>
                        <input
                          type="text"
                          required
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          placeholder="e.g. Telangana"
                          className="w-full min-h-[44px] bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] border border-[#171717]/10 focus:outline-none focus:border-[#FF6A00] font-sans"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                          Pincode *
                        </label>
                        <input
                          type="text"
                          required
                          inputMode="numeric"
                          pattern="[0-9]{6}"
                          maxLength={6}
                          value={pincode}
                          onChange={(e) => {
                            setPincode(e.target.value);
                            if (fieldErrors.pincode) setFieldErrors((prev) => ({ ...prev, pincode: undefined }));
                          }}
                          placeholder="e.g. 500001"
                          className={`w-full min-h-[44px] bg-white p-3 rounded-xl text-xs sm:text-sm text-[#171717] border ${
                            fieldErrors.pincode ? "border-red-500 bg-red-50/20" : "border-[#171717]/10"
                          } focus:outline-none focus:border-[#FF6A00] font-sans`}
                        />
                        {fieldErrors.pincode && (
                          <p className="text-[11px] font-heading font-bold text-red-600 mt-1">
                            {fieldErrors.pincode}
                          </p>
                        )}
                      </div>
                    </div>

                    {user && (
                      <label className="flex items-center gap-2 pt-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={saveAddressToBook}
                          onChange={(e) => setSaveAddressToBook(e.target.checked)}
                          className="rounded text-[#FF6A00] focus:ring-[#FF6A00] w-4 h-4 cursor-pointer"
                        />
                        <span className="text-xs text-[#525252] font-heading font-medium">
                          Save this delivery address to my account for 1-click checkout next time
                        </span>
                      </label>
                    )}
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
                  <div className="flex items-center gap-1.5 text-[11px] text-[#737373] font-heading font-bold">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Secure payments by Razorpay</span>
                  </div>
                </div>

                {/* Payment Option Selector Pills */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("gateway")}
                    className={`p-4 rounded-2xl text-xs font-heading font-extrabold transition-all cursor-pointer flex flex-col items-start gap-2 border text-left ${
                      paymentMethod === "gateway"
                        ? "bg-[#FFF0E4] border-[#FF6A00] text-[#FF6A00] shadow-xs ring-2 ring-[#FF6A00]/20"
                        : "bg-[#FAF8F5] border-[#171717]/8 text-[#737373] hover:text-[#171717]"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="flex items-center gap-2 font-bold text-sm text-[#171717]">
                        <ShieldCheck className="w-5 h-5 text-[#FF6A00]" />
                        <span>Razorpay Gateway</span>
                      </span>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                        Recommended
                      </span>
                    </div>
                    <p className="text-[11px] text-[#737373] font-sans font-normal leading-relaxed">
                      Instant UPI (GPay, PhonePe, Paytm), Credit/Debit Cards &amp; NetBanking. Verified directly on RBI-authorized gateway.
                    </p>
                  </button>

                  <button
                    type="button"
                    disabled
                    className="hidden"
                  />
                </div>

                {/* Gateway Details Box */}
                {paymentMethod === "gateway" && (
                  <div className="bg-[#FFFBF8] p-5 rounded-2xl border border-[#FF6A00]/25 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-heading font-extrabold text-[#171717]">
                        Supported Payment Instruments:
                      </div>
                      <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        Zero Gateway Surcharge
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#171717]/10 text-xs font-bold text-[#171717] shadow-2xs">Google Pay</span>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#171717]/10 text-xs font-bold text-[#171717] shadow-2xs">PhonePe</span>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#171717]/10 text-xs font-bold text-[#171717] shadow-2xs">Paytm UPI</span>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#171717]/10 text-xs font-bold text-[#171717] shadow-2xs">BHIM UPI</span>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#171717]/10 text-xs font-bold text-[#171717] shadow-2xs">Visa / Mastercard / RuPay</span>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#171717]/10 text-xs font-bold text-[#171717] shadow-2xs">NetBanking (50+ Banks)</span>
                    </div>
                    <p className="text-[11px] text-[#737373] leading-relaxed pt-1">
                      Clicking below opens the official RBI-authorized Razorpay checkout modal. You will enter payment details inside Razorpay&apos;s encrypted vault. Partsly never stores your card details or CVVs.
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

                {/* Dispatch & Stock Verification Hold Banner */}
                {checkoutStage === "waiting" && (
                  <div className="p-5 rounded-2xl bg-[#FFFBF8] border border-[#FF6A00]/30 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-heading font-extrabold text-[#171717] flex items-center gap-2">
                        <Truck className="w-4 h-4 text-[#FF6A00]" />
                        Shipping Confirmed &bull; Verifying Dispatch Slot
                      </span>
                      <span className="font-mono font-extrabold text-sm text-[#FF6A00] bg-[#FFF0E4] px-2.5 py-1 rounded-lg">
                        {String(Math.floor(waitSecondsLeft / 60)).padStart(2, "0")}:
                        {String(waitSecondsLeft % 60).padStart(2, "0")}
                      </span>
                    </div>
                    <p className="text-[#525252] leading-relaxed">
                      Your delivery slot is locked in. We are confirming warehouse stock and packaging availability before your final order payment unlocks.
                    </p>
                  </div>
                )}

                {/* Place Order & Pay Primary Button */}
                <button
                  type="submit"
                  disabled={isSubmitting || checkoutStage === "waiting"}
                  className="btn-electric-sweep w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white font-heading text-sm font-extrabold shadow-[0_8px_30px_rgba(255,106,0,0.38)] active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Encrypting &amp; Confirming...</span>
                    </>
                  ) : checkoutStage === "delivery" ? (
                    <>
                      <Truck className="w-4 h-4" />
                      <span>
                        {shippingFee > 0
                          ? `Pay Delivery Charges & Confirm Shipping • ₹${shippingFee.toLocaleString("en-IN")}`
                          : "Confirm Shipping & Continue"}
                      </span>
                    </>
                  ) : checkoutStage === "waiting" ? (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>
                        Verifying Dispatch ({String(Math.floor(waitSecondsLeft / 60)).padStart(2, "0")}:
                        {String(waitSecondsLeft % 60).padStart(2, "0")})
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Complete Order Payment &bull; ₹{Math.max(0, grandTotal - shippingFee).toLocaleString("en-IN")}</span>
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

                {/* Contracting Seller Statutory Disclosure */}
                <div className="pt-2.5 pb-1 border-t border-[#171717]/6 text-center text-[11px] text-[#525252] font-sans">
                  <span>Contracting Seller: <strong className="text-[#171717] font-semibold">Partsly Technologies</strong> &bull; Hyderabad, Telangana, India</span>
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
                <div className="text-[11px] font-heading font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Warehouse Ready • 4 PM Cutoff</span>
                </div>
              </div>

              {/* Instant Top Summary Card (Visible without scrolling) */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FFF0E4] to-[#FFE2CE] border border-[#FF6A00]/25 flex items-center justify-between shadow-2xs">
                <div>
                  <div className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00]">
                    Total Payable
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-[#171717] font-heading tabular-nums">
                    ₹{grandTotal.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] text-[#525252] font-medium mt-0.5">Includes 18% GST • Verified Pricing</div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-heading font-bold text-emerald-800 bg-white/95 px-2.5 py-1 rounded-full border border-emerald-200">
                    {shippingFee === 0 ? "FREE Express" : "+₹49 Express"}
                  </span>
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
                          {decodeHtmlEntities(item.name)}
                        </h4>
                        {item.uploadFileName && (
                          <div className="inline-flex items-center gap-1 text-[9px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 mt-1 max-w-full truncate">
                            <span>📎 {decodeHtmlEntities(item.uploadFileName)}</span>
                          </div>
                        )}
                        {item.specs && (
                          <div className="text-[10px] text-[#737373] truncate font-sans">
                            {decodeHtmlEntities(item.specs)}
                          </div>
                        )}
                        <div className="text-xs font-heading font-black text-[#FF6A00] mt-0.5 price-scannable">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="flex items-center bg-white rounded-xl p-0.5 border border-[#171717]/12 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 sm:w-9 sm:h-9 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-sm font-bold text-[#171717] hover:bg-[#FFF0E4] hover:text-[#FF6A00] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer active:scale-95"
                        >
                          −
                        </button>
                        <span className="w-7 sm:w-8 text-center text-xs sm:text-sm font-mono font-bold inline-flex items-center justify-center">
                          <RollingNumber value={item.quantity} />
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          disabled={item.quantity >= 99}
                          aria-label="Increase quantity"
                          className="w-8 h-8 sm:w-9 sm:h-9 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-sm font-bold text-[#171717] hover:bg-[#FFF0E4] hover:text-[#FF6A00] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer active:scale-95"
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
                <div className="flex justify-between items-center text-[11px] bg-[#FAF8F5] p-2 rounded-xl border border-[#171717]/6 text-[#525252]">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>18% GST Included</span>
                  </span>
                  <span className="tabular-nums font-mono font-medium">
                    ₹{gstAmount.toFixed(2)} (Tax invoice provided)
                  </span>
                </div>
                <div className="flex justify-between items-baseline text-base font-extrabold text-[#171717] pt-3 border-t border-[#171717]/8">
                  <span>Grand Total</span>
                  <span className="tabular-nums text-2xl font-black text-[#FF6A00] price-scannable">
                    ₹{grandTotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="pt-2 text-center text-[10px] text-[#737373] font-sans">
                  Fulfillment &amp; Invoicing by <strong className="text-[#171717] font-semibold">Partsly Technologies</strong>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Sticky Bottom Place Order Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/98 backdrop-blur-xl border-t border-[#171717]/10 p-3.5 px-4 flex items-center justify-between shadow-[0_-8px_30px_rgba(0,0,0,0.12)] lg:hidden select-none">
        <div>
          <span className="text-[10px] font-heading font-bold uppercase tracking-wider text-[#737373] block">
            Grand Total
          </span>
          <span className="text-xl font-black text-[#FF6A00] font-heading tabular-nums block -mt-0.5">
            ₹{grandTotal.toLocaleString("en-IN")}
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleSubmitOrder()}
          disabled={isSubmitting}
          className="min-h-[44px] px-6 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white font-heading text-xs font-black shadow-[0_4px_16px_rgba(255,106,0,0.35)] active:scale-95 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? (
            <span>Processing...</span>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" />
              <span>Place Order</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
    </div>
  );
}
