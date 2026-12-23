"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ShoppingCart,
  Trash2,
  Check,
  CheckCircle2,
  Truck,
  ShieldCheck,
  Tag,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  MessageCircle,
  Heart,
  Copy,
  MapPin,
  Cpu,
  Layers,
  Box,
  Plus,
  X,
  Loader2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { decodeHtmlEntities } from "@/lib/sanitize";
import {
  fetchPincodeAddress,
  isValidIndianPincode,
  PincodeRequestError,
  sanitizePincodeInput,
  type PostOfficeArea,
} from "@/lib/pincode";

const WHATSAPP_ORDER_NUMBER = "918247751290";

interface SavedAddress {
  id: string;
  name?: string;
  phone?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  addressType?: "HOME" | "WORK" | "LAB" | "OTHER" | string;
  isDefault?: boolean;
}

interface FieldErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  pincode?: string;
}

export default function CartPage() {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    subtotal,
    gstAmount,
    grandTotal,
    clearCart,
    promoCode,
    applyPromoCode,
    removeCoupon,
    discountAmount,
    discountLabel,
    toggleWishlist,
    isWishlisted,
  } = useCart();

  const { user } = useAuth();
  const deliverySectionRef = useRef<HTMLDivElement | null>(null);

  // Customer & Delivery states
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Hyderabad");
  const [stateName, setStateName] = useState("Telangana");
  const [pincode, setPincode] = useState("500001");
  const [selectedArea, setSelectedArea] = useState("");
  const [areaOptions, setAreaOptions] = useState<PostOfficeArea[]>([]);
  const [isPincodeLoading, setIsPincodeLoading] = useState(false);
  const [pincodeError, setPincodeError] = useState<string | null>(null);
  const [pincodeVerifiedPin, setPincodeVerifiedPin] = useState<string | null>(null);
  const pincodeDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pincodeAbortRef = useRef<AbortController | null>(null);
  const pincodeSeqRef = useRef(0);

  const cancelPendingPincodeLookup = () => {
    if (pincodeDebounceRef.current) {
      clearTimeout(pincodeDebounceRef.current);
      pincodeDebounceRef.current = null;
    }
    if (pincodeAbortRef.current) {
      pincodeAbortRef.current.abort();
      pincodeAbortRef.current = null;
    }
    pincodeSeqRef.current += 1;
    setIsPincodeLoading(false);
  };

  useEffect(() => {
    return () => {
      cancelPendingPincodeLookup();
    };
  }, []);

  // Saved addresses
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
  const [saveAddressToBook, setSaveAddressToBook] = useState(true);
  const [addressType, setAddressType] = useState<"HOME" | "WORK" | "LAB" | "OTHER">("HOME");

  // Promo code
  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  // UI & Submission state
  const [confirmClear, setConfirmClear] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [whatsappRedirectUrl, setWhatsappRedirectUrl] = useState<string | null>(null);
  const [orderSent, setOrderSent] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!user) return;

    if (user.name) {
      setFullName((prev) => prev || user.name || "");
    }
    if (user.email) {
      setEmail((prev) => prev || user.email || "");
    }
    if (user.phone) {
      setPhone((prev) => prev || user.phone || "");
    }

    fetch("/api/user/addresses")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.addresses) && data.addresses.length > 0) {
          setSavedAddresses(data.addresses);
          const defaultAddr =
            data.addresses.find((a: SavedAddress) => a.isDefault) || data.addresses[0];
          if (defaultAddr) {
            applySelectedAddress(defaultAddr);
          }
        }
      })
      .catch(() => {});
  }, [user]);

  const applySelectedAddress = (addr: SavedAddress) => {
    cancelPendingPincodeLookup();
    setSelectedAddressId(addr.id);
    setIsAddingNewAddress(false);
    setAddress(addr.addressLine1 + (addr.addressLine2 ? `, ${addr.addressLine2}` : ""));
    setCity(addr.city || "");
    setStateName(addr.state || "");
    setPincode(addr.pincode || "");
    setSelectedArea("");
    setAreaOptions([]);
    setPincodeError(null);
    setPincodeVerifiedPin(null);
    if (addr.phone) setPhone(addr.phone);
    if (addr.name) setFullName(addr.name);
    setFieldErrors({});
    setValidationError(null);
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cleanPin = sanitizePincodeInput(pincode);
  const isValidIndianPin = isValidIndianPincode(cleanPin);
  const pincodeEtaText =
    isValidIndianPin && !pincodeError && !isPincodeLoading
      ? cleanPin.startsWith("500")
        ? `Hyderabad (${cleanPin}) • Same / Next-Day Dispatch`
        : `Pincode ${cleanPin} • 2–4 Business Days Express`
      : null;

  const handlePincodeChange = (rawValue: string) => {
    const nextPin = sanitizePincodeInput(rawValue);
    setPincode(nextPin);
    setFieldErrors((p) => ({ ...p, pincode: undefined }));
    setPincodeError(null);

    cancelPendingPincodeLookup();

    // Clear stale location data whenever pincode changes or is cleared
    if (nextPin !== pincodeVerifiedPin) {
      setSelectedArea("");
      setAreaOptions([]);
      setPincodeVerifiedPin(null);
      setCity("");
      setStateName("");
      setFieldErrors((p) => ({ ...p, city: undefined }));
    }

    if (nextPin.length < 6) {
      return;
    }

    if (!isValidIndianPincode(nextPin)) {
      setPincodeError("Enter a valid 6-digit Indian pincode.");
      return;
    }

    const seq = ++pincodeSeqRef.current;
    setIsPincodeLoading(true);

    pincodeDebounceRef.current = setTimeout(async () => {
      const controller = new AbortController();
      pincodeAbortRef.current = controller;

      try {
        const result = await fetchPincodeAddress(nextPin, controller.signal);
        if (controller.signal.aborted || seq !== pincodeSeqRef.current) return;

        setAreaOptions(result.areas);
        setCity(result.city);
        setStateName(result.state);
        setPincodeVerifiedPin(result.pincode);
        setSelectedArea(result.areas.length === 1 ? result.areas[0].name : "");
        setFieldErrors((p) => ({ ...p, city: undefined, pincode: undefined }));
      } catch (err) {
        if (
          controller.signal.aborted ||
          seq !== pincodeSeqRef.current ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        setCity("");
        setStateName("");
        setAreaOptions([]);
        setSelectedArea("");
        setPincodeVerifiedPin(null);
        if (err instanceof PincodeRequestError) {
          setPincodeError(err.message);
        } else {
          setPincodeError(
            "Unable to fetch address for this pincode. Please enter city and state manually."
          );
        }
      } finally {
        if (seq === pincodeSeqRef.current) {
          setIsPincodeLoading(false);
          if (pincodeAbortRef.current === controller) {
            pincodeAbortRef.current = null;
          }
        }
      }
    }, 400);
  };

  const handleAreaSelect = (areaName: string) => {
    setSelectedArea(areaName);
    const chosen = areaOptions.find((a) => a.name === areaName);
    if (!chosen) return;
    if (chosen.district) setCity(chosen.district);
    if (chosen.state) setStateName(chosen.state);
    setFieldErrors((p) => ({ ...p, city: undefined }));
  };

  const handleRemoveItem = (id: string) => {
    setRemovingId(id);
    setTimeout(() => {
      removeFromCart(id);
      setRemovingId(null);
    }, 180);
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const ok = applyPromoCode(code);
    if (ok) {
      const requiresMin499 =
        code === "PARTSLY10" ||
        code === "WELCOME10" ||
        code === "MAKER10" ||
        code === "VIP200" ||
        code === "WELCOME200" ||
        code === "LAUNCH200";
      if (requiresMin499 && subtotal < 499) {
        setCouponFeedback({
          text: `Code "${code}" saved. Add ₹${(499 - subtotal).toLocaleString("en-IN")} more (min ₹499) to unlock discount.`,
          isError: false,
        });
      } else if (code === "PARTSLY10" || code === "WELCOME10" || code === "MAKER10") {
        setCouponFeedback({
          text: `Code "${code}" applied (10% off, max discount ₹500).`,
          isError: false,
        });
      } else {
        setCouponFeedback({ text: `Code "${code}" applied to your order.`, isError: false });
      }
      setCouponInput("");
    } else {
      setCouponFeedback({
        text: "Invalid promo code. Try 'PARTSLY10' or 'MAKER10'.",
        isError: true,
      });
    }
  };

  const handleApplyQuickCoupon = (code: string) => {
    const ok = applyPromoCode(code);
    if (ok) {
      setCouponInput("");
      if (subtotal < 499) {
        setCouponFeedback({
          text: `Code "${code}" saved. Add ₹${(499 - subtotal).toLocaleString("en-IN")} more (min ₹499) to unlock discount.`,
          isError: false,
        });
      } else {
        setCouponFeedback({
          text: `Code "${code}" applied (10% off, max discount ₹500).`,
          isError: false,
        });
      }
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon?.();
    setCouponFeedback(null);
  };

  const validateOrderForm = (): boolean => {
    const errors: FieldErrors = {};
    const nameVal = fullName.trim();
    const phoneDigits = phone.replace(/\D/g, "");

    if (!nameVal) {
      errors.fullName = "Recipient name is required.";
    }
    if (!phoneDigits || phoneDigits.length < 10) {
      errors.phone = "Valid 10-digit mobile number is required.";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!address.trim()) {
      errors.address = "Full street / building delivery address is required.";
    }
    if (!city.trim()) {
      errors.city = "City is required.";
    }
    if (!isValidIndianPin) {
      errors.pincode = "Enter a valid 6-digit Indian pincode.";
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setValidationError("Please complete the highlighted delivery details before placing your order.");
      deliverySectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }

    setValidationError(null);
    return true;
  };

  const buildOrderSummaryText = (): string => {
    const customerName = fullName.trim() || user?.name || "Partsly Customer";
    const customerPhone = phone.trim() || user?.phone || "Not provided";
    const customerEmail = email.trim() || user?.email || "Not provided";
    const normalizedArea = selectedArea.trim();
    const streetAddress = address.trim();
    const includeArea =
      normalizedArea &&
      !streetAddress.toLowerCase().includes(normalizedArea.toLowerCase());
    const fullAddress = `${streetAddress}${includeArea ? `, ${normalizedArea}` : ""}, ${city.trim()}, ${stateName.trim()} - ${cleanPin || pincode.trim()}`;

    const itemLines = cart.map(
      (item, idx) =>
        `${idx + 1}. ${decodeHtmlEntities(item.name)} × ${item.quantity} = ₹${(
          item.price * item.quantity
        ).toLocaleString("en-IN")}`
    );

    const lines = [
      "Hello Partsly Team, I would like to place an order:",
      "",
      ...itemLines,
      "",
      `Subtotal: ₹${subtotal.toLocaleString("en-IN")}`,
      ...(discountAmount > 0 && promoCode
        ? [`Coupon (${promoCode}): -₹${discountAmount.toLocaleString("en-IN")}`]
        : []),
      `Order Total (18% GST incl.): ₹${grandTotal.toLocaleString("en-IN")}`,
      "Delivery: To be confirmed on WhatsApp",
      "",
      `Name: ${customerName}`,
      `Phone: ${customerPhone}`,
      `Email: ${customerEmail}`,
      `Address: ${fullAddress}`,
    ];

    return lines.join("\n");
  };

  const buildWhatsAppOrderUrl = (): string => {
    return `https://wa.me/${WHATSAPP_ORDER_NUMBER}?text=${encodeURIComponent(
      buildOrderSummaryText()
    )}`;
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildOrderSummaryText());
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSubmitOrder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setValidationError(null);

    if (cart.length === 0) {
      setValidationError("Your cart is empty. Add components before ordering.");
      return;
    }

    if (!validateOrderForm()) {
      return;
    }

    setIsSubmitting(true);
    const customerName = fullName.trim() || user?.name || "Partsly Customer";

    try {
      if (
        user &&
        (isAddingNewAddress || savedAddresses.length === 0) &&
        saveAddressToBook &&
        address.trim()
      ) {
        fetch("/api/user/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: customerName,
            phone: phone.trim(),
            addressLine1: address.trim(),
            ...(selectedArea.trim() &&
            !address.trim().toLowerCase().includes(selectedArea.trim().toLowerCase())
              ? { addressLine2: selectedArea.trim() }
              : {}),
            city: city.trim(),
            state: stateName.trim(),
            pincode: cleanPin || pincode.trim(),
            addressType,
            isDefault: savedAddresses.length === 0,
          }),
        }).catch(() => {});
      }

      try {
        localStorage.removeItem("partsly_shipping_hold");
      } catch {}

      const waUrl = buildWhatsAppOrderUrl();
      setWhatsappRedirectUrl(waUrl);
      setOrderSent(true);

      const opened = window.open(waUrl, "_blank", "noopener,noreferrer");
      if (!opened) {
        window.location.href = waUrl;
      }
    } catch {
      const waUrl = buildWhatsAppOrderUrl();
      setWhatsappRedirectUrl(waUrl);
      setOrderSent(true);
      window.location.href = waUrl;
    } finally {
      setIsSubmitting(false);
    }
  };

  // =========================================================================
  // WHATSAPP ORDER HANDOFF VIEW
  // =========================================================================
  if (orderSent && whatsappRedirectUrl) {
    return (
      <div className="w-full min-h-[82vh] bg-[#FAFAFA] text-[#171717] py-12 sm:py-16 px-4 flex items-center justify-center selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
        <div className="max-w-lg w-full bg-white rounded-3xl p-7 sm:p-10 border border-neutral-200 shadow-sm text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#171717] text-[#FF6A00] flex items-center justify-center shadow-sm">
            <MessageCircle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0E4] border border-[#FF6A00]/30 text-[#C44D00] text-[11px] font-heading font-bold uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#FF6A00]" />
              WhatsApp Order Ready
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight">
              Confirm Your Order on WhatsApp
            </h1>
            <p className="text-xs sm:text-sm text-[#525252] leading-relaxed">
              Your {totalItems} component{totalItems !== 1 ? "s" : ""} (total{" "}
              <strong className="text-[#171717] font-mono">
                ₹{grandTotal.toLocaleString("en-IN")}
              </strong>
              ) and delivery address have been formatted for our dispatch desk at{" "}
              <strong className="text-[#171717]">+91 82477 51290</strong>.
            </p>
          </div>

          <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-neutral-200 text-left space-y-2 text-xs">
            <div className="flex justify-between text-[#525252]">
              <span>Deliver to</span>
              <span className="font-semibold text-[#171717] text-right max-w-[65%] truncate">
                {fullName} &bull; {city} ({cleanPin || pincode})
              </span>
            </div>
            <div className="flex justify-between text-[#525252]">
              <span>Payable (18% GST incl.)</span>
              <span className="font-mono font-bold text-[#171717]">
                ₹{grandTotal.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <a
              href={whatsappRedirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-5 rounded-2xl bg-[#FF6A00] hover:bg-[#171717] text-white font-heading text-sm font-extrabold transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Open WhatsApp Chat</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopySummary}
                className="py-2.5 px-4 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-[#171717] font-heading text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                {copiedSummary ? <Check className="w-3.5 h-3.5 text-[#FF6A00]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSummary ? "Copied!" : "Copy Summary"}</span>
              </button>
              <button
                type="button"
                onClick={() => setOrderSent(false)}
                className="py-2.5 px-4 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-[#171717] font-heading text-xs font-bold cursor-pointer transition-colors"
              >
                Edit Cart / Address
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                clearCart();
                setOrderSent(false);
              }}
              className="w-full pt-2 text-xs font-heading font-bold text-[#737373] hover:text-[#FF6A00] cursor-pointer transition-colors"
            >
              Order confirmed on WhatsApp? Clear cart &amp; start fresh &rarr;
            </button>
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
      <div className="w-full bg-white min-h-[82vh] text-[#171717] py-14 sm:py-20 px-4 flex items-center justify-center selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
        <div className="max-w-xl w-full bg-white rounded-3xl p-8 sm:p-11 text-center border border-neutral-200 shadow-xs space-y-6">
          <div className="relative w-20 h-20 mx-auto rounded-3xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/20">
            <ShoppingCart className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight">
              Your Hardware Cart is Empty
            </h1>
            <p className="text-xs sm:text-sm text-[#525252] max-w-md mx-auto font-sans leading-relaxed">
              Browse 4,400+ tested microcontrollers, sensors, motor drivers, and custom PCB &amp; 3D print prototyping services.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-1 text-left">
            <Link
              href="/catalog"
              className="p-3 rounded-2xl bg-[#FAF8F5] hover:bg-[#FFF0E4] border border-neutral-200 hover:border-[#FF6A00]/30 transition-colors group"
            >
              <Cpu className="w-4 h-4 text-[#FF6A00] mb-1.5" />
              <div className="text-xs font-heading font-bold text-[#171717] group-hover:text-[#FF6A00]">
                Components
              </div>
              <div className="text-[10px] text-[#737373]">MCUs &amp; Sensors</div>
            </Link>
            <Link
              href="/pcb"
              className="p-3 rounded-2xl bg-[#FAF8F5] hover:bg-[#FFF0E4] border border-neutral-200 hover:border-[#FF6A00]/30 transition-colors group"
            >
              <Layers className="w-4 h-4 text-[#FF6A00] mb-1.5" />
              <div className="text-xs font-heading font-bold text-[#171717] group-hover:text-[#FF6A00]">
                Custom PCB
              </div>
              <div className="text-[10px] text-[#737373]">Instant Quote</div>
            </Link>
            <Link
              href="/3d-printing"
              className="p-3 rounded-2xl bg-[#FAF8F5] hover:bg-[#FFF0E4] border border-neutral-200 hover:border-[#FF6A00]/30 transition-colors group"
            >
              <Box className="w-4 h-4 text-[#FF6A00] mb-1.5" />
              <div className="text-xs font-heading font-bold text-[#171717] group-hover:text-[#FF6A00]">
                3D Printing
              </div>
              <div className="text-[10px] text-[#737373]">PLA / PETG / ABS</div>
            </Link>
          </div>

          <div className="pt-2">
            <Link
              href="/catalog"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-[#FF6A00] hover:bg-[#E65F00] text-white font-heading text-xs sm:text-sm font-extrabold shadow-sm transition-all active:scale-95"
            >
              <span>Explore Hardware Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MAIN CART & CHECKOUT PAGE
  // =========================================================================
  return (
    <div className="w-full min-h-screen bg-white text-[#171717] pb-28 lg:pb-20 selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
        {/* Top Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-200">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight">
                Your Hardware Cart
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-[#171717] text-[#FF8A33] text-xs font-mono font-bold">
                {totalItems} item{totalItems !== 1 ? "s" : ""}
              </span>
            </div>
            <p className="text-xs text-[#525252] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
              <span>Fast Hyderabad dispatch &middot; 18% GST invoice included</span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <Link
              href="/catalog"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-xs font-heading font-bold text-[#171717] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Continue Shopping</span>
            </Link>

            {confirmClear ? (
              <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">
                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    setConfirmClear(false);
                  }}
                  className="text-xs font-heading font-extrabold text-rose-700 hover:text-rose-900 cursor-pointer whitespace-nowrap"
                >
                  Confirm Clear
                </button>
                <span className="text-rose-300">|</span>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-xs font-heading font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-rose-50 border border-neutral-200 hover:border-rose-200 text-xs font-heading font-bold text-[#737373] hover:text-rose-600 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Cart</span>
              </button>
            )}
          </div>
        </div>

        {/* Main 2-Column Responsive Workspace */}
        <form onSubmit={handleSubmitOrder} noValidate>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* ================================================================= */}
            {/* LEFT COLUMN (7 cols): Cart Items (Always Visible) + Delivery Form */}
            {/* ================================================================= */}
            <div className="lg:col-span-7 space-y-6">
              {/* 1. Cart Items Card */}
              <section className="bg-white rounded-2xl sm:rounded-3xl border border-neutral-200 shadow-[0_2px_12px_rgba(0,0,0,0.02)] overflow-hidden">
                {/* Items List */}
                <div className="divide-y divide-neutral-100">
                  {cart.map((item) => {
                    const displayName = decodeHtmlEntities(item.name);
                    const displaySpecs = decodeHtmlEntities(item.specs);
                    const wishlisted = isWishlisted(item.id);

                    return (
                      <div
                        key={item.id}
                        className={`p-4 sm:p-5 flex gap-3.5 sm:gap-4 transition-all duration-200 hover:bg-neutral-50/60 ${
                          removingId === item.id ? "opacity-0 scale-98" : "opacity-100"
                        }`}
                      >
                        {/* Thumbnail */}
                        <Link
                          href={`/product/${item.id}`}
                          className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-[#F4F5F6] p-2 flex items-center justify-center border border-neutral-200/80 shrink-0 overflow-hidden group"
                        >
                          <img
                            src={item.image}
                            alt={displayName}
                            width={96}
                            height={96}
                            loading="lazy"
                            decoding="async"
                            className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform"
                          />
                        </Link>

                        {/* Details + Controls */}
                        <div className="min-w-0 flex-1 flex flex-col justify-between gap-2.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 space-y-1">
                              <Link
                                href={`/product/${item.id}`}
                                className="font-heading text-sm sm:text-[15px] font-bold text-[#171717] hover:text-[#FF6A00] transition-colors line-clamp-2 leading-snug block"
                              >
                                {displayName}
                              </Link>

                              {displaySpecs && (
                                <p className="text-xs text-[#737373] font-mono truncate">
                                  {displaySpecs}
                                </p>
                              )}

                              <div className="flex items-center flex-wrap gap-1.5 pt-0.5">
                                {item.type && (
                                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#FFF0E4] text-[#C44D00] border border-[#FF6A00]/20">
                                    {item.type.replace("_", " ")}
                                  </span>
                                )}
                                {item.uploadFileName && (
                                  <span className="text-[10px] font-mono font-semibold text-[#171717] bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200 truncate max-w-[200px]">
                                    📎 {decodeHtmlEntities(item.uploadFileName)}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Line Total (Desktop right) */}
                            <div className="text-right shrink-0 hidden sm:block">
                              <div className="font-heading font-black text-base text-[#171717] tabular-nums">
                                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                              </div>
                              <div className="text-[11px] font-mono text-[#737373] tabular-nums">
                                ₹{item.price.toLocaleString("en-IN")} each
                              </div>
                            </div>
                          </div>

                          {/* Bottom Action Row */}
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <div className="flex items-center gap-3">
                              {/* Quantity Stepper */}
                              <div className="inline-flex items-center bg-[#FAF8F5] rounded-xl p-0.5 border border-neutral-200">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.id, -1)}
                                  disabled={item.quantity <= 1}
                                  aria-label={`Decrease quantity for ${displayName}`}
                                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white text-[#171717] hover:bg-[#FFF0E4] hover:text-[#FF6A00] disabled:opacity-30 disabled:cursor-not-allowed font-bold text-sm transition-colors cursor-pointer"
                                >
                                  −
                                </button>
                                <span className="w-8 text-center text-xs font-mono font-bold text-[#171717] tabular-nums inline-flex items-center justify-center">
                                  <RollingNumber value={item.quantity} />
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.id, 1)}
                                  disabled={item.quantity >= 99}
                                  aria-label={`Increase quantity for ${displayName}`}
                                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white text-[#171717] hover:bg-[#FFF0E4] hover:text-[#FF6A00] disabled:opacity-30 disabled:cursor-not-allowed font-bold text-sm transition-colors cursor-pointer"
                                >
                                  +
                                </button>
                              </div>

                              {/* Mobile price */}
                              <div className="sm:hidden">
                                <div className="font-heading font-black text-sm text-[#171717] tabular-nums">
                                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                                </div>
                                {item.quantity > 1 && (
                                  <div className="text-[10px] font-mono text-[#737373]">
                                    ₹{item.price.toLocaleString("en-IN")} each
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Save / Remove Actions */}
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => toggleWishlist(item.id)}
                                title={wishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
                                aria-label={wishlisted ? `Remove ${displayName} from wishlist` : `Save ${displayName} to wishlist`}
                                className={`h-8 px-2.5 rounded-lg text-[11px] font-heading font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                                  wishlisted
                                    ? "bg-[#FFF0E4] text-[#FF6A00]"
                                    : "text-[#737373] hover:bg-neutral-100 hover:text-[#171717]"
                                }`}
                              >
                                <Heart className={`w-3.5 h-3.5 ${wishlisted ? "fill-[#FF6A00]" : ""}`} />
                                <span className="hidden sm:inline">{wishlisted ? "Saved" : "Save"}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.id)}
                                title="Remove from cart"
                                aria-label={`Remove ${displayName} from cart`}
                                className="h-8 px-2.5 rounded-lg text-[11px] font-heading font-semibold text-[#737373] hover:bg-rose-50 hover:text-rose-600 flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Remove</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Card Footer Add More */}
                <div className="px-4 sm:px-6 py-3 bg-[#FAF8F5] border-t border-neutral-100 flex items-center justify-between text-xs">
                  <span className="text-[#525252] font-sans">
                    Need jumper wires, headers, or power modules?
                  </span>
                  <Link
                    href="/catalog"
                    className="font-heading font-bold text-[#FF6A00] hover:text-[#C44D00] flex items-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add More Parts</span>
                  </Link>
                </div>
              </section>

              {/* 2. Delivery & Contact Details Card */}
              <section
                id="delivery-details"
                ref={deliverySectionRef}
                className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-neutral-200 shadow-[0_2px_12px_rgba(0,0,0,0.02)] space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-100">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-[#171717] text-[#FF6A00] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="font-heading text-base sm:text-lg font-extrabold text-[#171717]">
                        Delivery &amp; Contact Details
                      </h2>
                      <p className="text-[11px] text-[#737373]">
                        Included automatically in your WhatsApp order message
                      </p>
                    </div>
                  </div>

                  {!user && (
                    <Link
                      href="/login?redirect=/cart"
                      className="text-xs font-heading font-bold text-[#FF6A00] hover:text-[#C44D00] underline self-start sm:self-auto"
                    >
                      Sign in for saved addresses &rarr;
                    </Link>
                  )}
                </div>

                {/* Contact Row (Always visible & editable) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (fieldErrors.fullName) {
                          setFieldErrors((p) => ({ ...p, fullName: undefined }));
                        }
                      }}
                      placeholder="e.g. Rahul Sharma"
                      className={`w-full min-h-[42px] bg-[#FAF8F5] focus:bg-white px-3 py-2 rounded-xl text-xs sm:text-sm text-[#171717] border ${
                        fieldErrors.fullName ? "border-rose-500 bg-rose-50/30" : "border-neutral-200"
                      } focus:outline-none focus:border-[#FF6A00]`}
                    />
                    {fieldErrors.fullName && (
                      <p className="text-[11px] font-heading font-semibold text-rose-600 mt-1">
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) {
                          setFieldErrors((p) => ({ ...p, phone: undefined }));
                        }
                      }}
                      placeholder="e.g. 9876543210"
                      className={`w-full min-h-[42px] bg-[#FAF8F5] focus:bg-white px-3 py-2 rounded-xl text-xs sm:text-sm text-[#171717] border ${
                        fieldErrors.phone ? "border-rose-500 bg-rose-50/30" : "border-neutral-200"
                      } focus:outline-none focus:border-[#FF6A00] font-mono`}
                    />
                    {fieldErrors.phone && (
                      <p className="text-[11px] font-heading font-semibold text-rose-600 mt-1">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                      Email (for GST invoice)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) {
                          setFieldErrors((p) => ({ ...p, email: undefined }));
                        }
                      }}
                      placeholder="maker@example.com"
                      className={`w-full min-h-[42px] bg-[#FAF8F5] focus:bg-white px-3 py-2 rounded-xl text-xs sm:text-sm text-[#171717] border ${
                        fieldErrors.email ? "border-rose-500 bg-rose-50/30" : "border-neutral-200"
                      } focus:outline-none focus:border-[#FF6A00]`}
                    />
                    {fieldErrors.email && (
                      <p className="text-[11px] font-heading font-semibold text-rose-600 mt-1">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Saved Addresses Selector (when signed in) */}
                {user && savedAddresses.length > 0 && !isAddingNewAddress ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-heading font-bold text-[#525252] uppercase tracking-wider">
                        Saved Addresses ({savedAddresses.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          cancelPendingPincodeLookup();
                          setIsAddingNewAddress(true);
                          setAddress("");
                          setCity("");
                          setStateName("");
                          setPincode("");
                          setSelectedArea("");
                          setAreaOptions([]);
                          setPincodeError(null);
                          setPincodeVerifiedPin(null);
                          setFieldErrors({});
                          setSelectedAddressId(null);
                        }}
                        className="text-xs font-heading font-extrabold text-[#FF6A00] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add New Address</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {savedAddresses.map((addr) => {
                        const isSelected = selectedAddressId === addr.id;
                        return (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => applySelectedAddress(addr)}
                            className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                              isSelected
                                ? "border-[#FF6A00] bg-[#FFF8F2] ring-1 ring-[#FF6A00]/20"
                                : "border-neutral-200 bg-[#FAF8F5] hover:border-neutral-300"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-1.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-heading font-bold text-xs text-[#171717]">
                                  {addr.name || user.name}
                                </span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-heading font-bold bg-[#FFF0E4] text-[#C44D00] uppercase">
                                  {addr.addressType || "HOME"}
                                </span>
                              </div>
                              <div
                                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? "border-[#FF6A00] bg-[#FF6A00] text-white"
                                    : "border-neutral-300 bg-white"
                                }`}
                              >
                                {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </div>
                            </div>
                            <p className="text-xs text-[#525252] leading-relaxed line-clamp-2">
                              {addr.addressLine1}
                              {addr.addressLine2 ? `, ${addr.addressLine2}` : ""}, {addr.city},{" "}
                              {addr.state} - {addr.pincode}
                            </p>
                            {addr.phone && (
                              <p className="text-[11px] font-mono text-[#737373] mt-1.5">
                                +91 {addr.phone}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {user && savedAddresses.length > 0 && (
                      <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                        <span className="text-xs font-heading font-bold text-[#171717]">
                          New Delivery Address
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingNewAddress(false);
                            if (savedAddresses[0]) applySelectedAddress(savedAddresses[0]);
                          }}
                          className="text-xs font-heading font-bold text-[#737373] hover:text-[#171717] underline cursor-pointer"
                        >
                          Use Saved Address
                        </button>
                      </div>
                    )}

                    {/* Address Type Selector */}
                    {user && (
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-heading font-bold text-[#525252]">
                          Tag:
                        </span>
                        {(["HOME", "WORK", "LAB", "OTHER"] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setAddressType(type)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-heading font-bold transition-colors cursor-pointer ${
                              addressType === type
                                ? "bg-[#FF6A00] text-white"
                                : "bg-[#FAF8F5] text-[#525252] border border-neutral-200 hover:border-neutral-400"
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Street Address */}
                    <div>
                      <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                        Full Street Address *
                      </label>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => {
                          setAddress(e.target.value);
                          if (fieldErrors.address) {
                            setFieldErrors((p) => ({ ...p, address: undefined }));
                          }
                        }}
                        placeholder="House / Flat / Lab / Building name, Street, Landmark"
                        className={`w-full min-h-[42px] bg-[#FAF8F5] focus:bg-white px-3 py-2 rounded-xl text-xs sm:text-sm text-[#171717] border ${
                          fieldErrors.address ? "border-rose-500 bg-rose-50/30" : "border-neutral-200"
                        } focus:outline-none focus:border-[#FF6A00]`}
                      />
                      {fieldErrors.address && (
                        <p className="text-[11px] font-heading font-semibold text-rose-600 mt-1">
                          {fieldErrors.address}
                        </p>
                      )}
                    </div>

                    {/* City, State, Pincode */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                          City *
                        </label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => {
                            setCity(e.target.value);
                            if (fieldErrors.city) {
                              setFieldErrors((p) => ({ ...p, city: undefined }));
                            }
                          }}
                          placeholder="e.g. Hyderabad"
                          className={`w-full min-h-[42px] bg-[#FAF8F5] focus:bg-white px-3 py-2 rounded-xl text-xs sm:text-sm text-[#171717] border ${
                            fieldErrors.city ? "border-rose-500 bg-rose-50/30" : "border-neutral-200"
                          } focus:outline-none focus:border-[#FF6A00]`}
                        />
                        {fieldErrors.city && (
                          <p className="text-[11px] font-heading font-semibold text-rose-600 mt-1">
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
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          placeholder="e.g. Telangana"
                          className="w-full min-h-[42px] bg-[#FAF8F5] focus:bg-white px-3 py-2 rounded-xl text-xs sm:text-sm text-[#171717] border border-neutral-200 focus:outline-none focus:border-[#FF6A00]"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block">
                          Pincode *
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={pincode}
                            onChange={(e) => handlePincodeChange(e.target.value)}
                            placeholder="e.g. 500001"
                            className={`w-full min-h-[42px] bg-[#FAF8F5] focus:bg-white px-3 pr-9 py-2 rounded-xl text-xs sm:text-sm text-[#171717] border ${
                              fieldErrors.pincode || pincodeError
                                ? "border-rose-500 bg-rose-50/30"
                                : "border-neutral-200"
                            } focus:outline-none focus:border-[#FF6A00] font-mono`}
                          />
                          {isPincodeLoading && (
                            <Loader2
                              aria-label="Looking up pincode"
                              className="w-4 h-4 text-[#FF6A00] animate-spin absolute right-3 top-1/2 -translate-y-1/2"
                            />
                          )}
                        </div>
                        {isPincodeLoading && (
                          <p className="text-[11px] font-heading font-medium text-[#737373] mt-1">
                            Looking up area, city &amp; state…
                          </p>
                        )}
                        {!isPincodeLoading && (fieldErrors.pincode || pincodeError) && (
                          <p
                            role="alert"
                            className="text-[11px] font-heading font-semibold text-rose-600 mt-1"
                          >
                            {fieldErrors.pincode || pincodeError}
                          </p>
                        )}
                      </div>
                    </div>

                    {areaOptions.length > 1 && (
                      <div>
                        <label
                          htmlFor="checkout-area-select"
                          className="text-[11px] font-heading font-bold text-[#525252] uppercase mb-1 block"
                        >
                          Area / Locality ({areaOptions.length} found)
                        </label>
                        <select
                          id="checkout-area-select"
                          value={selectedArea}
                          onChange={(e) => handleAreaSelect(e.target.value)}
                          className="w-full min-h-[42px] bg-[#FAF8F5] focus:bg-white px-3 py-2 rounded-xl text-xs sm:text-sm text-[#171717] border border-neutral-200 focus:outline-none focus:border-[#FF6A00]"
                        >
                          <option value="">Select your area / post office…</option>
                          {areaOptions.map((po) => (
                            <option
                              key={`${po.name}-${po.district}-${po.state}`}
                              value={po.name}
                            >
                              {po.name}
                              {po.district ? ` — ${po.district}` : ""}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {areaOptions.length === 1 && selectedArea && !pincodeError && (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50/70 border border-emerald-200 text-[11px] font-heading font-semibold text-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>
                          Detected locality: <strong>{selectedArea}</strong>
                          {city ? `, ${city}` : ""}
                          {stateName ? `, ${stateName}` : ""}
                        </span>
                      </div>
                    )}

                    {pincodeEtaText && (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FFF8F2] border border-[#FF6A00]/25 text-[11px] font-heading font-bold text-[#171717]">
                        <Truck className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
                        <span>{pincodeEtaText}</span>
                      </div>
                    )}

                    {user && (
                      <label className="flex items-center gap-2 pt-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={saveAddressToBook}
                          onChange={(e) => setSaveAddressToBook(e.target.checked)}
                          className="rounded text-[#FF6A00] focus:ring-[#FF6A00] w-4 h-4 cursor-pointer"
                        />
                        <span className="text-xs text-[#525252] font-heading font-medium">
                          Save this address to my account for 1-click checkout next time
                        </span>
                      </label>
                    )}
                  </div>
                )}
              </section>
            </div>

            {/* ================================================================= */}
            {/* RIGHT COLUMN (5 cols): Sticky Order Summary & WhatsApp Checkout   */}
            {/* ================================================================= */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-neutral-200 shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 sm:px-6 bg-[#171717] text-white">
                  <div>
                    <h2 className="font-heading text-base sm:text-lg font-extrabold text-white">
                      Order Summary
                    </h2>
                    <p className="text-[11px] text-neutral-400 font-mono">
                      {totalItems} component{totalItems !== 1 ? "s" : ""} &middot; Ready for dispatch
                    </p>
                  </div>
                  <span className="text-[10.5px] font-heading font-bold text-white bg-white/10 px-2.5 py-1 rounded-full border border-white/15 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#FF6A00]" />
                    <span>Express Dispatch</span>
                  </span>
                </div>
                <div className="p-5 sm:p-6 space-y-5">

                {/* Price Breakdown */}
                <div className="space-y-2.5 text-xs font-heading">
                  <div className="flex justify-between text-[#525252]">
                    <span>Items Subtotal ({totalItems} items)</span>
                    <span className="tabular-nums font-mono font-bold text-[#171717]">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between text-[#525252]">
                    <span>Delivery</span>
                    <span className="text-[#171717] font-bold">
                      Confirmed on WhatsApp
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[11px] bg-[#FAF8F5] px-3 py-2 rounded-xl border border-neutral-200/70 text-[#525252]">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#171717]" />
                      <span>18% GST Included</span>
                    </span>
                    <span className="tabular-nums font-mono font-semibold text-[#171717]">
                      ₹{gstAmount.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex justify-between items-baseline pt-3 border-t border-neutral-200">
                    <div>
                      <span className="text-sm font-extrabold text-[#171717] block">
                        Grand Total
                      </span>
                      <span className="text-[10.5px] text-[#737373] font-normal">
                        Tax invoice provided &bull; No ₹100 prepayment
                      </span>
                    </div>
                    <span className="tabular-nums font-heading text-2xl font-black text-[#FF6A00]">
                      ₹{grandTotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* WhatsApp Desk Info */}
                <div className="bg-[#171717] text-white p-3.5 rounded-2xl border border-[#171717] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-heading font-extrabold text-xs text-white">
                      <MessageCircle className="w-4 h-4 text-[#FF6A00]" />
                      <span>Direct WhatsApp Order Desk</span>
                    </span>
                    <span className="text-[10px] font-mono bg-[#FF6A00] text-white px-2 py-0.5 rounded-full font-bold">
                      +91 82477 51290
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-300 leading-relaxed">
                    Send your cart and address directly on WhatsApp to confirm live stock, shipping, and payment without paying ₹100 delivery upfront.
                  </p>
                </div>

                {/* Validation Banner */}
                {validationError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{validationError}</span>
                  </div>
                )}

                {/* Primary & Secondary CTAs */}
                <div className="space-y-2.5">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-5 rounded-2xl bg-[#FF6A00] hover:bg-[#171717] text-white font-heading text-sm font-extrabold shadow-[0_4px_16px_rgba(255,106,0,0.28)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        <span>Opening WhatsApp...</span>
                      </>
                    ) : (
                      <>
                        <MessageCircle className="w-4 h-4" />
                        <span>Order via WhatsApp &bull; ₹{grandTotal.toLocaleString("en-IN")}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#FAF8F5] hover:bg-neutral-100 border border-neutral-200 text-[#171717] font-heading text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    {copiedSummary ? (
                      <Check className="w-3.5 h-3.5 text-[#FF6A00]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#737373]" />
                    )}
                    <span>{copiedSummary ? "Order Summary Copied!" : "Copy Order Summary"}</span>
                  </button>
                </div>

                {/* Reassurance Footer */}
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-neutral-100 text-center text-[10.5px] text-[#525252] font-heading font-semibold">
                  <div className="flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#171717]" />
                    <span>ESD Safe</span>
                  </div>
                  <div className="flex items-center justify-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-[#FF6A00]" />
                    <span>Express Dispatch</span>
                  </div>
                  <div className="flex items-center justify-center gap-1">
                    <Check className="w-3.5 h-3.5 text-[#FF6A00]" />
                    <span>GST Invoiced</span>
                  </div>
                </div>

                <p className="text-center text-[10.5px] text-[#737373]">
                  Fulfillment &amp; Invoicing by{" "}
                  <strong className="text-[#171717] font-semibold">Partsly Technologies</strong> &bull;
                  Hyderabad, Telangana
                </p>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>

      {/* Mobile Sticky Bottom Checkout Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-neutral-200 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] lg:hidden select-none">
        <div className="min-w-0">
          <div className="text-[10.5px] font-heading font-bold uppercase tracking-wider text-[#737373]">
            Grand Total ({totalItems} item{totalItems !== 1 ? "s" : ""})
          </div>
          <div className="text-xl font-black text-[#FF6A00] font-heading tabular-nums leading-tight">
            ₹{grandTotal.toLocaleString("en-IN")}
          </div>
        </div>
        <button
          type="button"
          onClick={() => handleSubmitOrder()}
          disabled={isSubmitting}
          className="min-h-[44px] px-5 rounded-2xl bg-[#FF6A00] hover:bg-[#171717] text-white font-heading text-xs font-extrabold shadow-sm active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{isSubmitting ? "Opening..." : "Order on WhatsApp"}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
