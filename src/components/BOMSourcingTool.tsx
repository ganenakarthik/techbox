"use client";

import React, { useState } from "react";
import { useCart } from "@/context/CartContext";

interface BOMItem {
  id: string;
  partNumber: string;
  description: string;
  quantity: number;
  targetPrice: number;
  inStock?: boolean;
}

export const BOMSourcingTool: React.FC = () => {
  const { addToCart } = useCart();
  const [bomList, setBomList] = useState<BOMItem[]>([
    {
      id: "bom-1",
      partNumber: "ESP32-WROOM-32D",
      description: "Espressif Wi-Fi + BLE Microcontroller Module (Tape & Reel)",
      quantity: 50,
      targetPrice: 220,
      inStock: true,
    },
    {
      id: "bom-2",
      partNumber: "AMS1117-3.3V",
      description: "3.3V 1A LDO Voltage Regulator (SOT-223 Package)",
      quantity: 100,
      targetPrice: 12,
      inStock: true,
    },
    {
      id: "bom-3",
      partNumber: "0805 10uF 16V Ceramic Cap",
      description: "SMD 0805 Capacitor Multi-Layer Ceramic Reel Lot",
      quantity: 500,
      targetPrice: 1.5,
      inStock: true,
    },
  ]);

  const [newPart, setNewPart] = useState({ partNumber: "", description: "", quantity: 10, targetPrice: 0 });
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [addedAll, setAddedAll] = useState(false);

  const handleAddPart = () => {
    if (!newPart.partNumber) return;
    setBomList([
      ...bomList,
      {
        id: `bom-${Date.now()}`,
        partNumber: newPart.partNumber,
        description: newPart.description || "Custom Electronic Component",
        quantity: newPart.quantity,
        targetPrice: newPart.targetPrice,
        inStock: true,
      },
    ]);
    setNewPart({ partNumber: "", description: "", quantity: 10, targetPrice: 0 });
  };

  const handleRemovePart = (id: string) => {
    setBomList(bomList.filter((item) => item.id !== id));
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setCsvFile(file);
      setTimeout(() => {
        setBomList([
          ...bomList,
          {
            id: `bom-imported-1`,
            partNumber: "STM32F401RCT6",
            description: "ARM Cortex-M4 84MHz 256KB Flash LQFP-64",
            quantity: 25,
            targetPrice: 310,
            inStock: true,
          },
          {
            id: `bom-imported-2`,
            partNumber: "TPS62160DGST",
            description: "Step-Down Converter 17V 1A 10-VSSOP",
            quantity: 50,
            targetPrice: 145,
            inStock: false,
          },
        ]);
      }, 500);
    }
  };

  const totalEstimatedCost = bomList.reduce((acc, item) => acc + item.quantity * item.targetPrice, 0);

  const handleSubmitRFQ = () => {
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  const handleAddAllToCart = () => {
    bomList.forEach((item) => {
      addToCart({
        id: item.id,
        name: `${item.partNumber} (${item.description})`,
        price: item.targetPrice || 50,
        specs: `BOM Sourced Line Item • Qty: ${item.quantity}`,
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBsUrpGYkwglWYMfXJ4IrG1dLRMJeKQE8Z-erH_WXemLnGfWlAlr8lqKsH96Y_uAbASr5NitfUXH0rcFf5amWPIwy5j_FWXowZ3XamOLod4Ht0HuCjctAoLIjKXhjGaSLEXtkSeONLx0tcFN-iQohs4fteBDPAk56rjLVOuWpZYvc4My9rWFqgwryreM0ACPZXymNCu4phSz6X6jFcYou3EmBaWUFwrgUF4exqjxf7o86kdhXPuGJdq",
      });
    });
    setAddedAll(true);
    setTimeout(() => setAddedAll(false), 3000);
  };

  return (
    <div className="rounded-3xl border border-[#171717]/8 bg-white p-6 sm:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.03)] font-sans">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-6 border-b border-[#171717]/8 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF6A00]/25 bg-[#FFF0E4] px-3.5 py-1 text-xs font-heading font-extrabold uppercase tracking-wider text-[#FF6A00]">
            <span className="material-symbols-outlined text-sm">assignment</span>
            <span>Strategic Component Procurement</span>
          </div>
          <h2 className="mt-2 text-2xl font-heading font-extrabold tracking-tight text-[#171717]">
            BOM (Bill of Materials) Sourcing &amp; RFQ Engine
          </h2>
          <p className="mt-1 text-xs text-[#525252] max-w-xl font-sans">
            Upload your BOM spreadsheet or specify component part numbers for bulk procurement and factory-direct volume pricing.
          </p>
        </div>

        {/* Organized Summary Card */}
        <div className="rounded-2xl border border-[#FF6A00]/25 bg-gradient-to-br from-[#FFFDFB] to-[#FFF4EC] p-5 text-right shadow-xs min-w-[240px] space-y-1">
          <div className="text-[11px] font-heading uppercase tracking-wider text-[#737373] font-bold">Target Total Budget</div>
          <div className="text-3xl font-heading font-extrabold text-[#FF6A00] price-scannable">
            ₹{totalEstimatedCost.toLocaleString("en-IN")}
          </div>
          <div className="text-[10px] text-[#737373] flex items-center justify-end gap-1.5 pt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>{bomList.length} Line Items &bull; 100% Genuine Lot Trace</span>
          </div>
        </div>
      </div>

      {/* CSV Import Strip */}
      <div className="mb-8 rounded-3xl border-2 border-dashed border-[#FF6A00]/30 bg-[#FFFDFB] p-6 text-center hover:bg-[#FFF8F2] transition-colors">
        <label className="cursor-pointer block">
          <input type="file" accept=".csv,.xlsx,.xls" onChange={handleCsvUpload} className="hidden" />
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center mb-3 border border-[#FF6A00]/25 shadow-xs">
            <span className="material-symbols-outlined text-2xl">table_chart</span>
          </div>
          <div className="text-xs font-heading font-bold text-[#171717]">
            {csvFile ? `Import Complete: ${csvFile.name}` : "Upload BOM Spreadsheet (.CSV or .XLSX)"}
          </div>
          <div className="mt-1 text-[11px] text-[#737373]">
            Accepts standard columns: MPN / Part Number, Quantity, Description, Target Price
          </div>
        </label>
      </div>

      {/* Manual Add Line Item Form */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-4">
        <input
          type="text"
          placeholder="MPN (e.g. ESP32-WROOM-32D)"
          value={newPart.partNumber}
          onChange={(e) => setNewPart({ ...newPart, partNumber: e.target.value })}
          className="rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-3 text-xs font-mono font-semibold text-[#171717] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all"
        />
        <input
          type="text"
          placeholder="Short Description / Package"
          value={newPart.description}
          onChange={(e) => setNewPart({ ...newPart, description: e.target.value })}
          className="rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-3 text-xs text-[#171717] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all"
        />
        <input
          type="number"
          min={1}
          placeholder="Quantity"
          value={newPart.quantity}
          onChange={(e) => setNewPart({ ...newPart, quantity: parseInt(e.target.value) || 1 })}
          className="rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-3 text-xs font-mono font-semibold text-[#171717] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all"
        />
        <button
          onClick={handleAddPart}
          className="btn-electric-sweep rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] px-4 py-3 text-xs font-heading font-extrabold text-white shadow-xs transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
        >
          <span className="material-symbols-outlined text-base">add</span>
          <span>Add Line Item</span>
        </button>
      </div>

      {/* BOM Table */}
      <div className="overflow-x-auto rounded-3xl border border-[#171717]/8">
        <table className="w-full text-left text-xs font-sans">
          <thead className="bg-[#F8F9FA] text-[11px] font-heading font-bold uppercase tracking-wider text-[#737373] border-b border-[#171717]/8">
            <tr>
              <th className="px-5 py-4">Part Number (MPN)</th>
              <th className="px-5 py-4">Description</th>
              <th className="px-5 py-4 text-center">Availability</th>
              <th className="px-5 py-4 text-center">Quantity</th>
              <th className="px-5 py-4 text-right">Target (₹)</th>
              <th className="px-5 py-4 text-right">Subtotal (₹)</th>
              <th className="px-5 py-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#171717]/8 bg-white">
            {bomList.map((item) => (
              <tr key={item.id} className="hover:bg-[#FFFDFB] transition-colors">
                <td className="px-5 py-4 font-heading font-bold text-[#171717]">{item.partNumber}</td>
                <td className="px-5 py-4 text-xs text-[#525252]">{item.description}</td>
                <td className="px-5 py-4 text-center">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-heading font-bold ${
                    item.inStock !== false ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-amber-50 text-amber-800 border border-amber-200"
                  }`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    <span>{item.inStock !== false ? "In Partsly Stock" : "Sourcing (24h)"}</span>
                  </span>
                </td>
                <td className="px-5 py-4 text-center font-mono font-bold text-[#171717]">{item.quantity}</td>
                <td className="px-5 py-4 text-right font-mono text-[#525252]">₹{item.targetPrice}</td>
                <td className="px-5 py-4 text-right font-heading font-extrabold text-[#FF6A00] price-scannable">
                  ₹{(item.quantity * item.targetPrice).toLocaleString("en-IN")}
                </td>
                <td className="px-5 py-4 text-center">
                  <button
                    onClick={() => handleRemovePart(item.id)}
                    className="p-1 text-[#94A3B8] hover:text-red-600 transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <span className="material-symbols-outlined text-base">delete</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Action Footer */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#171717]/8">
        <div className="text-xs text-[#525252] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Automated RFQ response within 2 hours &bull; Volume tier pricing applied</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleAddAllToCart}
            className="rounded-2xl border border-[#171717]/15 bg-white px-5 py-3 text-xs font-heading font-bold text-[#171717] hover:border-[#FF6A00]/40 transition-all flex items-center gap-2 shadow-2xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-base text-[#FF6A00]">add_shopping_cart</span>
            <span>{addedAll ? "✓ Added All Items to Cart" : "Add In-Stock Items to Cart"}</span>
          </button>
          <button
            onClick={handleSubmitRFQ}
            className="btn-electric-sweep rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] px-6 py-3.5 text-xs font-heading font-extrabold text-white shadow-[0_4px_20px_rgba(255,106,0,0.3)] transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-base">send</span>
            <span>{submitted ? "✓ RFQ Transmitted to Sourcing Team!" : "Submit BOM RFQ to Sourcing Desk"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};