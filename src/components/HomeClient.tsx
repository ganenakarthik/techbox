"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Tv,
  Network,
  ShieldCheck,
  Wifi,
  Cable,
  Usb,
  Zap,
  Eye,
  Box,
  Upload,
  BookOpen,
  Truck,
  FileText,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import type { ComponentItem } from "@/lib/catalogTypes";
import { CircuitTraceAccent } from "@/components/ui/SignatureVisuals";
import { ProductCard } from "@/components/product/ProductCard";
import { CopyChip } from "@/components/ui/CopyChip";
import { AddToCartToast } from "@/components/ui/AddToCartToast";
import { POPULAR_HARDWARE_SEARCHES } from "@/lib/seoKeywords";
import { PageFaqSection } from "@/components/seo/PageFaqSection";
import { HOME_FAQS } from "@/lib/faqSchema";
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

interface HeroShowcaseCard {
  id: string;
  title: string;
  href: string;
  image: string;
  alt: string;
  colSpan: string;
  imageSizeClass: string;
  featured?: boolean;
  warmOutline?: boolean;
}

const HERO_SHOWCASE_CARDS: HeroShowcaseCard[] = [
  {
    id: "raspberry-pi",
    title: "Raspberry Pi",
    href: "/catalog?search=Raspberry+Pi",
    image: "/products/raspberry-pi-4-clean.webp",
    alt: "Raspberry Pi Single Board Computers",
    colSpan: "lg:col-span-5",
    imageSizeClass: "w-32 h-24 sm:w-44 sm:h-32",
    featured: true,
  },
  {
    id: "drones",
    title: "Drones",
    href: "/catalog?search=drone",
    image: "/products/drone-studio.jpg",
    alt: "Drones, Flight Controllers, BLDC Motors & Propellers",
    colSpan: "lg:col-span-4",
    imageSizeClass: "w-32 h-24 sm:w-40 sm:h-28",
  },
  {
    id: "esp-boards",
    title: "ESP Boards",
    href: "/catalog?search=ESP",
    image: "/products/esp32-clean.webp",
    alt: "ESP32 and ESP8266 Wi-Fi Bluetooth Development Boards",
    colSpan: "lg:col-span-3",
    imageSizeClass: "w-24 h-24 sm:w-28 sm:h-28",
  },
  {
    id: "sensors-iot",
    title: "Sensors and IoT",
    href: "/catalog?category=Sensors",
    image: "/products/bme688-studio.jpg",
    alt: "Environmental, Motion and Gas Sensors for IoT",
    colSpan: "lg:col-span-3",
    imageSizeClass: "w-24 h-24 sm:w-28 sm:h-28",
  },
  {
    id: "3d-printing",
    title: "3D Printing",
    href: "/3d-printing",
    image: "/products/3d-enclosure-studio.jpg",
    alt: "Custom 3D Printed Enclosures and Parts",
    colSpan: "lg:col-span-5",
    imageSizeClass: "w-32 h-24 sm:w-44 sm:h-32",
    warmOutline: true,
  },
  {
    id: "pcb-designing",
    title: "PCB Designing",
    href: "/pcb",
    image: "/products/pcb-fab-studio.jpg",
    alt: "Custom 1-6 Layer PCB Fabrication",
    colSpan: "lg:col-span-4",
    imageSizeClass: "w-32 h-24 sm:w-40 sm:h-28",
  },
];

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
    subtitle: "1–6 Layers • 100% E-Test",
    link: "/pcb",
    image: "/products/pcb-fab.jpg",
  },
  {
    id: "3d-printing",
    name: "3D Printing",
    subtitle: "FDM & SLA Resin",
    link: "/3d-printing",
    image: "/products/petg-filament.jpg",
  },
];

interface HomeClientProps {
  dealProducts: ComponentItem[];
  devBoardProducts: ComponentItem[];
  sensorProducts: ComponentItem[];
  essentialProducts?: ComponentItem[];
}

