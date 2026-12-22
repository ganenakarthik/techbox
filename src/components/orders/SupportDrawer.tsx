"use client";

import React, { useState } from "react";
import {
  X,
  Truck,
  PackageX,
  Receipt,
  Ban,
  CheckCircle2,
  Ticket,
  Headphones,
} from "lucide-react";

export interface SupportTicketItem {
  id: string;
  category: string;
  orderId: string;
  message: string;
  status: string;
  createdAt: string;
}

const ISSUE_CATEGORIES = [
  {
    id: "Track or Delayed Order",
    title: "Track or Delayed Order",
    subtitle: "Delivery status / AWB help",
    icon: Truck,
  },
  {
    id: "Damaged or Wrong Component",
    title: "Damaged or Wrong Component",
    subtitle: "Hardware QC / replacement",
    icon: PackageX,
  },
  {
    id: "GST Invoice & Payment",
    title: "GST Invoice & Payment",
    subtitle: "Billing or download issue",
    icon: Receipt,
  },
  {
    id: "Cancel or Modify Order",
    title: "Cancel or Modify Order",
    subtitle: "Before dispatch",
    icon: Ban,
  },
] as const;

interface SupportDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  orderIds?: string[];
  defaultName?: string;
  defaultEmail?: string;
  defaultPhone?: string;
}

