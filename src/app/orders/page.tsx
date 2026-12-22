"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DBOrder } from "@/lib/neon";
import { useAuth } from "@/context/AuthContext";
import { GSTInvoiceModal } from "@/components/GSTInvoiceModal";
import { CancelOrderModal } from "@/components/CancelOrderModal";
import { SupportDrawer } from "@/components/orders/SupportDrawer";
import HardwareLoader from "@/components/ui/HardwareLoader";
import {
  ShoppingBag,
  Search,
  Truck,
  ArrowRight,
  Layers,
  XCircle,
  Receipt,
  CheckCircle,
  Clock,
  Info,
  ExternalLink,
  MapPin,
  PackageCheck,
  ShieldAlert,
  ArrowUpRight,
  LogIn,
  RotateCcw,
  Headphones,
} from "lucide-react";

function getCourierTrackingUrl(courierPartner: string = "", trackingNumber: string): string {
  const p = courierPartner.toLowerCase();
  const awb = encodeURIComponent(trackingNumber.trim());
  if (p.includes("delhivery")) return `https://www.delhivery.com/track/package/${awb}`;
  if (p.includes("blue dart") || p.includes("bluedart")) return `https://www.bluedart.com/tracking?trackNumber=${awb}`;
  if (p.includes("dtdc")) return `https://www.dtdc.in/tracking/shipment-tracking.asp?strCnno=${awb}`;
  if (p.includes("india post") || p.includes("speed post")) return `https://www.indiapost.gov.in/_layouts/15/dpt.cept.tracking/trackconsignment.aspx`;
  return `https://www.google.com/search?q=${encodeURIComponent(`${courierPartner} tracking ${trackingNumber}`)}`;
}

