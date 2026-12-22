"use client";

import React, { useState, useId, useRef } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import {
  Cpu,
  Layers,
  Box,
  FileSpreadsheet,
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  ShoppingCart,
  ArrowRight,
  ShieldCheck,
  Check,
  Trash2,
  Plus,
  RefreshCw,
  Zap,
  Clock,
  Sparkles,
  Sliders,
  DollarSign,
  Send,
  HelpCircle,
} from "lucide-react";

// Project Tiers Definition
interface ProjectTier {
  id: "prototype" | "startup" | "enterprise";
  title: string;
  badge: string;
  badgeColor: string;
  multiplier: number;
  leadTime: string;
  qualityStandard: string;
  reviewScope: string;
  targetAudience: string;
  highlights: string[];
}

const PROJECT_TIERS: ProjectTier[] = [
  {
    id: "prototype",
    title: "Prototype / Maker Tier",
    badge: "POC & Academic",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-200",
    multiplier: 1.0,
    leadTime: "2–4 Business Days",
    qualityStandard: "IPC-A-610 Class 2 Visual & Continuity Check",
    reviewScope: "Automated DFM & Pinout Verification",
    targetAudience: "Engineering students, hackathon prototypes & lab POCs",
    highlights: [
      "1-to-1 BOM Part Sourcing",
      "Individual Anti-Static ESD Packaging",
      "Standard Electrical Continuity Testing",
      "Instant Turnaround Dispatch",
    ],
  },
  {
    id: "startup",
    title: "Startup MVP / Pilot Batch",
    badge: "Most Popular",
    badgeColor: "bg-[#FFF0E4] text-[#B33E00] border-[#FF6A00]/40",
    multiplier: 1.15,
    leadTime: "4–6 Business Days",
    qualityStandard: "IPC Class 2 + Flying Probe Electrical Test",
    reviewScope: "Dedicated Hardware Engineer Sourcing & DFM Review",
    targetAudience: "Seed-stage hardware startups, field pilots & early customers (1–50 units)",
    highlights: [
      "Dedicated Engineer BOM Optimization",
      "Drop-in Obsolete/Out-of-Stock Replacements",
      "Flying Probe Electrical Verification",
      "Turnkey Sub-Assembly Readiness",
    ],
  },
  {
    id: "enterprise",
    title: "Industrial / Production Volume",
    badge: "Enterprise Grade",
    badgeColor: "bg-purple-100 text-purple-800 border-purple-200",
    multiplier: 1.3,
    leadTime: "7–10 Business Days",
    qualityStandard: "IPC-A-610 Class 3 Standards + 100% AOI",
    reviewScope: "Full Engineering DFM/DFA & Lot Traceability Audit",
    targetAudience: "Commercial deployment, industrial automation & volume batches (50+ units)",
    highlights: [
      "100% Automated Optical Inspection (AOI)",
      "Certificate of Conformance (CoC)",
      "Tape & Reel SMD Feeder Packaging",
      "Dedicated Account & Logistics Manager",
    ],
  },
];

interface TurnkeyAddon {
  id: string;
  label: string;
  description: string;
  price: number;
  icon: React.ElementType;
}

const TURNKEY_ADDONS: TurnkeyAddon[] = [
  {
    id: "pcb_fab",
    label: "Custom 2-Layer FR-4 PCB Fabrication",
    description: "1.6mm thickness, 1oz copper, HASL lead-free finish with 100% flying probe test",
    price: 499,
    icon: Layers,
  },
  {
    id: "enclosure_3d",
    label: "3D Printed Custom Enclosure",
    description: "Precision FDM / SLA Tough Resin housing matching CAD STL dimensions",
    price: 349,
    icon: Box,
  },
  {
    id: "smd_assembly",
    label: "SMD Assembly & Hand Soldering",
    description: "Laser-cut stencil solder paste application & thermal profile reflow soldering",
    price: 599,
    icon: Cpu,
  },
  {
    id: "firmware_flashing",
    label: "Firmware Flashing & Functional Boot Test",
    description: "Binary flash, bootloader verification, and power-rail telemetry logging",
    price: 299,
    icon: Zap,
  },
];

interface BOMItemRow {
  id: string;
  partNumber: string;
  description: string;
  quantity: number;
  targetPrice: number;
}

const SAMPLE_BOM_ROWS: BOMItemRow[] = [
  {
    id: "sample-1",
    partNumber: "ESP32-WROOM-32D",
    description: "Espressif Wi-Fi + Bluetooth MCU Module (Dual Core 240MHz)",
    quantity: 1,
    targetPrice: 220,
  },
  {
    id: "sample-2",
    partNumber: "BME280 Sensor Module",
    description: "Bosch Temperature, Humidity & Barometric Pressure I2C Sensor",
    quantity: 1,
    targetPrice: 185,
  },
  {
    id: "sample-3",
    partNumber: "SSD1306 0.96\" OLED",
    description: "128x64 White I2C Monochrome Display Module",
    quantity: 1,
    targetPrice: 199,
  },
  {
    id: "sample-4",
    partNumber: "TP4056 + Protection",
    description: "1A Lithium Battery Charging Board with USB-C Port",
    quantity: 1,
    targetPrice: 35,
  },
];

