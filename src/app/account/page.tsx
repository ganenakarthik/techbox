"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DBOrder } from "@/lib/neon";
import { useAuth } from "@/context/AuthContext";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { USER_AVATARS, DEFAULT_AVATAR_SRC } from "@/data/avatars";
import { GSTInvoiceModal } from "@/components/GSTInvoiceModal";
import { CancelOrderModal } from "@/components/CancelOrderModal";
import HardwareLoader from "@/components/ui/HardwareLoader";
import {
  UserCheck,
  ShieldCheck,
  Receipt,
  LogOut,
  Truck,
  User,
  PackageOpen,
  XCircle,
  ExternalLink,
  Check,
  Sparkles,
  ShoppingCart,
  Shield,
} from "lucide-react";

export default function AccountPage() {
  const { user, isLoading, logout, openAuthModal, updateAvatar } = useAuth();
  const [avatarSaveFeedback, setAvatarSaveFeedback] = useState("");
  const [activeTab, setActiveTab] = useState<"orders" | "profile" | "payments">("orders");
  const [orders, setOrders] = useState<DBOrder[]>([]);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<DBOrder | null>(null);
  const [selectedCancelOrder, setSelectedCancelOrder] = useState<DBOrder | null>(null);

  // Profile Edit State
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [gstin, setGstin] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    // Fetch user's orders (IDOR safe: backend enforces authenticated user's email only)
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.orders) {
          setOrders(data.orders);
        }
      })
      .catch(() => {});
  }, [user]);

  
  const handleSelectAvatar = async (src: string) => {
    try {
      const ok = await updateAvatar(src);
      if (ok) {
        setAvatarSaveFeedback("Maker avatar updated successfully!");
        setTimeout(() => setAvatarSaveFeedback(""), 3000);
      }
    } catch {
      // ignore
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage("");

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, gstin }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveMessage("Profile saved successfully!");
        setTimeout(() => setSaveMessage(""), 3000);
      } else {
        setSaveMessage(data.message || "Failed to update profile.");
      }
    } catch {
      setSaveMessage("Network error saving profile.");
    } finally {
      setIsSaving(false);
    }
  };

  // 0. Loading Session State
  if (isLoading) {
    return (
      <div className="w-full bg-[#FFFFFF] min-h-[70vh] flex items-center justify-center p-6">
        <HardwareLoader
          size="md"
          label="Authenticating session..."
          sublabel="Verifying credentials with secure edge session"
        />
      </div>
    );
  }

  // 1. Unauthenticated Guest State
  if (!user) {
    return (
      <div className="w-full bg-[#FFFFFF] min-h-screen py-16 px-4 sm:px-6 lg:px-8 font-sans antialiased">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="w-20 h-20 bg-gradient-to-tr from-[#FFF0E4] to-[#FFF7F0] text-[#FF6A00] rounded-3xl flex items-center justify-center mx-auto border border-[#FF6A00]/25 shadow-sm">
            <UserCheck className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-heading font-black tracking-tight text-[#171717]">
              Sign in to Your Account
            </h1>
            <p className="text-xs text-[#737373] leading-relaxed">
              Track live component dispatches, campus delivery slots, download official GST tax invoices, and access your verified hardware orders.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              onClick={() => openAuthModal("login")}
              className="btn-electric-sweep w-full sm:w-auto px-7 py-3 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white font-heading font-extrabold text-xs shadow-sm hover:shadow-md transition-all cursor-pointer"
            >
              Sign In to Workbench &rarr;
            </button>
            <button
              onClick={() => openAuthModal("signup")}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-white hover:bg-[#FFF0E4] border border-[#FF6A00]/30 text-[#171717] hover:text-[#FF6A00] font-heading font-bold text-xs transition-all cursor-pointer"
            >
              Create Maker Account
            </button>
          </div>

          <div className="pt-6 border-t border-[#171717]/8 text-[11px] text-[#737373] flex items-center justify-center gap-4">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              100% Genuine Silicon
            </span>
            <span className="flex items-center gap-1">
              <Receipt className="w-3.5 h-3.5 text-[#FF6A00]" />
              GST Compliant Invoices
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 2. Authenticated Customer Dashboard
  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen pt-4 pb-mobile-dock md:pt-8 md:pb-20 px-4 sm:px-6 lg:px-8 font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <div className="max-w-[1360px] mx-auto space-y-6 sm:space-y-8">
        {/* Header Profile Strip */}
        <div className="border-b border-[#171717]/8 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 sm:gap-4">
            <UserAvatar
              src={user?.avatar}
              name={user?.name}
              size="lg"
              ring={true}
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-heading font-black tracking-tight text-[#171717] truncate">
                  {user?.name || "Hardware Maker"}
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-heading font-extrabold text-emerald-800 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>{user?.role === "admin" ? "Staff Admin" : "Verified Customer"}</span>
                </span>
              </div>
              <p className="text-xs text-[#737373] font-sans mt-0.5 truncate">
                {user?.email} {user?.phone ? `• +91 ${user.phone}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto flex-wrap">
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white text-xs font-heading font-extrabold transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
                title="Executive Control Panel"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Console</span>
              </Link>
            )}
            <Link
              href="/catalog"
              className="px-4 py-2 rounded-xl border border-[#171717]/10 hover:border-[#FF6A00]/30 bg-white text-xs font-heading font-bold text-[#171717] hover:text-[#FF6A00] transition-all shadow-2xs"
            >
              Browse Catalog
            </Link>
            <button
              onClick={() => logout()}
              className="px-4 py-2 rounded-xl bg-[#FFF0E4] hover:bg-[#FFE4D0] text-[#FF6A00] text-xs font-heading font-extrabold transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Dashboard Surface */}
        <div className="rounded-3xl border border-[#171717]/8 bg-white shadow-[0_8px_30px_rgba(0,0,0,0.03)] overflow-hidden">
          {/* Navigation Tabs (Smooth, Horizontal Flow, Zero Awkward Wrapping) */}
          <div className="flex border-b border-[#171717]/8 bg-[#F8F9FA] text-xs font-heading font-bold uppercase tracking-wider overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab("orders")}
              className={`flex-1 min-w-[110px] py-3.5 sm:py-4 px-3 transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap ${
                activeTab === "orders"
                  ? "border-b-2 border-[#FF6A00] text-[#FF6A00] bg-white font-extrabold shadow-2xs"
                  : "text-[#737373] hover:text-[#171717]"
              }`}
            >
              <Truck className="w-4 h-4 shrink-0" />
              <span>Orders ({orders.length})</span>
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex-1 min-w-[110px] py-3.5 sm:py-4 px-3 transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap ${
                activeTab === "profile"
                  ? "border-b-2 border-[#FF6A00] text-[#FF6A00] bg-white font-extrabold shadow-2xs"
                  : "text-[#737373] hover:text-[#171717]"
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Profile &amp; GSTIN</span>
            </button>
            <button
              onClick={() => setActiveTab("payments")}
              className={`flex-1 min-w-[110px] py-3.5 sm:py-4 px-3 transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap ${
                activeTab === "payments"
                  ? "border-b-2 border-[#FF6A00] text-[#FF6A00] bg-white font-extrabold shadow-2xs"
                  : "text-[#737373] hover:text-[#171717]"
              }`}
            >
              <Receipt className="w-4 h-4 shrink-0" />
              <span>Payment History</span>
            </button>
          </div>

          {/* Tab Body */}
          <div className="p-5 sm:p-8">
            {/* Orders Tab */}
            {activeTab === "orders" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-heading font-extrabold uppercase tracking-wider text-[#171717]">
                      Order Tracking &amp; Delivery Lifecycle
                    </h3>
                    <p className="text-[11px] text-[#737373] font-sans">
                      Track Hyderabad dispatch, courier AWB &amp; download GST invoices
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-heading font-extrabold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 shadow-2xs w-fit">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Real-Time Express Tracking</span>
                  </span>
                </div>

                {orders.length === 0 ? (
                  <div className="text-center py-8 sm:py-12 space-y-4 max-w-sm mx-auto">
                    <div className="w-16 h-16 bg-[#FFF0E4] text-[#FF6A00] rounded-2xl flex items-center justify-center mx-auto border border-[#FF6A00]/20 shadow-xs">
                      <PackageOpen className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-sm sm:text-base font-heading font-bold text-[#171717]">
                        No orders placed yet
                      </p>
                      <p className="text-xs text-[#737373] mt-1 leading-relaxed">
                        Explore authentic microcontrollers, sensors, and development boards in the catalog to get started.
                      </p>
                    </div>
                    <div className="pt-2 pb-2">
                      <Link
                        href="/catalog"
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF6A00] hover:bg-[#E65F00] text-white px-7 py-3 text-xs font-heading font-extrabold shadow-[0_4px_16px_rgba(255,106,0,0.3)] hover:shadow-[0_6px_22px_rgba(255,106,0,0.4)] active:scale-95 transition-all cursor-pointer"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span>Browse Catalog &rarr;</span>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => {
                      const isDelivered = ord.status === "DELIVERED";
                      const isDispatched = ord.status === "SHIPPED" || ord.status === "DISPATCHED" || isDelivered;
                      const isPacked = ord.status === "PACKED" || ord.status === "PACKING" || ord.status === "PROCESSING" || isDispatched;
                      const isPlaced = ord.status === "PLACED" || ord.status === "PAID" || ord.status === "VERIFIED" || ord.status === "COD_PENDING" || isPacked;

                      return (
                        <div
                          key={ord.id}
                          className="rounded-3xl border border-[#171717]/8 bg-[#F8F9FA] p-5 sm:p-6 space-y-4 shadow-2xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#171717]/8 pb-3">
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-sm font-bold text-[#171717]">{ord.id}</span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-heading font-bold ${
                                  ord.status === "CANCELLED"
                                    ? "bg-rose-50 border border-rose-200 text-rose-700"
                                    : "bg-emerald-50 border border-emerald-200 text-emerald-700"
                                }`}
                              >
                                {ord.status === "CANCELLED" ? "✕ CANCELLED" : `✓ ${ord.status}`}
                              </span>
                            </div>

                            <div className="flex items-center gap-2.5 sm:gap-3">
                              <span className="text-xs text-[#737373] font-mono">
                                {new Date(ord.createdAt).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>
                              {ord.status !== "SHIPPED" &&
                                ord.status !== "DISPATCHED" &&
                                ord.status !== "DELIVERED" &&
                                ord.status !== "CANCELLED" && (
                                  <button
                                    onClick={() => setSelectedCancelOrder(ord)}
                                    className="rounded-xl border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-heading font-bold text-neutral-600 hover:text-rose-600 hover:border-rose-300 transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Cancel</span>
                                  </button>
                                )}
                              <button
                                onClick={() => setSelectedInvoiceOrder(ord)}
                                className="rounded-xl border border-[#171717]/10 bg-white px-3 py-1.5 text-xs font-heading font-bold text-[#171717] hover:border-[#FF6A00]/40 transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                              >
                                <Receipt className="w-3.5 h-3.5 text-[#FF6A00]" />
                                <span>GST Tax Invoice</span>
                              </button>
                            </div>
                          </div>

                          {/* Visual Lifecycle Progress Bar */}
                          <div className="py-2">
                            <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-heading font-bold uppercase tracking-wider">
                              <div className="space-y-1">
                                <div className="h-1.5 rounded-full bg-emerald-500" />
                                <span className="text-emerald-700">1. Placed</span>
                              </div>
                              <div className="space-y-1">
                                <div className={`h-1.5 rounded-full ${isPacked ? "bg-emerald-500" : "bg-neutral-200"}`} />
                                <span className={isPacked ? "text-emerald-700" : "text-[#94A3B8]"}>2. Packed</span>
                              </div>
                              <div className="space-y-1">
                                <div className={`h-1.5 rounded-full ${isDispatched ? "bg-gradient-to-r from-[#FF6A00] to-[#FF8A24]" : "bg-neutral-200"}`} />
                                <span className={isDispatched ? "text-[#FF6A00]" : "text-[#94A3B8]"}>3. Shipped</span>
                              </div>
                              <div className="space-y-1">
                                <div className={`h-1.5 rounded-full ${isDelivered ? "bg-emerald-500" : "bg-neutral-200"}`} />
                                <span className={isDelivered ? "text-emerald-700" : "text-[#94A3B8]"}>4. Delivered</span>
                              </div>
                            </div>
                          </div>

                          {/* Live Courier Dispatch Pill */}
                          {ord.trackingNumber && (
                            <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-blue-50/90 to-amber-50/70 border border-blue-200/80 rounded-2xl px-4 py-2.5 text-xs">
                              <div className="flex items-center gap-2">
                                <Truck className="w-4 h-4 text-blue-600" />
                                <span className="font-heading font-bold text-neutral-800">
                                  {ord.courierPartner || "Express Courier"}:
                                </span>
                                <span className="font-mono font-bold text-[#FF6A00] bg-white px-2 py-0.5 rounded border border-[#FF6A00]/25">
                                  {ord.trackingNumber}
                                </span>
                              </div>
                              <a
                                href={`https://www.google.com/search?q=${encodeURIComponent((ord.courierPartner || '') + ' tracking ' + ord.trackingNumber)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-heading text-xs font-extrabold text-blue-700 hover:text-blue-900 transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <span>Track Shipment</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          )}

                          {/* Order Details & Summary */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                            <div>
                              <span className="text-[10px] font-heading uppercase font-bold text-[#737373] block mb-1">
                                Procured Components
                              </span>
                              <div className="space-y-1.5">
                                {ord.items.map((i) => (
                                  <div key={i.id} className="flex justify-between text-[#525252] font-medium">
                                    <span>{i.quantity}x {i.name}</span>
                                    <span className="font-mono text-[#171717]">₹{i.price * i.quantity}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1 bg-white p-3.5 rounded-2xl border border-[#171717]/8">
                              <span className="text-[10px] font-heading uppercase font-bold text-[#737373] block mb-0.5">
                                Delivery Address &amp; Handover
                              </span>
                              <p className="text-[#171717] line-clamp-2">{ord.address}</p>
                              <p className="text-[11px] text-[#737373] font-mono">
                                Payment Reference: <strong className="text-[#171717]">{ord.utrNumber}</strong>
                              </p>
                              <div className="pt-2 flex justify-between items-baseline border-t border-[#171717]/8">
                                <span className="text-xs text-[#737373] font-heading">Total (GST Included):</span>
                                <span className="text-base font-heading font-black text-[#FF6A00]">
                                  ₹{ord.grandTotal.toLocaleString("en-IN")}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === "profile" && (
              <form onSubmit={handleSaveProfile} className="space-y-6 max-w-2xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
                    Maker Profile & Character Settings
                  </h3>
                  {avatarSaveFeedback && (
                    <span className="text-[11px] font-heading font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1 animate-fade-in">
                      <Sparkles className="w-3 h-3 text-emerald-600" />
                      {avatarSaveFeedback}
                    </span>
                  )}
                </div>

                {/* Avatar Selection Grid */}
                <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#171717]/8 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-heading font-bold text-[#171717] block">
                        Choose Maker Character Avatar
                      </span>
                      <p className="text-[11px] text-[#737373]">
                        Select from 5 custom avatars. No generic letters—represented across your navbar and orders.
                      </p>
                    </div>
                    <span className="text-[10px] font-heading font-extrabold px-2 py-0.5 rounded-full bg-[#FFF0E4] text-[#FF6A00] border border-[#FF6A00]/25">
                      5 Avatars
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
                    {USER_AVATARS.map((av) => {
                      const isSelected = (user?.avatar || DEFAULT_AVATAR_SRC) === av.src;
                      return (
                        <button
                          key={av.id}
                          type="button"
                          onClick={() => handleSelectAvatar(av.src)}
                          className={`group relative rounded-2xl p-2.5 text-center transition-all cursor-pointer flex flex-col items-center border ${
                            isSelected
                              ? "border-[#FF6A00] bg-white ring-2 ring-[#FF6A00]/30 shadow-xs"
                              : "border-[#171717]/10 hover:border-[#FF6A00]/40 bg-white/70 hover:bg-white"
                          }`}
                        >
                          <span className="relative mb-2 inline-block">
                            <UserAvatar src={av.src} name={av.name} size="md" ring={isSelected} />
                            {isSelected && (
                              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF6A00] text-white flex items-center justify-center shadow-xs">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}
                          </span>
                          <span className="text-[11px] font-heading font-black text-[#171717] line-clamp-1">
                            {av.name}
                          </span>
                          <span className="text-[9px] font-mono text-[#737373] line-clamp-1">
                            {av.role}
                          </span>
                          <span
                            className={`mt-1.5 text-[8px] font-heading font-extrabold px-1.5 py-0.5 rounded-full border ${
                              isSelected
                                ? "bg-[#FFF0E4] text-[#FF6A00] border-[#FF6A00]/30"
                                : "bg-neutral-100 text-neutral-500 border-neutral-200"
                            }`}
                          >
                            {av.badge}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-heading font-bold text-[#737373] mb-1">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs text-[#171717] font-heading outline-none focus:border-[#FF6A00]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-heading font-bold text-[#737373]">Email Address</label>
                    <span
                      className={`text-[10px] font-heading font-bold px-2 py-0.5 rounded-full border ${
                        (user as any)?.isVerified
                          ? "bg-[#F3F4F6] text-[#171717] border-[#171717]/15"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {(user as any)?.isVerified ? "Verified" : "Unverified"}
                    </span>
                  </div>
                  <input
                    type="email"
                    value={user?.email || ""}
                    disabled
                    className="w-full rounded-xl border border-[#171717]/8 bg-neutral-100 px-3.5 py-2.5 text-xs text-neutral-500 font-sans cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-heading font-bold text-[#737373] mb-1">Mobile Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs text-[#171717] font-mono outline-none focus:border-[#FF6A00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-heading font-bold text-[#737373] mb-1">
                    GSTIN Number (For College Lab &amp; Startup Reimbursements)
                  </label>
                  <input
                    type="text"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    placeholder="e.g. 29AAAAA0000A1Z5"
                    className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-mono font-bold text-[#171717] uppercase outline-none focus:border-[#FF6A00]"
                  />
                </div>

                {saveMessage && (
                  <p
                    className={`text-xs font-heading font-bold ${
                      saveMessage.includes("success") ? "text-emerald-700" : "text-red-600"
                    }`}
                  >
                    {saveMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn-electric-sweep rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] px-6 py-2.5 text-xs font-heading font-extrabold text-white shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : "Save Profile Details"}
                </button>
              </form>
            )}

            {/* Verified Payment Transactions Tab */}
            {activeTab === "payments" && (
              <div className="space-y-4">
                <h3 className="text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
                  Gateway Verified Transactions &amp; Settlement Log
                </h3>
                {orders.length === 0 ? (
                  <p className="text-xs text-[#737373]">No payment transactions recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="flex items-center justify-between rounded-2xl border border-[#171717]/8 bg-[#F8F9FA] p-4 text-xs font-mono"
                      >
                        <div>
                          <div className="font-bold text-[#171717]">
                            {ord.paymentId || ord.utrNumber || "GATEWAY_VERIFIED"}
                          </div>
                          <div className="text-[#737373] font-sans text-[11px]">
                            Order {ord.id} &bull; {ord.paymentMethod || "Razorpay Online"}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-emerald-700 font-heading font-bold text-[11px]">
                            {ord.status}
                          </div>
                          <div className="text-[#171717] font-bold price-scannable">
                            ₹{ord.grandTotal.toLocaleString("en-IN")}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Official GST Tax Invoice Modal */}
        <GSTInvoiceModal order={selectedInvoiceOrder} onClose={() => setSelectedInvoiceOrder(null)} />

        {/* Customer Order Cancellation Modal */}
        {selectedCancelOrder && (
          <CancelOrderModal
            order={selectedCancelOrder}
            onClose={() => setSelectedCancelOrder(null)}
            onSuccess={(cancelledId) => {
              setOrders((prev) =>
                prev.map((o) => (o.id === cancelledId ? { ...o, status: "CANCELLED" } : o))
              );
            }}
          />
        )}
      </div>
    </div>
  );
}
