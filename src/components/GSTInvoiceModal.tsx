"use client";

import React from "react";
import { DBOrder } from "@/lib/neon";
import { Receipt, Printer } from "lucide-react";
import { PartslyLogoMark } from "@/components/ui/PartslyLogo";

interface GSTInvoiceModalProps {
  order: DBOrder | null;
  onClose: () => void;
}

export function GSTInvoiceModal({ order, onClose }: GSTInvoiceModalProps) {
  if (!order) return null;

  const invoiceNo = `INV-2026-${order.id.replace("ORD-", "")}`;
  const invoiceDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const subtotal = order.subtotal || Math.round(order.grandTotal / 1.18);
  const gstAmount = order.gstAmount || Math.round(subtotal * 0.18);
  const cgstAmount = Math.round(gstAmount / 2);
  const sgstAmount = gstAmount - cgstAmount;
  const shippingFee = order.shippingFee || 0;
  const grandTotal = order.grandTotal;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="relative w-full max-w-3xl rounded-3xl border border-[var(--line)] bg-white text-neutral-900 p-8 shadow-2xl space-y-6 my-8 print:border-none print:shadow-none print:m-0 print:p-4">
        {/* Modal Controls (Hidden in Print) */}
        <div className="flex items-center justify-between border-b pb-4 print:hidden">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-[#FF6A00]" />
            <span className="text-sm font-bold text-neutral-800">
              Tax Invoice Preview • {invoiceNo}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="rounded-xl bg-[#FF6A00] px-4 py-2 text-xs font-bold text-white hover:opacity-90 shadow flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-xl border border-neutral-300 p-2 text-neutral-600 hover:text-black hover:border-black text-xs font-bold"
            >
              ✕
            </button>
          </div>
        </div>

        {/* GST Tax Invoice Document Body */}
        <div className="space-y-6 text-xs text-neutral-800 font-sans print:text-black">
          {/* Top Header */}
          <div className="flex justify-between items-start border-b border-neutral-300 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <PartslyLogoMark className="w-6 h-6 shrink-0" />
                <span className="text-2xl font-black tracking-tight text-neutral-950">
                  partsly<span className="text-[#ff4b17]">.in</span>
                </span>
                <span className="rounded bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-600">
                  ORDER RECEIPT
                </span>
              </div>
              <p className="font-semibold text-neutral-800 mt-1">PARTSLY TECHNOLOGIES</p>
              <p className="text-neutral-500 text-[11px]">Contracting Seller: Partsly Technologies &bull; Hyderabad, Telangana, India</p>
              <p className="text-neutral-600 text-[11px] font-mono mt-0.5">
                <strong>Commercial Order Receipt</strong> • <strong>State Code:</strong> 36 (Telangana)
              </p>
            </div>

            <div className="text-right space-y-1 font-mono text-[11px]">
              <div>
                <span className="text-neutral-500">Invoice No:</span>{" "}
                <strong className="text-neutral-900">{invoiceNo}</strong>
              </div>
              <div>
                <span className="text-neutral-500">Date:</span>{" "}
                <strong className="text-neutral-900">{invoiceDate}</strong>
              </div>
              <div>
                <span className="text-neutral-500">Order ID:</span>{" "}
                <strong className="text-neutral-900">{order.id}</strong>
              </div>
              <div>
                <span className="text-neutral-500">Payment Ref (UTR):</span>{" "}
                <strong className="text-neutral-900">{order.utrNumber}</strong>
              </div>
              <div>
                <span className="text-neutral-500">Reverse Charge:</span>{" "}
                <strong className="text-neutral-900">No</strong>
              </div>
            </div>
          </div>

          {/* Bill To & Ship To Information */}
          <div className="grid grid-cols-2 gap-4 border-b border-neutral-300 pb-4">
            <div>
              <p className="font-bold text-neutral-500 uppercase text-[10px] tracking-wider mb-1">
                Billed To (Customer Details):
              </p>
              <p className="font-bold text-neutral-900 text-sm">{order.customerName}</p>
              <p className="text-neutral-600 text-[11px]">{order.address}</p>
              <p className="text-neutral-600 text-[11px] font-mono">Email: {order.email}</p>
            </div>
            <div>
              <p className="font-bold text-neutral-500 uppercase text-[10px] tracking-wider mb-1">
                Dispatch / Fulfillment Desk:
              </p>
              <p className="font-bold text-neutral-900 text-sm">Partsly Technologies Desk</p>
              <p className="text-neutral-600 text-[11px]">Same-Day Verified Express Dispatch</p>
              <p className="text-emerald-600 font-bold text-[11px]">
                Status: {order.status} (Verified)
              </p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b-2 border-neutral-300 bg-neutral-50 text-[10px] uppercase font-bold text-neutral-600">
                  <th className="py-2 px-2">#</th>
                  <th className="py-2 px-2">Item Description</th>
                  <th className="py-2 px-2 text-center font-mono">HSN Code</th>
                  <th className="py-2 px-2 text-center">Qty</th>
                  <th className="py-2 px-2 text-right">Unit Price</th>
                  <th className="py-2 px-2 text-right">Taxable (₹)</th>
                  <th className="py-2 px-2 text-right">CGST (9%)</th>
                  <th className="py-2 px-2 text-right">SGST (9%)</th>
                  <th className="py-2 px-2 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {order.items.map((item, idx) => {
                  const itemTaxable = item.price * item.quantity;
                  const itemCgst = Math.round(itemTaxable * 0.09);
                  const itemSgst = Math.round(itemTaxable * 0.09);
                  const itemTotal = itemTaxable + itemCgst + itemSgst;

                  // HSN Code mapping for Indian Customs & GST
                  let hsn = "85423100"; // Microcontrollers / ICs
                  if (item.name.toLowerCase().includes("motor")) hsn = "85011019";
                  else if (item.name.toLowerCase().includes("sensor")) hsn = "85414000";
                  else if (item.name.toLowerCase().includes("pcb")) hsn = "85340000";
                  else if (item.name.toLowerCase().includes("3d")) hsn = "39169090";

                  return (
                    <tr key={item.id} className="text-[11px]">
                      <td className="py-2 px-2 text-neutral-500">{idx + 1}</td>
                      <td className="py-2 px-2 font-medium text-neutral-900">{item.name}</td>
                      <td className="py-2 px-2 text-center font-mono text-neutral-600">{hsn}</td>
                      <td className="py-2 px-2 text-center font-bold">{item.quantity}</td>
                      <td className="py-2 px-2 text-right font-mono">₹{item.price}</td>
                      <td className="py-2 px-2 text-right font-mono">₹{itemTaxable}</td>
                      <td className="py-2 px-2 text-right font-mono text-neutral-600">₹{itemCgst}</td>
                      <td className="py-2 px-2 text-right font-mono text-neutral-600">₹{itemSgst}</td>
                      <td className="py-2 px-2 text-right font-mono font-bold">₹{itemTotal}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pricing Summary */}
          <div className="flex justify-between items-start border-t-2 border-neutral-300 pt-4">
            <div className="max-w-xs space-y-1">
              <p className="font-bold text-neutral-700 uppercase text-[10px]">Payment Summary:</p>
              <p className="text-[11px] text-neutral-600">
                Mode: <strong className="text-neutral-900">{order.paymentMethod || "Online Gateway (Razorpay)"}</strong>
              </p>
              <p className="text-[11px] text-neutral-600 font-mono">
                Payment Ref: <strong className="text-neutral-900">{order.paymentId || order.utrNumber || "VERIFIED"}</strong>
              </p>
              <p className="text-[10px] text-neutral-500 italic mt-2">
                This is a computer generated tax invoice in accordance with Section 31 of the CGST Act, 2017.
              </p>
            </div>

            <div className="w-64 space-y-1.5 text-[11px]">
              <div className="flex justify-between text-neutral-600">
                <span>Total Taxable Value:</span>
                <span className="font-mono font-bold text-neutral-900">₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>CGST (9%):</span>
                <span className="font-mono text-neutral-900">₹{cgstAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>SGST (9%):</span>
                <span className="font-mono text-neutral-900">₹{sgstAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Express Courier / Campus Delivery:</span>
                <span className="font-mono text-neutral-900">
                  {shippingFee === 0 ? "FREE (₹0.00)" : `₹${shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between border-t-2 border-neutral-900 pt-2 text-sm font-black text-neutral-950">
                <span>Grand Total (INR):</span>
                <span className="font-mono text-base text-[#ff4b17]">₹{grandTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Signatory Footer */}
          <div className="border-t border-neutral-200 pt-6 flex justify-between items-end">
            <div className="text-[10px] text-neutral-500 space-y-0.5">
              <p>For Customer Support: karthik@partsly.in</p>
              <p>Subject to Hyderabad Jurisdiction only.</p>
            </div>

            <div className="text-center space-y-1">
              <div className="border-b border-neutral-400 w-44 pb-1">
                <span className="font-serif italic text-sm text-neutral-700">Ganena Karthik</span>
              </div>
              <p className="text-[10px] font-bold text-neutral-600 uppercase">
                Authorized Signatory
              </p>
              <p className="text-[9px] text-neutral-400">Partsly Technologies</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