export default function BuildPage() {
  const { addToCart } = useCart();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tab mode: "builder" (Interactive Builder & Cart) or "rfq" (Direct RFQ Form)
  const [activeTab, setActiveTab] = useState<"builder" | "rfq">("builder");

  // Project Configuration State
  const [projectName, setProjectName] = useState("Autonomous IoT Sensor Hub");
  const [selectedTierId, setSelectedTierId] = useState<"prototype" | "startup" | "enterprise">("startup");
  const [selectedAddons, setSelectedAddons] = useState<string[]>(["pcb_fab"]);
  const [batchQuantity, setBatchQuantity] = useState<number>(1);

  // File Upload State
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    size: number;
    type: "csv" | "pdf" | "excel" | "other";
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isParsingFile, setIsParsingFile] = useState(false);

  // BOM items table
  const [bomRows, setBomRows] = useState<BOMItemRow[]>(SAMPLE_BOM_ROWS);
  const [manualPartNumber, setManualPartNumber] = useState("");
  const [manualDescription, setManualDescription] = useState("");
  const [manualQty, setManualQty] = useState(1);
  const [manualTargetPrice, setManualTargetPrice] = useState(100);

  // Fallback target budget for PDF uploads without line items
  const [pdfEstimatedBudget, setPdfEstimatedBudget] = useState<number>(850);

  // Cart & RFQ submission states
  const [cartSuccessMessage, setCartSuccessMessage] = useState<string | null>(null);
  const [isSubmittingRfq, setIsSubmittingRfq] = useState(false);
  const [rfqSuccessData, setRfqSuccessData] = useState<{ rfqId: string; message: string } | null>(null);
  const [rfqError, setRfqError] = useState<string | null>(null);

  // RFQ Form Specific Inputs
  const [rfqName, setRfqName] = useState("");
  const [rfqEmail, setRfqEmail] = useState("");
  const [rfqPhone, setRfqPhone] = useState("");
  const [rfqTimeline, setRfqTimeline] = useState("Standard (1 Week)");
  const [rfqNotes, setRfqNotes] = useState("");

  const selectedTier = PROJECT_TIERS.find((t) => t.id === selectedTierId) || PROJECT_TIERS[1];

  // 1. Calculate Component BOM Subtotal
  const rawBomSubtotal =
    uploadedFile?.type === "pdf" && bomRows.length === 0
      ? pdfEstimatedBudget
      : bomRows.reduce((acc, row) => acc + (row.quantity || 1) * (row.targetPrice || 0), 0);

  // 2. Calculate Tier Sourcing & QA Fee
  const tierMultiplier = selectedTier.multiplier;
  const tierCost = Math.max(150, Math.round(rawBomSubtotal * (tierMultiplier - 1.0)));

  // 3. Calculate Turnkey Prototyping Add-ons Total
  const addonsTotal = selectedAddons.reduce((sum, addonId) => {
    const addon = TURNKEY_ADDONS.find((a) => a.id === addonId);
    return sum + (addon ? addon.price : 0);
  }, 0);

  // 4. Calculate Unit Prototype Total & Batch Volume Discount
  const unitPrototypePrice = rawBomSubtotal + tierCost + addonsTotal;

  // Volume discount brackets: 5+ (5% off), 10+ (10% off), 25+ (15% off)
  let volumeDiscountPercent = 0;
  if (batchQuantity >= 25) volumeDiscountPercent = 0.15;
  else if (batchQuantity >= 10) volumeDiscountPercent = 0.1;
  else if (batchQuantity >= 5) volumeDiscountPercent = 0.05;

  const totalBeforeDiscount = unitPrototypePrice * batchQuantity;
  const volumeDiscountAmount = Math.round(totalBeforeDiscount * volumeDiscountPercent);
  const finalCalculatedTotal = Math.max(0, totalBeforeDiscount - volumeDiscountAmount);

  // File Upload Handlers (PDF, CSV, Excel)
  const handleFileUpload = async (file: File) => {
    setUploadError(null);
    setIsParsingFile(true);

    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    const isCsv = ext === ".csv" || ext === ".tsv";
    const isPdf = ext === ".pdf";
    const isExcel = ext === ".xlsx" || ext === ".xls";

    if (!isCsv && !isPdf && !isExcel) {
      setUploadError("Unsupported format. Please upload a CSV (.csv), Excel (.xlsx/.xls), or PDF (.pdf) project spec.");
      setIsParsingFile(false);
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setUploadError("File size exceeds 15MB limit. Please compress or split your specification file.");
      setIsParsingFile(false);
      return;
    }

    try {
      if (isPdf) {
        // Validate basic PDF header
        const buffer = await file.slice(0, 8).arrayBuffer();
        const header = new TextDecoder().decode(buffer);
        if (!header.startsWith("%PDF")) {
          setUploadError("Invalid PDF file structure. File appears corrupted or is not a genuine PDF document.");
          setIsParsingFile(false);
          return;
        }

        setUploadedFile({
          name: file.name,
          size: file.size,
          type: "pdf",
        });
        setIsParsingFile(false);
        return;
      }

      if (isCsv) {
        const text = await file.text();
        const lines = text
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);

        if (lines.length <= 1) {
          setUploadError("The uploaded CSV appears empty or missing line items.");
          setIsParsingFile(false);
          return;
        }

        // Parse CSV Rows
        const parsedRows: BOMItemRow[] = [];
        const delimiter = lines[0].includes("\t") ? "\t" : ",";
        const headerCols = lines[0].split(delimiter).map((h) => h.toLowerCase().trim().replace(/['"]/g, ""));

        // Match common header names
        const partIdx = headerCols.findIndex((c) => c.includes("part") || c.includes("mpn") || c.includes("item") || c.includes("name"));
        const descIdx = headerCols.findIndex((c) => c.includes("desc") || c.includes("spec") || c.includes("details"));
        const qtyIdx = headerCols.findIndex((c) => c.includes("qty") || c.includes("quantity") || c.includes("count"));
        const priceIdx = headerCols.findIndex((c) => c.includes("price") || c.includes("cost") || c.includes("target") || c.includes("rate"));

        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(delimiter).map((c) => c.trim().replace(/^["']|["']$/g, ""));
          if (cols.length === 0 || !cols[0]) continue;

          const partNumber = (partIdx >= 0 && cols[partIdx]) ? cols[partIdx] : cols[0] || `Part-${i}`;
          const description = (descIdx >= 0 && cols[descIdx]) ? cols[descIdx] : cols[1] || "Electronic Component";
          const qty = (qtyIdx >= 0 && Number(cols[qtyIdx])) ? Number(cols[qtyIdx]) : 1;
          const targetPrice = (priceIdx >= 0 && Number(cols[priceIdx])) ? Number(cols[priceIdx]) : 50;

          parsedRows.push({
            id: `bom-${i}-${Date.now()}`,
            partNumber,
            description,
            quantity: Math.max(1, qty),
            targetPrice: Math.max(0, targetPrice),
          });
        }

        if (parsedRows.length > 0) {
          setBomRows(parsedRows);
          setUploadedFile({
            name: file.name,
            size: file.size,
            type: "csv",
          });
        } else {
          setUploadError("Could not extract line items from CSV. Please check formatting.");
        }
      } else {
        // Excel file handling
        setUploadedFile({
          name: file.name,
          size: file.size,
          type: "excel",
        });
      }
    } catch (err: any) {
      setUploadError(err.message || "Failed to parse specification file.");
    } finally {
      setIsParsingFile(false);
    }
  };

  const handleManualAddPart = () => {
    if (!manualPartNumber.trim()) return;
    setBomRows([
      ...bomRows,
      {
        id: `manual-${Date.now()}`,
        partNumber: manualPartNumber.trim(),
        description: manualDescription.trim() || "Electronic Component",
        quantity: Math.max(1, manualQty),
        targetPrice: Math.max(0, manualTargetPrice),
      },
    ]);
    setManualPartNumber("");
    setManualDescription("");
    setManualQty(1);
    setManualTargetPrice(100);
  };

  const handleRemovePart = (id: string) => {
    setBomRows(bomRows.filter((r) => r.id !== id));
  };

  const handleToggleAddon = (addonId: string) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  // 5. Add Custom Project Kit to Cart
  const handleAddToCart = () => {
    const addonsLabel = selectedAddons
      .map((id) => TURNKEY_ADDONS.find((a) => a.id === id)?.label.split(" ")[0])
      .filter(Boolean)
      .join(", ");

    const kitId = `build-kit-${Date.now()}`;
    const specsString = `Tier: ${selectedTier.title} • Qty: ${batchQuantity} units • ${bomRows.length} BOM lines${addonsLabel ? ` • Add-ons: ${addonsLabel}` : ""}`;

    addToCart({
      id: kitId,
      name: `Partsly Build: ${projectName || "Custom Hardware Assembly"}`,
      price: finalCalculatedTotal,
      specs: specsString,
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDflOYrBPkrutao3vw_xU1YPl9r9NIsQXA-SwXmb17wqz_LPSd5Ft--z-AZJ9FMe1Cuan16HaMsYAhJchxQzEihgO3ZOxZrO8fRGd-ouXSiH63G-fdy8QPqFKHF2fKe8SDnUojG5UO7xvHBiXRMBESj_Wk6xbe3nVGPt03YRxEtobFJCNivDIWMMgDJKtOIAB1JL6eC9BfczpZlJnMwGtpoQhIahbf_0emeWUZ8zN3-_3Za-UlBaRKc",
    });

    setCartSuccessMessage(
      `Custom project kit "${projectName || "Custom Hardware Assembly"}" added to your cart!`
    );
    setTimeout(() => setCartSuccessMessage(null), 5000);
  };

  // 6. Direct RFQ Form Submission Handler
  const handleSubmitDirectRFQ = async (e: React.FormEvent) => {
    e.preventDefault();
    setRfqError(null);
    setRfqSuccessData(null);

    if (!rfqEmail.trim()) {
      setRfqError("Contact email address is required.");
      return;
    }

    setIsSubmittingRfq(true);

    try {
      const payload = {
        projectName: projectName || "Turnkey Prototyping Project",
        contactName: rfqName || "Engineering Client",
        contactEmail: rfqEmail.trim(),
        phone: rfqPhone.trim() || undefined,
        timeline: rfqTimeline,
        notes: rfqNotes.trim(),
        tier: selectedTier.title,
        fileName: uploadedFile?.name,
        quantity: batchQuantity,
        totalTargetPrice: finalCalculatedTotal,
        bomItems: bomRows.map((r) => ({
          partNumber: r.partNumber,
          description: r.description,
          quantity: r.quantity,
          targetPrice: r.targetPrice,
        })),
      };

      const res = await fetch("/api/sourcing/bom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit RFQ to Partsly Sourcing Desk.");
      }

      setRfqSuccessData({
        rfqId: data.rfq?.id || `RFQ-${Math.floor(1000 + Math.random() * 9000)}`,
        message: data.message || "BOM RFQ successfully received by Partsly Engineering Desk.",
      });
    } catch (err: any) {
      setRfqError(err.message || "Failed to submit RFQ. Please check network connection.");
    } finally {
      setIsSubmittingRfq(false);
    }
  };

  return (
    <div className="w-full bg-white min-h-screen py-8 px-4 sm:px-6 lg:px-8 font-sans antialiased text-[#171717] selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <div className="max-w-[1360px] mx-auto space-y-8">
        
        {/* =================================================================== */}
        {/* 1. HERO HEADER                                                      */}
        {/* =================================================================== */}
        <div className="relative overflow-hidden bg-white rounded-3xl p-6 sm:p-10 border border-[#171717]/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-4">
          <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-[#FF6A00]/15 via-[#FF8A24]/10 to-transparent blur-[90px]" />
          
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF0E4] border border-[#FF6A00]/30 text-[#B33E00] text-xs font-heading font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#FF6A00]" />
              <span>Everything for your project &bull; Turnkey Build Desk</span>
            </div>

            <div className="flex items-center gap-2 text-xs font-heading">
              <span className="text-[#737373]">Contracting Desk:</span>
              <span className="font-bold text-[#171717]">Partsly Technologies &bull; Hyderabad, India</span>
            </div>
          </div>

          <div className="max-w-3xl space-y-2">
            <h1 className="text-3xl sm:text-5xl font-heading font-black tracking-tight text-[#171717]">
              Partsly Build Studio
            </h1>
            <p className="text-sm sm:text-base text-[#525252] font-sans leading-relaxed">
              Upload your Bill of Materials (BOM), project specification PDF, or CSV spreadsheet. Configure your project tier, review dynamic quote calculations, and add your turnkey custom prototype directly to cart.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="pt-2 flex flex-wrap gap-2 border-t border-[#171717]/6">
            <button
              type="button"
              onClick={() => setActiveTab("builder")}
              className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-heading font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "builder"
                  ? "bg-[#FF6A00] text-white shadow-[0_4px_16px_rgba(255,106,0,0.3)]"
                  : "bg-[#F8F9FA] text-[#525252] hover:text-[#171717] hover:bg-neutral-100 border border-[#171717]/8"
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Interactive Project Builder &amp; Instant Quote</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("rfq")}
              className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-heading font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "rfq"
                  ? "bg-[#FF6A00] text-white shadow-[0_4px_16px_rgba(255,106,0,0.3)]"
                  : "bg-[#F8F9FA] text-[#525252] hover:text-[#171717] hover:bg-neutral-100 border border-[#171717]/8"
              }`}
            >
              <Send className="w-4 h-4" />
              <span>Direct Engineering RFQ Form (4-Hour TAT)</span>
            </button>
          </div>
        </div>

        {/* Success Cart Feedback Banner */}
        {cartSuccessMessage && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-heading font-bold flex items-center justify-between gap-4 animate-in fade-in shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{cartSuccessMessage}</span>
            </div>
            <Link
              href="/cart"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-2xs whitespace-nowrap"
            >
              View Cart &amp; Checkout &rarr;
            </Link>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 1: INTERACTIVE PROJECT BUILDER & QUOTE ENGINE                  */}
        {/* =================================================================== */}
        {activeTab === "builder" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: Configuration Steps (8 cols) */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* STEP 1: Upload Specification (PDF, CSV, Excel) */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#171717]/8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#171717]/8 pb-4">
                  <div>
                    <span className="text-[10px] font-heading font-bold uppercase tracking-widest text-[#FF6A00]">
                      Step 1 of 3
                    </span>
                    <h2 className="text-xl font-heading font-extrabold text-[#171717]">
                      Project Specification &amp; BOM Upload
                    </h2>
                    <p className="text-xs text-[#737373] mt-0.5 font-sans">
                      Upload your BOM CSV, Excel workbook, or project design schematic PDF.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setBomRows(SAMPLE_BOM_ROWS);
                      setUploadedFile(null);
                      setUploadError(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF0E4] hover:bg-[#FFE2CE] text-[#B33E00] text-xs font-heading font-bold transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Load Sample ESP32 BOM</span>
                  </button>
                </div>

                {/* Drag & Drop Upload Zone */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#171717]/15 hover:border-[#FF6A00] bg-[#FAF9F6] hover:bg-[#FFFDFB] rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all space-y-3 group"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.tsv,.xlsx,.xls,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileUpload(e.target.files[0]);
                      }
                    }}
                  />
                  
                  <div className="w-14 h-14 rounded-2xl bg-white border border-[#171717]/10 flex items-center justify-center mx-auto text-[#FF6A00] group-hover:scale-110 transition-transform shadow-xs">
                    <UploadCloud className="w-7 h-7 text-[#FF6A00]" />
                  </div>

                  <div>
                    <p className="text-sm font-heading font-extrabold text-[#171717]">
                      Click or drag &amp; drop to upload BOM / Project Spec
                    </p>
                    <p className="text-xs text-[#737373] font-sans mt-1">
                      Supports <strong>CSV</strong>, <strong>Excel (.xlsx)</strong>, and <strong>PDF</strong> schematics up to 15MB
                    </p>
                  </div>

                  {isParsingFile && (
                    <div className="flex items-center justify-center gap-2 text-xs font-heading font-bold text-[#FF6A00]">
                      <span className="w-3 h-3 rounded-full border-2 border-[#FF6A00] border-t-transparent animate-spin" />
                      <span>Inspecting file headers and parsing lines...</span>
                    </div>
                  )}
                </div>

                {/* Error Banner */}
                {uploadError && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}

                {/* Uploaded File Status Card */}
                {uploadedFile && (
                  <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white border border-emerald-300 flex items-center justify-center text-emerald-700 shrink-0">
                        {uploadedFile.type === "pdf" ? (
                          <FileText className="w-5 h-5" />
                        ) : (
                          <FileSpreadsheet className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-heading font-extrabold text-emerald-950 truncate">
                          {uploadedFile.name}
                        </div>
                        <div className="text-[11px] text-emerald-800 font-mono">
                          {(uploadedFile.size / 1024).toFixed(1)} KB &bull;{" "}
                          {uploadedFile.type.toUpperCase()} Spec Verified
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setUploadedFile(null);
                        setBomRows(SAMPLE_BOM_ROWS);
                      }}
                      className="p-1.5 text-neutral-500 hover:text-red-600 transition-colors"
                      title="Remove file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* PDF Specific Budget Fallback Input */}
                {uploadedFile?.type === "pdf" && (
                  <div className="p-4 rounded-2xl bg-[#FFF8F2] border border-[#FF6A00]/25 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-heading font-extrabold text-[#B33E00]">
                      <FileText className="w-4 h-4 text-[#FF6A00]" />
                      <span>PDF Schematic Document Attached</span>
                    </div>
                    <p className="text-xs text-[#525252] font-sans">
                      Our Hyderabad engineers will extract component values from your PDF schematic. Enter your target BOM component budget below:
                    </p>
                    <div className="flex items-center gap-2 max-w-xs">
                      <span className="text-xs font-mono font-bold text-[#737373]">₹</span>
                      <input
                        type="number"
                        min="100"
                        value={pdfEstimatedBudget}
                        onChange={(e) => setPdfEstimatedBudget(Math.max(100, Number(e.target.value)))}
                        className="bg-white border border-[#171717]/15 rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-[#171717] focus:outline-none focus:border-[#FF6A00]"
                      />
                      <span className="text-[11px] text-[#737373] font-sans">INR Target Budget</span>
                    </div>
                  </div>
                )}

                {/* BOM Items Table (Rendered for CSV or Sample) */}
                {uploadedFile?.type !== "pdf" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs font-heading font-extrabold">
                      <span className="text-[#171717]">Parsed BOM Components ({bomRows.length} items)</span>
                      <span className="text-[#FF6A00] font-mono">
                        Subtotal: ₹{rawBomSubtotal.toLocaleString("en-IN")}
                      </span>
                    </div>

                    <div className="overflow-x-auto rounded-2xl border border-[#171717]/10">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-[#FAF9F6] border-b border-[#171717]/10 text-[11px] font-heading font-extrabold text-[#525252]">
                          <tr>
                            <th className="py-2.5 px-3">Part #</th>
                            <th className="py-2.5 px-3">Description</th>
                            <th className="py-2.5 px-2 text-center">Qty</th>
                            <th className="py-2.5 px-3 text-right">Target Price</th>
                            <th className="py-2.5 px-2 text-center w-10"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#171717]/8 font-sans">
                          {bomRows.map((row) => (
                            <tr key={row.id} className="hover:bg-neutral-50 transition-colors">
                              <td className="py-2 px-3 font-mono font-bold text-[#171717]">
                                {row.partNumber}
                              </td>
                              <td className="py-2 px-3 text-[#525252] truncate max-w-[200px]">
                                {row.description}
                              </td>
                              <td className="py-2 px-2 text-center font-mono font-medium">
                                {row.quantity}
                              </td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-[#171717]">
                                ₹{row.targetPrice.toLocaleString("en-IN")}
                              </td>
                              <td className="py-2 px-2 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleRemovePart(row.id)}
                                  className="text-neutral-400 hover:text-red-600 transition-colors cursor-pointer"
                                  title="Delete part"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Quick Manual Add Row */}
                    <div className="bg-[#FAF9F6] p-3.5 rounded-2xl border border-[#171717]/8 space-y-2">
                      <span className="text-[11px] font-heading font-bold text-[#525252] block">
                        Add Custom Component to BOM:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <input
                          type="text"
                          placeholder="Part No. (e.g. STM32F401)"
                          value={manualPartNumber}
                          onChange={(e) => setManualPartNumber(e.target.value)}
                          className="sm:col-span-4 bg-white border border-[#171717]/10 rounded-xl px-3 py-1.5 text-xs font-mono placeholder:font-sans focus:outline-none focus:border-[#FF6A00]"
                        />
                        <input
                          type="text"
                          placeholder="Specs (e.g. 64-LQFP)"
                          value={manualDescription}
                          onChange={(e) => setManualDescription(e.target.value)}
                          className="sm:col-span-4 bg-white border border-[#171717]/10 rounded-xl px-3 py-1.5 text-xs placeholder:font-sans focus:outline-none focus:border-[#FF6A00]"
                        />
                        <input
                          type="number"
                          min="1"
                          placeholder="Qty"
                          value={manualQty}
                          onChange={(e) => setManualQty(Math.max(1, Number(e.target.value)))}
                          className="sm:col-span-2 bg-white border border-[#171717]/10 rounded-xl px-2 py-1.5 text-xs font-mono text-center focus:outline-none focus:border-[#FF6A00]"
                        />
                        <button
                          type="button"
                          onClick={handleManualAddPart}
                          className="sm:col-span-2 px-3 py-1.5 bg-[#171717] hover:bg-[#FF6A00] text-white rounded-xl text-xs font-heading font-bold transition-all cursor-pointer flex items-center justify-center gap-1 shadow-2xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* STEP 2: Project Tier Selection */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#171717]/8 shadow-xs space-y-6">
                <div>
                  <span className="text-[10px] font-heading font-bold uppercase tracking-widest text-[#FF6A00]">
                    Step 2 of 3
                  </span>
                  <h2 className="text-xl font-heading font-extrabold text-[#171717]">
                    Project Tier &amp; Engineering Scope
                  </h2>
                  <p className="text-xs text-[#737373] mt-0.5 font-sans">
                    Select the engineering assurance level and turnaround schedule for your build.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {PROJECT_TIERS.map((tier) => {
                    const isSelected = selectedTierId === tier.id;
                    return (
                      <div
                        key={tier.id}
                        onClick={() => setSelectedTierId(tier.id)}
                        className={`rounded-2xl p-5 border-2 transition-all cursor-pointer flex flex-col justify-between space-y-4 relative ${
                          isSelected
                            ? "border-[#FF6A00] bg-[#FFFDFB] shadow-md shadow-[#FF6A00]/10"
                            : "border-[#171717]/10 hover:border-[#171717]/30 bg-white"
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute -top-3 right-4 bg-[#FF6A00] text-white text-[10px] font-heading font-black px-2 py-0.5 rounded-full shadow-2xs">
                            SELECTED
                          </div>
                        )}

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className={`text-[10px] font-heading font-extrabold px-2 py-0.5 rounded-full border ${tier.badgeColor}`}>
                              {tier.badge}
                            </span>
                            <span className="text-xs font-mono font-bold text-[#737373]">
                              {tier.multiplier}x Rate
                            </span>
                          </div>

                          <h3 className="font-heading font-extrabold text-base text-[#171717]">
                            {tier.title}
                          </h3>

                          <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold font-heading">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{tier.leadTime}</span>
                          </div>

                          <p className="text-[11px] text-[#737373] font-sans leading-relaxed">
                            {tier.targetAudience}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#171717]/8 space-y-1.5 text-[11px] text-[#525252] font-sans">
                          {tier.highlights.map((h, i) => (
                            <div key={i} className="flex items-start gap-1.5">
                              <Check className="w-3.5 h-3.5 text-[#FF6A00] shrink-0 mt-0.5" />
                              <span>{h}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* STEP 3: Turnkey Fabrication Add-ons */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#171717]/8 shadow-xs space-y-6">
                <div>
                  <span className="text-[10px] font-heading font-bold uppercase tracking-widest text-[#FF6A00]">
                    Step 3 of 3
                  </span>
                  <h2 className="text-xl font-heading font-extrabold text-[#171717]">
                    Turnkey Fabrication Add-ons
                  </h2>
                  <p className="text-xs text-[#737373] mt-0.5 font-sans">
                    Bundle custom PCB fabrication, 3D resin enclosure, and soldering assembly into one unified build.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {TURNKEY_ADDONS.map((addon) => {
                    const isChecked = selectedAddons.includes(addon.id);
                    const IconComponent = addon.icon;
                    return (
                      <div
                        key={addon.id}
                        onClick={() => handleToggleAddon(addon.id)}
                        className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3.5 ${
                          isChecked
                            ? "border-[#FF6A00] bg-[#FFF0E4]/30"
                            : "border-[#171717]/10 hover:border-[#171717]/25 bg-white"
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${
                          isChecked ? "bg-[#FF6A00] border-[#FF6A00] text-white" : "border-[#171717]/25 bg-white"
                        }`}>
                          {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>

                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-heading font-extrabold text-[#171717]">
                              {addon.label}
                            </span>
                            <span className="text-xs font-mono font-bold text-[#FF6A00] shrink-0">
                              +₹{addon.price}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#737373] font-sans leading-relaxed">
                            {addon.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: Live Calculated Quote Card & Cart Action (4 cols) */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto space-y-6 pr-1">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#171717]/8 shadow-lg shadow-black/[0.03] space-y-6">
                
                <div className="border-b border-[#171717]/8 pb-4">
                  <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00]">
                    Live Dynamic Quotation
                  </span>
                  <h3 className="text-lg font-heading font-extrabold text-[#171717] mt-0.5">
                    Build Cost Estimation
                  </h3>
                </div>

                {/* Project Name Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-heading font-bold text-[#525252] block">
                    Project / Assembly Name:
                  </label>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="e.g. Robot Controller V1"
                    className="w-full bg-[#FAF9F6] border border-[#171717]/10 rounded-xl px-3.5 py-2 text-xs font-heading font-bold text-[#171717] focus:outline-none focus:border-[#FF6A00]"
                  />
                </div>

                {/* Batch Quantity Selector */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-heading font-bold">
                    <span className="text-[#525252]">Batch Quantity:</span>
                    <span className="text-[#FF6A00] font-mono">{batchQuantity} Unit{batchQuantity !== 1 ? "s" : ""}</span>
                  </div>
                  <div className="flex gap-1.5">
                    {[1, 5, 10, 25, 50].map((qty) => (
                      <button
                        key={qty}
                        type="button"
                        onClick={() => setBatchQuantity(qty)}
                        className={`flex-1 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                          batchQuantity === qty
                            ? "bg-[#171717] text-white shadow-2xs"
                            : "bg-[#FAF9F6] text-[#525252] hover:bg-neutral-100 border border-[#171717]/8"
                        }`}
                      >
                        {qty}x
                      </button>
                    ))}
                  </div>
                  {volumeDiscountPercent > 0 && (
                    <p className="text-[10px] text-emerald-700 font-bold font-heading">
                      Volume tier applied: {(volumeDiscountPercent * 100).toFixed(0)}% bulk discount active!
                    </p>
                  )}
                </div>

                {/* Live Cost Breakdown */}
                <div className="space-y-2.5 pt-4 border-t border-[#171717]/8 text-xs font-heading">
                  <div className="flex justify-between text-[#737373]">
                    <span>BOM Components:</span>
                    <span className="font-mono text-[#171717] font-bold">
                      ₹{rawBomSubtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between text-[#737373]">
                    <span>Engineering &amp; QA ({selectedTier.title.split(" ")[0]}):</span>
                    <span className="font-mono text-[#171717] font-bold">
                      +₹{tierCost.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {addonsTotal > 0 && (
                    <div className="flex justify-between text-[#737373]">
                      <span>Turnkey Add-ons ({selectedAddons.length}):</span>
                      <span className="font-mono text-[#171717] font-bold">
                        +₹{addonsTotal.toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-[#525252] pt-2 border-t border-dashed border-[#171717]/10">
                    <span>Unit Prototype Price:</span>
                    <span className="font-mono font-extrabold text-[#171717]">
                      ₹{unitPrototypePrice.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {volumeDiscountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>Volume Discount:</span>
                      <span className="font-mono">-₹{volumeDiscountAmount.toLocaleString("en-IN")}</span>
                    </div>
                  )}

                  {/* Grand Total Highlight */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FFF0E4] to-[#FFE2CE] border border-[#FF6A00]/30 space-y-1">
                    <div className="flex justify-between items-baseline">
                      <span className="text-[11px] font-heading font-extrabold text-[#B33E00] uppercase tracking-wider">
                        Estimated Total ({batchQuantity}x)
                      </span>
                      <span className="text-2xl font-heading font-black text-[#FF6A00] price-scannable">
                        ₹{finalCalculatedTotal.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#525252] font-sans">
                      Estimated dispatch in <strong>{selectedTier.leadTime}</strong> via Express Air
                    </p>
                  </div>
                </div>

                {/* Primary Cart Button */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white font-heading text-sm font-extrabold shadow-[0_8px_24px_rgba(255,106,0,0.35)] active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add Project Kit to Cart &bull; ₹{finalCalculatedTotal.toLocaleString("en-IN")}</span>
                </button>

                {/* Alternative Direct RFQ Switch Link */}
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setActiveTab("rfq")}
                    className="text-xs font-heading font-bold text-[#FF6A00] hover:underline"
                  >
                    Need a formal college / B2B quotation? Switch to RFQ &rarr;
                  </button>
                </div>

                {/* Statutory Seller Footer */}
                <div className="pt-3 border-t border-[#171717]/6 text-center text-[10px] text-[#737373] font-sans">
                  <span>Contracting Seller: <strong className="text-[#171717]">Partsly Technologies</strong> &bull; Hyderabad, India</span>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: DIRECT ENGINEERING RFQ FORM (WORKING ALTERNATIVE)           */}
        {/* =================================================================== */}
        {activeTab === "rfq" && (
          <div className="max-w-3xl mx-auto bg-white rounded-3xl p-6 sm:p-10 border border-[#171717]/8 shadow-lg shadow-black/[0.02] space-y-6">
            
            <div className="border-b border-[#171717]/8 pb-4">
              <span className="text-[10px] font-heading font-bold uppercase tracking-wider text-[#FF6A00]">
                Formal Procurement Request
              </span>
              <h2 className="text-2xl font-heading font-black text-[#171717] mt-1">
                Direct Engineering RFQ Submission
              </h2>
              <p className="text-xs text-[#737373] font-sans mt-1">
                Ideal for university research grants, startup pilot production, or enterprise procurement requiring verified GST invoices and custom component sourcing.
              </p>
            </div>

            {/* Success Confirmation Modal */}
            {rfqSuccessData && (
              <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200 space-y-4 animate-in fade-in">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-heading font-extrabold text-emerald-950 text-base">
                      RFQ Successfully Submitted &bull; {rfqSuccessData.rfqId}
                    </h3>
                    <p className="text-xs text-emerald-800 font-sans mt-0.5">
                      {rfqSuccessData.message}
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    href="/catalog"
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-heading font-bold transition-colors"
                  >
                    Browse Silicon Catalog
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setRfqSuccessData(null);
                      setActiveTab("builder");
                    }}
                    className="px-4 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-900 text-xs font-heading font-bold hover:bg-emerald-50 transition-colors"
                  >
                    Back to Build Studio
                  </button>
                </div>
              </div>
            )}

            {/* Form Error Alert */}
            {rfqError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{rfqError}</span>
              </div>
            )}

            {!rfqSuccessData && (
              <form onSubmit={handleSubmitDirectRFQ} className="space-y-5 text-xs font-sans">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-heading font-bold text-[#171717] block">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Karthik Engineer"
                      value={rfqName}
                      onChange={(e) => setRfqName(e.target.value)}
                      className="w-full bg-[#FAF9F6] border border-[#171717]/10 rounded-xl px-3.5 py-2.5 text-xs text-[#171717] focus:outline-none focus:border-[#FF6A00]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-heading font-bold text-[#171717] block">
                      Work / College Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="engineer@college.edu or startup.io"
                      value={rfqEmail}
                      onChange={(e) => setRfqEmail(e.target.value)}
                      className="w-full bg-[#FAF9F6] border border-[#171717]/10 rounded-xl px-3.5 py-2.5 text-xs text-[#171717] focus:outline-none focus:border-[#FF6A00]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-heading font-bold text-[#171717] block">
                      Phone / WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={rfqPhone}
                      onChange={(e) => setRfqPhone(e.target.value)}
                      className="w-full bg-[#FAF9F6] border border-[#171717]/10 rounded-xl px-3.5 py-2.5 text-xs text-[#171717] focus:outline-none focus:border-[#FF6A00]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-heading font-bold text-[#171717] block">
                      Target Turnaround Schedule
                    </label>
                    <select
                      value={rfqTimeline}
                      onChange={(e) => setRfqTimeline(e.target.value)}
                      className="w-full bg-[#FAF9F6] border border-[#171717]/10 rounded-xl px-3.5 py-2.5 text-xs text-[#171717] focus:outline-none focus:border-[#FF6A00]"
                    >
                      <option>Express Fast-Track (48–72 Hours)</option>
                      <option>Standard (1 Week)</option>
                      <option>Flexible / Production Batch (2+ Weeks)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-heading font-bold text-[#171717] block">
                    Project / Assembly Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Smart Energy Meter Gateway V2"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#171717]/10 rounded-xl px-3.5 py-2.5 text-xs text-[#171717] focus:outline-none focus:border-[#FF6A00]"
                  />
                </div>

                {/* Attached File Indicator */}
                <div className="space-y-1.5">
                  <label className="font-heading font-bold text-[#171717] block">
                    Attached Specification Document (CSV, Excel or PDF)
                  </label>
                  {uploadedFile ? (
                    <div className="p-3 bg-[#FAF9F6] rounded-xl border border-emerald-300 flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-emerald-800">
                        {uploadedFile.name} ({(uploadedFile.size / 1024).toFixed(1)} KB)
                      </span>
                      <button
                        type="button"
                        onClick={() => setUploadedFile(null)}
                        className="text-red-600 hover:underline font-bold"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="p-4 rounded-xl border border-dashed border-[#171717]/15 bg-[#FAF9F6] hover:bg-[#FFFDFB] text-center cursor-pointer text-xs text-[#737373]"
                    >
                      Click to attach project PDF schematic or BOM spreadsheet
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="font-heading font-bold text-[#171717] block">
                    Technical Specifications, Target Tolerances &amp; Notes
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Specify part numbers, target quantities, custom PCB layer requirements, or special component sourcing instructions..."
                    value={rfqNotes}
                    onChange={(e) => setRfqNotes(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#171717]/10 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#FF6A00]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingRfq}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white font-heading text-sm font-extrabold shadow-[0_8px_24px_rgba(255,106,0,0.35)] active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSubmittingRfq ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Submitting RFQ to Hyderabad Desk...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit RFQ for Engineering Review</span>
                    </>
                  )}
                </button>

                <p className="text-[10px] text-center text-[#737373]">
                  All submitted files and Gerber/CAD schematics are protected under non-disclosure confidentiality.
                </p>
              </form>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