export function HomeClient({
  dealProducts,
  devBoardProducts,
  sensorProducts,
  essentialProducts = [],
}: HomeClientProps) {
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastProduct, setToastProduct] = useState<ComponentItem | null>(null);
  const [addedCardId, setAddedCardId] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<ComponentItem | null>(null);

  const handleAddToCart = (product: ComponentItem) => {
    addToCart(product);
    setAddedCardId(product.id);
    setToastProduct(product);
    setToastMessage(`Added "${product.name}" to cart`);
    setTimeout(() => setAddedCardId(null), 1800);
  };

  const renderProductCard = (product: ComponentItem) => (
    <ProductCard
      key={product.id}
      product={product}
      isAdded={addedCardId === product.id}
      onAddToCart={handleAddToCart}
      isWishlisted={wishlist.includes(product.id)}
      onToggleWishlist={toggleWishlist}
      imageSizes="(max-width: 640px) 160px, (max-width: 1024px) 220px, 260px"
    />
  );

  return (
    <div className="relative min-h-screen bg-white text-[#171717] overflow-x-clip selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      {/* Premium Liquid Glass Toast Notification */}
      <AddToCartToast
        isOpen={Boolean(toastProduct || toastMessage)}
        product={toastProduct}
        message={toastMessage}
        onClose={() => {
          setToastProduct(null);
          setToastMessage(null);
        }}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* ========================================================================= */}
      {/* 1. HERO SHOWCASE BENTO: 6 FUNCTIONAL HARDWARE & FABRICATION CARDS         */}
      {/* ========================================================================= */}
      <section className="relative w-full bg-white select-none overflow-hidden pt-5 pb-8 sm:pt-7 sm:pb-11 border-b border-[#171717]/6">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 w-full min-w-0">
          <h1 className="sr-only">
            Partsly — Electronic Components, Raspberry Pi, Drones, ESP32, Sensors, 3D Printing &amp; Custom PCB Fabrication in India
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 sm:gap-5 w-full min-w-0">
            {HERO_SHOWCASE_CARDS.map((card, idx) => (
              <Link
                key={card.id}
                href={card.href}
                className={`group relative rounded-[18px] px-5 py-5 sm:px-7 sm:py-6 border transition-all duration-200 flex items-center justify-between gap-3 min-h-[142px] sm:min-h-[176px] active:scale-[0.99] overflow-hidden ${card.colSpan} ${
                  card.featured
                    ? "bg-[#FFF7EE] border-[#F6A05A] hover:bg-[#FFF2E2] hover:border-[#FF6A00] shadow-[0_6px_22px_rgba(255,106,0,0.08)]"
                    : card.warmOutline
                      ? "bg-[#FAF8F6] border-[#F2D5BE] hover:bg-[#FFF7EE] hover:border-[#FF6A00]/75 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_6px_22px_rgba(255,106,0,0.08)]"
                      : "bg-[#F7F7F7] border-[#E6E6E6] hover:bg-[#FFF7EE] hover:border-[#FF6A00]/75 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_6px_22px_rgba(255,106,0,0.08)]"
                }`}
              >
                <div className="relative z-10 flex flex-col justify-center items-start gap-2 min-w-0">
                  <h2
                    className={`font-heading text-lg sm:text-[22px] font-black tracking-tight leading-snug transition-colors ${
                      card.featured
                        ? "text-[#FF6A00]"
                        : "text-[#171717] group-hover:text-[#FF6A00]"
                    }`}
                  >
                    {card.title}
                  </h2>
                  <span
                    className={`inline-block text-[11px] font-heading font-extrabold uppercase tracking-wider underline underline-offset-4 decoration-2 transition-colors ${
                      card.featured
                        ? "text-[#E05500] decoration-[#FF6A00]"
                        : "text-[#171717] decoration-[#171717] group-hover:text-[#E05500] group-hover:decoration-[#FF6A00]"
                    }`}
                  >
                    VIEW MORE
                  </span>
                </div>

                <div
                  className={`relative shrink-0 flex items-center justify-end ${card.imageSizeClass}`}
                >
                  <Image
                    src={card.image}
                    alt={card.alt}
                    width={190}
                    height={140}
                    priority={idx < 3}
                    sizes="(max-width: 640px) 140px, 190px"
                    className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-106 transition-transform duration-300 ease-out"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. FEATURED HARDWARE CATEGORIES (IMMEDIATELY BELOW HERO PER UX REVIEW)     */}
      {/* ========================================================================= */}
      <section className="py-6 sm:py-10 lg:py-12 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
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
                <div className="absolute top-2.5 right-2.5 text-[#525252] group-hover:text-[#FF6A00] transition-colors">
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
      {/* 3. ON-DEMAND ENGINEERING SERVICES (CLEAR FABRICATION & SOURCING DESKS)    */}
      {/* ========================================================================= */}

      {/* ========================================================================= */}
      {/* 4. TRENDING PRODUCTS & SILICON FLASH DEALS (DIRECT ADD TO CART)            */}
      {/* ========================================================================= */}
      <section className="py-6 sm:py-10 lg:py-12 bg-[#F8F9FA] border-y border-[#FF6A00]/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white border border-[#FF6A00]/25 shadow-xs">
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              {/* Precision Semiconductor Hardware Icon */}
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#FFF0E4] border border-[#FF6A00]/30 text-[#FF6A00] flex items-center justify-center shadow-xs flex-shrink-0">
                <Cpu className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF6A00]" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="font-heading text-lg sm:text-2xl font-black text-[#171717]">
                    Trending Components &amp; Deals
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0E4] border border-[#FF6A00]/30 text-[#C2410C] text-[10px] font-heading font-extrabold uppercase tracking-wider flex items-center gap-1.5 shadow-2xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] animate-pulse" />
                    <span>Active In-Stock Lots</span>
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-[#525252] font-medium mt-0.5">
                  Pre-dispatch electrical testing and verified lot inspection
                </p>
              </div>
            </div>

            {/* Daily Operational Cutoff Badge */}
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
      {/* 5. PROMOTIONAL OFFERS & RAPID FABRICATION SHOWCASE                         */}
      {/* ========================================================================= */}
      <section className="py-8 sm:py-12 bg-white border-b border-[#FF6A00]/10 overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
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
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-[11px] font-heading font-extrabold uppercase tracking-wider text-amber-800">
                  <span>✦ Development Preview &bull; Prototyping Estimator</span>
                </div>
                <h3 className="font-heading text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight text-[#171717]">
                  Custom PCB Prototyping Estimator
                </h3>
                <p className="text-xs sm:text-sm text-[#525252] font-sans max-w-md leading-relaxed">
                  Upload your Gerber files for automated DRC verification, layer options, and instant prototyping quotes with 4–6 day express turnaround.
                </p>
              </div>

              <div className="pt-6 relative z-10 flex items-center justify-between flex-wrap gap-3">
                <Link
                  href="/pcb"
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white font-heading text-xs sm:text-sm font-bold shadow-orange-button active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Configure &amp; Order PCB</span>
                  <Upload className="w-4 h-4" />
                </Link>
                <span className="text-[11px] font-heading text-[#737373] font-medium">
                  Automated DRC check &bull; 100% Flying probe E-test included
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. B2B & MANUFACTURING DESK: BUILT FOR ENGINEERS & ENTERPRISES            */}
      {/* ========================================================================= */}
      {/* ========================================================================= */}
      {/* 7. VERIFIED BRANDS & AUTHENTICITY ASSURANCE BAR (MARKETPLACE TRUST)       */}
      {/* ========================================================================= */}
      <section className="py-6 bg-white border-b border-[#171717]/8 select-none">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <span className="text-[10px] font-heading font-extrabold uppercase tracking-widest text-[#404040]">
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
      {/* 7. EXPLORE MORE PRODUCTS (CONSISTENT SHELVES: DEV BOARDS & SENSORS)       */}
      {/* ========================================================================= */}
      <section className="py-8 sm:py-12 lg:py-14 bg-[#FFFBF8]/50 border-b border-[#FF6A00]/10 overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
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

      <section className="py-8 sm:py-12 lg:py-14 bg-white border-b border-[#FF6A00]/10 overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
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



      {essentialProducts.length > 0 && (
        <section className="py-8 sm:py-12 lg:py-14 bg-[#FFFBF8]/60 border-b border-[#FF6A00]/10 overflow-hidden">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] sm:text-[11px] font-heading uppercase font-bold text-[#C44D00] tracking-wider block">
                  High-Demand Lab Essentials
                </span>
                <h2 className="font-heading text-lg sm:text-3xl font-black text-[#171717]">
                  Power Batteries, 3D Printing &amp; Maker Staples
                </h2>
              </div>
              <Link
                href="/catalog?category=Power"
                className="text-xs font-heading font-bold text-[#C44D00] hover:underline flex-shrink-0"
              >
                Shop Power &amp; Batteries &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {essentialProducts.map(renderProductCard)}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 8. POPULAR SEARCHES & ENGINEERING APPLICATIONS (BROAD SEO DISCOVERY)     */}
      {/* ========================================================================= */}
      <section className="py-8 sm:py-12 bg-[#FAF8F5] border-b border-[#171717]/8">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[10px] sm:text-[11px] font-heading uppercase font-bold text-[#C44D00] tracking-wider block">
                Browse By Use Case
              </span>
              <h2 className="font-heading text-lg sm:text-2xl font-black text-[#171717]">
                Popular Searches Across Robotics, IoT &amp; Power
              </h2>
            </div>
            <Link
              href="/catalog"
              className="text-xs font-heading font-bold text-[#C44D00] hover:underline shrink-0"
            >
              Explore full catalog &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {POPULAR_HARDWARE_SEARCHES.map((topic) => (
              <Link
                key={topic.label}
                href={topic.href}
                className="group p-3.5 rounded-2xl bg-white border border-[#171717]/8 hover:border-[#FF6A00]/40 shadow-2xs transition-all flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-heading text-xs font-extrabold text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                    {topic.label}
                  </div>
                  <div className="text-[10.5px] text-[#525252] truncate mt-0.5">
                    {topic.intent}
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#FF6A00] shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8B. FREQUENTLY ASKED QUESTIONS (AEO QUESTION & ANSWER COVERAGE)          */}
      {/* ========================================================================= */}
      <div className="bg-white border-b border-[#171717]/8">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <PageFaqSection
            title="Questions Engineers & Makers Ask About Partsly?"
            subtitle="Direct answers on finding parts by use case, India-wide courier dispatch, GST invoicing, and prototyping."
            items={HOME_FAQS}
          />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 9. TRUST SECTION (CREDIBLE HYDERABAD HARDWARE PROCUREMENT DESK)           */}
      {/* ========================================================================= */}
      <section className="py-8 sm:py-12 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 p-5 sm:p-7 rounded-3xl bg-[#FFFDFB] border border-[#171717]/8 shadow-2xs">
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center flex-shrink-0 shadow-2xs">
                <Truck className="w-5 h-5 text-[#FF6A00]" />
              </div>
              <div className="min-w-0">
                <div className="font-heading text-xs sm:text-sm font-extrabold text-[#171717] truncate">
                  Express Hyderabad
                </div>
                <div className="text-[10px] sm:text-[11px] text-[#404040] font-medium truncate">Sub-48hr dispatch</div>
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
                <div className="text-[10px] sm:text-[11px] text-[#404040] font-medium truncate">Factory verified lots</div>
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
                <div className="text-[10px] sm:text-[11px] text-[#404040] font-medium truncate">Lab reimbursement</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center flex-shrink-0 shadow-2xs">
                <RotateCcw className="w-5 h-5 text-[#FF6A00]" />
              </div>
              <div className="min-w-0">
                <div className="font-heading text-xs sm:text-sm font-extrabold text-[#171717] truncate">
                  Verified Dispatch
                </div>
                <div className="text-[10px] sm:text-[11px] text-[#404040] font-medium truncate">ESD-safe &amp; inspected lots</div>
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