"use client";

import React, { useState } from "react";
import { calculatePrint3DQuotePrice } from "@/lib/manufacturingCalculations";

interface Print3DCalculatorProps {
  onAddToCart?: (item: {
    id: string;
    name: string;
    price: number;
    specs: string;
    image: string;
  }) => void;
}

export const Print3DCalculator: React.FC<Print3DCalculatorProps> = ({ onAddToCart }) => {
  const [material, setMaterial] = useState<string>("PLA Tough");
  const [infill, setInfill] = useState<number>(20);
  const [estimatedWeight, setEstimatedWeight] = useState<number>(45); // in grams
  const [quantity, setQuantity] = useState<number>(1);
  const [finish, setFinish] = useState<string>("Standard Raw");
  const [stlFile, setStlFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isAdded, setIsAdded] = useState(false);

  // Centralized price calculation engine
  const totalPrice = calculatePrint3DQuotePrice({
    material,
    infillPercent: infill,
    estimatedWeightGrams: estimatedWeight,
    quantity,
    finish,
  });

  const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB limit
  const ALLOWED_EXTENSIONS = [".stl", ".step", ".stp", ".3mf", ".obj"];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const ext = "." + file.name.split(".").pop()?.toLowerCase();

      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        setUploadError(`Invalid CAD format (${ext}). Supported: .stl, .step, .stp, .3mf, .obj.`);
        e.target.value = "";
        return;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        setUploadError(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Max allowed size is 50MB.`);
        e.target.value = "";
        return;
      }

      setStlFile(file);
      // Auto estimate weight from file size
      const approxWeight = Math.min(350, Math.max(15, Math.round(file.size / 15000)));
      setEstimatedWeight(approxWeight);
    }
  };

  const handleAddToCart = () => {
    if (onAddToCart) {
      onAddToCart({
        id: `3dprint-${Date.now()}`,
        name: `3D Print Job (${material}, ${infill}% Infill, ${estimatedWeight}g)`,
        price: totalPrice,
        specs: `Material: ${material}, Finish: ${finish}, Quantity: ${quantity} pcs`,
        image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80",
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
            <span className="material-symbols-outlined text-sm">view_in_ar</span>
            <span>Additive Slicing &amp; Fab Desk</span>
          </div>
          <h2 className="mt-2 text-2xl font-heading font-extrabold tracking-tight text-[#171717]">
            3D Printing On-Demand Rapid Prototyping
          </h2>
          <p className="mt-1 text-xs text-[#525252] max-w-xl font-sans">
            Upload CAD files to automatically compute volumetric infill, polymer density, build hours, and express delivery.
          </p>
        </div>

        {/* Organized Quote Summary */}
        <div className="rounded-2xl border border-[#FF6A00]/25 bg-gradient-to-br from-[#FFFDFB] to-[#FFF4EC] p-5 text-right shadow-xs min-w-[240px] space-y-1">
          <div className="text-[11px] font-heading uppercase tracking-wider text-[#737373] font-bold">Calculated Print Total</div>
          <div className="text-3xl font-heading font-extrabold text-[#FF6A00] price-scannable">
            ₹{totalPrice.toLocaleString("en-IN")}
          </div>
          <div className="text-[10px] text-[#737373] flex items-center justify-end gap-1.5 pt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Dimensional Accuracy &plusmn;0.1mm &bull; 18% GST</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Material Selection */}
        <div>
          <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
            Print Material Polymer
          </label>
          <select
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
            className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-heading font-semibold text-[#171717] focus:border-[#FF6A00] focus:outline-none cursor-pointer"
          >
            <option value="PLA Tough">PLA Tough (Prototyping &amp; Enclosures)</option>
            <option value="PETG Pro">PETG Pro (Weatherproof &amp; Mechanical)</option>
            <option value="ABS Heat Resistant">ABS Industrial (High Heat Resistance)</option>
            <option value="SLA Precision Resin">SLA Precision Resin (Ultra Smooth Fine Detail)</option>
          </select>
        </div>

        {/* Infill Slider */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
              Infill Density
            </label>
            <span className="text-xs font-mono font-bold text-[#FF6A00] bg-[#FFF0E4] px-2.5 py-0.5 rounded-lg border border-[#FF6A00]/25">
              {infill}%
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={infill}
            onChange={(e) => setInfill(parseInt(e.target.value))}
            className="w-full accent-[#FF6A00] cursor-pointer"
          />
          <div className="mt-1.5 flex justify-between text-[10px] font-heading font-semibold text-[#737373]">
            <span>10% (Shell)</span>
            <span>40% (Structural)</span>
            <span>100% (Solid)</span>
          </div>
        </div>

        {/* Estimated Weight */}
        <div>
          <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
            Estimated Model Weight (Grams)
          </label>
          <input
            type="number"
            min={5}
            max={2000}
            value={estimatedWeight}
            onChange={(e) => setEstimatedWeight(Math.max(5, parseInt(e.target.value) || 5))}
            className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-mono font-bold text-[#171717] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all"
          />
        </div>

        {/* Quantity */}
        <div>
          <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
            Batch Quantity (Units)
          </label>
          <input
            type="number"
            min={1}
            max={100}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-mono font-bold text-[#171717] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:bg-white focus:outline-none transition-all"
          />
        </div>

        {/* Post-Processing Finish */}
        <div>
          <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
            Surface Post-Processing
          </label>
          <select
            value={finish}
            onChange={(e) => setFinish(e.target.value)}
            className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-heading font-semibold text-[#171717] focus:border-[#FF6A00] focus:outline-none cursor-pointer"
          >
            <option value="Standard Raw">Standard Raw (Supports Cleaned)</option>
            <option value="Sanded &amp; Polished">Sanded &amp; Bead Blasted (+₹250)</option>
            <option value="Vapor Smooth Finish">Vapor Chemical Gloss (+₹400)</option>
          </select>
        </div>
      </div>

      {/* STL / STEP File Upload Dropzone */}
      <div className="mt-8 rounded-3xl border-2 border-dashed border-[#FF6A00]/30 bg-[#FFFDFB] p-6 text-center hover:bg-[#FFF8F2] transition-colors">
        <label className="cursor-pointer block">
          <input type="file" accept=".stl,.step,.stp,.3mf,.obj" onChange={handleFileUpload} className="hidden" />
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center mb-3 border border-[#FF6A00]/25 shadow-xs">
            <span className="material-symbols-outlined text-2xl">view_in_ar</span>
          </div>
          <div className="text-xs font-heading font-bold text-[#171717]">
            {stlFile ? `Uploaded: ${stlFile.name} (${Math.round(stlFile.size / 1024)} KB)` : "Upload .STL, .STEP, .3MF, or .OBJ 3D CAD files"}
          </div>
          <div className="mt-1 text-[11px] text-[#737373]">
            Automated geometry slicing &amp; toolpath volume calculation engine (max 50MB)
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
          <span>Layer Heights down to 0.12mm &bull; 24-48hr Dispatch &bull; Industrial Polymers</span>
        </div>
        <button
          onClick={handleAddToCart}
          className="btn-electric-sweep rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] px-6 py-3.5 text-xs font-heading font-extrabold text-white shadow-[0_4px_20px_rgba(255,106,0,0.3)] transition-all active:scale-95 cursor-pointer flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-base">shopping_cart</span>
          <span>{isAdded ? "✓ Added 3D Job to Cart" : `Add 3D Job to Cart (₹${totalPrice.toLocaleString("en-IN")})`}</span>
        </button>
      </div>
    </div>
  );
};