function OrdersContent() {
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();

  const [orders, setOrders] = useState<DBOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<DBOrder | null>(null);
  const [selectedCancelOrder, setSelectedCancelOrder] = useState<DBOrder | null>(null);
  const [isSupportDrawerOpen, setIsSupportDrawerOpen] = useState(false);

  // Guest lookup state
  const [guestOrderId, setGuestOrderId] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestLookupLoading, setGuestLookupLoading] = useState(false);
  const [guestLookupError, setGuestLookupError] = useState("");
  const [guestOrder, setGuestOrder] = useState<DBOrder | null>(null);

  // Prepopulate from URL params if present (e.g. ?orderId=ORD-123&email=user@test.com)
  useEffect(() => {
    const urlOrderId = searchParams.get("orderId");
    const urlEmail = searchParams.get("email");
    if (urlOrderId && urlEmail) {
      setGuestOrderId(urlOrderId);
      setGuestEmail(urlEmail);
      handleGuestLookup(urlOrderId, urlEmail);
    }
  }, [searchParams]);

  // If user is authenticated, fetch their orders from the database
  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleGuestLookup = async (idToLookup?: string, emailToLookup?: string) => {
    const oid = (idToLookup || guestOrderId).trim();
    const eml = (emailToLookup || guestEmail).trim().toLowerCase();

    if (!oid || !eml) {
      setGuestLookupError("Please provide both your Order ID and billing email.");
      return;
    }

    setGuestLookupLoading(true);
    setGuestLookupError("");
    setGuestOrder(null);

    try {
      const res = await fetch(`/api/orders?orderId=${encodeURIComponent(oid)}&email=${encodeURIComponent(eml)}`);
      const data = await res.json();
      if (data.success && data.order) {
        setGuestOrder(data.order);
      } else {
        setGuestLookupError(data.message || "No order found matching this Order ID and billing email.");
      }
    } catch {
      setGuestLookupError("Network error while searching for order records. Please try again.");
    } finally {
      setGuestLookupLoading(false);
    }
  };

  const displayedOrders = user ? orders : guestOrder ? [guestOrder] : [];

  const filteredOrders = displayedOrders.filter((order) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const hasMatchingItem = order.items?.some((item) =>
      item.name?.toLowerCase().includes(q)
    );
    return (
      order.id.toLowerCase().includes(q) ||
      (order.trackingNumber && order.trackingNumber.toLowerCase().includes(q)) ||
      hasMatchingItem
    );
  });

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#171717] py-6 sm:py-10 px-4 sm:px-6 lg:px-8 font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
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
              Live status milestones, AWB courier tracking, GST tax invoice downloads, and verified parcel verification.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!user && (
              <Link
                href="/login?redirect=/orders"
                className="px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-heading font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In for History</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setIsSupportDrawerOpen(true)}
              className="px-4 py-2.5 bg-white border border-neutral-200 text-neutral-700 hover:bg-orange-50 hover:border-orange-300 hover:text-orange-600 text-xs font-heading font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Headphones className="w-4 h-4" />
              <span>Need Help?</span>
            </button>
            <Link
              href="/catalog"
              className="btn-electric-sweep px-5 py-2.5 bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white text-xs font-heading font-extrabold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Explore Store</span>
            </Link>
          </div>
        </div>

        {/* Guest Order Lookup Form (Rendered for unauthenticated visitors or visitors wanting to lookup an order directly) */}
        {!user && !guestOrder && (
          <div className="bg-[#FAF8F5] p-6 sm:p-8 rounded-3xl border border-[#FF6A00]/20 space-y-5 shadow-2xs relative overflow-hidden">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6A00]/10 text-[#FF6A00] text-xs font-heading font-bold">
                <Truck className="w-3.5 h-3.5" />
                <span>Instant Guest Order Lookup</span>
              </div>
              <h2 className="text-lg font-heading font-extrabold text-[#171717]">
                Track Without Logging In
              </h2>
              <p className="text-xs text-[#737373] font-sans">
                Enter your Order ID (from your confirmation screen or SMS) and the email address used during checkout.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleGuestLookup();
              }}
              className="grid grid-cols-1 sm:grid-cols-5 gap-3"
            >
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-heading font-bold text-[#525252] mb-1">
                  Order ID
                </label>
                <input
                  type="text"
                  required
                  value={guestOrderId}
                  onChange={(e) => setGuestOrderId(e.target.value)}
                  placeholder="e.g. ORD-173145678"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#171717]/10 rounded-xl text-xs font-heading font-bold text-[#171717] focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-heading font-bold text-[#525252] mb-1">
                  Billing Email
                </label>
                <input
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="e.g. engineer@lab.ac.in"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#171717]/10 rounded-xl text-xs font-heading font-medium text-[#171717] focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20"
                />
              </div>

              <div className="sm:col-span-1 flex items-end">
                <button
                  type="submit"
                  disabled={guestLookupLoading}
                  className="w-full py-2.5 bg-[#FF6A00] hover:bg-[#E05D00] text-white text-xs font-heading font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {guestLookupLoading ? (
                    <span>Looking up...</span>
                  ) : (
                    <>
                      <Search className="w-3.5 h-3.5" />
                      <span>Track</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {guestLookupError && (
              <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-heading">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{guestLookupError}</span>
              </div>
            )}
          </div>
        )}

        {/* If guest looked up an order, provide a button to search another */}
        {!user && guestOrder && (
          <div className="flex items-center justify-between bg-[#FFF7F0] p-4 rounded-2xl border border-[#FF6A00]/25 text-xs font-heading">
            <span className="text-[#171717]">
              Showing guest order record for <strong className="font-mono text-[#FF6A00]">{guestOrder.id}</strong> ({guestOrder.email})
            </span>
            <button
              onClick={() => {
                setGuestOrder(null);
                setGuestOrderId("");
              }}
              className="text-xs font-bold text-[#FF6A00] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Lookup Another Order</span>
            </button>
          </div>
        )}

        {/* Search Order Bar for authenticated users */}
        {user && (
          <div className="bg-white p-4 rounded-2xl border border-[#171717]/8 shadow-2xs flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] w-4 h-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search orders by Order ID (ORD-), AWB, or Component Name..."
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
        )}

        {/* Orders Listing */}
        {loading || authLoading ? (
          <div className="bg-white p-12 rounded-3xl border border-[#171717]/8 text-center py-16">
            <HardwareLoader
              size="md"
              label="Loading order status..."
              sublabel="Retrieving live parcel milestones & tracking records"
            />
          </div>
        ) : !user && !guestOrder ? (
          /* Initial unauthenticated landing: Show tracking assurance and verified carrier network */
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-[#FAF8F5] p-5 rounded-2xl border border-[#171717]/8 text-xs font-heading">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#171717]/8 flex items-center justify-center text-[#FF6A00] font-black text-xs shadow-2xs">
                  1
                </div>
                <div>
                  <div className="font-bold text-[#171717]">Order Placed</div>
                  <div className="text-[10px] text-[#737373]">Instant UPI / Gateway</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#171717]/8 flex items-center justify-center text-[#FF6A00] font-black text-xs shadow-2xs">
                  2
                </div>
                <div>
                  <div className="font-bold text-[#171717]">Hardware QC</div>
                  <div className="text-[10px] text-[#737373]">Lot &amp; Pin Verification</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#171717]/8 flex items-center justify-center text-[#FF6A00] font-black text-xs shadow-2xs">
                  3
                </div>
                <div>
                  <div className="font-bold text-[#171717]">Express Hyderabad</div>
                  <div className="text-[10px] text-[#737373]">Air Courier Dispatched</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#171717]/8 flex items-center justify-center text-[#FF6A00] font-black text-xs shadow-2xs">
                  4
                </div>
                <div>
                  <div className="font-bold text-[#171717]">Delivered</div>
                  <div className="text-[10px] text-[#737373]">With GST Tax Invoice</div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-[#171717]/8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-heading">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center shrink-0">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-[#171717] block">Supported Courier Express Partners</span>
                  <span className="text-[#737373] text-[11px] font-sans">
                    Live AWB tracking integrated for Blue Dart Air, Delhivery Express, DTDC Priority, and India Post Speed Post.
                  </span>
                </div>
              </div>
              <Link
                href="/catalog"
                className="btn-electric-sweep px-4 py-2 bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white text-xs font-heading font-extrabold rounded-xl shadow-xs transition-all whitespace-nowrap cursor-pointer"
              >
                Explore Components &rarr;
              </Link>
            </div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="space-y-6">
            {/* Thoughtful Empty State Hero Card */}
            <div className="bg-white p-8 sm:p-12 rounded-[32px] border border-[#171717]/8 text-center space-y-6 signature-surface relative overflow-hidden">
              <div className="relative z-10 space-y-4 max-w-lg mx-auto">
                <div className="w-20 h-20 bg-gradient-to-br from-[#FFF0E4] to-[#FFE2CE] text-[#FF6A00] rounded-3xl flex items-center justify-center mx-auto border border-[#FF6A00]/25 shadow-[0_8px_24px_rgba(255,106,0,0.18)]">
                  <Truck className="w-9 h-9" />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-heading font-black text-[#171717] tracking-tight">
                    {searchQuery ? "No matching orders found" : "No orders found"}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#525252] mt-1.5 font-sans leading-relaxed">
                    {searchQuery
                      ? "Double check your Order ID (ORD-) or keyword and try again."
                      : user
                      ? "When you order genuine development boards, ICs, sensors, or custom PCBs, your tracking timeline and tax invoices will appear here."
                      : "Use the guest lookup box above with your Order ID and billing email to pull up your tracking milestones."}
                  </p>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    href="/catalog"
                    className="btn-electric-sweep btn-light-sweep px-7 py-3.5 bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white text-xs font-heading font-extrabold rounded-2xl shadow-[0_4px_16px_rgba(255,106,0,0.3)] transition-all cursor-pointer flex items-center gap-2"
                  >
                    <span>Browse 200+ Components</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    href="/pcb"
                    className="px-6 py-3.5 bg-[#FFF0E4] hover:bg-[#FFE2CE] text-[#FF6A00] border border-[#FF6A00]/30 rounded-2xl text-xs font-heading font-extrabold transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Instant PCB Quote</span>
                    <Layers className="w-4 h-4" />
                  </Link>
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
                  <div className="text-[10px] text-[#737373]">Instant UPI / Gateway</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#171717]/8 flex items-center justify-center text-[#FF6A00] font-black text-xs shadow-2xs">
                  2
                </div>
                <div>
                  <div className="font-bold text-[#171717]">Hardware QC</div>
                  <div className="text-[10px] text-[#737373]">Lot &amp; Pin Verification</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#171717]/8 flex items-center justify-center text-[#FF6A00] font-black text-xs shadow-2xs">
                  3
                </div>
                <div>
                  <div className="font-bold text-[#171717]">Express Hyderabad</div>
                  <div className="text-[10px] text-[#737373]">Air Courier Dispatched</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#171717]/8 flex items-center justify-center text-[#FF6A00] font-black text-xs shadow-2xs">
                  4
                </div>
                <div>
                  <div className="font-bold text-[#171717]">Delivered</div>
                  <div className="text-[10px] text-[#737373]">With GST Tax Invoice</div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => {
              const items = Array.isArray(order.items) ? order.items : [];
              const status = (order.status || "PAID").toUpperCase();
              const isCancelled = status === "CANCELLED" || status === "REJECTED";
              const isRefunded = status === "REFUNDED";
              const isDelivered = status === "DELIVERED";
              const isDispatched = status === "SHIPPED" || status === "DISPATCHED" || isDelivered;
              const isProcessing = status === "PACKED" || status === "PACKING" || status === "PROCESSING" || isDispatched;
              const isPaymentConfirmed = status === "PLACED" || status === "PAID" || status === "VERIFIED" || status === "COD_PENDING" || isProcessing;
              const isUtrPending = status === "UTR_PENDING" || status === "PENDING_PAYMENT";

              const canCancel = !isDispatched && !isDelivered && !isCancelled && !isRefunded;

              let badgeColor = "bg-emerald-50 text-emerald-800 border-emerald-200";
              let badgeIconNode = <CheckCircle className="w-3.5 h-3.5" />;
              let badgeText = "Payment Confirmed";

              if (isCancelled || isRefunded) {
                badgeColor = "bg-rose-50 text-rose-800 border-rose-200";
                badgeIconNode = <XCircle className="w-3.5 h-3.5" />;
                badgeText = "Order Cancelled";
              } else if (isDelivered) {
                badgeColor = "bg-emerald-50 text-emerald-800 border-emerald-200";
                badgeIconNode = <PackageCheck className="w-3.5 h-3.5" />;
                badgeText = "Order Delivered";
              } else if (isDispatched) {
                badgeColor = "bg-blue-50 text-blue-800 border-blue-200";
                badgeIconNode = <Truck className="w-3.5 h-3.5" />;
                badgeText = "In Transit (Air Express)";
              } else if (status === "PACKED" || status === "PACKING" || status === "PROCESSING") {
                badgeColor = "bg-indigo-50 text-indigo-800 border-indigo-200";
                badgeIconNode = <Layers className="w-3.5 h-3.5" />;
                badgeText = "Order Packed & Inspected";
              } else if (status === "PLACED" || isPaymentConfirmed) {
                badgeColor = "bg-emerald-50 text-emerald-800 border-emerald-200";
                badgeIconNode = <CheckCircle className="w-3.5 h-3.5" />;
                badgeText = "Order Placed & Confirmed";
              } else if (isUtrPending) {
                badgeColor = "bg-amber-50 text-amber-800 border-amber-200";
                badgeIconNode = <Clock className="w-3.5 h-3.5" />;
                badgeText = "Payment Verification Pending";
              }

              const trackingUrl = order.trackingNumber
                ? getCourierTrackingUrl(order.courierPartner, order.trackingNumber)
                : null;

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
                      {canCancel && (
                        <button
                          onClick={() => setSelectedCancelOrder(order)}
                          className="px-3 py-1.5 bg-white hover:bg-rose-50 border border-neutral-200 hover:border-rose-300 rounded-xl text-xs font-heading font-bold text-neutral-600 hover:text-rose-600 transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          <span>Cancel Order</span>
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedInvoiceOrder(order)}
                        className="px-3.5 py-1.5 bg-white hover:bg-[#FFF7F0] border border-[#171717]/10 hover:border-[#FF6A00]/30 rounded-xl text-xs font-heading font-bold text-[#171717] transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                        title="View Official GST Tax Invoice"
                      >
                        <Receipt className="w-3.5 h-3.5 text-[#FF6A00]" />
                        <span>GST Invoice</span>
                      </button>
                      <a
                        href={`/api/orders/${order.id}/invoice?format=html&email=${encodeURIComponent(order.email)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 rounded-xl text-[11px] font-heading font-bold text-neutral-700 transition-all flex items-center gap-1"
                        title="Direct Printable HTML Tax Invoice"
                      >
                        <span>Print</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  {/* Order Body & Stepper */}
                  <div className="p-6 space-y-5">
                    {/* Live Progress Stepper Container */}
                    <div className="bg-[#FFFDFB] border border-[#FF6A00]/15 p-4 rounded-2xl shadow-2xs space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-heading">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold ${badgeColor}`}>
                          {badgeIconNode}
                          <span>{badgeText}</span>
                        </span>
                        <span className="text-[#525252] font-medium">
                          Payment: <strong className="text-[#171717] font-bold">{order.paymentMethod || "Razorpay / UPI"}</strong>
                          {(order.paymentId || order.utrNumber) && (
                            <span className="ml-1.5 font-mono text-[11px] text-[#FF6A00] font-bold bg-[#FFF0E4] px-2 py-0.5 rounded border border-[#FF6A00]/20">
                              Ref: {order.paymentId || order.utrNumber}
                            </span>
                          )}
                        </span>
                      </div>

                      {/* Stepper visual */}
                      {isCancelled || isRefunded ? (
                        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-xs text-rose-900 space-y-2">
                          <div className="flex items-center gap-2 font-heading font-bold text-rose-800">
                            <Info className="text-rose-600 w-4 h-4 shrink-0" />
                            <span>This order was cancelled prior to dispatch.</span>
                          </div>
                          {order.cancellationReason && (
                            <p className="text-[11px] text-rose-700 italic">
                              Cancellation Reason: {order.cancellationReason}
                            </p>
                          )}
                          <p className="text-[11px] text-rose-700">
                            {order.paymentMethod === "COD"
                              ? "No payment was collected for this order."
                              : "This order was cancelled prior to warehouse dispatch and reserved stock has been released."}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="grid grid-cols-4 gap-2 text-center text-[10px] sm:text-[11px] font-heading font-bold pt-1">
                            <div className="space-y-1">
                              <div className="h-2 bg-emerald-500 rounded-full" />
                              <span className="text-emerald-700">1. Order Placed</span>
                            </div>
                            <div className="space-y-1">
                              <div
                                className={`h-2 rounded-full ${
                                  isPaymentConfirmed ? "bg-emerald-500" : isUtrPending ? "bg-amber-400 animate-pulse" : "bg-neutral-200"
                                }`}
                              />
                              <span className={isPaymentConfirmed ? "text-emerald-700" : isUtrPending ? "text-amber-700 font-extrabold" : "text-[#94A3B8]"}>
                                2. Payment Verified
                              </span>
                            </div>
                            <div className="space-y-1">
                              <div
                                className={`h-2 rounded-full ${
                                  isProcessing ? (isDispatched ? "bg-emerald-500" : "bg-indigo-500 animate-pulse") : "bg-neutral-200"
                                }`}
                              />
                              <span className={isDispatched ? "text-emerald-700" : isProcessing ? "text-indigo-700 font-extrabold" : "text-[#94A3B8]"}>
                                3. Packed
                              </span>
                            </div>
                            <div className="space-y-1">
                              <div
                                className={`h-2 rounded-full ${
                                  isDelivered
                                    ? "bg-emerald-500"
                                    : isDispatched
                                    ? "bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] animate-pulse"
                                    : "bg-neutral-200"
                                }`}
                              />
                              <span className={isDelivered ? "text-emerald-700" : isDispatched ? "text-[#FF6A00] font-extrabold" : "text-[#94A3B8]"}>
                                4. {isDelivered ? "Delivered" : "Shipped"}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Live Courier Tracking Banner */}
                      {order.trackingNumber && (
                        <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-blue-50 to-orange-50 border border-blue-200 rounded-xl p-3 text-xs">
                          <div className="flex items-center gap-2">
                            <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                            <div>
                              <span className="font-heading font-bold text-neutral-800">
                                {order.courierPartner || "Express Logistics Partner"}
                              </span>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[11px] text-neutral-500 font-sans">AWB Consignment:</span>
                                <span className="font-mono font-bold text-[#FF6A00] bg-white px-2 py-0.5 rounded border border-[#FF6A00]/25">
                                  {order.trackingNumber}
                                </span>
                              </div>
                            </div>
                          </div>

                          {trackingUrl && (
                            <a
                              href={trackingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-heading text-xs font-extrabold text-blue-700 hover:text-blue-900 bg-white px-3 py-1.5 rounded-lg border border-blue-200 hover:border-blue-400 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                            >
                              <span>Track Live AWB</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Order Items List */}
                    <div className="divide-y divide-[#171717]/6">
                      {items.map((item: any, idx: number) => (
                        <div key={idx} className="py-3.5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <div className="w-12 h-12 rounded-xl bg-[#FFF7F0] p-1.5 flex items-center justify-center flex-shrink-0 border border-[#FF6A00]/15">
                              <img
                                src={item.image || "/products/esp32-clean.webp"}
                                alt={item.name || "Ordered component"}
                                width={48}
                                height={48}
                                loading="lazy"
                                decoding="async"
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
                                Qty: <strong className="text-[#171717]">{item.quantity}</strong> &times; ₹{Number(item.price).toLocaleString("en-IN")}
                                {item.hsnCode && (
                                  <span className="ml-2 font-mono text-[10px] bg-neutral-100 px-1.5 py-0.5 rounded text-neutral-600">
                                    HSN: {item.hsnCode}
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="text-right flex-shrink-0">
                            <span className="font-heading font-extrabold text-xs sm:text-sm text-[#171717] price-scannable">
                              ₹{(Number(item.price) * Number(item.quantity)).toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Delivery Destination & Summary Footer */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#171717]/6 text-xs text-[#525252]">
                      <div className="bg-[#F8F9FA] p-3 rounded-2xl flex items-start gap-2.5 border border-[#171717]/6">
                        <MapPin className="w-4 h-4 text-[#FF6A00] flex-shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-[#171717] font-heading font-bold block mb-0.5">Shipping Destination:</strong>
                          <span>{order.address}</span>
                          {order.phone && (
                            <span className="block mt-1 font-mono text-[11px] text-neutral-500">Contact: {order.phone}</span>
                          )}
                        </div>
                      </div>

                      <div className="bg-[#F8F9FA] p-3 rounded-2xl border border-[#171717]/6 space-y-1 font-heading text-right">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-neutral-500">Taxable Subtotal:</span>
                          <span className="font-semibold text-neutral-800">₹{(order.subtotal || Math.round(order.grandTotal / 1.18)).toLocaleString("en-IN")}</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span className="text-neutral-500">Statutory GST (CGST+SGST):</span>
                          <span className="font-semibold text-neutral-800">₹{(order.gstAmount || Math.round((order.subtotal || 0) * 0.18)).toLocaleString("en-IN")}</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span className="text-neutral-500">Hyderabad Courier Shipping:</span>
                          <span className="font-semibold text-emerald-700">{order.shippingFee === 0 ? "FREE" : `₹${order.shippingFee}`}</span>
                        </div>
                        <div className="flex justify-between text-xs pt-1 border-t border-neutral-200 font-extrabold text-[#171717]">
                          <span>Grand Total Paid:</span>
                          <span className="text-[#FF6A00]">₹{Number(order.grandTotal).toLocaleString("en-IN")}</span>
                        </div>
                      </div>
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

      {/* In-Website Customer Support Drawer */}
      <SupportDrawer
        isOpen={isSupportDrawerOpen}
        onClose={() => setIsSupportDrawerOpen(false)}
        orderIds={orders.map((o) => o.id)}
        defaultName={user?.name || ""}
        defaultEmail={user?.email || ""}
        defaultPhone={user?.phone || ""}
      />

      {/* Customer Order Cancellation Modal */}
      {selectedCancelOrder && (
        <CancelOrderModal
          order={selectedCancelOrder}
          onClose={() => setSelectedCancelOrder(null)}
          onSuccess={(cancelledId) => {
            setOrders((prev) =>
              prev.map((o) => (o.id === cancelledId ? { ...o, status: "CANCELLED" } : o))
            );
            if (guestOrder && guestOrder.id === cancelledId) {
              setGuestOrder({ ...guestOrder, status: "CANCELLED" });
            }
          }}
        />
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center p-8">
          <HardwareLoader size="md" label="Loading order tracking console..." />
        </div>
      }
    >
      <OrdersContent />
    </Suspense>
  );
}
