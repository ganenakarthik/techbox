"use client";

import React, { useState } from "react";
import { DBOrder } from "@/lib/neon";

interface CancelOrderModalProps {
  order: DBOrder;
  onClose: () => void;
  onSuccess: (orderId: string) => void;
}

const CANCELLATION_REASONS = [
  "Ordered by mistake",
  "Need to change shipping address or phone number",
  "Found another component or prototyping kit",
  "Need to modify items or quantities",
  "Delivery timeline not suitable for my project",
  "Other reason",
];

export const CancelOrderModal: React.FC<CancelOrderModalProps> = ({
  order,
  onClose,
  onSuccess,
}) => {
  const [selectedReason, setSelectedReason] = useState(CANCELLATION_REASONS[0]);
  const [customNotes, setCustomNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    const fullReason =
      selectedReason === "Other reason" && customNotes.trim()
        ? `Other: ${customNotes.trim()}`
        : selectedReason;

    try {
      const res = await fetch(`/api/orders/${order.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: fullReason }),
      });

      const data = await res.json();
      if (data.success) {
        onSuccess(order.id);
        onClose();
      } else {
        setErrorMessage(data.message || "Failed to cancel order.");
      }
    } catch {
      setErrorMessage("Network error connecting to Partsly backend.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-neutral-200">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-600 flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-2xl">cancel</span>
            </div>
            <div>
              <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#111827]">
                Cancel Order {order.id}
              </h3>
              <p className="text-xs text-[#6B7280]">
                Total: ₹{Number(order.grandTotal).toLocaleString("en-IN")} &bull;{" "}
                {order.items?.length || 0} items
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        {/* Warning Callout */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs font-['Inter'] text-amber-900 space-y-1">
          <div className="flex items-center gap-1.5 font-bold">
            <span className="material-symbols-outlined text-base text-amber-700">info</span>
            <span>Cancellation Policy</span>
          </div>
          <p className="text-[11px] leading-relaxed text-amber-800">
            Orders can be cancelled before warehouse dispatch. Once cancelled, your items will be
            returned to stock and any verified payment will be routed for prompt reconciliation.
          </p>
        </div>

        {errorMessage && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
            {errorMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-['Space_Grotesk'] font-bold text-[#111827]">
              Reason for Cancellation
            </label>
            <select
              value={selectedReason}
              onChange={(e) => setSelectedReason(e.target.value)}
              className="w-full text-xs rounded-xl border border-neutral-300 p-3 bg-white text-[#111827] focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/10"
            >
              {CANCELLATION_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {selectedReason === "Other reason" && (
            <div className="space-y-1.5">
              <label className="block text-xs font-['Space_Grotesk'] font-bold text-[#111827]">
                Additional Details (Optional)
              </label>
              <textarea
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="Let us know how we can improve..."
                rows={3}
                className="w-full text-xs rounded-xl border border-neutral-300 p-3 bg-white text-[#111827] focus:outline-none focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/10"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl border border-neutral-300 text-xs font-['Space_Grotesk'] font-bold text-neutral-700 hover:bg-neutral-50 transition-colors cursor-pointer"
            >
              Keep Order
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-['Space_Grotesk'] font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Cancelling...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">cancel</span>
                  <span>Confirm Cancellation</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
