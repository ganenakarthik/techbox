"use client";

import React, { useState } from "react";
import { calculatePCBQuotePrice } from "@/lib/manufacturingCalculations";

interface PCBQuoteCalculatorProps {
  onAddToCart?: (item: {
    id: string;
    name: string;
    price: number;
    specs: string;
    image: string;
  }) => void;
}

const SOLDER_MASKS = [
  { name: "Green", color: "#16a34a" },
  { name: "Black", color: "#171717" },
  { name: "Blue", color: "#2563eb" },
  { name: "Red", color: "#dc2626" },
  { name: "White", color: "#e5e7eb" },
  { name: "Yellow", color: "#eab308" },
];

export const PCBQuoteCalculator: React.FC<PCBQuoteCalculatorProps> = ({ onAddToCart }) => {
  const [layers, setLayers] = useState<number>(2);
  const [width, setWidth] = useState<number>(100);
  const [height, setHeight] = useState<number>(100);
  const [quantity, setQuantity] = useState<number>(5);
  const [thickness, setThickness] = useState<string>("1.6mm");
  const [solderMask, setSolderMask] = useState<string>("Green");
  const [surfaceFinish, setSurfaceFinish] = useState<string>("HASL Lead-Free");
  const [gerberFile, setGerberFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isAdded, setIsAdded] = useState(false);

  // Centralized price calculation engine
  const estimatedPrice = calculatePCBQuotePrice({
    layers,
    widthMm: width,
    heightMm: height,
    quantity,
    surfaceFinish,
  });

  const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB limit
  const ALLOWED_EXTENSIONS = [".zip", ".rar", ".tar", ".gerber", ".gbr"];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const ext = "." + file.name.split(".").pop()?.toLowerCase();
      
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        setUploadError(`Invalid file type (${ext}). Please upload Gerber archive (.zip, .rar, .tar, .gerber).`);
        e.target.value = "";
        return;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        setUploadError(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Maximum allowed size is 25MB.`);
        e.target.value = "";
        return;
      }

      setGerberFile(file);
    }
  };

  const handleAddToCart = () => {
    if (onAddToCart) {
      onAddToCart({
        id: `pcb-custom-${Date.now()}`,
        name: `Custom ${layers}-Layer PCB (${width}x${height}mm, ${quantity}pcs)`,
        price: estimatedPrice,
        specs: `FR4 ${thickness}, ${solderMask} Mask, ${surfaceFinish}`,
        image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80",
      });
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 2500);
    }
  };

  return (
    <div className="rounded-3xl border border-[#171717]/8 bg-white p-6 sm:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.03)] font-sans">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-6 border-b border-[#171717]/8 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF6A00]/25 bg-[#FFF0E4] px-3.5 py-1 text-xs font-heading font-extrabold uppercase tracking-wider text-[#FF6A00]">
            <span className="material-symbols-outlined text-sm">precision_manufacturing</span>
            <span>Instant DRC &amp; Price Engine</span>
          </div>
          <h2 className="mt-2 text-2xl font-heading font-extrabold tracking-tight text-[#171717]">
            Industrial PCB Prototyping Desk
          </h2>
          <p className="mt-1 text-xs text-[#525252] max-w-xl font-sans">
            Configure board geometry, dielectric stackup and surface metallurgy with rapid 48-72hr fabrication lead time.
          </p>
        </div>

        {/* Organized Quote Summary */}
        <div className="rounded-2xl border border-[#FF6A00]/25 bg-gradient-to-br from-[#FFFDFB] to-[#FFF4EC] p-5 text-right shadow-xs min-w-[240px] space-y-1">
          <div className="text-[11px] font-heading uppercase tracking-wider text-[#737373] font-bold">Estimated Job Total</div>
          <div className="text-3xl font-heading font-extrabold text-[#FF6A00] price-scannable">
            ₹{estimatedPrice.toLocaleString("en-IN")}
          </div>
          <div className="text-[10px] text-[#737373] flex items-center justify-end gap-1.5 pt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Includes Flying Probe Test &bull; 18% GST</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Layer Count Selector */}
        <div>
          <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
            Layer Count
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 4, 6].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLayers(l)}
                className={`rounded-2xl border px-3 py-3 text-xs font-heading font-bold transition-all cursor-pointer ${
                  layers === l
                    ? "border-[#FF6A00] bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white shadow-[0_4px_16px_rgba(255,106,0,0.25)]"
                    : "border-[#171717]/10 bg-[#F8F9FA] text-[#171717] hover:bg-neutral-100"
                }`}
              >
                {l} Layer
              </button>
            ))}
          </div>
        </div>

        {/* Board Dimensions */}
        <div>
          <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
            Dimensions (Width &times; Height mm)
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="number"
                min={10}
                max={500}
                value={width}
                onChange={(e) => setWidth(Math.max(10, parseInt(e.target.value) || 10))}
                className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-mono font-bold text-[#171717] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all"
                placeholder="Width mm"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#94A3B8] font-bold">W</span>
            </div>
            <span className="text-sm font-bold text-[#94A3B8]">&times;</span>
            <div className="relative flex-1">
              <input
                type="number"
                min={10}
                max={500}
                value={height}
                onChange={(e) => setHeight(Math.max(10, parseInt(e.target.value) || 10))}
                className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-mono font-bold text-[#171717] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all"
                placeholder="Height mm"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#94A3B8] font-bold">H</span>
            </div>
          </div>
        </div>

        {/* Quantity */}
        <div>
          <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
            Quantity (Pcs)
          </label>
          <select
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value))}
            className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-heading font-semibold text-[#171717] focus:border-[#FF6A00] focus:outline-none cursor-pointer"
          >
            {[5, 10, 20, 50, 100, 250, 500].map((q) => (
              <option key={q} value={q}>
                {q} Boards (Prototyping Batch)
              </option>
            ))}
          </select>
        </div>

        {/* Solder Mask Color with Visual Chips */}
        <div>
          <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
            Solder Mask Color
          </label>
          <div className="flex flex-wrap gap-2">
            {SOLDER_MASKS.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setSolderMask(c.name)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-heading font-semibold transition-all cursor-pointer ${
                  solderMask === c.name
                    ? "border-[#FF6A00] bg-[#FFF0E4] text-[#FF6A00] font-bold shadow-2xs"
                    : "border-[#171717]/10 bg-[#F8F9FA] text-[#171717] hover:bg-neutral-100"
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/10 inline-block shrink-0"
                  style={{ backgroundColor: c.color }}
                />
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Surface Finish */}
        <div>
          <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
            Surface Finish Metallurgy
          </label>
          <select
            value={surfaceFinish}
            onChange={(e) => setSurfaceFinish(e.target.value)}
            className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-heading font-semibold text-[#171717] focus:border-[#FF6A00] focus:outline-none cursor-pointer"
          >
            <option value="HASL Lead-Free">HASL Lead-Free (RoHS Compliant)</option>
            <option value="ENIG (Electroless Nickel Immersion Gold)">ENIG Immersion Gold (SMD Fine-Pitch)</option>
            <option value="OSP (Organic Solderability Preservatives)">OSP (Organic Protective)</option>
          </select>
        </div>

        {/* Board Thickness */}
        <div>
          <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
            FR-4 Dielectric Thickness
          </label>
          <select
            value={thickness}
            onChange={(e) => setThickness(e.target.value)}
            className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-heading font-semibold text-[#171717] focus:border-[#FF6A00] focus:outline-none cursor-pointer"
          >
            {["0.8mm", "1.0mm", "1.2mm", "1.6mm Standard", "2.0mm"].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Gerber File Upload Dropzone */}
      <div className="mt-8 rounded-3xl border-2 border-dashed border-[#FF6A00]/30 bg-[#FFFDFB] p-6 text-center hover:bg-[#FFF8F2] transition-colors">
        <label className="cursor-pointer block">
          <input type="file" accept=".zip,.rar,.tar,.gerber,.gbr" onChange={handleFileUpload} className="hidden" />
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center mb-3 border border-[#FF6A00]/25 shadow-xs">
            <span className="material-symbols-outlined text-2xl">upload_file</span>
          </div>
          <div className="text-xs font-heading font-bold text-[#171717]">
            {gerberFile ? `Uploaded: ${gerberFile.name} (${Math.round(gerberFile.size / 1024)} KB)` : "Drop Gerber RS-274X Archive here or click to browse"}
          </div>
          <div className="mt-1 text-[11px] text-[#737373]">
            Accepts KiCad, Altium, Eagle, EasyEDA Gerber zip archives (.zip, max 25MB)
          </div>
          {uploadError && (
            <div className="mt-2 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl py-1.5 px-3 inline-block">
              ⚠️ {uploadError}
            </div>
          )}
        </label>
      </div>

      {/* Action Button & Trust Guarantee */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#171717]/8">
        <div className="text-xs text-[#525252] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>100% Flying-Probe Tested &bull; IPC Class 2 Standard &bull; 48-Hour Dispatch</span>
        </div>
        <button
          onClick={handleAddToCart}
          className="btn-electric-sweep rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] px-6 py-3.5 text-xs font-heading font-extrabold text-white shadow-[0_4px_20px_rgba(255,106,0,0.3)] transition-all active:scale-95 cursor-pointer flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-base">shopping_cart</span>
          <span>{isAdded ? "✓ Added PCB Job to Cart" : `Add PCB Job to Cart (₹${estimatedPrice.toLocaleString("en-IN")})`}</span>
        </button>
      </div>
    </div>
  );
};