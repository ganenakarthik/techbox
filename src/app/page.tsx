"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ShoppingCart,
  Heart,
  Cpu,
  Tv,
  Network,
  ShieldCheck,
  Wifi,
  Cable,
  Usb,
  Zap,
  Eye,
  Layers,
  Box,
  FileSpreadsheet,
  Upload,
  BookOpen,
  Truck,
  FileText,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { COMPONENTS_CATALOG, ComponentItem } from "@/data/componentsCatalog";
import { CircuitTraceAccent } from "@/components/ui/SignatureVisuals";
import { FavoriteHeartButton } from "@/components/ui/FavoriteHeartButton";
import { CopyChip } from "@/components/ui/CopyChip";
import dynamic from "next/dynamic";
const QuickViewModal = dynamic(() => import("@/components/QuickViewModal").then((m) => m.QuickViewModal), { ssr: false });

const SPEC_ICONS: Record<string, React.ElementType> = {
  memory: Cpu,
  tv: Tv,
  lan: Network,
  verified: ShieldCheck,
  wifi: Wifi,
  cable: Cable,
  usb: Usb,
};

const FEATURED_CATEGORIES = [
  {
    id: "raspberry-pi",
    name: "Raspberry Pi",
    subtitle: "Pi 4, 5, Zero, Pico",
    link: "/catalog?search=Raspberry+Pi",
    image: "/products/raspberry-pi-4-clean.webp",
  },
  {
    id: "arduino",
    name: "Arduino",
    subtitle: "Uno, Nano, Mega, Kits",
    link: "/catalog?search=Arduino",
    image: "/products/arduino-uno-clean.png",
  },
  {
    id: "esp32",
    name: "ESP32 & Wireless",
    subtitle: "Wi-Fi, Bluetooth, LoRa",
    link: "/catalog?search=ESP32",
    image: "/products/esp32-clean.webp",
  },
  {
    id: "sensors",
    name: "Sensors & Modules",
    subtitle: "Temp, Motion, Gas, IMU",
    link: "/catalog?category=Sensors",
    image: "/products/bme280.jpg",
  },
  {
    id: "motors",
    name: "Motors & Robotics",
    subtitle: "Stepper, DC, Servo, Drivers",
    link: "/catalog?category=Motors",
    image: "/products/nema17.jpg",
  },
  {
    id: "power",
    name: "Power & Battery",
    subtitle: "BMS, Buck/Boost, USB-C",
    link: "/catalog?category=Power",
    image: "/products/lm2596.jpg",
  },
  {
    id: "pcb",
    name: "Custom PCB Fab",
    subtitle: "Gerber DRC, 2-6 Layers",
    link: "/pcb",
    image: "/products/pcb-fab.jpg",
  },
  {
    id: "3d-printing",
    name: "3D Printing",
    subtitle: "PLA+, PETG Enclosures",
    link: "/3d-printing",
    image: "/products/petg-filament.jpg",
  },
];