export const SupportDrawer: React.FC<SupportDrawerProps> = ({
  isOpen,
  onClose,
  orderIds = [],
  defaultName = "",
  defaultEmail = "",
  defaultPhone = "",
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(
    ISSUE_CATEGORIES[0].id
  );
  const [name, setName] = useState<string>(defaultName);
  const [email, setEmail] = useState<string>(defaultEmail);
  const [phone, setPhone] = useState<string>(defaultPhone);
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [manualOrderId, setManualOrderId] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [submittedTicket, setSubmittedTicket] =
    useState<SupportTicketItem | null>(null);
  const [showMyTickets, setShowMyTickets] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const resolvedName = (name || defaultName || "").trim();
    const resolvedEmail = (email || defaultEmail || "").trim();
    if (!resolvedName || !resolvedEmail || !message.trim()) {
      setSubmitError("Please enter your name, email, and issue description.");
      return;
    }

    const resolvedOrderId =
      orderIds.length > 0 && selectedOrderId !== "MANUAL"
        ? selectedOrderId
        : manualOrderId.trim();

    setSubmitting(true);
    try {
      const res = await fetch("/api/support-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: resolvedName,
          email: resolvedEmail,
          phone: (phone || defaultPhone || "").trim() || null,
          order_id: resolvedOrderId || null,
          category: selectedCategory,
          subject: selectedCategory,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setSubmitError(data.message || "Could not submit your support ticket.");
        return;
      }

      const newTicket: SupportTicketItem = {
        id: data.ticket_id ? `#${data.ticket_id}` : `#SUP-${Math.floor(1000 + Math.random() * 9000)}`,
        category: selectedCategory,
        orderId: resolvedOrderId || "General Inquiry",
        message: message.trim(),
        status: "Open • Under Review",
        createdAt: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      };

      setTickets((prev) => [newTicket, ...prev]);
      setSubmittedTicket(newTicket);
      setMessage("");
      setShowMyTickets(false);
    } catch {
      setSubmitError("Network error while submitting support ticket.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmittedTicket(null);
    setShowMyTickets(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
      onClick={handleResetAndClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Partsly Support Desk"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-white shadow-xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-6 py-5 border-b border-neutral-200 bg-white shrink-0">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200 text-orange-600 flex items-center justify-center shrink-0 mt-0.5">
              <Headphones className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-heading font-extrabold text-neutral-900">
                Partsly Support Desk
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Get help with orders, delivery, or invoices.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close support drawer"
            className="w-8 h-8 rounded-lg hover:bg-neutral-100 text-neutral-500 hover:text-neutral-900 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {showMyTickets ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-heading font-bold text-neutral-900">
                  My Tickets ({tickets.length})
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setShowMyTickets(false);
                    setSubmittedTicket(null);
                  }}
                  className="text-xs font-semibold text-orange-600 hover:underline cursor-pointer"
                >
                  New Ticket
                </button>
              </div>

              {tickets.length === 0 ? (
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-6 text-center text-xs text-neutral-500">
                  No support tickets raised yet in this session.
                </div>
              ) : (
                <div className="space-y-3">
                  {tickets.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-neutral-900">
                          {t.id}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-[10px] font-semibold">
                          {t.status}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-neutral-800">
                        {t.category}
                      </div>
                      <div className="text-[11px] font-mono text-neutral-500">
                        Order: {t.orderId} &bull; {t.createdAt}
                      </div>
                      <p className="text-xs text-neutral-600 leading-relaxed">
                        {t.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : submittedTicket ? (
            <div className="py-8 flex flex-col items-center text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-heading font-extrabold text-neutral-900">
                  Support Ticket Raised
                </h3>
                <p className="text-xs text-neutral-500">
                  Our support team will review your request shortly.
                </p>
              </div>

              <div className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-left space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-500">Ticket ID</span>
                  <span className="font-mono text-sm font-bold text-neutral-900">
                    {submittedTicket.id}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-500">Status</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-[11px] font-semibold">
                    {submittedTicket.status}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-500">Category</span>
                  <span className="text-xs font-semibold text-neutral-800">
                    {submittedTicket.category}
                  </span>
                </div>
              </div>

              <div className="w-full flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMyTickets(true)}
                  className="w-full h-10 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-800 text-xs font-heading font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Ticket className="w-3.5 h-3.5" />
                  <span>View My Tickets</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="w-full h-10 rounded-xl bg-[#FF6A00] hover:bg-[#E65F00] text-white text-xs font-heading font-extrabold transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Quick Issue Categories */}
              <div className="space-y-2">
                <label className="block text-xs font-heading font-bold text-neutral-800">
                  What do you need help with?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ISSUE_CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const active = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex flex-col gap-1.5 ${
                          active
                            ? "border-orange-500 bg-orange-50/70"
                            : "border-neutral-200 bg-white hover:border-neutral-300"
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 ${
                            active ? "text-orange-600" : "text-neutral-500"
                          }`}
                        />
                        <div className="text-xs font-heading font-bold text-neutral-900 leading-tight">
                          {cat.title}
                        </div>
                        <div className="text-[10.5px] text-neutral-500 leading-snug">
                          {cat.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Contact Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="block text-xs font-heading font-bold text-neutral-800">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name || defaultName}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs text-neutral-800 focus:outline-none focus:border-orange-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-heading font-bold text-neutral-800">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email || defaultEmail}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs text-neutral-800 focus:outline-none focus:border-orange-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-heading font-bold text-neutral-800">
                  Phone <span className="font-normal text-neutral-400">(optional)</span>
                </label>
                <input
                  type="tel"
                  value={phone || defaultPhone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs text-neutral-800 focus:outline-none focus:border-orange-400"
                />
              </div>

              {/* Order Reference Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-heading font-bold text-neutral-800">
                  Order Reference{" "}
                  <span className="font-normal text-neutral-400">(optional)</span>
                </label>
                {orderIds.length > 0 ? (
                  <>
                    <select
                      value={selectedOrderId}
                      onChange={(e) => setSelectedOrderId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 bg-white text-xs text-neutral-800 font-mono focus:outline-none focus:border-orange-400"
                    >
                      <option value="">Select an Order ID...</option>
                      {orderIds.map((id) => (
                        <option key={id} value={id}>
                          {id}
                        </option>
                      ))}
                      <option value="MANUAL">Enter another Order ID</option>
                    </select>
                    {selectedOrderId === "MANUAL" && (
                      <input
                        type="text"
                        value={manualOrderId}
                        onChange={(e) => setManualOrderId(e.target.value)}
                        placeholder="ORD-..."
                        className="w-full mt-2 px-3 py-2.5 rounded-xl border border-neutral-200 bg-white text-xs text-neutral-800 font-mono focus:outline-none focus:border-orange-400"
                      />
                    )}
                  </>
                ) : (
                  <input
                    type="text"
                    value={manualOrderId}
                    onChange={(e) => setManualOrderId(e.target.value)}
                    placeholder="ORD-..."
                    className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 bg-white text-xs text-neutral-800 font-mono focus:outline-none focus:border-orange-400"
                  />
                )}
              </div>

              {/* Message / Issue Description */}
              <div className="space-y-1.5">
                <label className="block text-xs font-heading font-bold text-neutral-800">
                  Describe Your Issue
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about your order, delivery status, component, or invoice..."
                  className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 bg-white text-xs text-neutral-800 focus:outline-none focus:border-orange-400 resize-none"
                />
              </div>

              {submitError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 font-medium">
                  {submitError}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-xl bg-[#FF6A00] hover:bg-[#E65F00] disabled:opacity-60 text-white text-xs font-heading font-extrabold transition-colors cursor-pointer"
              >
                {submitting ? "Submitting..." : "Raise Support Ticket"}
              </button>

              {tickets.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowMyTickets(true)}
                  className="w-full text-center text-xs font-semibold text-neutral-600 hover:text-orange-600 cursor-pointer"
                >
                  View My Tickets ({tickets.length})
                </button>
              )}
            </form>
          )}
        </div>
      </aside>
    </div>
  );
};
