"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { SecurityLog } from "@/lib/security";
import { DBOrder, DBUser, DBSupportTicket } from "@/lib/neon";
import { GSTInvoiceModal } from "@/components/GSTInvoiceModal";
import {
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Store,
  Receipt,
  Clock,
  Truck,
  Shield,
  PackageOpen,
  PlusCircle,
  Users,
  Search,
  Inbox,
  CheckCircle,
  Package,
  Edit2,
  CheckCircle2,
  XCircle,
  UserCheck,
  User,
  Download,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Tag,
  Mail,
  FileText,
  BarChart3,
  Trash2,
  Save,
  X,
} from "lucide-react";

export default function AdminPage() {
  const { user, isAdmin, openAuthModal } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "orders" | "catalog" | "users" | "security" | "tickets">("orders");

  const [orders, setOrders] = useState<DBOrder[]>([]);
  const [logs, setLogs] = useState<SecurityLog[]>([]);
  const [usersList, setUsersList] = useState<Partial<DBUser>[]>([]);

  // Support Tickets State
  const [tickets, setTickets] = useState<DBSupportTicket[]>([]);
  const [ticketsTotal, setTicketsTotal] = useState(0);
  const [ticketsPage, setTicketsPage] = useState(1);
  const [ticketsTotalPages, setTicketsTotalPages] = useState(1);
  const [ticketStatusFilter, setTicketStatusFilter] = useState("ALL");
  const [ticketSearchQuery, setTicketSearchQuery] = useState("");
  const [selectedTicket, setSelectedTicket] = useState<DBSupportTicket | null>(null);
  const [ticketStatusUpdate, setTicketStatusUpdate] = useState<"OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED">("OPEN");
  const [ticketPriorityUpdate, setTicketPriorityUpdate] = useState<"LOW" | "NORMAL" | "HIGH" | "URGENT">("NORMAL");
  const [ticketNotesUpdate, setTicketNotesUpdate] = useState("");
  const [isUpdatingTicket, setIsUpdatingTicket] = useState(false);
  const [ticketActionMsg, setTicketActionMsg] = useState("");
  const [isRetryingNotification, setIsRetryingNotification] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Warehouse Dispatch & Invoice state
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<DBOrder | null>(null);
  const [dispatchModalOrder, setDispatchModalOrder] = useState<DBOrder | null>(null);
  const [courierPartnerInput, setCourierPartnerInput] = useState("Delhivery Express");
  const [trackingNumberInput, setTrackingNumberInput] = useState("");
  const [isSubmittingDispatch, setIsSubmittingDispatch] = useState(false);

  // Catalog Form state
  const [newProdName, setNewProdName] = useState("");
  const [newProdSKU, setNewProdSKU] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdCategory, setNewProdCategory] = useState("Development Boards");
  const [newProdStock, setNewProdStock] = useState("50");
  const [catalogMsg, setCatalogMsg] = useState("");

  // Catalog Inventory Manager state
  const [catalogProducts, setCatalogProducts] = useState<any[]>([]);
  const [catalogTotal, setCatalogTotal] = useState(0);
  const [catalogTotalAll, setCatalogTotalAll] = useState(0);
  const [catalogCategories, setCatalogCategories] = useState<string[]>([]);
  const [catalogPage, setCatalogPage] = useState(1);
  const [catalogTotalPages, setCatalogTotalPages] = useState(1);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState("ALL");
  const [catalogStockFilter, setCatalogStockFilter] = useState("ALL");
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(false);
  const [editingProduct, setEditingProduct] = useState<{
    id: string;
    name: string;
    price: string;
    stock: string;
    category: string;
  } | null>(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  const fetchCatalogProducts = async (
    page = catalogPage,
    search = catalogSearch,
    category = catalogCategoryFilter,
    stock = catalogStockFilter
  ) => {
    if (!isAdmin || !user) return;
    setIsLoadingCatalog(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "20");
      if (search.trim()) params.set("search", search.trim());
      if (category !== "ALL") params.set("category", category);
      if (stock !== "ALL") params.set("stock", stock);
      const res = await fetch(`/api/admin/products?${params.toString()}`);
      const data = await res.json();
      if (data.success && data.products) {
        setCatalogProducts(data.products);
        setCatalogTotal(data.total ?? data.products.length);
        setCatalogTotalAll(data.totalCatalog ?? data.total ?? data.products.length);
        if (data.categories) setCatalogCategories(data.categories);
        setCatalogPage(data.page || 1);
        setCatalogTotalPages(data.totalPages || 1);
      }
    } catch (e) {
      console.error("Failed to fetch catalog products:", e);
    } finally {
      setIsLoadingCatalog(false);
    }
  };

  useEffect(() => {
    if (activeTab === "catalog" && isAdmin && user) {
      fetchCatalogProducts(1, catalogSearch, catalogCategoryFilter, catalogStockFilter);
    }
  }, [activeTab]);

  const handleSaveProductEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsSavingProduct(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingProduct.id,
          name: editingProduct.name,
          price: Number(editingProduct.price),
          stock: Number(editingProduct.stock),
          category: editingProduct.category,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCatalogMsg(data.message || "Product updated!");
        setEditingProduct(null);
        fetchCatalogProducts(catalogPage, catalogSearch, catalogCategoryFilter, catalogStockFilter);
      } else {
        setCatalogMsg(data.message || "Failed to update product.");
      }
    } catch {
      setCatalogMsg("Network error updating product.");
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}" (${id}) from PostgreSQL?`)) return;
    try {
      const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setCatalogMsg(data.message || "Product deleted.");
        fetchCatalogProducts(catalogPage, catalogSearch, catalogCategoryFilter, catalogStockFilter);
      } else {
        setCatalogMsg(data.message || "Failed to delete product.");
      }
    } catch {
      setCatalogMsg("Network error deleting product.");
    }
  };

  const fetchTickets = async (
    page = ticketsPage,
    status = ticketStatusFilter,
    search = ticketSearchQuery
  ) => {
    if (!isAdmin || !user) return;
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "15");
      if (status !== "ALL") params.set("status", status);
      if (search.trim()) params.set("search", search.trim());

      const [contactRes, enquiriesRes] = await Promise.all([
        fetch(`/api/contact?${params.toString()}`),
        fetch("/api/admin/support-enquiries"),
      ]);
      const data = await contactRes.json();
      const enquiriesData = await enquiriesRes.json().catch(() => ({ success: false, enquiries: [] }));

      const mappedEnquiries: DBSupportTicket[] = Array.isArray(enquiriesData?.enquiries)
        ? enquiriesData.enquiries.map((enq: any) => ({
            id: enq.id,
            ticketCode: enq.ticket_id,
            ticketNumber: enq.ticket_id,
            userId: null,
            name: enq.name,
            email: enq.email,
            phone: enq.phone || "",
            orderId: enq.order_id || undefined,
            category: enq.category || "ORDER_SUPPORT",
            subject: enq.subject || enq.category || "Order Support",
            message: enq.message,
            status: enq.status || "OPEN",
            priority: "NORMAL",
            notificationStatus: "SENT",
            statusNotes: enq.admin_notes || "",
            createdAt: enq.created_at,
            updatedAt: enq.created_at,
          }))
        : [];

      const contactTickets: DBSupportTicket[] =
        data.success && Array.isArray(data.tickets) ? data.tickets : [];
      const merged = [...mappedEnquiries, ...contactTickets];
      const totalMerged =
        (data.total !== undefined ? data.total : contactTickets.length) +
        mappedEnquiries.length;

      setTickets(merged);
      setTicketsTotal(totalMerged);
      setTicketsPage(data.page || 1);
      setTicketsTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error("Failed to fetch tickets:", err);
    }
  };

  const handleUpdateTicketStatus = async () => {
    if (!selectedTicket || isUpdatingTicket) return;
    setIsUpdatingTicket(true);
    setTicketActionMsg("");

    try {
      const isEnquiry = selectedTicket.id.startsWith("ENQ-");
      const res = isEnquiry
        ? await fetch(`/api/admin/support-enquiries/${encodeURIComponent(selectedTicket.id)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              status: ticketStatusUpdate,
              admin_notes: ticketNotesUpdate,
            }),
          })
        : await fetch("/api/contact", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ticketId: selectedTicket.id,
              status: ticketStatusUpdate,
              priority: ticketPriorityUpdate,
              notes: ticketNotesUpdate,
            }),
          });
      const data = await res.json();
      if (data.success && (data.ticket || data.enquiry)) {
        if (data.ticket) {
          setSelectedTicket(data.ticket);
        } else if (data.enquiry) {
          setSelectedTicket({
            ...selectedTicket,
            status: data.enquiry.status,
          });
        }
        setTicketActionMsg("Ticket updated successfully!");
        await fetchTickets();
      } else {
        setTicketActionMsg(data.message || "Failed to update ticket.");
      }
    } catch (err) {
      setTicketActionMsg("Network error updating ticket.");
    } finally {
      setIsUpdatingTicket(false);
    }
  };

  const handleRetryTicketNotification = async (ticketId: string) => {
    if (isRetryingNotification) return;
    setIsRetryingNotification(true);
    setTicketActionMsg("");

    try {
      const res = await fetch("/api/contact/retry-notification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId }),
      });
      const data = await res.json();
      if (data.ticket) {
        setSelectedTicket(data.ticket);
      }
      if (data.success) {
        setTicketActionMsg("Notification dispatched successfully!");
      } else {
        setTicketActionMsg(`Notification status: ${data.notificationStatus || data.reason || "Preserved"}`);
      }
      await fetchTickets();
    } catch (err) {
      setTicketActionMsg("Error retrying notification.");
    } finally {
      setIsRetryingNotification(false);
    }
  };

  const fetchAdminData = async () => {
    if (!isAdmin || !user) return;
    setIsLoading(true);

    try {
      const [ordersRes, logsRes, usersRes] = await Promise.all([
        fetch("/api/admin/orders"),
        fetch("/api/admin/logs"),
        fetch("/api/admin/users"),
      ]);

      const ordersData = await ordersRes.json();
      const logsData = await logsRes.json();
      const usersData = await usersRes.json();

      if (ordersData.success && ordersData.orders) {
        setOrders(ordersData.orders);
      }
      if (logsData.success && logsData.logs) {
        setLogs(logsData.logs);
      }
      if (usersData.success && usersData.users) {
        setUsersList(usersData.users);
      } else if (logsData.usersList) {
        setUsersList(logsData.usersList);
      }
      await fetchTickets(1, "ALL", "");
    } catch (err) {
      console.error("Failed to fetch admin data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
    }
  }, [isAdmin, user]);

  const handleUpdateStatus = async (
    orderId: string,
    newStatus: DBOrder["status"],
    fulfillment?: { trackingNumber?: string; courierPartner?: string }
  ) => {
    if (!user) return;

    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          newStatus,
          ...fulfillment,
        }),
      });

      const data = await res.json();
      if (data.success) {
        fetchAdminData();
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleOpenDispatchModal = (order: DBOrder) => {
    setDispatchModalOrder(order);
    setCourierPartnerInput(order.courierPartner || "Delhivery Express");
    setTrackingNumberInput(order.trackingNumber || `DEL-${Math.floor(100000000 + Math.random() * 900000000)}`);
  };

  const handleConfirmDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchModalOrder) return;
    setIsSubmittingDispatch(true);

    try {
      await handleUpdateStatus(dispatchModalOrder.id, "DISPATCHED", {
        trackingNumber: trackingNumberInput.trim(),
        courierPartner: courierPartnerInput.trim(),
      });
      setDispatchModalOrder(null);
    } finally {
      setIsSubmittingDispatch(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdSKU || !newProdPrice) return;

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newProdName,
          sku: newProdSKU,
          price: Number(newProdPrice),
          category: "Electronics",
          stock: 100,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCatalogMsg(`Product "${newProdName}" (SKU: ${newProdSKU}) committed to store catalog successfully!`);
        setNewProdName("");
        setNewProdSKU("");
        setNewProdPrice("");
      } else {
        setCatalogMsg(`Error registering product: ${data.error || "Authorization required"}`);
      }
    } catch {
      setCatalogMsg("Network error saving product to database.");
    }
  };

  // SECURITY GUARD ACCESS DENIED SCREEN
  if (!isAdmin) {
    return (
      <div className="w-full bg-[#FFFFFF] min-h-[80vh] py-16 px-4 sm:px-6 flex items-center justify-center font-sans antialiased">
        <div className="mx-auto max-w-lg rounded-3xl border border-red-200 bg-white p-8 text-center space-y-6 shadow-[0_20px_50px_rgba(239,68,68,0.1)]">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-red-600 border border-red-200 text-3xl shadow-xs">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <span className="rounded-full bg-red-50 px-3 py-1 font-heading text-xs font-extrabold uppercase text-red-700 border border-red-200 inline-block">
              Restricted Administrative Access
            </span>
            <h1 className="text-2xl font-black font-heading text-[#171717]">Executive Authorization Required</h1>
            <p className="text-xs text-[#525252] leading-relaxed font-sans">
              Access to customer order logs, inventory records, and financial settlement data is restricted to authenticated Partsly administrators.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-3">
            <button
              onClick={() => openAuthModal("login")}
              className="w-full rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] py-3 text-xs font-heading font-extrabold text-white shadow-xs hover:opacity-95 transition-all cursor-pointer"
            >
              Sign In with Authorized Admin Account
            </button>
            <Link
              href="/"
              className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] py-3 text-xs font-heading font-bold text-[#171717] hover:bg-neutral-100 transition-all text-center"
            >
              Return to Hardware Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // SOLE ADMIN DASHBOARD
  const filteredOrders = orders.filter((o) => {
    let matchesStatus = statusFilter === "ALL" || o.status === statusFilter;
    if (statusFilter === "PLACED") {
      matchesStatus = o.status === "PLACED" || o.status === "PAID" || o.status === "COD_PENDING" || o.status === "VERIFIED";
    } else if (statusFilter === "PACKED") {
      matchesStatus = o.status === "PACKED" || o.status === "PACKING" || o.status === "PROCESSING";
    } else if (statusFilter === "SHIPPED") {
      matchesStatus = o.status === "SHIPPED" || o.status === "DISPATCHED";
    } else if (statusFilter === "CANCELLED") {
      matchesStatus = o.status === "CANCELLED" || o.status === "REFUNDED" || o.status === "REJECTED";
    }
    if (!matchesStatus) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      o.id.toLowerCase().includes(q) ||
      (o.customerName && o.customerName.toLowerCase().includes(q)) ||
      (o.email && o.email.toLowerCase().includes(q)) ||
      (o.utrNumber && o.utrNumber.toLowerCase().includes(q))
    );
  });

  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen py-10 px-4 sm:px-6 lg:px-8 font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <div className="max-w-[1360px] mx-auto space-y-8">
        {/* Admin Executive Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#FF6A00]/20 bg-gradient-to-r from-[#FFFDFB] via-[#FFF8F2] to-[#FFF0E4] p-6 sm:p-8 shadow-[0_8px_30px_rgba(255,106,0,0.06)]">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#FFF0E4] px-3 py-1 font-heading text-[11px] font-extrabold text-[#FF6A00] border border-[#FF6A00]/30 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Sole Administrator Desk
              </span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 font-heading text-[11px] font-extrabold text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Neon DB Live Sync
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#171717] tracking-tight">
              Master Logistics &amp; Financial Control
            </h1>
            <p className="text-xs text-[#525252] font-sans">
              Logged in as: <strong className="text-[#171717]">{user?.email}</strong> &bull; Complete administrative authority
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchAdminData}
              disabled={isLoading}
              className="rounded-2xl border border-[#171717]/10 bg-white px-4 py-2.5 text-xs font-heading font-bold text-[#171717] hover:border-[#FF6A00]/40 transition-all flex items-center gap-2 shadow-2xs cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 text-[#FF6A00] ${isLoading ? "animate-spin" : ""}`} />
              <span>{isLoading ? "Refreshing..." : "Sync Live DB"}</span>
            </button>
            <Link
              href="/catalog"
              className="rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] px-4 py-2.5 text-xs font-heading font-extrabold text-white shadow-xs hover:opacity-95 transition-all flex items-center gap-1.5"
            >
              <Store className="w-4 h-4" />
              <span>View Store</span>
            </Link>
          </div>
        </div>

        {/* Analytics Counter Grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-3xl border border-[#171717]/8 bg-white p-5 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
              <span>Total Orders</span>
              <Receipt className="w-4 h-4 text-[#FF6A00]" />
            </div>
            <div className="text-3xl font-heading font-extrabold text-[#171717] price-scannable">{orders.length}</div>
            <div className="text-[11px] text-[#737373] font-sans">All-time customer checkouts</div>
          </div>

          <div className="rounded-3xl border border-[#171717]/8 bg-white p-5 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
              <span>Pending UTR</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-3xl font-heading font-extrabold text-amber-600 price-scannable">
              {orders.filter((o) => o.status === "UTR_PENDING").length}
            </div>
            <div className="text-[11px] text-amber-700 font-sans">Requires bank account match</div>
          </div>

          <div className="rounded-3xl border border-[#171717]/8 bg-white p-5 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
              <span>Dispatched</span>
              <Truck className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-heading font-extrabold text-emerald-600 price-scannable">
              {orders.filter((o) => o.status === "VERIFIED" || o.status === "DISPATCHED" || o.status === "DELIVERED").length}
            </div>
            <div className="text-[11px] text-emerald-700 font-sans">Verified &amp; in distribution</div>
          </div>

          <div className="rounded-3xl border border-[#171717]/8 bg-white p-5 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
              <span>Security Events</span>
              <Shield className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-3xl font-heading font-extrabold text-[#171717] price-scannable">{logs.length}</div>
            <div className="text-[11px] text-[#737373] font-sans">Logged audit events</div>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="flex border-b border-[#171717]/8 gap-2 text-xs font-heading font-bold uppercase tracking-wider overflow-x-auto">
          <button
            onClick={() => setActiveTab("overview")}
            className={`pb-3.5 px-3 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === "overview"
                ? "border-[#FF6A00] text-[#FF6A00] font-extrabold"
                : "border-transparent text-[#737373] hover:text-[#171717]"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Overview</span>
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`pb-3.5 px-3 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === "orders"
                ? "border-[#FF6A00] text-[#FF6A00] font-extrabold"
                : "border-transparent text-[#737373] hover:text-[#171717]"
            }`}
          >
            <PackageOpen className="w-4 h-4" />
            <span>Orders &amp; UTR Approvals ({orders.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("catalog")}
            className={`pb-3.5 px-3 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === "catalog"
                ? "border-[#FF6A00] text-[#FF6A00] font-extrabold"
                : "border-transparent text-[#737373] hover:text-[#171717]"
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Hardware Component</span>
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`pb-3.5 px-3 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === "users"
                ? "border-[#FF6A00] text-[#FF6A00] font-extrabold"
                : "border-transparent text-[#737373] hover:text-[#171717]"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Registered Accounts ({usersList.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={`pb-3.5 px-3 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === "security"
                ? "border-[#FF6A00] text-[#FF6A00] font-extrabold"
                : "border-transparent text-[#737373] hover:text-[#171717]"
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Security Audit Trail ({logs.length})</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("tickets");
              fetchTickets(1, ticketStatusFilter, ticketSearchQuery);
            }}
            className={`pb-3.5 px-3 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === "tickets"
                ? "border-[#FF6A00] text-[#FF6A00] font-extrabold"
                : "border-transparent text-[#737373] hover:text-[#171717]"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Support Enquiries ({ticketsTotal})</span>
          </button>
        </div>

        {/* TAB 0: OVERVIEW & ANALYTICS */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {(() => {
                const paidOrders = orders.filter((o) => o.status !== "CANCELLED");
                const totalRev = paidOrders.reduce((sum, o) => sum + Number((o as any).grandTotal ?? o.subtotal ?? 0), 0);
                const avgOrder = paidOrders.length > 0 ? Math.round(totalRev / paidOrders.length) : 0;
                const pendingCount = orders.filter((o) => o.status === "PENDING_PAYMENT" || o.status === "PLACED" || o.status === "PROCESSING").length;
                const openTickets = tickets.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS").length;
                return (
                  <>
                    <div className="rounded-2xl border border-[#171717]/8 bg-white p-5">
                      <div className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#737373]">Gross Revenue</div>
                      <div className="mt-2 text-2xl font-heading font-extrabold text-[#171717]">₹{totalRev.toLocaleString("en-IN")}</div>
                      <div className="mt-1 text-xs text-[#525252]">{paidOrders.length} active orders</div>
                    </div>
                    <div className="rounded-2xl border border-[#171717]/8 bg-white p-5">
                      <div className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#737373]">Avg Order Value</div>
                      <div className="mt-2 text-2xl font-heading font-extrabold text-[#171717]">₹{avgOrder.toLocaleString("en-IN")}</div>
                      <div className="mt-1 text-xs text-[#525252]">Across non-cancelled orders</div>
                    </div>
                    <div className="rounded-2xl border border-[#171717]/8 bg-white p-5">
                      <div className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#737373]">Pending Fulfillment</div>
                      <div className="mt-2 text-2xl font-heading font-extrabold text-[#FF6A00]">{pendingCount}</div>
                      <div className="mt-1 text-xs text-[#525252]">Awaiting approval or dispatch</div>
                    </div>
                    <div className="rounded-2xl border border-[#171717]/8 bg-white p-5">
                      <div className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#737373]">Open Support</div>
                      <div className="mt-2 text-2xl font-heading font-extrabold text-[#171717]">{openTickets}</div>
                      <div className="mt-1 text-xs text-[#525252]">{ticketsTotal} total enquiries</div>
                    </div>
                  </>
                );
              })()}
            </div>

            <div className="rounded-3xl border border-[#171717]/8 bg-white p-6 space-y-4">
              <h3 className="text-sm font-heading font-extrabold text-[#171717] uppercase tracking-wider">Order Status Breakdown</h3>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                {(["PENDING_PAYMENT", "PLACED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"] as const).map((st) => {
                  const count = orders.filter((o) => o.status === st).length;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setStatusFilter(st);
                        setActiveTab("orders");
                      }}
                      className="rounded-2xl border border-[#171717]/8 bg-[#F8F9FA] hover:border-[#FF6A00]/40 p-4 text-left transition-all cursor-pointer"
                    >
                      <span className="block text-[10px] font-heading font-bold uppercase tracking-wider text-[#737373]">{st}</span>
                      <span className="block mt-1 text-xl font-heading font-extrabold text-[#171717]">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: ORDERS MANAGEMENT */}
        {activeTab === "orders" && (
          <div className="space-y-5">
            {/* Filter and Search Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#F8F9FA] p-3 rounded-2xl border border-[#171717]/8">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by Order ID, Customer Name, Email, or UTR..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#171717]/10 bg-white text-xs text-[#171717] focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/15 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs font-heading font-bold">
                {["ALL", "PLACED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-xl px-3 py-1.5 transition-all cursor-pointer ${
                      statusFilter === st
                        ? "bg-[#FF6A00] text-white shadow-xs font-extrabold"
                        : "border border-[#171717]/10 bg-white text-[#737373] hover:text-[#171717]"
                    }`}
                  >
                    {st === "ALL" ? "All Orders" : st.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {filteredOrders.length === 0 ? (
                <div className="py-16 text-center rounded-3xl border border-[#171717]/8 bg-white p-8 space-y-3">
                  <Inbox className="w-10 h-10 text-[#94A3B8] mx-auto" />
                  <p className="text-xs font-heading font-bold text-[#737373]">
                    No customer orders found matching your filter criteria.
                  </p>
                </div>
              ) : (
                filteredOrders.map((ord) => {
                  const isUtrPending = ord.status === "UTR_PENDING";
                  const isVerified = ord.status === "VERIFIED";
                  const isProcessing = ord.status === "PROCESSING";
                  const isDispatched = ord.status === "DISPATCHED";
                  const isDelivered = ord.status === "DELIVERED";

                  return (
                    <div
                      key={ord.id}
                      className="rounded-3xl border border-[#171717]/8 bg-white p-6 space-y-5 shadow-2xs hover:border-[#FF6A00]/20 transition-all"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#171717]/8 pb-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-mono font-bold text-sm text-[#171717] bg-[#F8F9FA] px-2.5 py-1 rounded-lg border border-[#171717]/8">
                            {ord.id}
                          </span>
                          <span className="text-xs font-heading font-bold text-[#171717]">
                            {ord.customerName || "Customer"}
                          </span>
                          <span className="text-xs text-[#737373]">({ord.email})</span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`rounded-full px-3 py-1 font-heading text-xs font-bold border flex items-center gap-1.5 ${
                              isVerified
                                ? "bg-teal-50 text-teal-800 border-teal-200"
                                : isProcessing
                                ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                                : isDispatched
                                ? "bg-blue-50 text-blue-800 border-blue-200"
                                : isDelivered
                                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                : "bg-amber-50 text-amber-800 border-amber-200"
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            <span>{ord.status}</span>
                          </span>
                          <span className="font-heading font-extrabold text-base text-[#171717] price-scannable">
                            ₹{ord.grandTotal.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs font-sans">
                        <div className="space-y-2 bg-[#F8F9FA] p-4 rounded-2xl border border-[#171717]/6">
                          <p className="font-heading font-bold text-[#171717]">Delivery Details:</p>
                          <p className="text-[#525252]">{ord.address}</p>
                          <p className="text-[#737373] text-[11px]">
                            Contact: <strong className="text-[#171717]">{ord.email}</strong>
                          </p>
                          <div className="pt-1 flex flex-wrap items-center gap-2">
                            <div>
                              <span className="font-heading font-bold text-[#171717] block mb-0.5">UPI Reference (UTR):</span>
                              <span className="font-mono text-xs font-bold text-[#FF6A00] bg-white px-2.5 py-1 rounded border border-[#FF6A00]/25 inline-block">
                                {ord.utrNumber || "NOT PROVIDED YET"}
                              </span>
                            </div>
                            {ord.trackingNumber && (
                              <div>
                                <span className="font-heading font-bold text-[#171717] block mb-0.5">Courier AWB:</span>
                                <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-200 inline-flex items-center gap-1">
                                  <span>{ord.courierPartner || "Courier"}:</span>
                                  <strong>{ord.trackingNumber}</strong>
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2 bg-[#F8F9FA] p-4 rounded-2xl border border-[#171717]/6">
                          <p className="font-heading font-bold text-[#171717]">Ordered Components ({ord.items.length}):</p>
                          <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                            {ord.items.map((it: any, idx) => (
                              <div key={idx} className="space-y-1 py-1 border-b border-[#171717]/5 last:border-b-0">
                                <div className="flex justify-between items-center text-xs">
                                  <span className="font-medium text-[#171717]">{it.name} &times; {it.quantity}</span>
                                  <span className="font-mono font-bold text-[#525252]">₹{it.price * it.quantity}</span>
                                </div>
                                {it.uploadFileId && (
                                  <div className="flex items-center gap-2 pt-0.5">
                                    <a
                                      href={`/api/admin/uploads/${it.uploadFileId}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-heading font-extrabold text-[#FF6A00] bg-[#FFF0E4] hover:bg-[#FFE2CE] border border-[#FF6A00]/30 transition-colors"
                                      title={it.uploadFileName || "Download Customer Archive"}
                                    >
                                      <Download className="w-3 h-3" />
                                      <span>Download Customer Archive ({it.uploadFileName || "File"})</span>
                                    </a>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Warehouse Fulfillment & Status Controls */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#171717]/8 pt-4 text-xs font-heading">
                        <div className="flex items-center gap-2">
                          <span className="text-[#737373] font-bold">Fulfillment:</span>
                          <button
                            onClick={() => setSelectedInvoiceOrder(ord)}
                            className="rounded-xl border border-[#171717]/10 bg-white px-3 py-1.5 font-bold text-[#171717] hover:border-[#FF6A00] transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                          >
                            <Receipt className="w-3.5 h-3.5 text-[#FF6A00]" />
                            <span>Print Invoice &amp; Slip</span>
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          {/* Live Inventory Stock Status Badge */}
                          {ord.inventoryStatus === "COMMITTED" ? (
                            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              <span>Stock: Deducted</span>
                            </span>
                          ) : ord.inventoryStatus === "RESTOCKED" ? (
                            <span className="text-[10px] font-bold text-neutral-700 bg-neutral-100 border border-neutral-300 px-2.5 py-1 rounded-full flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
                              <span>Stock: Restocked</span>
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                              <span>Stock: Unconfirmed</span>
                            </span>
                          )}

                          {/* Quick Order Status Dropdown Selector */}
                          <div className="flex items-center gap-1.5 bg-[#F8F9FA] px-2.5 py-1 rounded-xl border border-[#171717]/10">
                            <span className="text-[11px] text-[#737373] font-bold">Status:</span>
                            <select
                              value={
                                ord.status === "DISPATCHED" || ord.status === "SHIPPED" ? "SHIPPED" :
                                ord.status === "PACKING" || ord.status === "PROCESSING" || ord.status === "PACKED" ? "PACKED" :
                                ord.status === "PAID" || ord.status === "COD_PENDING" || ord.status === "VERIFIED" || ord.status === "PLACED" ? "PLACED" :
                                ord.status === "DELIVERED" ? "DELIVERED" :
                                ord.status === "CANCELLED" || ord.status === "REFUNDED" || ord.status === "REJECTED" ? "CANCELLED" :
                                ord.status
                              }
                              onChange={(e) => {
                                const val = e.target.value as DBOrder["status"];
                                if (val === "SHIPPED" || val === "DISPATCHED") {
                                  handleOpenDispatchModal(ord);
                                } else {
                                  handleUpdateStatus(ord.id, val);
                                }
                              }}
                              className="bg-white border border-[#171717]/10 text-xs font-bold text-[#171717] rounded-lg px-2 py-1 focus:outline-none focus:border-[#FF6A00] cursor-pointer"
                            >
                              <option value="PLACED">Placed</option>
                              <option value="PACKED">Packed</option>
                              <option value="SHIPPED">Shipped</option>
                              <option value="DELIVERED">Delivered</option>
                              <option value="CANCELLED">Cancelled</option>
                            </select>
                          </div>

                          {/* Action Buttons */}
                          {(ord.status === "PLACED" || ord.status === "PAID" || ord.status === "COD_PENDING" || ord.status === "VERIFIED") && (
                            <button
                              onClick={() => handleUpdateStatus(ord.id, "PACKED")}
                              className="rounded-xl bg-indigo-600 px-3 py-1.5 font-bold text-white hover:bg-indigo-700 transition-all shadow-2xs flex items-center gap-1 cursor-pointer text-xs"
                            >
                              <Package className="w-3.5 h-3.5" />
                              <span>Mark Packed</span>
                            </button>
                          )}

                          {(ord.status === "PACKED" || ord.status === "PACKING" || ord.status === "PROCESSING") && (
                            <button
                              onClick={() => handleOpenDispatchModal(ord)}
                              className="rounded-xl bg-[#FF6A00] px-3.5 py-1.5 font-bold text-white hover:opacity-90 transition-all shadow-2xs flex items-center gap-1 cursor-pointer text-xs"
                            >
                              <Truck className="w-3.5 h-3.5" />
                              <span>Ship with AWB</span>
                            </button>
                          )}

                          {(ord.status === "SHIPPED" || ord.status === "DISPATCHED") && (
                            <>
                              <button
                                onClick={() => handleOpenDispatchModal(ord)}
                                className="rounded-xl border border-blue-300 bg-blue-50 px-3 py-1.5 font-bold text-blue-700 hover:bg-blue-100 transition-all shadow-2xs flex items-center gap-1 cursor-pointer text-xs"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                                <span>Edit AWB</span>
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(ord.id, "DELIVERED")}
                                className="rounded-xl bg-emerald-600 px-3.5 py-1.5 font-bold text-white hover:bg-emerald-700 transition-all shadow-2xs flex items-center gap-1 cursor-pointer text-xs"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Mark Delivered</span>
                              </button>
                            </>
                          )}

                          {ord.status !== "CANCELLED" && ord.status !== "DELIVERED" && ord.status !== "REFUNDED" && (
                            <button
                              onClick={() => handleUpdateStatus(ord.id, "CANCELLED")}
                              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 font-bold text-rose-700 hover:bg-rose-100 transition-all flex items-center gap-1 cursor-pointer text-xs"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Cancel</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 2: CATALOG MANAGER */}
        {activeTab === "catalog" && (
          <>
          <div className="max-w-2xl rounded-3xl border border-[#171717]/8 bg-white p-7 sm:p-8 space-y-6 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-heading font-extrabold text-[#171717]">Add New Component to Store</h2>
                <p className="text-xs text-[#525252] mt-1 font-sans">
                  Expand the verified hardware catalog or sync all {catalogTotalAll > 0 ? catalogTotalAll.toLocaleString("en-IN") : "catalog"} SKUs to Neon PostgreSQL.
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  setCatalogMsg("Syncing catalog SKUs to PostgreSQL...");
                  try {
                    const res = await fetch("/api/admin/products", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ action: "sync_catalog" }),
                    });
                    const data = await res.json();
                    setCatalogMsg(data.message || (data.success ? "Catalog synced!" : "Sync failed."));
                  } catch {
                    setCatalogMsg("Network error while syncing catalog.");
                  }
                }}
                className="px-4 py-2.5 rounded-2xl bg-[#171717] hover:bg-[#FF6A00] text-white font-heading text-xs font-bold transition-colors shrink-0 cursor-pointer"
              >
                Sync SKUs to Postgres
              </button>
            </div>

            {catalogMsg && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs font-bold text-emerald-800 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>{catalogMsg}</span>
              </div>
            )}

            <form onSubmit={handleAddProduct} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block mb-1.5 font-heading font-bold text-[#171717]">Component Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Raspberry Pi Pico 2 W"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-3 text-xs text-[#171717] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1.5 font-heading font-bold text-[#171717]">SKU / Part Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. RPI-PICO2W"
                    value={newProdSKU}
                    onChange={(e) => setNewProdSKU(e.target.value)}
                    className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-3 text-xs text-[#171717] font-mono focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block mb-1.5 font-heading font-bold text-[#171717]">Unit Price (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 599"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-3 text-xs text-[#171717] font-mono focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1.5 font-heading font-bold text-[#171717]">Department</label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value)}
                    className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-3 text-xs text-[#171717] font-semibold focus:border-[#FF6A00] focus:outline-none"
                  >
                    <option value="Development Boards">Development Boards</option>
                    <option value="Sensors">Sensors</option>
                    <option value="Microcontrollers">Microcontrollers</option>
                    <option value="Motors">Motors &amp; Drivers</option>
                    <option value="Displays">Displays</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1.5 font-heading font-bold text-[#171717]">Starting Stock</label>
                  <input
                    type="number"
                    required
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(e.target.value)}
                    className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-3 text-xs text-[#171717] font-mono focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] py-3.5 text-xs font-heading font-extrabold text-white shadow-xs hover:opacity-95 transition-all cursor-pointer mt-2"
              >
                + Commit Product to Store Catalog
              </button>
            </form>
          </div>

          {/* Live Inventory & Product Manager */}
          <div className="mt-6 rounded-3xl border border-[#171717]/8 bg-white p-6 sm:p-8 space-y-5 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-heading font-extrabold text-[#171717]">Inventory &amp; Product Manager</h2>
                <p className="text-xs text-[#525252] mt-1 font-sans">
                  Showing {catalogProducts.length} of {catalogTotal.toLocaleString("en-IN")} matching SKUs ({catalogTotalAll.toLocaleString("en-IN")} total).
                </p>
              </div>
              <button
                type="button"
                onClick={() => fetchCatalogProducts(catalogPage, catalogSearch, catalogCategoryFilter, catalogStockFilter)}
                className="px-3.5 py-2 rounded-xl border border-[#171717]/10 bg-[#F8F9FA] hover:bg-white text-xs font-heading font-bold text-[#171717] flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingCatalog ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="text"
                  placeholder="Search by product name, SKU, or ID..."
                  value={catalogSearch}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCatalogSearch(val);
                    fetchCatalogProducts(1, val, catalogCategoryFilter, catalogStockFilter);
                  }}
                  className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] pl-10 pr-3.5 py-2.5 text-xs text-[#171717] focus:border-[#FF6A00] focus:bg-white focus:outline-none"
                />
              </div>
              <select
                value={catalogCategoryFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setCatalogCategoryFilter(val);
                  fetchCatalogProducts(1, catalogSearch, val, catalogStockFilter);
                }}
                className="rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3 py-2.5 text-xs text-[#171717] focus:border-[#FF6A00] focus:outline-none"
              >
                <option value="ALL">All Categories</option>
                {catalogCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <select
                value={catalogStockFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setCatalogStockFilter(val);
                  fetchCatalogProducts(1, catalogSearch, catalogCategoryFilter, val);
                }}
                className="rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3 py-2.5 text-xs text-[#171717] focus:border-[#FF6A00] focus:outline-none"
              >
                <option value="ALL">All Stock</option>
                <option value="IN">In Stock (&gt;5)</option>
                <option value="LOW">Low Stock (1–5)</option>
                <option value="OUT">Out of Stock (0)</option>
              </select>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#171717]/8">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F8F9FA] border-b border-[#171717]/8 text-[10px] font-heading font-bold uppercase tracking-wider text-[#737373]">
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#171717]/6">
                  {catalogProducts.map((prod) => (
                    <tr key={prod.id} className="hover:bg-[#F8F9FA]/60">
                      <td className="py-3 px-4">
                        <div className="font-heading font-bold text-[#171717] line-clamp-1">{prod.name}</div>
                        <div className="text-[11px] font-mono text-[#737373]">{prod.sku || prod.id}</div>
                      </td>
                      <td className="py-3 px-4 text-[#525252] whitespace-nowrap">{prod.category}</td>
                      <td className="py-3 px-4 font-mono font-bold text-[#171717] whitespace-nowrap">₹{Number(prod.price || 0).toLocaleString("en-IN")}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            (prod.inStockCount ?? 0) <= 0
                              ? "bg-red-50 text-red-700"
                              : (prod.inStockCount ?? 0) <= 5
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {prod.inStockCount ?? 0} units
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProduct({
                                id: prod.id,
                                name: prod.name,
                                price: String(prod.price ?? 0),
                                stock: String(prod.inStockCount ?? 0),
                                category: prod.category || "Development Boards",
                              })
                            }
                            className="p-1.5 rounded-lg border border-[#171717]/10 hover:border-[#FF6A00] text-[#525252] hover:text-[#FF6A00] cursor-pointer"
                            title="Edit price & stock"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(prod.id, prod.name)}
                            className="p-1.5 rounded-lg border border-[#171717]/10 hover:border-red-500 text-[#525252] hover:text-red-600 cursor-pointer"
                            title="Delete product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {catalogProducts.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#737373]">
                        {isLoadingCatalog ? "Loading catalog..." : "No products match your filter."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {catalogTotalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs">
                <span className="text-[#737373]">
                  Page {catalogPage} of {catalogTotalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={catalogPage <= 1}
                    onClick={() => fetchCatalogProducts(catalogPage - 1, catalogSearch, catalogCategoryFilter, catalogStockFilter)}
                    className="px-3 py-1.5 rounded-xl border border-[#171717]/10 disabled:opacity-40 hover:bg-[#F8F9FA] cursor-pointer flex items-center gap-1"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={catalogPage >= catalogTotalPages}
                    onClick={() => fetchCatalogProducts(catalogPage + 1, catalogSearch, catalogCategoryFilter, catalogStockFilter)}
                    className="px-3 py-1.5 rounded-xl border border-[#171717]/10 disabled:opacity-40 hover:bg-[#F8F9FA] cursor-pointer flex items-center gap-1"
                  >
                    Next <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {editingProduct && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <div className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-heading font-extrabold text-[#171717]">Edit Product</h3>
                  <button type="button" onClick={() => setEditingProduct(null)} className="p-1 text-[#737373] hover:text-[#171717] cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <form onSubmit={handleSaveProductEdit} className="space-y-3 text-xs">
                  <div>
                    <label className="block mb-1 font-heading font-bold text-[#171717]">Name</label>
                    <input
                      type="text"
                      required
                      value={editingProduct.name}
                      onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                      className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3 py-2.5 text-xs text-[#171717]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 font-heading font-bold text-[#171717]">Price (₹)</label>
                      <input
                        type="number"
                        required
                        value={editingProduct.price}
                        onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                        className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3 py-2.5 text-xs text-[#171717] font-mono"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-heading font-bold text-[#171717]">Stock</label>
                      <input
                        type="number"
                        required
                        value={editingProduct.stock}
                        onChange={(e) => setEditingProduct({ ...editingProduct, stock: e.target.value })}
                        className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3 py-2.5 text-xs text-[#171717] font-mono"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="px-4 py-2 rounded-xl border border-[#171717]/10 text-[#525252] font-heading font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingProduct}
                      className="px-4 py-2 rounded-xl bg-[#FF6A00] text-white font-heading font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{isSavingProduct ? "Saving..." : "Save Changes"}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
          </>
        )}

        {/* TAB 3: USERS LIST */}
        {activeTab === "users" && (
          <div className="rounded-3xl border border-[#171717]/8 bg-white p-7 sm:p-8 space-y-5 shadow-2xs">
            <div>
              <h2 className="text-xl font-heading font-extrabold text-[#171717]">Registered Maker Accounts</h2>
              <p className="text-xs text-[#525252] mt-1 font-sans">
                Engineers, students, and lab purchasers authenticated on the Partsly network.
              </p>
            </div>

            <div className="divide-y divide-[#171717]/8">
              {usersList.map((u, i) => (
                <div
                  key={i}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs font-sans"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center font-bold font-heading">
                      {u.name ? u.name[0].toUpperCase() : "U"}
                    </div>
                    <div>
                      <span className="font-heading font-bold text-[#171717] block">{u.name}</span>
                      <span className="text-[#737373] text-[11px]">{u.email}</span>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 font-heading text-[10px] font-bold uppercase tracking-wider ${
                      u.role === "admin"
                        ? "bg-[#FFF0E4] text-[#FF6A00] border border-[#FF6A00]/30 font-extrabold"
                        : "bg-[#F8F9FA] text-[#737373] border border-[#171717]/10"
                    }`}
                  >
                    {u.role === "admin" ? (
                      <span className="flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Sole Administrator</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        <span>Maker</span>
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SECURITY LOGS */}
        {activeTab === "security" && (
          <div className="rounded-3xl border border-[#171717]/8 bg-white p-7 sm:p-8 space-y-5 shadow-2xs">
            <div>
              <h2 className="text-xl font-heading font-extrabold text-[#171717]">Security Audit Log Stream</h2>
              <p className="text-xs text-[#525252] mt-1 font-sans">
                Real-time cryptographic authentication events and API access trail.
              </p>
            </div>

            <div className="space-y-2 font-mono text-xs max-h-96 overflow-y-auto pr-1">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className={`rounded-2xl border p-3.5 flex flex-wrap justify-between items-center gap-2 ${
                    log.severity === "CRITICAL"
                      ? "bg-red-50 border-red-200 text-red-800"
                      : log.severity === "HIGH"
                      ? "bg-amber-50 border-amber-200 text-amber-800"
                      : "bg-[#F8F9FA] border-[#171717]/8 text-[#525252]"
                  }`}
                >
                  <div>
                    <span className="font-bold text-[#171717]">[{log.eventType}]</span>
                    <span className="ml-2 text-[#737373]">{log.email}</span>
                    <p className="text-[11px] mt-0.5 font-sans">{log.details}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-[#737373]">{new Date(log.timestamp).toLocaleTimeString()}</div>
                    <span className="font-bold text-[10px] uppercase">{log.severity}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: SUPPORT TICKETS & ENQUIRIES */}
        {activeTab === "tickets" && (
          <div className="space-y-5">
            {/* Filter and Search Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-[#171717]/8 shadow-2xs">
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-heading font-bold">
                <span className="text-[#737373] mr-2">Filter:</span>
                {(["ALL", "OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => {
                      setTicketStatusFilter(status);
                      fetchTickets(1, status, ticketSearchQuery);
                    }}
                    className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                      ticketStatusFilter === status
                        ? "bg-[#171717] text-white"
                        : "bg-[#F8F9FA] text-[#737373] hover:text-[#171717] hover:bg-neutral-100"
                    }`}
                  >
                    {status.replace("_", " ")}
                  </button>
                ))}
              </div>

              {/* Search Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  fetchTickets(1, ticketStatusFilter, ticketSearchQuery);
                }}
                className="flex items-center gap-2"
              >
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={ticketSearchQuery}
                    onChange={(e) => setTicketSearchQuery(e.target.value)}
                    placeholder="Search Code or Email..."
                    className="pl-8 pr-3 py-1.5 rounded-xl border border-[#171717]/10 bg-[#F8F9FA] text-xs font-sans text-[#171717] focus:border-[#FF6A00] focus:outline-none w-48 sm:w-64"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-[#FF6A00] text-white text-xs font-heading font-bold hover:bg-[#E05C00] transition-colors cursor-pointer"
                >
                  Search
                </button>
                {ticketSearchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setTicketSearchQuery("");
                      fetchTickets(1, ticketStatusFilter, "");
                    }}
                    className="px-2.5 py-1.5 rounded-xl border border-[#171717]/10 text-xs text-[#737373] hover:text-[#171717] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </form>
            </div>

            {/* Tickets Table */}
            <div className="rounded-3xl border border-[#171717]/8 bg-white overflow-hidden shadow-2xs">
              <div className="p-5 border-b border-[#171717]/8 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-heading font-extrabold text-[#171717]">Customer Enquiries Desk</h2>
                  <p className="text-xs text-[#737373] font-sans mt-0.5">
                    Showing {tickets.length} of {ticketsTotal} inquiries (Page {ticketsPage} of {ticketsTotalPages})
                  </p>
                </div>
                <button
                  onClick={() => fetchTickets(ticketsPage, ticketStatusFilter, ticketSearchQuery)}
                  className="p-2 rounded-xl border border-[#171717]/10 text-[#737373] hover:text-[#171717] hover:bg-[#F8F9FA] transition-colors cursor-pointer"
                  title="Refresh tickets"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {tickets.length === 0 ? (
                <div className="p-12 text-center text-xs text-[#737373] space-y-2">
                  <Inbox className="w-8 h-8 text-[#FF6A00] mx-auto opacity-40" />
                  <p className="font-heading font-bold text-sm text-[#171717]">No Support Enquiries Found</p>
                  <p>No customer support inquiries match the current filter or search criteria.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-sans">
                    <thead className="bg-[#FAF9F6] border-b border-[#171717]/8 text-[#737373] font-heading font-bold uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-3 px-4">Ticket Code</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Category / Order</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Priority</th>
                        <th className="py-3 px-4">Notification</th>
                        <th className="py-3 px-4">Created</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#171717]/6">
                      {tickets.map((t) => (
                        <tr key={t.id} className="hover:bg-[#FAF9F6]/60 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-[#171717]">
                            {t.ticketCode}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-[#171717]">{t.name || "Customer"}</div>
                            <div className="font-mono text-[11px] text-[#737373]">{t.email}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-medium text-[#171717]">{t.category}</span>
                            {t.orderId && (
                              <div className="font-mono text-[10px] text-[#FF6A00]">{t.orderId}</div>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-heading font-bold uppercase ${
                                t.status === "OPEN"
                                  ? "bg-amber-100 text-amber-800"
                                  : t.status === "IN_PROGRESS"
                                  ? "bg-blue-100 text-blue-800"
                                  : t.status === "RESOLVED"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-neutral-100 text-neutral-700"
                              }`}
                            >
                              {(t.status || "OPEN").replace("_", " ")}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-heading font-bold uppercase ${
                                t.priority === "URGENT" || t.priority === "HIGH"
                                  ? "bg-red-100 text-red-800"
                                  : t.priority === "LOW"
                                  ? "bg-neutral-100 text-neutral-600"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {t.priority}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-heading font-bold uppercase ${
                                t.notificationStatus === "SENT"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : t.notificationStatus === "FAILED"
                                  ? "bg-red-100 text-red-800"
                                  : t.notificationStatus === "NOT_CONFIGURED"
                                  ? "bg-slate-100 text-slate-700"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                              title={t.notificationError || undefined}
                            >
                              {(t.notificationStatus || "PENDING").replace("_", " ")}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-[#737373] text-[11px] whitespace-nowrap">
                            {new Date(t.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => {
                                setSelectedTicket(t);
                                setTicketStatusUpdate(t.status);
                                setTicketPriorityUpdate(t.priority);
                                setTicketNotesUpdate(t.statusNotes || "");
                                setTicketActionMsg("");
                              }}
                              className="px-3 py-1 rounded-xl bg-[#FAF7F2] border border-[#E5E0D8] hover:bg-[#FFF0E4] hover:border-[#FF6A00]/30 text-[#171717] font-heading font-bold text-[11px] transition-colors cursor-pointer"
                            >
                              Manage &rarr;
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination Controls */}
              {ticketsTotalPages > 1 && (
                <div className="p-4 border-t border-[#171717]/8 flex items-center justify-between text-xs font-sans">
                  <button
                    disabled={ticketsPage <= 1}
                    onClick={() => fetchTickets(ticketsPage - 1, ticketStatusFilter, ticketSearchQuery)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#171717]/10 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#F8F9FA] cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>
                  <span className="text-[#737373]">
                    Page <strong>{ticketsPage}</strong> of <strong>{ticketsTotalPages}</strong>
                  </span>
                  <button
                    disabled={ticketsPage >= ticketsTotalPages}
                    onClick={() => fetchTickets(ticketsPage + 1, ticketStatusFilter, ticketSearchQuery)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#171717]/10 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#F8F9FA] cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            WAREHOUSE DISPATCH & AWB GENERATION MODAL
           ========================================================================= */}
        {dispatchModalOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="relative w-full max-w-lg rounded-3xl border border-[#171717]/10 bg-white p-7 sm:p-8 shadow-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-[#171717]/8 pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-heading font-extrabold text-[#171717] text-base">
                      Warehouse Order Dispatch
                    </h3>
                    <p className="text-xs text-[#737373]">
                      Assign AWB tracking number for Order {dispatchModalOrder.id}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setDispatchModalOrder(null)}
                  className="rounded-xl border border-neutral-200 p-2 text-neutral-500 hover:text-black hover:border-black text-xs font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Order Quick Context */}
              <div className="bg-[#F8F9FA] p-4 rounded-2xl border border-[#171717]/6 text-xs space-y-1.5 font-sans">
                <div className="flex justify-between">
                  <span className="text-[#737373]">Customer:</span>
                  <strong className="text-[#171717]">{dispatchModalOrder.customerName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#737373]">Email:</span>
                  <span className="font-mono text-[#525252]">{dispatchModalOrder.email}</span>
                </div>
                <div>
                  <span className="text-[#737373] block mb-0.5">Shipping Address:</span>
                  <span className="text-[#171717] font-medium block">{dispatchModalOrder.address}</span>
                </div>
              </div>

              {/* Dispatch Form */}
              <form onSubmit={handleConfirmDispatch} className="space-y-4 text-xs font-sans">
                <div>
                  <label className="block mb-1.5 font-heading font-bold text-[#171717]">
                    Select Logistics / Courier Partner
                  </label>
                  <select
                    value={courierPartnerInput}
                    onChange={(e) => setCourierPartnerInput(e.target.value)}
                    className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-3 text-xs text-[#171717] focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/15 focus:outline-none"
                  >
                    <option value="Delhivery Express">Delhivery Express (Air &amp; Surface)</option>
                    <option value="Blue Dart Air">Blue Dart Air Express</option>
                    <option value="DTDC Express">DTDC Priority Express</option>
                    <option value="India Post Speed Post">India Post (Speed Post)</option>
                    <option value="Shadowfax">Shadowfax Hyperlocal / Express</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-heading font-bold text-[#171717]">
                      AWB / Courier Tracking Number
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const prefix = courierPartnerInput.includes("Blue") ? "BD" : "DEL";
                        setTrackingNumberInput(`${prefix}-${Math.floor(100000000 + Math.random() * 900000000)}`);
                      }}
                      className="text-[11px] font-heading font-bold text-[#FF6A00] hover:underline cursor-pointer"
                    >
                      Auto-Generate AWB
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={trackingNumberInput}
                    onChange={(e) => setTrackingNumberInput(e.target.value)}
                    placeholder="e.g. DEL-819283921 or 1409281729381"
                    className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-3 text-xs font-mono font-bold text-[#171717] focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none uppercase"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#171717]/8">
                  <button
                    type="button"
                    onClick={() => setDispatchModalOrder(null)}
                    className="rounded-2xl border border-[#171717]/10 px-5 py-2.5 font-heading text-xs font-bold text-[#737373] hover:text-[#171717] transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingDispatch}
                    className="rounded-2xl bg-[#FF6A00] px-6 py-2.5 font-heading text-xs font-extrabold text-white hover:opacity-90 transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Truck className="w-4 h-4" />
                    <span>{isSubmittingDispatch ? "Dispatching..." : "Confirm & Dispatch"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =========================================================================
            TICKET DETAIL & STATUS UPDATE MODAL
           ========================================================================= */}
        {selectedTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="relative w-full max-w-xl rounded-3xl border border-[#171717]/10 bg-white p-6 sm:p-8 shadow-2xl space-y-5 animate-in fade-in duration-150">
              <div className="flex items-center justify-between border-b border-[#171717]/8 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-heading font-extrabold text-[#171717] text-base">
                      {selectedTicket.ticketCode}
                    </h3>
                    <p className="text-xs text-[#737373]">
                      Submitted by {selectedTicket.name || "Customer"} ({selectedTicket.email})
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedTicket(null);
                    setTicketActionMsg("");
                  }}
                  className="rounded-xl border border-neutral-200 p-2 text-neutral-500 hover:text-black hover:border-black text-xs font-bold cursor-pointer"
                >
                  &times;
                </button>
              </div>

              {ticketActionMsg && (
                <div className="p-3 rounded-xl bg-[#FFF0E4] border border-[#FF6A00]/30 text-xs text-[#FF6A00] font-heading font-bold">
                  {ticketActionMsg}
                </div>
              )}

              {/* Ticket Metadata Overview */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-sans bg-[#F8F9FA] p-3.5 rounded-2xl border border-[#171717]/6">
                <div>
                  <span className="text-[#737373] block text-[10px] uppercase font-heading font-bold">Category</span>
                  <span className="font-semibold text-[#171717]">{selectedTicket.category}</span>
                </div>
                <div>
                  <span className="text-[#737373] block text-[10px] uppercase font-heading font-bold">Order ID</span>
                  <span className="font-mono text-[#171717]">{selectedTicket.orderId || "N/A"}</span>
                </div>
                <div>
                  <span className="text-[#737373] block text-[10px] uppercase font-heading font-bold">Current Status</span>
                  <span className="font-semibold text-[#171717]">{selectedTicket.status}</span>
                </div>
                <div>
                  <span className="text-[#737373] block text-[10px] uppercase font-heading font-bold">Notification</span>
                  <span className="font-semibold text-[#171717]">{selectedTicket.notificationStatus}</span>
                </div>
              </div>

              {/* Customer Inquiry Message */}
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold text-[#171717] block">
                  Customer Inquiry Message
                </label>
                <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#171717]/8 text-xs font-sans text-[#171717] leading-relaxed whitespace-pre-wrap max-h-40 overflow-y-auto">
                  {selectedTicket.message}
                </div>
              </div>

              {/* Notification Telemetry */}
              <div className="p-3 rounded-2xl bg-[#F8F9FA] border border-[#171717]/6 text-[11px] font-sans flex items-center justify-between">
                <div>
                  <span className="text-[#737373]">Notification Attempts: </span>
                  <strong className="text-[#171717]">{selectedTicket.notificationAttempts || 0}</strong>
                  {selectedTicket.notificationError && (
                    <span className="text-amber-700 block text-[10px] mt-0.5">{selectedTicket.notificationError}</span>
                  )}
                </div>
                <button
                  type="button"
                  disabled={isRetryingNotification}
                  onClick={() => handleRetryTicketNotification(selectedTicket.id)}
                  className="px-3 py-1.5 rounded-xl border border-[#171717]/10 bg-white hover:bg-neutral-50 text-xs font-heading font-bold text-[#171717] transition-all cursor-pointer disabled:opacity-50"
                >
                  {isRetryingNotification ? "Retrying..." : "Retry Notification"}
                </button>
              </div>

              {/* Update Controls */}
              <div className="space-y-3 pt-2 border-t border-[#171717]/8">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-heading font-bold text-[#171717] block mb-1">
                      Update Status
                    </label>
                    <select
                      value={ticketStatusUpdate}
                      onChange={(e) => setTicketStatusUpdate(e.target.value as any)}
                      className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3 py-2 text-xs font-sans text-[#171717] focus:border-[#FF6A00] focus:outline-none"
                    >
                      <option value="OPEN">OPEN (Awaiting Review)</option>
                      <option value="IN_PROGRESS">IN PROGRESS (Assigned)</option>
                      <option value="RESOLVED">RESOLVED (Completed)</option>
                      <option value="CLOSED">CLOSED (Archived)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-heading font-bold text-[#171717] block mb-1">
                      Update Priority
                    </label>
                    <select
                      value={ticketPriorityUpdate}
                      onChange={(e) => setTicketPriorityUpdate(e.target.value as any)}
                      className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3 py-2 text-xs font-sans text-[#171717] focus:border-[#FF6A00] focus:outline-none"
                    >
                      <option value="LOW">LOW</option>
                      <option value="NORMAL">NORMAL</option>
                      <option value="HIGH">HIGH</option>
                      <option value="URGENT">URGENT</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-heading font-bold text-[#171717] block mb-1">
                    Internal Engineering / Admin Notes
                  </label>
                  <textarea
                    rows={2}
                    value={ticketNotesUpdate}
                    onChange={(e) => setTicketNotesUpdate(e.target.value)}
                    placeholder="Add triage notes or resolution details..."
                    className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] p-3 text-xs font-sans text-[#171717] focus:border-[#FF6A00] focus:outline-none"
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#171717]/8">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTicket(null);
                    setTicketActionMsg("");
                  }}
                  className="rounded-2xl border border-[#171717]/10 px-5 py-2.5 font-heading text-xs font-bold text-[#737373] hover:text-[#171717] transition-all cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={isUpdatingTicket}
                  onClick={handleUpdateTicketStatus}
                  className="rounded-2xl bg-[#FF6A00] px-6 py-2.5 font-heading text-xs font-extrabold text-white hover:opacity-90 transition-all shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isUpdatingTicket ? "Updating..." : "Commit Status Update"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* GST Tax Invoice & Packing Slip Modal */}
        <GSTInvoiceModal
          order={selectedInvoiceOrder}
          onClose={() => setSelectedInvoiceOrder(null)}
        />
      </div>
    </div>
  );
}