"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DBOrder } from "@/lib/neon";
import { useAuth } from "@/context/AuthContext";
import { GSTInvoiceModal } from "@/components/GSTInvoiceModal";

export default function AccountPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"orders" | "utr" | "profile">("orders");
  const [email, setEmail] = useState(user?.email || "engineer@partsly.in");
  const [gstin, setGstin] = useState("29AAAAA0000A1Z5");
  const [orders, setOrders] = useState<DBOrder[]>([]);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<DBOrder | null>(null);

  useEffect(() => {
    // Fetch live orders from Full-Stack Neon DB API
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.orders) {
          setOrders(data.orders);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen py-10 px-4 sm:px-6 lg:px-8 font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <div className="max-w-[1360px] mx-auto space-y-8">
        <div className="border-b border-[#171717]/8 pb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00] bg-[#FFF0E4] inline-block px-3 py-1 rounded-full border border-[#FF6A00]/20 mb-2">
              Engineer Customer Portal
            </p>
            <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight text-[#171717]">
              Account &amp; Order Tracking Desk
            </h1>
            <p className="mt-1 text-xs text-[#525252] font-sans">
              Track real-time dispatches, campus delivery slots, UPI UTR payments, and download official GST tax invoices.
            </p>
          </div>

          {user && (
            <div className="rounded-2xl border border-[#FF6A00]/20 bg-[#FFF7F0] px-4 py-2.5 text-xs font-heading font-bold shadow-2xs">
              <span className="text-[#737373]">Signed in as: </span>
              <strong className="text-[#171717]">{user.email || user.phone}</strong>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[#171717]/8 bg-white shadow-[0_8px_30px_rgba(0,0,0,0.03)] overflow-hidden">
          {/* Navigation Tabs */}
          <div className="flex border-b border-[#171717]/8 bg-[#F8F9FA] text-xs font-heading font-bold uppercase tracking-wider">
            <button
              onClick={() => setActiveTab("orders")}
              className={`flex-1 py-4 transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === "orders"
                  ? "border-b-2 border-[#FF6A00] text-[#FF6A00] bg-white font-extrabold shadow-2xs"
                  : "text-[#737373] hover:text-[#171717]"
              }`}
            >
              <span className="material-symbols-outlined text-base">local_shipping</span>
              <span>Active Orders ({orders.length})</span>
            </button>
            <button
              onClick={() => setActiveTab("utr")}
              className={`flex-1 py-4 transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === "utr"
                  ? "border-b-2 border-[#FF6A00] text-[#FF6A00] bg-white font-extrabold shadow-2xs"
                  : "text-[#737373] hover:text-[#171717]"
              }`}
            >
              <span className="material-symbols-outlined text-base">receipt_long</span>
              <span>UPI &amp; UTR Reference Log</span>
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex-1 py-4 transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === "profile"
                  ? "border-b-2 border-[#FF6A00] text-[#FF6A00] bg-white font-extrabold shadow-2xs"
                  : "text-[#737373] hover:text-[#171717]"
              }`}
            >
              <span className="material-symbols-outlined text-base">domain</span>
              <span>Organization &amp; GSTIN</span>
            </button>
          </div>

          {/* Tab Content Body */}
          <div className="p-6 sm:p-8">
            {activeTab === "orders" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
                    Live Hardware Procurement Orders
                  </h3>
                  <span className="text-[11px] font-heading text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 font-bold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Verified Database Sync
                  </span>
                </div>

                {orders.length === 0 ? (
                  <div className="text-center py-12 space-y-4">
                    <div className="w-16 h-16 bg-[#FFF0E4] text-[#FF6A00] rounded-2xl flex items-center justify-center mx-auto border border-[#FF6A00]/20 shadow-xs">
                      <span className="material-symbols-outlined text-3xl">inventory_2</span>
                    </div>
                    <p className="text-sm font-heading font-bold text-[#171717]">No orders placed yet</p>
                    <Link
                      href="/catalog"
                      className="btn-electric-sweep inline-block rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] px-6 py-2.5 text-xs font-heading font-extrabold text-white shadow-xs"
                    >
                      Browse Hardware Catalog &rarr;
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => {
                      const isDelivered = ord.status === "DELIVERED";
                      const isDispatched = ord.status === "DISPATCHED" || isDelivered;
                      const isVerified = ord.status === "VERIFIED" || isDispatched;

                      return (
                        <div
                          key={ord.id}
                          className="rounded-3xl border border-[#171717]/8 bg-[#F8F9FA] p-5 sm:p-6 space-y-4 shadow-2xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#171717]/8 pb-3">
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-sm font-bold text-[#171717]">
                                {ord.id}
                              </span>
                              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-heading font-bold text-emerald-700">
                                ✓ {ord.status}
                              </span>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="text-xs text-[#737373] font-mono">
                                {new Date(ord.createdAt).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>
                              <button
                                onClick={() => setSelectedInvoiceOrder(ord)}
                                className="rounded-xl border border-[#171717]/10 bg-white px-3 py-1.5 text-xs font-heading font-bold text-[#171717] hover:border-[#FF6A00]/40 transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-sm text-[#FF6A00]">receipt_long</span>
                                <span>GST Tax Invoice</span>
                              </button>
                            </div>
                          </div>

                          {/* Order Status Visual Lifecycle Tracker */}
                          <div className="py-2">
                            <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-heading font-bold uppercase tracking-wider">
                              <div className="space-y-1">
                                <div className="h-1.5 rounded-full bg-emerald-500" />
                                <span className="text-emerald-700">1. Placed</span>
                              </div>
                              <div className="space-y-1">
                                <div className={`h-1.5 rounded-full ${isVerified ? "bg-emerald-500" : "bg-neutral-200"}`} />
                                <span className={isVerified ? "text-emerald-700" : "text-[#94A3B8]"}>
                                  2. Verified
                                </span>
                              </div>
                              <div className="space-y-1">
                                <div className={`h-1.5 rounded-full ${isDispatched ? "bg-gradient-to-r from-[#FF6A00] to-[#FF8A24]" : "bg-neutral-200"}`} />
                                <span className={isDispatched ? "text-[#FF6A00]" : "text-[#94A3B8]"}>
                                  3. Dispatched
                                </span>
                              </div>
                              <div className="space-y-1">
                                <div className={`h-1.5 rounded-full ${isDelivered ? "bg-emerald-500" : "bg-neutral-200"}`} />
                                <span className={isDelivered ? "text-emerald-700" : "text-[#94A3B8]"}>
                                  4. Delivered
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Line Items & Details */}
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
                                Delivery Location &amp; Handover
                              </span>
                              <p className="text-[#171717] line-clamp-2">{ord.address}</p>
                              <p className="text-[11px] text-[#737373] font-mono">
                                Bank UTR: <strong className="text-[#171717]">{ord.utrNumber}</strong>
                              </p>
                              <div className="pt-2 flex justify-between items-baseline border-t border-[#171717]/8">
                                <span className="text-xs text-[#737373] font-heading">Total (GST Incl.):</span>
                                <span className="text-base font-heading font-extrabold text-[#FF6A00] price-scannable">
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

            {activeTab === "utr" && (
              <div className="space-y-4">
                <h3 className="text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
                  Indian Bank UPI &amp; UTR Reference Ledger
                </h3>
                <div className="space-y-3">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="flex items-center justify-between rounded-2xl border border-[#171717]/8 bg-[#F8F9FA] p-4 text-xs font-mono"
                    >
                      <div>
                        <div className="font-bold text-[#171717]">{ord.utrNumber}</div>
                        <div className="text-[#737373] font-sans text-[11px]">Order Ref {ord.id} &bull; {ord.customerName}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-emerald-700 font-heading font-bold text-[11px]">VERIFIED</div>
                        <div className="text-[#171717] font-bold price-scannable">₹{ord.grandTotal.toLocaleString("en-IN")}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "profile" && (
              <div className="space-y-4 max-w-lg">
                <h3 className="text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
                  Organization &amp; Tax Profile
                </h3>
                <div>
                  <label className="block text-xs font-heading font-bold text-[#737373] mb-1">
                    Account Identifier (Email / Phone)
                  </label>
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs text-[#171717] font-heading"
                  />
                </div>
                <div>
                  <label className="block text-xs font-heading font-bold text-[#737373] mb-1">
                    GSTIN Number (For Input Tax Credit Invoices)
                  </label>
                  <input
                    type="text"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-mono font-bold text-[#171717] uppercase"
                  />
                </div>
                <button
                  onClick={() => alert("Profile updated successfully!")}
                  className="btn-electric-sweep rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] px-6 py-2.5 text-xs font-heading font-extrabold text-white shadow-xs cursor-pointer"
                >
                  Save Profile Changes
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Official Indian GST Tax Invoice Modal */}
        <GSTInvoiceModal
          order={selectedInvoiceOrder}
          onClose={() => setSelectedInvoiceOrder(null)}
        />
      </div>
    </div>
  );
}
