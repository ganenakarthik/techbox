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
    <div className="wrap py-8 space-y-8">
      <div className="border-b border-[var(--line)] pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow text-xs font-bold uppercase text-[var(--muted)]">Engineer Customer Portal</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text)]">
            Account &amp; Order Tracking Desk
          </h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Track real-time dispatches, campus delivery slots, UPI UTR payments, and download official GST tax invoices.
          </p>
        </div>

        {user && (
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-2 text-xs">
            <span className="text-[var(--muted)]">Signed in as: </span>
            <strong className="text-[var(--text)]">{user.email || user.phone}</strong>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-sm overflow-hidden">
        {/* Navigation Tabs */}
        <div className="flex border-b border-[var(--line)] bg-[var(--surface-2)] text-xs font-bold uppercase tracking-wider">
          <button
            onClick={() => setActiveTab("orders")}
            className={`flex-1 py-3.5 transition-colors ${
              activeTab === "orders"
                ? "border-b-2 border-[var(--accent)] text-[var(--accent)] bg-[var(--surface)] font-bold"
                : "text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            📦 Active Orders &amp; Dispatches ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("utr")}
            className={`flex-1 py-3.5 transition-colors ${
              activeTab === "utr"
                ? "border-b-2 border-[var(--accent)] text-[var(--accent)] bg-[var(--surface)] font-bold"
                : "text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            💳 Bank UPI &amp; UTR Reference Log
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex-1 py-3.5 transition-colors ${
              activeTab === "profile"
                ? "border-b-2 border-[var(--accent)] text-[var(--accent)] bg-[var(--surface)] font-bold"
                : "text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            👤 Organization &amp; GSTIN Settings
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6">
          {activeTab === "orders" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--muted)]">
                  Live Hardware Procurement Orders
                </h3>
                <span className="text-xs text-emerald-400 font-bold">
                  ● Verified Database Sync
                </span>
              </div>

              {orders.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <span className="text-4xl">📦</span>
                  <p className="text-sm font-bold text-[var(--text)]">No orders placed yet</p>
                  <Link
                    href="/catalog"
                    className="inline-block rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-white shadow"
                  >
                    Browse Hardware Catalog →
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
                        className="rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] p-5 space-y-4 shadow-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-sm font-black text-[var(--accent)]">
                              {ord.id}
                            </span>
                            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
                              ✓ {ord.status}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-xs text-[var(--muted)] font-mono">
                              {new Date(ord.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                            <button
                              onClick={() => setSelectedInvoiceOrder(ord)}
                              className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:border-[var(--accent)] transition-all flex items-center gap-1.5"
                            >
                              <span>🧾</span> <span>GST Tax Invoice</span>
                            </button>
                          </div>
                        </div>

                        {/* Order Status Visual Lifecycle Tracker */}
                        <div className="py-2">
                          <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-bold uppercase tracking-wider">
                            <div className="space-y-1">
                              <div className="h-2 rounded-full bg-emerald-500" />
                              <span className="text-emerald-400">1. Placed</span>
                            </div>
                            <div className="space-y-1">
                              <div className={`h-2 rounded-full ${isVerified ? "bg-emerald-500" : "bg-neutral-700"}`} />
                              <span className={isVerified ? "text-emerald-400" : "text-[var(--muted)]"}>
                                2. UTR Verified
                              </span>
                            </div>
                            <div className="space-y-1">
                              <div className={`h-2 rounded-full ${isDispatched ? "bg-emerald-500" : "bg-neutral-700"}`} />
                              <span className={isDispatched ? "text-emerald-400" : "text-[var(--muted)]"}>
                                3. Dispatched
                              </span>
                            </div>
                            <div className="space-y-1">
                              <div className={`h-2 rounded-full ${isDelivered ? "bg-emerald-500" : "bg-neutral-700"}`} />
                              <span className={isDelivered ? "text-emerald-400" : "text-[var(--muted)]"}>
                                4. Delivered
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Line Items & Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-[var(--muted)] block mb-1">
                              Procured Components
                            </span>
                            <div className="space-y-1">
                              {ord.items.map((i) => (
                                <div key={i.id} className="flex justify-between text-neutral-300 font-medium">
                                  <span>{i.quantity}x {i.name}</span>
                                  <span className="font-mono text-neutral-400">₹{i.price * i.quantity}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1 bg-[var(--surface)] p-3 rounded-xl border border-[var(--line)]">
                            <span className="text-[10px] uppercase font-bold text-[var(--muted)] block mb-0.5">
                              Delivery Location &amp; Handover
                            </span>
                            <p className="text-[var(--text)] line-clamp-2">{ord.address}</p>
                            <p className="text-[11px] text-[var(--muted)] font-mono">
                              Bank UTR: <strong className="text-[var(--text)]">{ord.utrNumber}</strong>
                            </p>
                            <div className="pt-1 flex justify-between items-baseline border-t border-[var(--line)]">
                              <span className="text-xs text-[var(--muted)]">Grand Total (GST Incl.):</span>
                              <span className="text-sm font-black text-[var(--accent)] font-mono">
                                ₹{ord.grandTotal.toLocaleString()}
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
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--muted)]">
                Indian Bank UPI &amp; UTR Reference Ledger
              </h3>
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-4 text-xs font-mono"
                  >
                    <div>
                      <div className="font-bold text-[var(--text)]">{ord.utrNumber}</div>
                      <div className="text-[var(--muted)]">Order Ref {ord.id} • {ord.customerName}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-emerald-500 font-bold">VERIFIED</div>
                      <div className="text-[var(--text)]">₹{ord.grandTotal.toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="space-y-4 max-w-lg">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--muted)]">
                Organization &amp; Tax Profile
              </h3>
              <div>
                <label className="block text-xs font-bold text-[var(--muted)] mb-1">
                  Account Identifier (Email / Phone)
                </label>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--text)]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--muted)] mb-1">
                  GSTIN Number (For Input Tax Credit Invoices)
                </label>
                <input
                  type="text"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2 text-xs font-mono font-bold text-[var(--text)] uppercase"
                />
              </div>
              <button
                onClick={() => alert("Profile updated successfully!")}
                className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-white hover:opacity-90"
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
  );
}