export default function HomePage() {
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [addedCardId, setAddedCardId] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<ComponentItem | null>(null);

  const handleAddToCart = (product: ComponentItem) => {
    addToCart(product);
    setAddedCardId(product.id);
    setToastMessage(`Added "${product.name}" to cart`);
    setTimeout(() => setAddedCardId(null), 1800);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const dealProducts = COMPONENTS_CATALOG.filter(
    (p) =>
      p.badge === "Bestseller" ||
      p.badge === "Limited Deal" ||
      (p.originalPrice && p.originalPrice > p.price)
  );

  const devBoardProducts = COMPONENTS_CATALOG.filter((p) => p.category === "Development Boards").slice(0, 8);
  const sensorProducts = COMPONENTS_CATALOG.filter((p) => p.category === "Sensors").slice(0, 8);

  const formatShortSpec = (specs?: string) => {
    if (!specs) return "Verified Genuine SKU";
    const parts = specs.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length <= 1) return specs;
    return parts.slice(0, 3).join(" · ");
  };

  const renderProductCard = (product: ComponentItem) => {
    const discountPercent = product.originalPrice
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

    const isSaved = wishlist.includes(product.id);
    const isJustAdded = addedCardId === product.id;
    const isLowStock = product.inStockCount !== undefined && product.inStockCount > 0 && product.inStockCount <= 10;
    const operatingVoltage = product.techSpecs?.["Operating Voltage"];

    return (
      <div
        key={product.id}
        className="group relative h-full flex flex-col justify-between rounded-2xl sm:rounded-[28px] bg-white p-3 sm:p-5 border border-[#171717]/8 hover:border-[#FF6A00]/50 shadow-[0_2px_16px_rgba(0,0,0,0.03)] product-card-lift signature-surface select-none"
      >
        {/* Hardware Stage Container */}
        <div className="relative w-full h-36 sm:h-56 rounded-xl sm:rounded-[22px] bg-gradient-to-b from-[#FBFBFC] via-[#F8F8FA] to-[#F3F4F6] p-2.5 sm:p-4 flex items-center justify-center transition-all duration-300 group-hover:bg-[#FFF6EF] border border-[#171717]/5 overflow-hidden">
          {/* Ambient Orange Diffuse Glow */}
          <div className="pointer-events-none absolute inset-0 bg-radial from-[#FF6A00]/14 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Stock Status Badge (Top-Left) */}
          <div className="absolute top-2 sm:top-3 left-2 sm:left-3 z-10 flex flex-col gap-1 items-start">
            {isLowStock ? (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-300 text-[9px] sm:text-[10px] font-heading font-extrabold shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                <span>Only {product.inStockCount} left</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-md border border-emerald-500/20 text-[9px] sm:text-[10px] font-heading font-extrabold text-emerald-800 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 pulse-status" />
                <span>In Stock</span>
              </span>
            )}
            {product.badge && (
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-md border border-[#171717]/10 text-[9px] font-heading font-extrabold text-[#171717] shadow-2xs">
                {product.badge}
              </span>
            )}
          </div>

          {/* Floating Wishlist Heart (Top-Right) */}
          <FavoriteHeartButton
            isSaved={isSaved}
            onToggle={() => toggleWishlist(product.id)}
            className="absolute top-2 sm:top-3 right-2 sm:right-3 z-10"
          />

          {/* Quick View Button (Desktop Hover Only — Hidden on mobile to keep images unobstructed) */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            aria-label={`Quick View ${product.name}`}
            className="hidden sm:flex absolute bottom-3 left-1/2 -translate-x-1/2 z-20 opacity-0 group-hover:opacity-100 transition-all duration-200 bg-white/95 hover:bg-[#FF6A00] text-[#171717] hover:text-white px-3.5 py-1.5 rounded-full border border-[#171717]/10 text-[11px] font-heading font-extrabold shadow-sm items-center gap-1.5 cursor-pointer backdrop-blur-xs active:scale-95"
            title="Quick View Specs"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </button>

          {/* Clean Floating Centered Hardware Image */}
          <Link href={`/product/${product.id}`} className="w-full h-full flex items-center justify-center p-1 sm:p-2">
            <Image
              src={product.image.replace(/\?v=\d+/, "")}
              alt={product.name}
              width={240}
              height={180}
              sizes="(max-width: 640px) 120px, (max-width: 1024px) 180px, 220px"
              loading="lazy"
              className="max-h-full max-w-full object-contain mix-blend-multiply drop-shadow-md group-hover:scale-106 transition-all duration-300 ease-out"
            />
          </Link>
        </div>

        {/* Product Information */}
        <div className="flex-1 flex flex-col pt-2.5 sm:pt-4">
          {/* Manufacturer */}
          <div className="flex items-center justify-between text-[10px] sm:text-[11px]">
            <span className="font-mono font-bold text-[#525252] uppercase tracking-wider truncate">
              {product.manufacturer}
            </span>
          </div>

          {/* Product Name */}
          <Link href={`/product/${product.id}`} className="mt-1 block">
            <h3 className="font-heading font-black text-xs sm:text-[15px] text-[#171717] group-hover:text-[#FF6A00] transition-colors leading-snug line-clamp-2 min-h-[2rem] sm:min-h-[2.5rem]">
              {product.name}
            </h3>
          </Link>

          {/* Hardware Specs Chips */}
          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            {operatingVoltage && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#FFF0E4] border border-[#FF6A00]/20 text-[9px] sm:text-[10px] font-heading font-bold text-[#C2410C]">
                <Zap className="w-2.5 h-2.5" /> {operatingVoltage}
              </span>
            )}
            <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#F4F4F6] border border-[#E4E4E7] text-[10px] font-sans font-medium text-[#404040]">
              {formatShortSpec(product.specs)}
            </span>
          </div>

          {/* Pricing Row */}
          <div className="mt-auto pt-2.5 sm:pt-3 flex items-baseline justify-between gap-1 flex-wrap">
            <div className="flex items-baseline gap-1">
              <span className="font-heading text-base sm:text-2xl font-black text-[#171717] tracking-tight tabular-nums">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              {product.originalPrice && (
                <span className="text-[10px] sm:text-xs text-[#525252] line-through font-mono font-medium">
                  ₹{product.originalPrice.toLocaleString("en-IN")}
                </span>
              )}
            </div>

            {discountPercent && (
              <span className="text-[9px] sm:text-[10px] font-heading font-extrabold text-white bg-emerald-800 px-1.5 sm:px-2 py-0.5 rounded-full shadow-2xs">
                {discountPercent}% OFF
              </span>
            )}
          </div>
        </div>

        {/* Add to Cart Button */}
        <div className="pt-2.5 mt-2.5 border-t border-[#171717]/6">
          <button
            onClick={() => handleAddToCart(product)}
            aria-label={`Add ${product.name} to cart`}
            className={`w-full h-9 sm:h-11 rounded-xl sm:rounded-2xl font-heading text-[11px] sm:text-xs font-extrabold transition-all duration-300 ease-out flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer shadow-xs active:scale-[0.98] ${
              isJustAdded
                ? "bg-emerald-600 text-white shadow-emerald-500/25 animate-btn-success"
                : "bg-[#171717] hover:bg-[#FF6A00] text-white hover:shadow-[0_6px_20px_rgba(255,106,0,0.35)]"
            }`}
          >
            {isJustAdded ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5 text-white" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="relative min-h-screen bg-white text-[#171717] overflow-x-clip selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-200">
          <div className="flex items-center gap-3 liquid-glass-panel text-[#171717] px-5 py-3.5 rounded-2xl shadow-[0_12px_40px_rgba(255,106,0,0.22)] border border-[#FF6A00]/30">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF6A00] pulse-status shadow-[0_0_8px_#FF6A00]" />
            <span className="font-heading text-xs sm:text-sm font-bold">{toastMessage}</span>
            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="Open cart drawer"
              className="ml-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white text-xs font-heading font-semibold transition-all shadow-xs active:scale-95 cursor-pointer"
            >
              Open Cart &rarr;
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. REDESIGNED HERO SECTION: PLATFORM SHOWCASE (NOT A SINGLE RASPI STORE)  */}
      {/* ========================================================================= */}
      <section className="relative w-full bg-white select-none overflow-hidden pt-4 pb-7 sm:pt-7 sm:pb-10 border-b border-[#171717]/6">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Column (Platform Value Proposition, Clear Unified CTAs, Trust Guarantees) */}
            <div className="lg:col-span-7 space-y-3.5 text-left relative z-10 flex flex-col">
              {/* Authenticity & Dispatch Assurance Tag */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF0E4] border border-[#FF6A00]/25 text-[#C2410C] text-[10px] sm:text-xs font-heading font-extrabold uppercase tracking-wider w-fit">
                <span className="w-2 h-2 rounded-full bg-[#FF6A00] animate-pulse" />
                <span>India&apos;s Hardware Procurement &amp; Rapid Fabrication Desk</span>
              </div>

              {/* Punchy Platform Heading */}
              <h1 className="font-heading text-2xl sm:text-4xl lg:text-[44px] font-black text-[#171717] tracking-tight leading-[1.14]">
                Electronic Components. <br className="hidden sm:inline" />
                <span className="text-[#FF6A00]">Engineering, Made On-Demand.</span>
              </h1>

              {/* Subtitle */}
              <p className="text-xs sm:text-sm text-[#525252] leading-relaxed max-w-xl font-sans">
                Source electronic components, procure hardware in bulk, and manufacture custom PCBs and 3D-printed enclosures — all in one place.
              </p>

              {/* Clear, Non-Competing CTAs */}
              <div className="pt-1.5 flex items-center gap-2.5 sm:gap-3 flex-wrap">
                {/* Primary Action: Explore Full Catalog */}
                <Link
                  href="/catalog"
                  className="flex-1 sm:flex-initial px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-[#FF6A00] hover:bg-[#E65F00] text-white font-heading font-extrabold text-xs sm:text-sm shadow-[0_4px_16px_rgba(255,106,0,0.3)] hover:shadow-[0_6px_22px_rgba(255,106,0,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Explore 228+ Components</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                {/* Secondary Action: Rapid Fabrication Labs */}
                <Link
                  href="/pcb"
                  className="px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-white hover:bg-[#FAF8F5] text-[#171717] hover:text-[#FF6A00] border border-[#171717]/14 hover:border-[#FF6A00]/40 font-heading font-bold text-xs sm:text-sm shadow-2xs hover:shadow-xs active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-[#FF6A00]" />
                  <span>Rapid PCB &amp; 3D Labs</span>
                </Link>
              </div>

              {/* Bulk BOM RFQ Link */}
              <div className="pt-0.5">
                <Link
                  href="/sourcing"
                  className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-[#525252] hover:text-[#FF6A00] transition-colors py-0.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#FF6A00]" />
                  <span>Have a volume project BOM? Upload Excel/CSV for Bulk RFQ &rarr;</span>
                </Link>
              </div>

              {/* Grounded Speed & Authenticity Assurances */}
              <div className="pt-3.5 mt-1 border-t border-[#171717]/8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] sm:text-xs font-heading font-bold text-[#171717]">
                <div className="flex items-center gap-1.5" title="Sourced directly from authorized OEM distributors & factory-sealed reels; batch tested.">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>100% Genuine Silicon &bull; OEM Verified</span>
                </div>
                <div className="flex items-center gap-1.5" title="Orders placed before 2:00 PM IST dispatched same day with express courier tracking.">
                  <Truck className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
                  <span>Same-Day Dispatch (Orders before 2 PM IST)</span>
                </div>
                <div className="flex items-center gap-1.5" title="Instant B2B GST tax invoice with 18% Input Tax Credit (ITC) for registered businesses.">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>GST Invoicing (18% ITC Input Credit)</span>
                </div>
              </div>
            </div>

            {/* Right Column: 4-Pillar Hardware Ecosystem Showcase Bento (Zero Single-Product Monopoly) */}
            <div className="lg:col-span-5 relative z-10">
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
                {/* Pillar 1: Development Boards & MCUs */}
                <Link
                  href="/catalog?category=Development+Boards"
                  className="group relative p-3 sm:p-4 rounded-2xl sm:rounded-[22px] bg-gradient-to-b from-[#FBFBFC] via-[#F8F8FA] to-[#F3F4F6] hover:bg-[#FFF6EF] border border-[#171717]/8 hover:border-[#FF6A00]/50 transition-all shadow-[0_2px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(255,106,0,0.12)] flex flex-col justify-between cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#171717]/10 text-[9.5px] sm:text-[10px] font-heading font-extrabold text-[#171717] shadow-2xs">
                      28+ Platforms
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#A3A3A3] group-hover:text-[#FF6A00] transition-colors" />
                  </div>
                  <div className="w-full h-20 sm:h-24 my-1 flex items-center justify-center p-1">
                    <Image
                      src="/products/raspberry-pi-4-clean.webp"
                      alt="Development Boards and Microcontrollers"
                      width={110}
                      height={90}
                      className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-300"
                    />
                  </div>
                  <div>
                    <h3 className="font-heading text-xs sm:text-sm font-black text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                      Dev Boards &amp; MCUs
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-[#525252] truncate font-sans">
                      ESP32, Pi 4, Arduino, STM32
                    </p>
                    <div className="mt-1 pt-1 border-t border-[#171717]/6 text-[10px] sm:text-[11px] font-heading font-extrabold text-[#C44D00]">
                      From ₹149 &bull; Ready to Ship
                    </div>
                  </div>
                </Link>

                {/* Pillar 2: Sensors & IoT Modules */}
                <Link
                  href="/catalog?category=Sensors"
                  className="group relative p-3 sm:p-4 rounded-2xl sm:rounded-[22px] bg-gradient-to-b from-[#FBFBFC] via-[#F8F8FA] to-[#F3F4F6] hover:bg-[#FFF6EF] border border-[#171717]/8 hover:border-[#FF6A00]/50 transition-all shadow-[0_2px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(255,106,0,0.12)] flex flex-col justify-between cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#171717]/10 text-[9.5px] sm:text-[10px] font-heading font-extrabold text-[#171717] shadow-2xs">
                      Precision IoT
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#A3A3A3] group-hover:text-[#FF6A00] transition-colors" />
                  </div>
                  <div className="w-full h-20 sm:h-24 my-1 flex items-center justify-center p-1">
                    <Image
                      src="/products/bme688-studio.jpg"
                      alt="Sensors and telemetry modules"
                      width={110}
                      height={90}
                      className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-300"
                    />
                  </div>
                  <div>
                    <h3 className="font-heading text-xs sm:text-sm font-black text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                      Sensors &amp; Telemetry
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-[#525252] truncate font-sans">
                      IMU, Temp, Gas, Optical
                    </p>
                    <div className="mt-1 pt-1 border-t border-[#171717]/6 text-[10px] sm:text-[11px] font-heading font-extrabold text-[#C44D00]">
                      From ₹89 &bull; Ready to Ship
                    </div>
                  </div>
                </Link>

                {/* Pillar 3: Custom PCB Fabrication */}
                <Link
                  href="/pcb"
                  className="group relative p-3 sm:p-4 rounded-2xl sm:rounded-[22px] bg-gradient-to-b from-[#FBFBFC] via-[#F8F8FA] to-[#F3F4F6] hover:bg-[#FFF6EF] border border-[#171717]/8 hover:border-[#FF6A00]/50 transition-all shadow-[0_2px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(255,106,0,0.12)] flex flex-col justify-between cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#171717]/10 text-[9.5px] sm:text-[10px] font-heading font-extrabold text-[#171717] shadow-2xs">
                      48–72h Fab
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#A3A3A3] group-hover:text-[#FF6A00] transition-colors" />
                  </div>
                  <div className="w-full h-20 sm:h-24 my-1 flex items-center justify-center p-1">
                    <Image
                      src="/products/pcb-fab-studio.jpg"
                      alt="Custom PCB Manufacturing"
                      width={110}
                      height={90}
                      className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-300"
                    />
                  </div>
                  <div>
                    <h3 className="font-heading text-xs sm:text-sm font-black text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                      Custom PCB Fab
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-[#525252] truncate font-sans">
                      1–6 Layers &bull; Instant DRC
                    </p>
                    <div className="mt-1 pt-1 border-t border-[#171717]/6 text-[10px] sm:text-[11px] font-heading font-extrabold text-[#C44D00]">
                      From ₹180 &bull; Upload Gerber
                    </div>
                  </div>
                </Link>

                {/* Pillar 4: On-Demand 3D Print Farm */}
                <Link
                  href="/3d-printing"
                  className="group relative p-3 sm:p-4 rounded-2xl sm:rounded-[22px] bg-gradient-to-b from-[#FBFBFC] via-[#F8F8FA] to-[#F3F4F6] hover:bg-[#FFF6EF] border border-[#171717]/8 hover:border-[#FF6A00]/50 transition-all shadow-[0_2px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(255,106,0,0.12)] flex flex-col justify-between cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#171717]/10 text-[9.5px] sm:text-[10px] font-heading font-extrabold text-[#171717] shadow-2xs">
                      24–48h Build
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#A3A3A3] group-hover:text-[#FF6A00] transition-colors" />
                  </div>
                  <div className="w-full h-20 sm:h-24 my-1 flex items-center justify-center p-1">
                    <Image
                      src="/products/3d-enclosure-studio.jpg"
                      alt="On-Demand 3D Printing Enclosures"
                      width={110}
                      height={90}
                      className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-300"
                    />
                  </div>
                  <div>
                    <h3 className="font-heading text-xs sm:text-sm font-black text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                      3D Print Farm
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-[#525252] truncate font-sans">
                      PLA+, PETG Enclosures
                    </p>
                    <div className="mt-1 pt-1 border-t border-[#171717]/6 text-[10px] sm:text-[11px] font-heading font-extrabold text-[#C44D00]">
                      From ₹99 &bull; Upload STL
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3.5 B2B & ENGINEERING SOURCING SECTION: BUILT FOR ENGINEERS & ENTERPRISES */}
      {/* ========================================================================= */}
      <section className="relative w-full bg-[#FAF9F6] py-10 sm:py-14 border-b border-[#171717]/8 select-none">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0E4] border border-[#FF6A00]/25 text-[#C2410C] text-[10px] sm:text-xs font-heading font-extrabold uppercase tracking-wider mb-2.5">
              <span>Enterprise &amp; Startup Hardware Desk</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-black text-[#171717] tracking-tight">
              Built for engineers. Ready for businesses.
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#525252] font-sans leading-relaxed">
              Source one component or procure an entire production BOM through one unified procurement workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Card 1: Bulk BOM Sourcing */}
            <div className="rounded-2xl sm:rounded-3xl bg-white p-6 border border-[#171717]/8 shadow-sm flex flex-col justify-between hover:border-[#FF6A00]/40 transition-all">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-[#FFF0E4] border border-[#FF6A00]/25 flex items-center justify-center text-[#FF6A00] mb-4">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717] mb-2">
                  Bulk BOM Sourcing
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed mb-4">
                  Upload your component list in Excel or CSV format. Our automated parser verifies stock across 228+ SKUs, flags obsolete parts, and generates volume quote pricing with a 7-day price lock guarantee.
                </p>
              </div>
              <Link
                href="/sourcing"
                className="inline-flex items-center gap-2 text-xs font-heading font-extrabold text-[#FF6A00] hover:text-[#E65F00] transition-colors pt-2 border-t border-[#171717]/6"
              >
                <span>Upload Project BOM</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Card 2: Turnkey Manufacturing Labs */}
            <div className="rounded-2xl sm:rounded-3xl bg-white p-6 border border-[#171717]/8 shadow-sm flex flex-col justify-between hover:border-[#FF6A00]/40 transition-all">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-[#FFF0E4] border border-[#FF6A00]/25 flex items-center justify-center text-[#FF6A00] mb-4">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717] mb-2">
                  Rapid Fabrication Labs
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed mb-4">
                  Order custom 2–6 layer FR4 PCBs with automated pre-flight Gerber DRC inspection. Print functional PLA+ and PETG enclosures with instant 3D slicing telemetry and zero upfront tooling setup costs.
                </p>
              </div>
              <Link
                href="/pcb"
                className="inline-flex items-center gap-2 text-xs font-heading font-extrabold text-[#FF6A00] hover:text-[#E65F00] transition-colors pt-2 border-t border-[#171717]/6"
              >
                <span>Configure Fabrication</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Card 3: Business Procurement Desk */}
            <div className="rounded-2xl sm:rounded-3xl bg-white p-6 border border-[#171717]/8 shadow-sm flex flex-col justify-between hover:border-[#FF6A00]/40 transition-all">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-[#FFF0E4] border border-[#FF6A00]/25 flex items-center justify-center text-[#FF6A00] mb-4">
                  <Truck className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717] mb-2">
                  Enterprise Hardware Desk
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed mb-4">
                  Need volume reels or recurring components for batch production? Access dedicated procurement managers, formal GST tax credit invoices, and Net-30 credit terms for approved corporate accounts.
                </p>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 text-xs font-heading font-extrabold text-[#FF6A00] hover:text-[#E65F00] transition-colors pt-2 border-t border-[#171717]/6"
              >
                <span>Business Procurement Enquiry</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. REDESIGNED ON-DEMAND SERVICES SECTION (CLEAR PRODUCTS CUSTOMERS BUY)    */}
      {/* ========================================================================= */}
      <section className="py-8 bg-[#FAF8F5] border-b border-[#171717]/8 select-none">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5">
            <div>
              <div className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#C2410C]">
                Manufacturing &amp; Sourcing Services
              </div>
              <h2 className="font-heading text-lg sm:text-2xl font-black text-[#171717]">
                On-Demand Engineering Services
              </h2>
            </div>
            <p className="text-xs text-[#525252] max-w-md font-sans">
              Fabricate custom circuit boards, rapid 3D printed enclosures, and bulk BOM procurement under one verified commercial tax invoice.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {/* Service 1: Custom PCB Manufacturing */}
            <Link
              href="/pcb"
              className="group relative p-5 rounded-3xl bg-white border border-[#171717]/8 hover:border-[#FF6A00]/50 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25 group-hover:scale-110 transition-transform">
                  <Layers className="w-5 h-5" />
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-heading font-extrabold border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>48–72hr Fabrication</span>
                </div>
                <h3 className="font-heading text-base font-black text-[#171717] group-hover:text-[#FF6A00] transition-colors">
                  Custom PCB Manufacturing
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed font-sans">
                  Instant Gerber DRC check, 1-6 layers, FR-4 TG150, HASL lead-free or ENIG gold finish from ₹180 with zero setup fees.
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-[#171717]/6 flex items-center justify-between text-xs font-heading font-extrabold text-[#C44D00]">
                <span>Upload Gerber File</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Service 2: On-Demand 3D Printing */}
            <Link
              href="/3d-printing"
              className="group relative p-5 rounded-3xl bg-white border border-[#171717]/8 hover:border-[#FF6A00]/50 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25 group-hover:scale-110 transition-transform">
                  <Box className="w-5 h-5" />
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[10px] font-heading font-extrabold border border-blue-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                  <span>24–48hr Print Farm Fab</span>
                </div>
                <h3 className="font-heading text-base font-black text-[#171717] group-hover:text-[#FF6A00] transition-colors">
                  On-Demand 3D Printing
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed font-sans">
                  Automated browser STL slicer with live pricing. Tough PLA+, PETG, and Resin electronic enclosures built for your boards.
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-[#171717]/6 flex items-center justify-between text-xs font-heading font-extrabold text-[#C44D00]">
                <span>Upload STL Model</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Service 3: Volume BOM Sourcing RFQ */}
            <Link
              href="/sourcing"
              className="group relative p-5 rounded-3xl bg-white border border-[#171717]/8 hover:border-[#FF6A00]/50 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25 group-hover:scale-110 transition-transform">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 text-[10px] font-heading font-extrabold border border-amber-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>Bulk Project Discounts</span>
                </div>
                <h3 className="font-heading text-base font-black text-[#171717] group-hover:text-[#FF6A00] transition-colors">
                  Volume BOM Sourcing
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed font-sans">
                  Upload your Excel or CSV Bill of Materials. Automated part matching with volume price breaks and single-box kitted dispatch.
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-[#171717]/6 flex items-center justify-between text-xs font-heading font-extrabold text-[#C44D00]">
                <span>Upload BOM Spreadsheet</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Service 4: Component Procurement */}
            <Link
              href="/catalog"
              className="group relative p-5 rounded-3xl bg-white border border-[#171717]/8 hover:border-[#FF6A00]/50 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25 group-hover:scale-110 transition-transform">
                  <Cpu className="w-5 h-5" />
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-900 text-[10px] font-heading font-extrabold border border-purple-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  <span>100% Genuine Silicon</span>
                </div>
                <h3 className="font-heading text-base font-black text-[#171717] group-hover:text-[#FF6A00] transition-colors">
                  Component Procurement
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed font-sans">
                  Genuine components procured through verified distributor networks for active ICs, sensors, MCUs, cut-tapes, and reels with batch traceability.
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-[#171717]/6 flex items-center justify-between text-xs font-heading font-extrabold text-[#C44D00]">
                <span>Browse All 228 Components</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. VERIFIED BRANDS & AUTHENTICITY ASSURANCE BAR (MARKETPLACE TRUST)       */}
      {/* ========================================================================= */}
      <section className="py-6 bg-white border-b border-[#171717]/8 select-none">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <span className="text-[10px] font-heading font-extrabold uppercase tracking-widest text-[#737373]">
              Authorized Distribution &amp; Genuine Ecosystems:
            </span>
            <div className="flex items-center gap-4 sm:gap-8 flex-wrap text-xs font-heading font-black text-[#171717]">
              {[
                "Raspberry Pi",
                "Arduino",
                "Espressif",
                "STMicroelectronics",
                "Texas Instruments",
                "Microchip",
                "Adafruit",
                "SparkFun",
              ].map((brand) => (
                <span key={brand} className="text-[#525252] hover:text-[#FF6A00] transition-colors cursor-pointer">
                  {brand}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. CATEGORY SECTION (EXACT MATCH: EXPLORE OUR HARDWARE CATEGORIES)         */}
      {/* ========================================================================= */}
      <section className="py-6 sm:py-10 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-4 sm:space-y-6">
          {/* Header Row */}
          <div className="flex items-end justify-between border-b border-[#171717]/8 pb-4">
            <div>
              <span className="text-[10px] sm:text-[11px] font-heading uppercase font-bold text-[#C44D00] tracking-wider block">
                SHOP BY CATEGORY
              </span>
              <h2 className="font-heading text-xl sm:text-3xl font-black text-[#171717] mt-0.5">
                Explore Our Hardware Categories
              </h2>
            </div>
            <Link
              href="/catalog"
              className="text-xs font-heading font-bold text-[#C44D00] hover:text-[#A83D00] flex items-center gap-1 group"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* 8-Column Responsive Category Card Grid with Tactile Lift & High Contrast */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
            {FEATURED_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={cat.link}
                className="group relative flex flex-col justify-between rounded-[22px] bg-white border border-[#171717]/8 hover:border-[#FF6A00]/50 p-3 sm:p-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.02)] category-card-lift text-left cursor-pointer active:scale-[0.98]"
              >
                {/* Top-Right subtle diagonal arrow */}
                <div className="absolute top-2.5 right-2.5 text-[#A3A3A3] group-hover:text-[#FF6A00] transition-colors">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>

                {/* Large, Clean Centered Product Image */}
                <div className="w-full h-24 sm:h-28 rounded-xl flex items-center justify-center p-2 mb-2">
                  <Image
                    src={cat.image.replace(/\?v=\d+/, "")}
                    alt={cat.name}
                    width={120}
                    height={112}
                    sizes="(max-width: 640px) 140px, 120px"
                    loading="lazy"
                    className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-300 ease-out"
                  />
                </div>

                {/* Bottom Row: Name + Subtitle + Orange Arrow Pill */}
                <div className="flex items-end justify-between gap-1 pt-1.5 border-t border-[#171717]/5">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-heading font-black text-xs sm:text-[13px] text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                      {cat.name}
                    </h3>
                    <p className="text-[10px] text-[#525252] font-medium truncate leading-tight mt-0.5">
                      {cat.subtitle}
                    </p>
                  </div>
                  <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#FFF0E4] group-hover:bg-[#FF6A00] text-[#FF6A00] group-hover:text-white flex items-center justify-center transition-colors flex-shrink-0 shadow-2xs">
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. TRENDING PRODUCTS & SILICON FLASH DEALS (DIRECT ADD TO CART)            */}
      {/* ========================================================================= */}
      <section className="py-6 sm:py-10 bg-[#F8F9FA] border-y border-[#FF6A00]/10">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white border border-[#FF6A00]/25 shadow-xs">
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              {/* Precision Semiconductor Hardware Icon (Replaced Childish Flash Sale Squircle) */}
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#FFF0E4] border border-[#FF6A00]/30 text-[#FF6A00] flex items-center justify-center shadow-xs flex-shrink-0">
                <Cpu className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF6A00]" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="font-heading text-lg sm:text-2xl font-black text-[#171717]">
                    Trending Components & Deals
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0E4] border border-[#FF6A00]/30 text-[#C2410C] text-[10px] font-heading font-extrabold uppercase tracking-wider flex items-center gap-1.5 shadow-2xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] animate-pulse" />
                    <span>Active In-Stock Lots</span>
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-[#525252] font-medium mt-0.5">
                  Pre-dispatch electrical testing with instant DOA replacement warranty
                </p>
              </div>
            </div>

            {/* Daily Operational Cutoff Badge (Zero Dark Patterns / Real Dispatch Information) */}
            <div className="flex items-center gap-2 bg-[#F8F9FA] px-3.5 py-2 rounded-2xl border border-[#171717]/8 text-xs font-heading font-bold text-[#171717] shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Daily Dispatch Cutoff: <strong className="text-[#C44D00]">4:00 PM IST</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {dealProducts.slice(0, 4).map(renderProductCard)}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. PROMOTIONAL SECTION (BOLD ORANGE GRADIENT & OFFERS)                    */}
      {/* ========================================================================= */}
      <section className="py-8 sm:py-12 bg-white border-b border-[#FF6A00]/10 overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Promo Card 1: Vibrant Electric Orange Gradient Banner */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FF6A00] via-[#FF8A24] to-[#FFA24C] p-5 sm:p-9 text-white shadow-[0_12px_36px_rgba(255,106,0,0.28)] flex flex-col justify-between group">
              <CircuitTraceAccent className="bottom-2 right-4 text-white opacity-35" variant="horizontal" />
              <div className="pointer-events-none absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-white/10 blur-2xl group-hover:scale-125 transition-transform duration-700" />

              <div className="space-y-3.5 relative z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-[11px] font-heading font-extrabold uppercase tracking-wider text-white">
                  <span>Special Maker Drop</span>
                </div>
                <h3 className="font-heading text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight">
                  Flat 10% Off Hardware Orders with Code PARTSLY10
                </h3>
                <p className="text-xs sm:text-sm text-white/90 font-sans max-w-md leading-relaxed">
                  Use coupon code <CopyChip textToCopy="PARTSLY10" className="bg-white text-[#C2410C] font-black px-2 py-0.5 rounded-lg text-xs" /> at checkout. Valid on orders above ₹499 (max discount ₹500, single coupon per order). Includes free express shipping above ₹1,000.
                </p>
              </div>

              <div className="pt-6 relative z-10 flex items-center justify-between flex-wrap gap-3">
                <Link
                  href="/catalog?category=Development+Boards"
                  className="px-6 py-3 rounded-2xl bg-white text-[#C2410C] font-heading text-xs sm:text-sm font-black shadow-md hover:bg-[#FFF0E4] active:scale-95 transition-all flex items-center gap-2 group-hover:shadow-lg cursor-pointer"
                >
                  <span>Shop Hardware</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <span className="text-[11px] font-heading text-white/80 font-medium">
                  Min Order ₹499 &bull; Max Discount ₹500
                </span>
              </div>
            </div>

            {/* Promo Card 2: Engineered Premium White & Warm Amber Studio Card */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-[#FFFBF8] to-[#FFF5EC] p-5 sm:p-9 text-[#171717] shadow-[0_12px_36px_rgba(255,106,0,0.12)] border border-[#FF6A00]/30 flex flex-col justify-between group signature-surface">
              <CircuitTraceAccent className="top-3 right-5 text-[#FF6A00] opacity-40" variant="corner" />
              <div className="pointer-events-none absolute top-0 right-0 w-60 h-60 rounded-full bg-[#FF6A00]/15 blur-3xl group-hover:bg-[#FF6A00]/25 transition-all duration-700" />

              <div className="space-y-3.5 relative z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0E4] border border-[#FF6A00]/30 text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#C2410C]">
                  <span>✦ 48–72hr Rapid Fabrication</span>
                </div>
                <h3 className="font-heading text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight text-[#171717]">
                  Custom PCB Prototyping from ₹180
                </h3>
                <p className="text-xs sm:text-sm text-[#525252] font-sans max-w-md leading-relaxed">
                  Upload your Gerber files for instant DRC verification, 2/4-layer options, ENIG / HASL finish, and 48–72hr fabrication dispatch across India.
                </p>
              </div>

              <div className="pt-6 relative z-10 flex items-center justify-between flex-wrap gap-3">
                <Link
                  href="/pcb"
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white font-heading text-xs sm:text-sm font-bold shadow-orange-button active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Instant Gerber Quote</span>
                  <Upload className="w-4 h-4" />
                </Link>
                <span className="text-[11px] font-heading text-[#737373] font-medium">
                  Instant automated quote &bull; 0 tooling fee
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. EXPLORE MORE PRODUCTS (CONSISTENT SHELVES: DEV BOARDS & SENSORS)       */}
      {/* ========================================================================= */}
      <section className="py-8 sm:py-14 bg-[#FFFBF8]/50 border-b border-[#FF6A00]/10 overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] sm:text-[11px] font-heading uppercase font-bold text-[#C44D00] tracking-wider block">
                Edge Compute &amp; IoT
              </span>
              <h2 className="font-heading text-lg sm:text-3xl font-black text-[#171717]">
                Microcontrollers &amp; Development Boards
              </h2>
            </div>
            <Link
              href="/catalog?category=Development+Boards"
              className="text-xs font-heading font-bold text-[#C44D00] hover:underline flex-shrink-0"
            >
              See all Dev Boards &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {devBoardProducts.map(renderProductCard)}
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-14 bg-white border-b border-[#FF6A00]/10 overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] sm:text-[11px] font-heading uppercase font-bold text-[#C44D00] tracking-wider block">
                Instrumentation
              </span>
              <h2 className="font-heading text-lg sm:text-3xl font-black text-[#171717]">
                Precision Environmental &amp; Motion Sensors
              </h2>
            </div>
            <Link
              href="/catalog?category=Sensors"
              className="text-xs font-heading font-bold text-[#C44D00] hover:underline flex-shrink-0"
            >
              See all Sensors &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {sensorProducts.map(renderProductCard)}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. PARTSLY SERVICES (PCB, 3D PRINTING, BOM SOURCING, PROJECT RECIPES)     */}
      {/* ========================================================================= */}
      <section className="py-8 sm:py-16 bg-[#F8F9FA] border-b border-[#FF6A00]/10 overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] sm:text-[11px] font-heading uppercase font-bold text-[#C44D00] tracking-wider block">
                Engineering Ecosystem
              </span>
              <h2 className="font-heading text-lg sm:text-3xl font-black text-[#171717]">
                On-Demand Hardware Services
              </h2>
            </div>
            <p className="text-xs text-[#525252] max-w-md">
              Specialized manufacturing, additive printing, and procurement tools built for Indian hardware developers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {/* 1. PCB Desk */}
            <div className="relative rounded-3xl bg-white border border-[#FF6A00]/25 p-5 space-y-3.5 shadow-2xs hover:shadow-[0_12px_32px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between group">
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/20">
                  <Layers className="w-5 h-5 text-[#FF6A00]" />
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717]">
                  Custom PCB Fab
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed">
                  Precision 1 to 6-layer FR-4 circuit boards with flying-probe electrical testing and 48–72hr fabrication dispatch.
                </p>
                <div className="flex flex-wrap gap-1 text-[10px] font-heading font-bold text-[#404040]">
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">ENIG &amp; HASL</span>
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">48–72hr Fab Dispatch</span>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  href="/pcb"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white text-xs font-heading font-extrabold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>PCB Calculator</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* 2. 3D Print Desk */}
            <div className="relative rounded-3xl bg-white border border-[#FF6A00]/25 p-5 space-y-3.5 shadow-2xs hover:shadow-[0_12px_32px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between group signature-surface">
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/20">
                  <Box className="w-5 h-5 text-[#FF6A00]" />
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717]">
                  3D Print On-Demand
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed">
                  Rapid additive manufacturing in PLA, PETG, ABS, and Tough Resin. Upload .STL or .STEP for instant slicing.
                </p>
                <div className="flex flex-wrap gap-1 text-[10px] font-heading font-bold text-[#404040]">
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">±0.1mm SLA / ±0.3mm FDM</span>
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">Resin &amp; FDM</span>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  href="/3d-printing"
                  className="w-full py-2.5 rounded-xl bg-[#FFF0E4] hover:bg-[#FF6A00] text-[#C2410C] hover:text-white border border-[#FF6A00]/30 hover:border-[#FF6A00] text-xs font-heading font-extrabold transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>3D Slicing Desk</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* 3. BOM Sourcing RFQ */}
            <div className="relative rounded-3xl bg-white border border-[#FF6A00]/25 p-5 space-y-3.5 shadow-2xs hover:shadow-[0_12px_32px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between group signature-surface">
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/20">
                  <FileSpreadsheet className="w-5 h-5 text-[#FF6A00]" />
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717]">
                  BOM Excel RFQ
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed">
                  Upload project Bill of Materials spreadsheets for verified component volume quotes and GST invoices.
                </p>
                <div className="flex flex-wrap gap-1 text-[10px] font-heading font-bold text-[#404040]">
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">Volume Tiers</span>
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">CSV / Excel</span>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  href="/sourcing"
                  className="w-full py-2.5 rounded-xl bg-[#FFF0E4] hover:bg-[#FF6A00] text-[#C2410C] hover:text-white border border-[#FF6A00]/30 hover:border-[#FF6A00] text-xs font-heading font-extrabold transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Upload BOM File</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* 4. Project Recipes */}
            <div className="relative rounded-3xl bg-white border border-[#FF6A00]/25 p-5 space-y-3.5 shadow-2xs hover:shadow-[0_12px_32px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between group signature-surface">
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/20">
                  <BookOpen className="w-5 h-5 text-[#FF6A00]" />
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717]">
                  Project Recipes
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed">
                  Curated hardware starter recipes with Rex AI wiring schematics and 1-click cart bundling.
                </p>
                <div className="flex flex-wrap gap-1 text-[10px] font-heading font-bold text-[#404040]">
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">Rex AI Assist</span>
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">1-Click Kits</span>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  href="/projects"
                  className="w-full py-2.5 rounded-xl bg-[#FFF0E4] hover:bg-[#FF6A00] text-[#C2410C] hover:text-white border border-[#FF6A00]/30 hover:border-[#FF6A00] text-xs font-heading font-extrabold transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Explore Starter Kits</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 9. TRUST SECTION (CREDIBLE HYDERABAD HARDWARE PROCUREMENT DESK)           */}
      {/* ========================================================================= */}
      <section className="py-8 sm:py-12 bg-white">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 p-5 sm:p-7 rounded-3xl bg-[#FFFDFB] border border-[#171717]/8 shadow-2xs">
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center flex-shrink-0 shadow-2xs">
                <Truck className="w-5 h-5 text-[#FF6A00]" />
              </div>
              <div className="min-w-0">
                <div className="font-heading text-xs sm:text-sm font-extrabold text-[#171717] truncate">
                  Express Hyderabad
                </div>
                <div className="text-[10px] sm:text-[11px] text-[#737373] truncate">Sub-48hr dispatch</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center flex-shrink-0 shadow-2xs">
                <ShieldCheck className="w-5 h-5 text-[#FF6A00]" />
              </div>
              <div className="min-w-0">
                <div className="font-heading text-xs sm:text-sm font-extrabold text-[#171717] truncate">
                  Quality Tested
                </div>
                <div className="text-[10px] sm:text-[11px] text-[#737373] truncate">Factory verified lots</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center flex-shrink-0 shadow-2xs">
                <FileText className="w-5 h-5 text-[#FF6A00]" />
              </div>
              <div className="min-w-0">
                <div className="font-heading text-xs sm:text-sm font-extrabold text-[#171717] truncate">
                  GST Tax Invoices
                </div>
                <div className="text-[10px] sm:text-[11px] text-[#737373] truncate">Lab reimbursement</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center flex-shrink-0 shadow-2xs">
                <RotateCcw className="w-5 h-5 text-[#FF6A00]" />
              </div>
              <div className="min-w-0">
                <div className="font-heading text-xs sm:text-sm font-extrabold text-[#171717] truncate">
                  Replacement Guarantee
                </div>
                <div className="text-[10px] sm:text-[11px] text-[#737373] truncate">DOA &amp; transit warranty</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}