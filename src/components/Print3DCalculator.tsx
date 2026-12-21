"use client";

import React, { useState } from "react";
import Link from "next/link";
import { calculatePrint3DQuotePrice } from "@/lib/manufacturingCalculations";
import { parseStlModel } from "@/lib/stlParser";
import { EarlyAccessModal } from "@/components/EarlyAccessModal";
import {
  ShoppingCart,
  Upload,
  Box,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldCheck,
  FileCheck,
  Sliders,
  Ruler,
  Clock,
} from "lucide-react";

interface Print3DCalculatorProps {
  onAddToCart?: (item: {
    id: string;
    name: string;
    price: number;
    specs: string;
    image: string;
    type?: string;
    params?: any;
    uploadFileId?: string;
    uploadFileName?: string;
  }) => void;
}

const MATERIAL_SPECS: Record<
  string,
  {
    type: "FDM" | "SLA";
    dimensionalAccuracy: string;
    layerResolution: string;
    maxBuildVolume: string;
    heatDeflection: string;
    bestFor: string;
    pricePerGram: number;
  }
> = {
  "PLA Tough": {
    type: "FDM",
    dimensionalAccuracy: "±0.3mm (or ±0.2%)",
    layerResolution: "0.16mm – 0.28mm (Standard Draft)",
    maxBuildVolume: "250 × 250 × 250 mm",
    heatDeflection: "55°C",
    bestFor: "Rapid mechanical drafts, sensor brackets, electronics enclosures",
    pricePerGram: 8,
  },
  "PETG Pro": {
    type: "FDM",
    dimensionalAccuracy: "±0.3mm (or ±0.2%)",
    layerResolution: "0.16mm – 0.24mm",
    maxBuildVolume: "250 × 250 × 250 mm",
    heatDeflection: "75°C",
    bestFor: "Weatherproof robotics outdoor mounts, chemical resistance, snap-fits",
    pricePerGram: 12,
  },
  "ABS Heat Resistant": {
    type: "FDM",
    dimensionalAccuracy: "±0.3mm (or ±0.2%)",
    layerResolution: "0.20mm",
    maxBuildVolume: "250 × 250 × 250 mm (Heated Chamber)",
    heatDeflection: "95°C",
    bestFor: "High-temperature motor brackets, automotive lab prototypes",
    pricePerGram: 14,
  },
  "SLA Precision Resin": {
    type: "SLA",
    dimensionalAccuracy: "±0.1mm",
    layerResolution: "0.05mm (50 microns)",
    maxBuildVolume: "130 × 80 × 165 mm (Vat limit)",
    heatDeflection: "65°C",
    bestFor: "Ultra-fine cosmetic enclosures, light pipes, miniature gears",
    pricePerGram: 28,
  },
};

