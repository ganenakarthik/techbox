"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DBOrder } from "@/lib/neon";
import { useAuth } from "@/context/AuthContext";
import { GSTInvoiceModal } from "@/components/GSTInvoiceModal";

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<DBOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<DBOrder | null>(null);

  useEffect(() => {
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.orders) {
          setOrders(data.orders);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredOrders = orders.filter((order) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      order.id.toLowerCase().includes(q) ||
      (order.customerName && order.customerName.toLowerCase().includes(q)) ||
      (order.email && order.email.toLowerCase().includes(q)) ||
      (order.utrNumber && order.utrNumber.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#101010] py-8 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-xs font-['Space_Grotesk'] text-[#5e5e64] mb-1">
              <Link href="/" className="hover:text-[#ff6a00]">Home</Link>
              <span>/</span>
              <span className="text-[#101010] font-semibold">Your Orders</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-['Space_Grotesk'] text-[#101010]">
              Track &amp; Manage Orders
            </h1>
            <p className="text-xs text-[#5e5e64] mt-1">
              View live delivery timeline, verify UPI UTR payment references, and download official GST tax invoices.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/catalog"
              className="px-4 py-2 bg-[#ff6a00] hover:bg-[#ff7b1a] text-white text-xs font-bold font-['Space_Grotesk'] rounded-xl shadow-sm transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-base">shopping_bag</span>
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>

        {/* Search Order Bar (Amazon / Flipkart Style) */}
        <div className="bg-white p-4 rounded-2xl border border-[#E5E7EB] shadow-sm flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Order ID (e.g. PRT-), Name, Email or UPI UTR..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs text-[#101010] focus:outline-none focus:border-[#ff6a00] font-['Space_Grotesk']"
            />
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-xs font-semibold text-gray-500 hover:text-gray-800"
            >
              Clear Filter
            </button>
          )}
        </div>

        {/* Orders Listing */}
        {loading ? (
          <div className="bg-white p-12 rounded-2xl border border-[#E5E7EB] text-center space-y-3">
            <div className="w-8 h-8 border-2 border-[#ff6a00] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-['Space_Grotesk'] text-[#5e5e64]">Loading your silicon dispatches from database...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-[#E5E7EB] text-center space-y-4">
            <div className="w-16 h-16 bg-[#FFF2E8] text-[#ff6a00] rounded-full flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-3xl">inventory_2</span>
            </div>
            <div>
              <h3 className="text-base font-bold font-['Space_Grotesk'] text-[#101010]">
                {searchQuery ? "No matching orders found" : "No orders placed yet"}
              </h3>
              <p className="text-xs text-[#5e5e64] mt-1 max-w-sm mx-auto">
                {searchQuery
                  ? "Check your Order ID or UPI UTR reference and try again."
                  : "Explore our catalog of 100+ microcontrollers, sensors, and dev boards with express Pan-India shipping."}
              </p>
            </div>
            <div>
              <Link
                href="/catalog"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#ff6a00] hover:bg-[#ff7b1a] text-white text-xs font-bold font-['Space_Grotesk'] rounded-xl shadow-sm transition-all"
              >
                <span>Browse Components</span>
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const items = Array.isArray(order.items) ? order.items : [];
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden"
                >
                  {/* Order Top Bar (Flipkart Style) */}
                  <div className="bg-[#F9FAFB] px-5 py-3.5 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-4 text-xs font-['Space_Grotesk']">
                    <div className="flex flex-wrap items-center gap-4 sm:gap-8">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#5e5e64] font-semibold block">Order Placed</span>
                        <strong className="text-[#101010]">
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#5e5e64] font-semibold block">Total Amount</span>
                        <strong className="text-[#101010] font-mono">
                          ₹{Number(order.grandTotal).toLocaleString("en-IN")}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#5e5e64] font-semibold block">Ship To</span>
                        <strong className="text-[#101010] truncate max-w-[140px] block" title={order.address}>
                          {order.customerName || "Customer"}
                        </strong>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-[#5e5e64] font-mono">ID: {order.id}</span>
                      <button
                        onClick={() => setSelectedInvoiceOrder(order)}
                        className="px-3 py-1 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg text-xs font-bold text-[#101010] transition-colors flex items-center gap-1 shadow-2xs"
                      >
                        <span className="material-symbols-outlined text-sm text-[#ff6a00]">receipt_long</span>
                        <span>Invoice</span>
                      </button>
                    </div>
                  </div>

                  {/* Order Body & Stepper */}
                  <div className="p-5 space-y-5">
                    {/* Live Progress Stepper */}
                    <div className="bg-[#FFF8F3] border border-[#FFE2CC] p-4 rounded-xl">
                      <div className="flex items-center justify-between text-xs font-['Space_Grotesk'] font-bold mb-3">
                        <span className="flex items-center gap-1.5 text-emerald-700">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Status: {order.status ? order.status.toUpperCase() : "CONFIRMED"}</span>
                        </span>
                        <span className="text-[#5e5e64] font-normal">
                          Payment: <strong className="text-[#101010]">{order.status || "CONFIRMED"}</strong>
                          {order.utrNumber && (
                            <span className="ml-1 font-mono text-[11px] text-[#ff6a00]">({order.utrNumber})</span>
                          )}
                        </span>
                      </div>

                      {/* Stepper visual */}
                      <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-['Space_Grotesk'] font-semibold pt-1">
                        <div className="space-y-1">
                          <div className="h-1.5 bg-emerald-500 rounded-full" />
                          <span className="text-emerald-700">Order Placed</span>
                        </div>
                        <div className="space-y-1">
                          <div className="h-1.5 bg-emerald-500 rounded-full" />
                          <span className="text-emerald-700">Processing</span>
                        </div>
                        <div className="space-y-1">
                          <div className="h-1.5 bg-[#ff6a00] rounded-full" />
                          <span className="text-[#ff6a00]">ESD Packing</span>
                        </div>
                        <div className="space-y-1">
                          <div className="h-1.5 bg-gray-200 rounded-full" />
                          <span className="text-gray-400">Delivered</span>
                        </div>
                      </div>
                    </div>

                    {/* Items List */}
                    <div className="divide-y divide-gray-100">
                      {items.map((item: any, idx: number) => (
                        <div key={idx} className="py-3 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-14 rounded-lg bg-[#F5F6F8] p-1.5 flex items-center justify-center flex-shrink-0 border border-gray-100">
                              <img
                                src={item.image || "https://lh3.googleusercontent.com/aida-public/AB6AXuBsUrpGYkwglWYMfXJ4IrG1dLRMJeKQE8Z-erH_WXemLnGfWlAlr8lqKsH96Y_uAbASr5NitfUXH0rcFf5amWPIwy5j_FWXowZ3XamOLod4Ht0HuCjctAoLIjKXhjGaSLEXtkSeONLx0tcFN-iQohs4fteBDPAk56rjLVOuWpZYvc4My9rWFqgwryreM0ACPZXymNCu4phSz6X6jFcYou3EmBaWUFwrgUF4exqjxf7o86kdhXPuGJdq"}
                                alt={item.name}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div>
                              <Link
                                href={item.id ? `/product/${item.id}` : "/catalog"}
                                className="font-['Space_Grotesk'] text-xs sm:text-sm font-bold text-[#101010] hover:text-[#ff6a00] transition-colors line-clamp-1"
                              >
                                {item.name}
                              </Link>
                              <p className="text-[11px] text-[#5e5e64]">
                                Qty: <strong className="text-[#101010]">{item.quantity}</strong> &times; ₹{item.price}
                              </p>
                            </div>
                          </div>

                          <div className="text-right flex-shrink-0">
                            <span className="font-['Space_Grotesk'] font-bold text-xs sm:text-sm font-mono text-[#101010]">
                              ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Delivery Address footer */}
                    <div className="bg-[#F9FAFB] p-3 rounded-xl text-xs text-[#5e5e64] flex items-start gap-2">
                      <span className="material-symbols-outlined text-base text-[#ff6a00] flex-shrink-0 mt-0.5">
                        pin_drop
                      </span>
                      <span>
                        <strong className="text-[#101010]">Shipping Destination:</strong> {order.address}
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
    </div>
  );
}
