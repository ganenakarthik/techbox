"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DBOrder } from "@/lib/neon";
import { useAuth } from "@/context/AuthContext";
import { GSTInvoiceModal } from "@/components/GSTInvoiceModal";
import { CancelOrderModal } from "@/components/CancelOrderModal";
import HardwareLoader from "@/components/ui/HardwareLoader";

export default function OrdersPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [orders, setOrders] = useState<DBOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<DBOrder | null>(null);
  const [selectedCancelOrder, setSelectedCancelOrder] = useState<DBOrder | null>(null);

  // Authentication Guard: Redirect logged-out visitors to /login
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?redirect=/orders");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.orders) {
          setOrders(data.orders);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const filteredOrders = orders.filter((order) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const hasMatchingItem = order.items?.some((item) =>
      item.name?.toLowerCase().includes(q)
    );
    return (
      order.id.toLowerCase().includes(q) ||
      hasMatchingItem
    );
  });

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#171717] py-10 px-4 sm:px-6 font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-[#171717]/8 shadow-[0_8px_30px_rgba(0,0,0,0.03)]">
          <div>
            <div className="flex items-center gap-2 text-xs font-heading text-[#737373] mb-1.5">
              <Link href="/" className="hover:text-[#FF6A00] transition-colors">Home</Link>
              <span>/</span>
              <span className="text-[#171717] font-bold">Your Orders</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#171717] tracking-tight">
              Track &amp; Manage Orders
            </h1>
            <p className="text-xs text-[#525252] mt-1.5 font-sans">
              Track live delivery milestones, express campus dispatches, and download official GST tax invoices.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/catalog"
              className="btn-electric-sweep px-5 py-2.5 bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white text-xs font-heading font-extrabold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">shopping_bag</span>
              <span>Explore Store</span>
            </Link>
          </div>
        </div>

        {/* Search Order Bar */}
        <div className="bg-white p-4 rounded-2xl border border-[#171717]/8 shadow-2xs flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] text-lg">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your orders by Order ID (e.g. ORD-) or Component Name..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#F8F9FA] border border-[#171717]/8 rounded-xl text-xs text-[#171717] focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 font-heading font-semibold"
            />
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-xs font-heading font-bold text-[#FF6A00] hover:underline cursor-pointer"
            >
              Clear Filter
            </button>
          )}
        </div>

        {/* Orders Listing */}
        {loading ? (
          <div className="bg-white p-12 rounded-3xl border border-[#171717]/8 text-center py-16">
            <HardwareLoader
              size="md"
              label="Syncing orders from database..."
              sublabel="Retrieving live Neon ledger & fulfillment records"
            />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="space-y-6">
            {/* Thoughtful Empty State Hero Card */}
            <div className="bg-white p-8 sm:p-12 rounded-[32px] border border-[#171717]/8 text-center space-y-6 signature-surface relative overflow-hidden">
              {/* Soft Orange Ambient Glow */}
              <div className="ambient-glow-orange top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 opacity-25 pointer-events-none" />

              <div className="relative z-10 space-y-4 max-w-lg mx-auto">
                <div className="w-20 h-20 bg-gradient-to-br from-[#FFF0E4] to-[#FFE2CE] text-[#FF6A00] rounded-3xl flex items-center justify-center mx-auto border border-[#FF6A00]/25 shadow-[0_8px_24px_rgba(255,106,0,0.18)]">
                  <span className="material-symbols-outlined text-4xl">local_shipping</span>
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-heading font-black text-[#171717] tracking-tight">
                    {searchQuery ? "No matching orders found" : "No orders placed yet"}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#525252] mt-1.5 font-sans leading-relaxed">
                    {searchQuery
                      ? "Double check your Order ID (PRT-) or 12-digit UPI UTR number and try again."
                      : "When you place an order for genuine dev boards, ICs, sensors, or custom PCBs, your tracking timeline and tax invoices will appear here."}
                  </p>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    href="/catalog"
                    className="btn-electric-sweep btn-light-sweep px-7 py-3.5 bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white text-xs font-heading font-extrabold rounded-2xl shadow-[0_4px_16px_rgba(255,106,0,0.3)] transition-all cursor-pointer flex items-center gap-2"
                  >
                    <span>Browse 100+ Components</span>
                    <span className="material-symbols-outlined text-base">arrow_forward</span>
                  </Link>

                  <Link
                    href="/pcb"
                    className="px-6 py-3.5 bg-[#FFF0E4] hover:bg-[#FFE2CE] text-[#FF6A00] border border-[#FF6A00]/30 rounded-2xl text-xs font-heading font-extrabold transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Instant PCB Quote</span>
                    <span className="material-symbols-outlined text-base">layers</span>
                  </Link>
                </div>
              </div>

              {/* Popular Starter Component Quick-Chips */}
              <div className="pt-6 border-t border-[#171717]/8 relative z-10">
                <span className="text-[11px] font-heading font-bold text-[#737373] uppercase tracking-wider block mb-3">
                  Popular Components Ready for 48hr Dispatch
                </span>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {[
                    { name: "ESP32 Dev Board", price: "₹399", link: "/product/esp32-devkit-v1" },
                    { name: "Raspberry Pi 4", price: "₹4,899", link: "/catalog?q=Raspberry+Pi" },
                    { name: "Arduino Uno R3", price: "₹499", link: "/product/arduino-uno-r3" },
                    { name: "DHT22 High-Precision", price: "₹249", link: "/catalog?category=Sensors" },
                    { name: "BME280 Atmospheric", price: "₹349", link: "/catalog?category=Sensors" },
                    { name: "L298N Motor Driver", price: "₹149", link: "/catalog?category=Motors" },
                  ].map((chip) => (
                    <Link
                      key={chip.name}
                      href={chip.link}
                      className="px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#FFF0E4] border border-[#171717]/8 hover:border-[#FF6A00]/30 text-xs font-heading transition-all flex items-center gap-1.5 group"
                    >
                      <span className="font-extrabold text-[#171717] group-hover:text-[#FF6A00] transition-colors">{chip.name}</span>
                      <span className="font-mono text-[#FF6A00] font-bold text-[11px]">{chip.price}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* 4-Stage Dispatch Assurance Pipeline Banner */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-[#FAF8F5] p-5 rounded-2xl border border-[#171717]/8 text-xs font-heading">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#171717]/8 flex items-center justify-center text-[#FF6A00] font-black text-xs shadow-2xs">
                  1
                </div>
                <div>
                  <div className="font-bold text-[#171717]">Order Placed</div>
                  <div className="text-[10px] text-[#737373]">Instant UPI / Bank</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#171717]/8 flex items-center justify-center text-[#FF6A00] font-black text-xs shadow-2xs">
                  2
                </div>
                <div>
                  <div className="font-bold text-[#171717]">Hardware QC</div>
                  <div className="text-[10px] text-[#737373]">Factory lot verified</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#171717]/8 flex items-center justify-center text-[#FF6A00] font-black text-xs shadow-2xs">
                  3
                </div>
                <div>
                  <div className="font-bold text-[#171717]">Express Pan-India</div>
                  <div className="text-[10px] text-[#737373]">Sub-48hr dispatch</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#171717]/8 flex items-center justify-center text-[#FF6A00] font-black text-xs shadow-2xs">
                  4
                </div>
                <div>
                  <div className="font-bold text-[#171717]">Delivered</div>
                  <div className="text-[10px] text-[#737373]">With GST tax invoice</div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const items = Array.isArray(order.items) ? order.items : [];
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl border border-[#171717]/8 shadow-[0_4px_20px_rgba(0,0,0,0.02)] overflow-hidden signature-surface"
                >
                  {/* Order Top Bar */}
                  <div className="bg-[#F8F9FA] px-6 py-4 border-b border-[#171717]/8 flex flex-wrap items-center justify-between gap-4 text-xs font-heading">
                    <div className="flex flex-wrap items-center gap-4 sm:gap-8">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#737373] font-bold block">Order Placed</span>
                        <strong className="text-[#171717] font-extrabold">
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#737373] font-bold block">Total Amount</span>
                        <strong className="text-[#171717] font-extrabold price-scannable">
                          ₹{Number(order.grandTotal).toLocaleString("en-IN")}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#737373] font-bold block">Ship To</span>
                        <strong className="text-[#171717] truncate max-w-[140px] block" title={order.address}>
                          {order.customerName || "Customer"}
                        </strong>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <span className="text-[11px] text-[#737373] font-mono font-bold bg-white px-2 py-0.5 rounded border border-[#171717]/8">
                        ID: {order.id}
                      </span>
                      {order.status !== "DISPATCHED" &&
                        order.status !== "DELIVERED" &&
                        order.status !== "CANCELLED" && (
                          <button
                            onClick={() => setSelectedCancelOrder(order)}
                            className="px-3 py-1.5 bg-white hover:bg-rose-50 border border-neutral-200 hover:border-rose-300 rounded-xl text-xs font-heading font-bold text-neutral-600 hover:text-rose-600 transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-sm text-rose-500">cancel</span>
                            <span>Cancel</span>
                          </button>
                        )}
                      <button
                        onClick={() => setSelectedInvoiceOrder(order)}
                        className="px-3.5 py-1.5 bg-white hover:bg-[#FFF7F0] border border-[#171717]/10 hover:border-[#FF6A00]/30 rounded-xl text-xs font-heading font-bold text-[#171717] transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm text-[#FF6A00]">receipt_long</span>
                        <span>Invoice</span>
                      </button>
                    </div>
                  </div>

                  {/* Order Body & Stepper */}
                  <div className="p-6 space-y-5">
                    {/* Live Progress Stepper */}
                    {(() => {
                      const st = (order.status || "CONFIRMED").toUpperCase();
                      const isCancelled = st === "CANCELLED";
                      const isDelivered = st === "DELIVERED";
                      const isDispatched = st === "DISPATCHED" || isDelivered;
                      const isVerified = st === "VERIFIED" || isDispatched;
                      const isUtrPending = st === "UTR_PENDING";

                      let badgeColor = "bg-emerald-50 text-emerald-800 border-emerald-200";
                      let badgeIcon = "check_circle";
                      let badgeText = "Confirmed";

                      if (isCancelled) {
                        badgeColor = "bg-rose-50 text-rose-800 border-rose-200";
                        badgeIcon = "cancel";
                        badgeText = "Order Cancelled";
                      } else if (isUtrPending) {
                        badgeColor = "bg-amber-50 text-amber-800 border-amber-200";
                        badgeIcon = "schedule";
                        badgeText = "UTR Verification Pending";
                      } else if (isDelivered) {
                        badgeColor = "bg-emerald-50 text-emerald-800 border-emerald-200";
                        badgeIcon = "task_alt";
                        badgeText = "Delivered to Campus";
                      } else if (isDispatched) {
                        badgeColor = "bg-blue-50 text-blue-800 border-blue-200";
                        badgeIcon = "local_shipping";
                        badgeText = "In Transit (Express Pan-India)";
                      } else if (isVerified) {
                        badgeColor = "bg-teal-50 text-teal-800 border-teal-200";
                        badgeIcon = "verified";
                        badgeText = "Payment Verified & Packing";
                      }

                      return (
                        <div className="bg-[#FFFDFB] border border-[#FF6A00]/15 p-4 rounded-2xl shadow-2xs space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-heading">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold ${badgeColor}`}>
                              <span className="material-symbols-outlined text-sm">{badgeIcon}</span>
                              <span>{badgeText}</span>
                            </span>
                            <span className="text-[#525252] font-medium">
                              Payment: <strong className="text-[#171717] font-bold">{order.paymentMethod || "Online Gateway (Razorpay)"}</strong>
                              {(order.paymentId || order.utrNumber) && (
                                <span className="ml-1.5 font-mono text-[11px] text-[#FF6A00] font-bold bg-[#FFF0E4] px-2 py-0.5 rounded border border-[#FF6A00]/20">
                                  Ref: {order.paymentId || order.utrNumber}
                                </span>
                              )}
                            </span>
                          </div>

                          {/* Stepper visual */}
                          {isCancelled ? (
                            <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-3 text-xs text-rose-800 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-rose-600 text-base">info</span>
                                <span className="font-heading font-bold">Order cancelled prior to dispatch.</span>
                              </div>
                              {order.cancellationReason && (
                                <span className="text-[11px] text-rose-600 italic">
                                  Reason: {order.cancellationReason}
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="grid grid-cols-4 gap-2 text-center text-[10px] sm:text-[11px] font-heading font-bold pt-1">
                              <div className="space-y-1">
                                <div className="h-1.5 bg-emerald-500 rounded-full" />
                                <span className="text-emerald-700">1. Order Placed</span>
                              </div>
                              <div className="space-y-1">
                                <div className={`h-1.5 rounded-full ${isVerified ? "bg-emerald-500" : isUtrPending ? "bg-amber-400 animate-pulse" : "bg-neutral-200"}`} />
                                <span className={isVerified ? "text-emerald-700" : isUtrPending ? "text-amber-700 font-extrabold" : "text-[#94A3B8]"}>
                                  2. Verified
                                </span>
                              </div>
                              <div className="space-y-1">
                                <div className={`h-1.5 rounded-full ${isDispatched ? "bg-gradient-to-r from-[#FF6A00] to-[#FF8A24]" : "bg-neutral-200"}`} />
                                <span className={isDispatched ? "text-[#FF6A00] font-extrabold" : "text-[#94A3B8]"}>
                                  3. Dispatched
                                </span>
                              </div>
                              <div className="space-y-1">
                                <div className={`h-1.5 rounded-full ${isDelivered ? "bg-emerald-500" : "bg-neutral-200"}`} />
                                <span className={isDelivered ? "text-emerald-700 font-extrabold" : "text-[#94A3B8]"}>
                                  4. Delivered
                                </span>
                              </div>
                            </div>
                          )}

                          {/* Live Courier Tracking Banner */}
                          {order.trackingNumber && (
                            <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-blue-50 to-orange-50 border border-blue-200/80 rounded-xl px-3.5 py-2 text-xs">
                              <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-sm text-blue-600">local_shipping</span>
                                <span className="font-heading font-bold text-neutral-800">
                                  {order.courierPartner || "Express Courier"}:
                                </span>
                                <span className="font-mono font-bold text-[#FF6A00] bg-white px-2 py-0.5 rounded border border-[#FF6A00]/25">
                                  {order.trackingNumber}
                                </span>
                              </div>
                              <a
                                href={`https://www.google.com/search?q=${encodeURIComponent((order.courierPartner || '') + ' tracking ' + order.trackingNumber)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-heading text-xs font-extrabold text-blue-700 hover:text-blue-900 transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <span>Track Live</span>
                                <span className="material-symbols-outlined text-xs">open_in_new</span>
                              </a>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Items List */}
                    <div className="divide-y divide-[#171717]/6">
                      {items.map((item: any, idx: number) => (
                        <div key={idx} className="py-3.5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <div className="w-14 h-14 rounded-xl bg-[#FFF7F0] p-1.5 flex items-center justify-center flex-shrink-0 border border-[#FF6A00]/15">
                              <img
                                src={item.image || "https://lh3.googleusercontent.com/aida-public/AB6AXuBsUrpGYkwglWYMfXJ4IrG1dLRMJeKQE8Z-erH_WXemLnGfWlAlr8lqKsH96Y_uAbASr5NitfUXH0rcFf5amWPIwy5j_FWXowZ3XamOLod4Ht0HuCjctAoLIjKXhjGaSLEXtkSeONLx0tcFN-iQohs4fteBDPAk56rjLVOuWpZYvc4My9rWFqgwryreM0ACPZXymNCu4phSz6X6jFcYou3EmBaWUFwrgUF4exqjxf7o86kdhXPuGJdq"}
                                alt={item.name}
                                className="w-full h-full object-contain mix-blend-multiply"
                              />
                            </div>
                            <div>
                              <Link
                                href={item.id ? `/product/${item.id}` : "/catalog"}
                                className="font-heading text-xs sm:text-sm font-bold text-[#171717] hover:text-[#FF6A00] transition-colors line-clamp-1"
                              >
                                {item.name}
                              </Link>
                              <p className="text-[11px] text-[#737373] font-sans">
                                Qty: <strong className="text-[#171717]">{item.quantity}</strong> &times; ₹{item.price}
                              </p>
                            </div>
                          </div>

                          <div className="text-right flex-shrink-0">
                            <span className="font-heading font-extrabold text-xs sm:text-sm text-[#171717] price-scannable">
                              ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Delivery Address footer */}
                    <div className="bg-[#F8F9FA] p-3.5 rounded-2xl text-xs text-[#525252] flex items-start gap-2.5 border border-[#171717]/6">
                      <span className="material-symbols-outlined text-base text-[#FF6A00] flex-shrink-0 mt-0.5">
                        pin_drop
                      </span>
                      <span>
                        <strong className="text-[#171717] font-heading font-bold">Shipping Destination:</strong> {order.address}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Official Tax Invoice Modal */}
      {selectedInvoiceOrder && (
        <GSTInvoiceModal
          order={selectedInvoiceOrder}
          onClose={() => setSelectedInvoiceOrder(null)}
        />
      )}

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
  );
}