export const Print3DCalculator: React.FC<Print3DCalculatorProps> = ({ onAddToCart }) => {
  const [material, setMaterial] = useState<string>("PLA Tough");
  const [infill, setInfill] = useState<number>(20);
  const [estimatedWeight, setEstimatedWeight] = useState<number>(45); // in grams
  const [quantity, setQuantity] = useState<number>(1);
  const [finish, setFinish] = useState<string>("Standard Raw");
  const [heatInserts, setHeatInserts] = useState<number>(0);
  const [cadFile, setCadFile] = useState<File | null>(null);
  const [uploadFileId, setUploadFileId] = useState<string | null>(null);
  const [uploadFileName, setUploadFileName] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [slicingReport, setSlicingReport] = useState<{
    fileName: string;
    fileSizeBytes: number;
    format: string;
    estimatedLayers: number;
    estimatedBuildHours: string;
    triangleCount?: number;
    volumeCm3?: number;
    dimensionsMm?: { x: number; y: number; z: number };
  } | null>(null);
  const [isAdded, setIsAdded] = useState(false);
  const [isEarlyAccessModalOpen, setIsEarlyAccessModalOpen] = useState(false);

  const selectedSpec = MATERIAL_SPECS[material] || MATERIAL_SPECS["PLA Tough"];

  // Base calculation from calculation engine
  const basePrice = calculatePrint3DQuotePrice({
    material,
    infillPercent: infill,
    estimatedWeightGrams: estimatedWeight,
    quantity,
    finish,
  });

  // Add-ons: Brass Threaded Heat-Set Inserts (₹15/insert)
  const insertCost = heatInserts * 15 * quantity;
  const totalPrice = basePrice + insertCost;

  const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
  const ALLOWED_EXTENSIONS = [".stl", ".step", ".stp", ".3mf", ".obj"];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    setSlicingReport(null);
    setUploadFileId(null);
    setUploadFileName(null);

    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const ext = "." + file.name.split(".").pop()?.toLowerCase();

      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        setUploadError(`Invalid CAD format (${ext}). Supported geometry files: .stl, .step, .stp, .3mf, .obj.`);
        e.target.value = "";
        return;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        setUploadError(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Max allowed upload is 50MB.`);
        e.target.value = "";
        return;
      }

      setCadFile(file);

      let realWeight = estimatedWeight;
      let triangles = 0;
      let volCm3 = 0;
      let dims = { x: 0, y: 0, z: 0 };
      let formatStr = ext.toUpperCase().replace(".", "");

      // 1. If it's an STL file, perform instant mathematical signed tetrahedron volume integration
      if (ext === ".stl" && typeof (file as any).arrayBuffer === "function") {
        try {
          // Attempt immediate sync / async buffer parse
          file.arrayBuffer().then((ab) => {
            const stlRes = parseStlModel(ab);
            if (stlRes.isValid) {
              const density = 1.24;
              const infillFactor = 0.20 + (infill / 100) * 0.80;
              const w = Math.max(5, Math.round(stlRes.volumeCm3 * density * infillFactor));
              setEstimatedWeight(w);
              setSlicingReport((prev) =>
                prev
                  ? {
                      ...prev,
                      triangleCount: stlRes.triangleCount,
                      volumeCm3: stlRes.volumeCm3,
                      dimensionsMm: stlRes.dimensionsMm,
                    }
                  : prev
              );
            }
          }).catch(() => {});
        } catch (meshErr) {
          console.warn("Client STL mesh parse notice:", meshErr);
        }
      }

      // Generate instant slicing telemetry for optimistic UI rendering
      const estHours = (realWeight * 0.04 + 0.8).toFixed(1);
      const estLayers = Math.round(realWeight * 8);

      setSlicingReport({
        fileName: file.name,
        fileSizeBytes: file.size,
        format: formatStr,
        estimatedLayers: estLayers,
        estimatedBuildHours: `${estHours} hrs`,
        triangleCount: triangles,
        volumeCm3: volCm3,
        dimensionsMm: dims,
      });

      setIsUploading(true);

      // 2. Background persistent server upload & admin download binding
      try {
        const formData = new FormData();
        formData.append("type", "3D_PRINT");
        formData.append("file", file);

        const res = await fetch("/api/uploads/manufacturing", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (res.ok && data.success) {
          setUploadFileId(data.fileId);
          setUploadFileName(data.fileName);
        }
      } catch (err: any) {
        console.warn("Background 3D model persistence note:", err?.message);
      } finally {
        setIsUploading(false);
      }
    }
  };

  const isPreviewMode = !onAddToCart;

  const handleAddToCart = () => {
    if (isPreviewMode) {
      setIsEarlyAccessModalOpen(true);
      return;
    }

    if (!cadFile || !slicingReport) {
      setUploadError(
        "Please upload a 3D CAD model (.stl, .step, .stp, .3mf, .obj) before adding this print job to cart."
      );
      return;
    }

    onAddToCart({
      id: `3dprint-${Date.now()}`,
      name: `3D Print Job (${material}, ${infill}% Infill, ${estimatedWeight}g)`,
      price: totalPrice,
      specs: `${material} (${selectedSpec.type}), Accuracy: ${selectedSpec.dimensionalAccuracy}, Finish: ${finish}${heatInserts > 0 ? `, ${heatInserts}x Brass Inserts` : ""}, Qty: ${quantity}`,
      image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80",
      type: "3D_PRINT",
      params: {
        material,
        infillPercent: infill,
        estimatedWeightGrams: estimatedWeight,
        quantity,
        finish,
      },
      uploadFileId: uploadFileId || undefined,
      uploadFileName: uploadFileName || cadFile.name,
    });
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 4000);
  };

  return (
    <div className="space-y-6 sm:space-y-8 font-sans">
      {/* Additive Manufacturing Preview / Quality Banner */}
      {isPreviewMode ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 sm:p-5 flex items-start gap-3.5 shadow-xs">
          <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-heading font-extrabold text-[10px] uppercase tracking-wider text-amber-900 bg-amber-200/70 px-2.5 py-0.5 rounded-full border border-amber-300">
                Estimator Preview &bull; Coming Soon
              </span>
              <span className="text-xs text-amber-800 font-semibold">Online Ordering Not Yet Active</span>
            </div>
            <p className="text-xs text-amber-900/80 leading-relaxed font-sans">
              Upload an STL or CAD model to preview slicing geometry and prototyping cost estimates. Direct cart checkout is not active yet and will launch in an upcoming phase.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 sm:p-5 flex items-start gap-3.5 shadow-xs">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-heading font-extrabold text-[10px] uppercase tracking-wider text-emerald-900 bg-emerald-200/70 px-2.5 py-0.5 rounded-full border border-emerald-300">
                Calibrated Precision &bull; FDM &amp; SLA Resin
              </span>
              <span className="text-xs text-emerald-800 font-semibold">Standard 2–3 Day Turnaround</span>
            </div>
            <p className="text-xs text-emerald-900/80 leading-relaxed font-sans">
              Automated geometry volume measurement, high-density infill, and optional threaded brass heat-set inserts. Upload a CAD model to add your print job to cart.
            </p>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-[#171717]/8 bg-white p-6 sm:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.03)]">
        {/* Header Summary */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-6 border-b border-[#171717]/8 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF6A00]/25 bg-[#FFF0E4] px-3.5 py-1 text-xs font-heading font-extrabold uppercase tracking-wider text-[#FF6A00]">
              <Box className="w-3.5 h-3.5" />
              <span>Additive Slicing &amp; Fab Desk</span>
            </div>
            <h2 className="mt-2 text-2xl font-heading font-extrabold tracking-tight text-[#171717]">
              3D Printing On-Demand Rapid Prototyping
            </h2>
            <p className="mt-1 text-xs text-[#525252] max-w-xl font-sans">
              Upload CAD models to automatically calculate volumetric infill, polymer density, build hours, and prototyping cost estimates.
            </p>
          </div>

          {/* Organized Quote Summary */}
          <div className="rounded-2xl border border-[#FF6A00]/25 bg-gradient-to-br from-[#FFFDFB] to-[#FFF4EC] p-5 text-right shadow-xs min-w-[260px] space-y-1">
            <div className="text-[11px] font-heading uppercase tracking-wider text-[#737373] font-bold">Calculated Print Total</div>
            <div className="text-3xl font-heading font-extrabold text-[#FF6A00] price-scannable">
              ₹{totalPrice.toLocaleString("en-IN")}
            </div>
            <div className="text-[10px] text-[#737373] flex items-center justify-end gap-1.5 pt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              <span>
                {selectedSpec.type === "SLA" ? "SLA Accuracy ±0.1mm" : "FDM Accuracy ±0.3mm"} &bull;{" "}
                {isPreviewMode ? "Estimated Prototyping Budget" : "Instant Production Quote"}
              </span>
            </div>
          </div>
        </div>

        {/* Configuration Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Material Selection */}
          <div>
            <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
              Print Polymer &amp; Technology
            </label>
            <select
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-heading font-semibold text-[#171717] focus:border-[#FF6A00] focus:outline-none cursor-pointer"
            >
              <option value="PLA Tough">PLA Tough (FDM Prototyping &amp; Enclosures)</option>
              <option value="PETG Pro">PETG Pro (FDM Weatherproof &amp; Mechanical)</option>
              <option value="ABS Heat Resistant">ABS Industrial (FDM High Heat Resistance)</option>
              <option value="SLA Precision Resin">SLA Precision Resin (Optical UV Stereolithography)</option>
            </select>
            <div className="mt-2 p-2.5 rounded-xl bg-[#F8F9FA] border border-[#171717]/8 text-[11px] space-y-1 text-[#525252]">
              <div className="flex justify-between">
                <span>Technology:</span>
                <strong className="text-[#171717]">{selectedSpec.type}</strong>
              </div>
              <div className="flex justify-between">
                <span>Dimensional Accuracy:</span>
                <strong className="text-[#171717]">{selectedSpec.dimensionalAccuracy}</strong>
              </div>
              <div className="flex justify-between">
                <span>Layer Resolution:</span>
                <strong className="text-[#171717]">{selectedSpec.layerResolution}</strong>
              </div>
              <div className="flex justify-between">
                <span>Max Build Volume:</span>
                <strong className="text-[#171717]">{selectedSpec.maxBuildVolume}</strong>
              </div>
            </div>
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
            <div className="flex justify-between text-[10px] text-[#737373] mt-1 font-mono">
              <span>10% (Draft)</span>
              <span>20% (Standard)</span>
              <span>50% (Mechanical)</span>
              <span>100% (Solid)</span>
            </div>

            {/* Estimated Material Weight */}
            <div className="mt-4">
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
                  Estimated Part Mass (Grams)
                </label>
                <span className="text-xs font-mono font-bold text-[#171717]">{estimatedWeight}g</span>
              </div>
              <input
                type="number"
                min={5}
                max={1500}
                value={estimatedWeight}
                onChange={(e) => setEstimatedWeight(Math.max(5, parseInt(e.target.value) || 5))}
                className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2 text-xs font-mono font-semibold text-[#171717] focus:border-[#FF6A00] focus:outline-none"
              />
            </div>
          </div>

          {/* Quantity & Finish */}
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
                Quantity (Pcs)
              </label>
              <select
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value))}
                className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-heading font-semibold text-[#171717] focus:border-[#FF6A00] focus:outline-none cursor-pointer"
              >
                {[1, 2, 5, 10, 25, 50].map((q) => (
                  <option key={q} value={q}>
                    {q} Part{q > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
                Surface Post-Processing
              </label>
              <select
                value={finish}
                onChange={(e) => setFinish(e.target.value)}
                className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-heading font-semibold text-[#171717] focus:border-[#FF6A00] focus:outline-none cursor-pointer"
              >
                <option value="Standard Raw">Standard Raw (Support Removal + Wash/Cure)</option>
                <option value="Sanded & Polished">Sanded &amp; Polished (+₹250)</option>
                <option value="Vapor Smooth Finish">Vapor Smooth Chemical Polish (+₹400)</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
                Brass Threaded Heat-Set Inserts (₹15/hole)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={heatInserts}
                onChange={(e) => setHeatInserts(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full rounded-2xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2 text-xs font-mono font-semibold text-[#171717]"
                placeholder="Number of M2/M3 inserts"
              />
            </div>
          </div>
        </div>

        {/* CAD File Upload Dropzone */}
        <div className="mt-8 border-t border-[#171717]/8 pt-6">
          <label className="mb-2 block text-xs font-heading font-bold uppercase tracking-wider text-[#737373]">
            Upload CAD Model (.STL, .STEP, .STP, .3MF, .OBJ)
          </label>
          <label className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#171717]/15 bg-[#FAF9F6] p-6 text-center hover:border-[#FF6A00] hover:bg-[#FFF8F2] transition-colors cursor-pointer group">
            <input
              type="file"
              accept=".stl,.step,.stp,.3mf,.obj"
              onChange={handleFileUpload}
              className="hidden"
            />
            <div className="w-12 h-12 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25 group-hover:scale-110 transition-transform mb-2">
              <Upload className="w-5 h-5" />
            </div>
            <span className="text-xs font-heading font-bold text-[#171717] group-hover:text-[#FF6A00] transition-colors">
              {isUploading
                ? "Uploading & Slicing 3D CAD Geometry..."
                : uploadFileId
                ? `✓ ${cadFile?.name || "3D Model Uploaded"} (Ready)`
                : cadFile
                ? cadFile.name
                : "Click to select or drag 3D CAD File"}
            </span>
            <span className="mt-1 text-[11px] text-[#737373]">
              Supports standard STL triangle mesh and ISO-10303-21 STEP interchange &bull; Max 50MB
            </span>
            {uploadFileId && (
              <span className="mt-2 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full border border-emerald-300">
                Server Verified Ref: {uploadFileId}
              </span>
            )}
            {uploadError && (
              <div className="mt-3 text-xs text-red-600 font-medium flex items-center gap-1.5 bg-red-50 px-3 py-1.5 rounded-xl border border-red-200">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}
          </label>
        </div>

        {/* Live Slicing Telemetry Card */}
        {slicingReport && (
          <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50/70 p-5 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-blue-600" />
                <h4 className="font-heading font-extrabold text-xs sm:text-sm text-blue-900">
                  Toolpath Analysis &amp; Slicing Telemetry: Ready for Print Farm
                </h4>
              </div>
              <span className="text-[10px] font-mono font-bold bg-white px-2 py-0.5 rounded border border-blue-200 text-blue-800">
                {slicingReport.fileName} ({(slicingReport.fileSizeBytes / 1024).toFixed(1)} KB)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div className="bg-white/80 p-2.5 rounded-xl border border-blue-200/60">
                <span className="text-[#525252] text-[10px] block">Geometry Format</span>
                <strong className="font-mono text-[#171717]">{slicingReport.format}</strong>
              </div>
              <div className="bg-white/80 p-2.5 rounded-xl border border-blue-200/60">
                <span className="text-[#525252] text-[10px] block">Estimated Layers</span>
                <strong className="font-mono text-[#171717]">{slicingReport.estimatedLayers}</strong>
              </div>
              <div className="bg-white/80 p-2.5 rounded-xl border border-blue-200/60">
                <span className="text-[#525252] text-[10px] block">Machine Runtime</span>
                <strong className="font-mono text-[#171717]">{slicingReport.estimatedBuildHours}</strong>
              </div>
              <div className="bg-white/80 p-2.5 rounded-xl border border-blue-200/60">
                <span className="text-[#525252] text-[10px] block">Infill Density</span>
                <strong className="font-mono text-[#171717]">{infill}% Solid</strong>
              </div>
              {slicingReport.volumeCm3 !== undefined && slicingReport.volumeCm3 > 0 && (
                <div className="bg-white/80 p-2.5 rounded-xl border border-blue-200/60">
                  <span className="text-[#525252] text-[10px] block">Mathematical Volume</span>
                  <strong className="font-mono text-[#171717]">{slicingReport.volumeCm3.toFixed(2)} cm³</strong>
                </div>
              )}
              {slicingReport.triangleCount !== undefined && slicingReport.triangleCount > 0 && (
                <div className="bg-white/80 p-2.5 rounded-xl border border-blue-200/60">
                  <span className="text-[#525252] text-[10px] block">Mesh Facets</span>
                  <strong className="font-mono text-[#171717]">{slicingReport.triangleCount.toLocaleString()} Triangles</strong>
                </div>
              )}
              {slicingReport.dimensionsMm && slicingReport.dimensionsMm.x > 0 && (
                <div className="col-span-2 bg-white/80 p-2.5 rounded-xl border border-blue-200/60">
                  <span className="text-[#525252] text-[10px] block">Part Bounding Box (X × Y × Z)</span>
                  <strong className="font-mono text-[#171717]">
                    {slicingReport.dimensionsMm.x.toFixed(1)} × {slicingReport.dimensionsMm.y.toFixed(1)} × {slicingReport.dimensionsMm.z.toFixed(1)} mm
                  </strong>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Transparent Cost Breakdown */}
        <div className="mt-6 p-4 rounded-2xl bg-[#F8F9FA] border border-[#171717]/8 space-y-2 text-xs">
          <div className="font-heading font-bold text-xs text-[#171717] flex items-center gap-1.5 pb-1 border-b border-[#171717]/8">
            <Info className="w-3.5 h-3.5 text-[#FF6A00]" />
            <span>Transparent 3D Print Cost Breakdown</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-[11px]">
            <div>
              <span className="text-[#737373] block">Material Polymer Rate</span>
              <strong className="text-[#171717] font-mono">₹{selectedSpec.pricePerGram}/g ({material})</strong>
            </div>
            <div>
              <span className="text-[#737373] block">Base Print Run</span>
              <strong className="text-[#171717] font-mono">₹{basePrice} ({quantity} pcs)</strong>
            </div>
            <div>
              <span className="text-[#737373] block">Post-Processing</span>
              <strong className="text-[#171717] font-mono">{finish}</strong>
            </div>
            <div>
              <span className="text-[#737373] block">Heat-Set Inserts</span>
              <strong className="text-[#171717] font-mono">{heatInserts > 0 ? `₹${insertCost} (${heatInserts * quantity}x)` : "None"}</strong>
            </div>
          </div>
        </div>

        {/* Action Button & Preview / Direct Cart Ordering */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#171717]/8">
          <div className="text-xs text-[#525252] flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isPreviewMode ? "bg-amber-500" : "bg-emerald-500"} animate-pulse`} />
            <span>
              {isPreviewMode
                ? "Estimator Preview Only • Online Ordering Not Yet Active"
                : "Active Production • Slicing Telemetry • CAD Model Required"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {!isPreviewMode && isAdded && (
              <Link
                href="/cart"
                className="w-full sm:w-auto min-h-[48px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 px-5 py-3 text-xs sm:text-sm font-heading font-extrabold text-white shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>View Cart &amp; Checkout &rarr;</span>
              </Link>
            )}
            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full sm:w-auto btn-electric-sweep min-h-[48px] rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] px-6 py-3.5 text-xs sm:text-sm font-heading font-extrabold text-white shadow-[0_4px_20px_rgba(255,106,0,0.3)] transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              {isPreviewMode ? (
                <>
                  <Clock className="w-4 h-4" />
                  <span>Request Early Access (Est. ₹{totalPrice.toLocaleString("en-IN")})</span>
                </>
              ) : isAdded ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Added to Cart! (₹{totalPrice.toLocaleString("en-IN")})</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add 3D Print Job to Cart (₹{totalPrice.toLocaleString("en-IN")})</span>
                </>
              )}
            </button>
          </div>
        </div>

        <EarlyAccessModal
          isOpen={isEarlyAccessModalOpen}
          onClose={() => setIsEarlyAccessModalOpen(false)}
          serviceTitle="Precision 3D Printing"
          specsSummary={`${material} (${selectedSpec.type}), ${infill}% Infill, ${estimatedWeight}g, ${finish}, Qty: ${quantity}`}
          estimatedPrice={totalPrice}
        />
      </div>

      {/* Material Specifications & Farm Capacity Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-[#171717]/8 bg-white p-6 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717] border-b border-[#171717]/8 pb-2">
            <Ruler className="w-4 h-4 text-[#2563EB]" />
            <span>Tolerance vs. Layer Resolution Matrix</span>
          </div>
          <div className="space-y-2 text-xs text-[#525252]">
            <p className="text-[11px] leading-relaxed">
              We clearly distinguish <strong>dimensional accuracy</strong> (outer part boundaries) from <strong>layer resolution</strong> (Z-axis layer thickness):
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-black/10 text-[#171717] font-bold">
                    <th className="py-1.5">Material</th>
                    <th className="py-1.5">Accuracy</th>
                    <th className="py-1.5">Layer Step</th>
                    <th className="py-1.5">Max Dimensions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 text-[#737373]">
                  <tr>
                    <td className="py-1.5 font-semibold text-[#171717]">PLA Tough</td>
                    <td className="py-1.5">&plusmn;0.3mm</td>
                    <td className="py-1.5">0.16–0.28mm</td>
                    <td className="py-1.5">250&times;250&times;250mm</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 font-semibold text-[#171717]">PETG Pro</td>
                    <td className="py-1.5">&plusmn;0.3mm</td>
                    <td className="py-1.5">0.16–0.24mm</td>
                    <td className="py-1.5">250&times;250&times;250mm</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 font-semibold text-[#171717]">ABS Heat</td>
                    <td className="py-1.5">&plusmn;0.3mm</td>
                    <td className="py-1.5">0.20mm</td>
                    <td className="py-1.5">250&times;250&times;250mm</td>
                  </tr>
                  <tr className="bg-purple-50/50">
                    <td className="py-1.5 font-semibold text-purple-900">SLA Resin</td>
                    <td className="py-1.5 font-bold text-purple-900">&plusmn;0.1mm</td>
                    <td className="py-1.5">0.05mm (50&micro;m)</td>
                    <td className="py-1.5">130&times;80&times;165mm</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#171717]/8 bg-white p-6 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717] border-b border-[#171717]/8 pb-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Industrial Printing Standards &amp; Quality Control</span>
          </div>
          <div className="space-y-2 text-xs text-[#525252]">
            <p className="text-[11px] leading-relaxed">
              Every prototype is printed using calibrated dual-gear direct extruders or high-resolution monochromatic SLA LCDs, followed by ultrasonic alcohol wash and UV curing:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-[11px] text-[#737373]">
              <li><strong className="text-[#171717]">CAD Standards:</strong> Native support for binary/ASCII STL files, watertight stereolithography meshes, and manifold boundary geometry.</li>
              <li><strong className="text-[#171717]">Infill Calibration:</strong> Gyroid or cubic infills (20%–100%) deliver high isotropic mechanical strength for electronics enclosures and brackets.</li>
              <li><strong className="text-[#171717]">Post-Processing:</strong> Clean manual support removal, brim deburring, and optional M2/M3 brass heat-set threaded inserts included.</li>
            </ul>
          </div>
          <div className="pt-2 border-t border-[#171717]/8 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#737373]">Need 50+ units batch production or custom SLS nylon?</span>
            <button
              type="button"
              onClick={() => setIsEarlyAccessModalOpen(true)}
              className="text-[#FF6A00] font-heading font-bold hover:underline cursor-pointer"
            >
              Request High-Volume RFQ &rarr;
            </button>
          </div>
        </div>
      </div>

      <EarlyAccessModal
        isOpen={isEarlyAccessModalOpen}
        onClose={() => setIsEarlyAccessModalOpen(false)}
        serviceTitle="On-Demand 3D Printing"
        specsSummary={`3D Print (${material}, ${infill}% Infill, ${estimatedWeight}g, ${finish})`}
        estimatedPrice={totalPrice}
      />
    </div>
  );
};
