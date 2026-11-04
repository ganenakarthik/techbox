"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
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
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { COMPONENTS_CATALOG, ComponentItem } from "@/data/componentsCatalog";
import { LightRibbon, CircuitTraceAccent } from "@/components/ui/SignatureVisuals";
import { FavoriteHeartButton } from "@/components/ui/FavoriteHeartButton";
import { CopyChip } from "@/components/ui/CopyChip";
import { QuickViewModal } from "@/components/QuickViewModal";
import { Layers, Box, FileSpreadsheet } from "lucide-react";

const SPEC_ICONS: Record<string, React.ElementType> = {
  memory: Cpu,
  tv: Tv,
  lan: Network,
  verified: ShieldCheck,
  wifi: Wifi,
  cable: Cable,
  usb: Usb,
};

const PROMO_SLIDES = [
  {
    tag: "FEATURED BOARD",
    titleLine1: "Raspberry Pi 4",
    titleLine2: "Model B",
    highlightText: "(4GB RAM)",
    subtitle: "Quad-Core 64-bit ARM Cortex-A72 @ 1.5GHz • Dual 4K Micro-HDMI\nGigabit Ethernet • Ready for Express Dispatch",
    ctaText: "Shop Now",
    ctaLink: "/product/raspberry-pi-4-4gb",
    badgeLabel: "Raspberry Pi 4",
    badgeSub: "4GB RAM",
    image: "/products/raspberry-pi-4-clean.png",
    specs: [
      { label: "4GB RAM", sub: "LPDDR4", icon: "memory" },
      { label: "Dual 4K", sub: "Micro-HDMI", icon: "tv" },
      { label: "Gigabit Ethernet", sub: "10/100/1000", icon: "lan" },
      { label: "Genuine", sub: "Raspberry Pi", icon: "verified" },
    ],
  },
  {
    tag: "EDGE COMPUTE & WIRELESS",
    titleLine1: "ESP32-WROOM-32D",
    titleLine2: "Dual-Core DevKit",
    highlightText: "(Wi-Fi + BLE)",
    subtitle: "240MHz Dual-Core Xtensa LX6 • 38 Breadboard-Friendly GPIOs\nUltra-Low 5µA Deep Sleep • Ready for Express Dispatch",
    ctaText: "Shop Now",
    ctaLink: "/product/esp32-devkit-v1",
    badgeLabel: "ESP32 DevKit",
    badgeSub: "NodeMCU",
    image: "/products/esp32-devkit.jpg",
    specs: [
      { label: "240MHz", sub: "Xtensa LX6", icon: "memory" },
      { label: "Wi-Fi + BLE", sub: "802.11 b/g/n", icon: "wifi" },
      { label: "38 GPIOs", sub: "3.3V Logic", icon: "cable" },
      { label: "Genuine", sub: "Espressif Silicon", icon: "verified" },
    ],
  },
  {
    tag: "MAKER ESSENTIAL",
    titleLine1: "Arduino Uno R3",
    titleLine2: "Development Board",
    highlightText: "(ATmega328P)",
    subtitle: "16MHz Clock Speed • 14 Digital I/O Pins • 6 Analog Inputs\nUSB Plug-and-Play • Ready for Express Dispatch",
    ctaText: "Shop Now",
    ctaLink: "/product/arduino-uno-r3",
    badgeLabel: "Arduino Uno",
    badgeSub: "ATmega328P",
    image: "/products/arduino-uno.jpg",
    specs: [
      { label: "16MHz", sub: "ATmega328P", icon: "memory" },
      { label: "14 Digital", sub: "I/O Channels", icon: "cable" },
      { label: "5V Logic", sub: "USB-B Interface", icon: "usb" },
      { label: "Genuine", sub: "Arduino Uno", icon: "verified" },
    ],
  },
];

const FEATURED_CATEGORIES = [
  {
    id: "dev-boards",
    name: "Dev Boards",
    subtitle: "ESP32, Arduino, Pi, etc.",
    link: "/catalog?category=Development+Boards",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBsUrpGYkwglWYMfXJ4IrG1dLRMJeKQE8Z-erH_WXemLnGfWlAlr8lqKsH96Y_uAbASr5NitfUXH0rcFf5amWPIwy5j_FWXowZ3XamOLod4Ht0HuCjctAoLIjKXhjGaSLEXtkSeONLx0tcFN-iQohs4fteBDPAk56rjLVOuWpZYvc4My9rWFqgwryreM0ACPZXymNCu4phSz6X6jFcYou3EmBaWUFwrgUF4exqjxf7o86kdhXPuGJdq",
  },
  {
    id: "sensors",
    name: "Sensors",
    subtitle: "Motion, Temp, Env, etc.",
    link: "/catalog?category=Sensors",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCWsOLCKmJTeYoSLC3NI1nPvH220K7hrEg77ZXullHMkd0IPBatn7Hglqf9SFjYN7JcSX596c9X6EX_CHummOHIb4Mwn0ovjo83SOm5Uw7MVCW2-xdweZQ0CFfjQtbJzZaue7-8oZ9Jq4vSl5k9e9kw5AeqKDdVIX2TVKhtwhQlcsYudh7JtIZ1_CGj6fUhokiigvm31AGWI0uoExKkZ1twK1oSQMQy8VQo1UVgCUmROhNqxlvQlqUU",
  },
  {
    id: "modules",
    name: "Modules",
    subtitle: "Display, LoRa, GSM, etc.",
    link: "/catalog?category=Modules",
    image: "/products/bme280.jpg",
  },
  {
    id: "microcontrollers",
    name: "Microcontrollers",
    subtitle: "ATmega, STM32, etc.",
    link: "/catalog?category=Microcontrollers",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBsUrpGYkwglWYMfXJ4IrG1dLRMJeKQE8Z-erH_WXemLnGfWlAlr8lqKsH96Y_uAbASr5NitfUXH0rcFf5amWPIwy5j_FWXowZ3XamOLod4Ht0HuCjctAoLIjKXhjGaSLEXtkSeONLx0tcFN-iQohs4fteBDPAk56rjLVOuWpZYvc4My9rWFqgwryreM0ACPZXymNCu4phSz6X6jFcYou3EmBaWUFwrgUF4exqjxf7o86kdhXPuGJdq",
  },
  {
    id: "motors",
    name: "Motors & Drivers",
    subtitle: "Stepper, DC, Servo, etc.",
    link: "/catalog?category=Motors",
    image: "/products/nema17.jpg",
  },
  {
    id: "displays",
    name: "Displays",
    subtitle: "LCD, OLED, TFT, etc.",
    link: "/catalog?category=Displays",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDVbqkSTM1Ly5Vxq4g7G1uXHhWRVnxG9WYppeeFoz7tCA-JtPzVXYGNISEM_QEPxRR2mQyFnswN950Z22gG1GBlryExr6Zgnn8PZdnc5On_33zEmL4hVZ8cUGqfA1BWjBmys5oMS7t2nnZ3Qm5uxh7O8ELK8OoEWh1Y8Yh6yCtZfORmjOsUOUNdtWDrsKwaQ2o6kl_U3ZTFEklVZKRMHUcrnaDo4hMbGGwtvddjpqIXKbNyPp2RF516",
  },
  {
    id: "power",
    name: "Power & Battery",
    subtitle: "BMS, Boost, Charger, etc.",
    link: "/catalog?category=Power",
    image: "/products/lm2596.jpg",
  },
  {
    id: "tools",
    name: "Tools & Lab",
    subtitle: "Soldering, Multimeter, etc.",
    link: "/catalog",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDiPz5-ZgBTegM6srTzAv-_TpWlhoGT87JePWm1UsP1FARxrCLKQfdiuC4Y-0bOUAmY58rzUVCSrQT6y3qajLhvW5NpYCOTBR_O3x01l361XrX-YoAi0WtuWkQdzDjrQCnMN0_6GHbXCJLX_jsoTD4m79xqIPBXrOzJg3ayaAwl_xVE-dfHP_YbYWMWdrcg9dij6c7_r-gT7GDoNTLLv8CDG0vbnRIBrzZ8fQ75Y_phSVFuoomgXP2-",
  },
];

export default function HomePage() {
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();
  const [activeSlide, setActiveSlide] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [addedCardId, setAddedCardId] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<ComponentItem | null>(null);

  // Auto-rotate hero slides every 6s
  useEffect(() => {
    const slideTimer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % PROMO_SLIDES.length);
    }, 6000);
    return () => clearInterval(slideTimer);
  }, []);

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
        className="group relative h-full flex flex-col justify-between rounded-[28px] bg-white p-5 sm:p-6 border border-[#171717]/8 hover:border-[#FF6A00]/50 shadow-[0_4px_24px_rgba(0,0,0,0.03)] product-card-lift signature-surface select-none"
      >
        {/* Generous Ceramic Hardware Stage with Breathing Room */}
        <div className="relative w-full h-48 sm:h-60 rounded-[22px] bg-gradient-to-b from-[#FBFBFC] via-[#F8F8FA] to-[#F3F4F6] p-4 flex items-center justify-center transition-all duration-300 group-hover:bg-[#FFF6EF] border border-[#171717]/5 overflow-hidden">
          {/* Ambient Orange Diffuse Glow */}
          <div className="pointer-events-none absolute inset-0 bg-radial from-[#FF6A00]/14 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Stock Status Micro-Pill (Top-Left) */}
          <div className="absolute top-3 left-3 z-10">
            {isLowStock ? (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-300 text-[10px] font-heading font-extrabold shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                <span>Only {product.inStockCount} left!</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md border border-emerald-500/20 text-[10px] font-heading font-extrabold text-emerald-800 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 pulse-status" />
                <span>In Stock</span>
              </span>
            )}
          </div>

          {/* Minimalist Floating Wishlist Heart (Top-Right) */}
          <FavoriteHeartButton
            isSaved={isSaved}
            onToggle={() => toggleWishlist(product.id)}
            className="absolute top-3 right-3 z-10"
          />

          {/* Quick View Button (Shows on Hover) */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setQuickViewProduct(product);
            }}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 opacity-0 group-hover:opacity-100 transition-all duration-200 bg-white/95 hover:bg-[#FF6A00] text-[#171717] hover:text-white px-3.5 py-1.5 rounded-full border border-[#171717]/10 text-[11px] font-heading font-extrabold shadow-sm flex items-center gap-1.5 cursor-pointer backdrop-blur-xs active:scale-95"
            title="Quick View Specs"
          >
            <span className="material-symbols-outlined text-sm leading-none">visibility</span>
            <span>Quick View</span>
          </button>

          {/* Clean Floating Centered Hardware Image */}
          <Link href={`/product/${product.id}`} className="w-full h-full flex items-center justify-center p-2">
            <img
              src={product.image}
              alt={product.name}
              className="max-h-full max-w-full object-contain mix-blend-multiply drop-shadow-md group-hover:scale-106 group-hover:-translate-y-1 transition-all duration-300 ease-out"
              loading="lazy"
            />
          </Link>
        </div>

        {/* Clean, De-cluttered Information Architecture with WCAG AA High Contrast */}
        <div className="flex-1 flex flex-col pt-4 sm:pt-5">
          {/* High-Contrast Monospace Manufacturer & Rating Row */}
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-mono text-[10px] font-bold text-[#404040] uppercase tracking-wider truncate max-w-[140px]">
              {product.manufacturer}
            </span>
            {product.reviewCount && product.reviewCount > 0 ? (
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFFBF8] border border-[#FF6A00]/25 text-[10px] font-heading font-extrabold text-[#171717]">
                <span className="text-[#FF6A00] text-xs leading-none">★</span>
                <span>{product.rating}</span>
                <span className="text-[#525252] font-semibold">({product.reviewCount})</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/60 text-[9px] font-heading font-extrabold text-emerald-800">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>New Launch</span>
              </div>
            )}
          </div>

          {/* Spacious Product Name */}
          <Link href={`/product/${product.id}`} className="mt-2 block">
            <h3 className="font-heading font-black text-sm sm:text-[16px] text-[#171717] group-hover:text-[#FF6A00] transition-colors leading-snug line-clamp-2 min-h-[2.5rem]">
              {product.name}
            </h3>
          </Link>

          {/* Real Hardware Specs Pills (Voltage, Architecture) */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {operatingVoltage && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFF0E4] border border-[#FF6A00]/25 text-[10px] font-heading font-bold text-[#FF6A00]">
                ⚡ {operatingVoltage}
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F4F4F6] border border-[#E4E4E7] text-[10px] font-sans font-medium text-[#404040] truncate max-w-[180px]">
              {product.specs.split(",")[0]}
            </span>
          </div>

          {/* Spacious Pricing Lockup with Clear Unit Price */}
          <div className="mt-auto pt-4 flex items-baseline justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-heading text-xl sm:text-2xl font-black text-[#FF6A00] tracking-tight tabular-nums">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
                <span className="text-[11px] font-heading font-semibold text-[#525252]">/ unit</span>
                {product.originalPrice && (
                  <span className="text-xs text-[#71717A] line-through font-mono font-medium ml-1">
                    ₹{product.originalPrice.toLocaleString("en-IN")}
                  </span>
                )}
              </div>
            </div>

            {discountPercent && (
              <span className="text-[10px] font-heading font-extrabold text-white bg-emerald-600 px-2 py-0.5 rounded-full shadow-2xs">
                {discountPercent}% OFF
              </span>
            )}
          </div>
        </div>

        {/* Tactile Add to Cart Capsule Button with Seamless Hover & Lift */}
        <div className="pt-3 mt-3 border-t border-[#171717]/6">
          <button
            onClick={() => handleAddToCart(product)}
            className={`w-full h-11 sm:h-12 rounded-2xl font-heading text-xs sm:text-sm font-extrabold transition-all duration-300 ease-out flex items-center justify-center gap-2 cursor-pointer shadow-xs hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] ${
              isJustAdded
                ? "bg-emerald-600 text-white shadow-emerald-500/25 animate-btn-success"
                : "bg-[#171717] hover:bg-[#FF6A00] text-white hover:shadow-[0_8px_24px_rgba(255,106,0,0.38)] btn-electric-sweep"
            }`}
          >
            {isJustAdded ? (
              <>
                <Check className="w-4 h-4 text-white" />
                <span>Added to Workbench!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4 text-white" />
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
              className="ml-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white text-xs font-heading font-semibold transition-all shadow-xs active:scale-95 cursor-pointer btn-electric-sweep"
            >
              Open Cart &rarr;
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. HERO SECTION (PURE WHITE ATMOSPHERIC SHOWCASE WITH ROTATING SLIDES)    */}
      {/* ========================================================================= */}
      {(() => {
        const currentSlide = PROMO_SLIDES[activeSlide] || PROMO_SLIDES[0];

        return (
          <section className="relative w-full bg-white select-none overflow-hidden pt-6 pb-10 sm:pt-10 sm:pb-14 border-b border-[#171717]/6">
            {/* Ambient Lighting */}
            <div className="pointer-events-none absolute right-[5%] lg:right-[10%] top-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full bg-gradient-to-br from-[#FF6A00]/12 via-[#FFA24C]/06 to-transparent blur-[100px]" />
            <div className="pointer-events-none absolute top-0 left-1/3 -translate-x-1/2 w-[420px] h-32 bg-gradient-to-b from-[#FF6A00]/05 to-transparent blur-3xl" />

            <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
              {/* Slide Navigation Tabs */}
              <div className="flex items-center gap-2 pb-5 overflow-x-auto no-scrollbar">
                {PROMO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.titleLine1}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-heading font-extrabold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                      activeSlide === idx
                        ? "bg-[#FF6A00] text-white shadow-xs"
                        : "bg-[#FAF8F5] text-[#525252] hover:text-[#171717] border border-[#171717]/8 hover:border-[#FF6A00]/30"
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
                    <span>{slide.titleLine1}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                {/* Left Column (Content & Specifications) */}
                <div className="lg:col-span-7 space-y-5 text-left relative z-10">
                  {/* Authenticity Tag */}
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF0E4] border border-[#FF6A00]/25 text-[#FF6A00] text-[11px] font-heading font-extrabold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
                    <span>{currentSlide.tag} • Pan-India Tracked Dispatch</span>
                  </div>

                  {/* Headline */}
                  <h1 className="font-heading text-3xl sm:text-4xl lg:text-[46px] font-black text-[#171717] tracking-tight leading-[1.26]">
                    <span className="block">{currentSlide.titleLine1}</span>
                    <span className="block mt-1 sm:mt-1.5">
                      {currentSlide.titleLine2} <span className="text-[#FF6A00]">{currentSlide.highlightText}</span>
                    </span>
                  </h1>

                  {/* Description */}
                  <p className="text-sm sm:text-base text-[#525252] leading-relaxed max-w-xl font-sans whitespace-pre-line">
                    {currentSlide.subtitle}
                  </p>

                  {/* CTAs */}
                  <div className="pt-2 flex items-center gap-3.5 flex-wrap">
                    <Link
                      href={currentSlide.ctaLink}
                      className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white font-heading font-extrabold text-xs sm:text-sm shadow-[0_4px_18px_rgba(255,106,0,0.32)] hover:shadow-[0_8px_28px_rgba(255,106,0,0.45)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 ease-out flex items-center gap-2 cursor-pointer btn-electric-sweep"
                    >
                      <span>{currentSlide.ctaText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <Link
                      href="/catalog?category=Development+Boards"
                      className="px-6 py-3.5 rounded-full bg-white hover:bg-[#FAF8F5] text-[#171717] hover:text-[#FF6A00] border border-[#171717]/14 hover:border-[#FF6A00]/40 font-heading font-bold text-xs sm:text-sm shadow-2xs hover:shadow-xs hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 ease-out flex items-center gap-2 cursor-pointer"
                    >
                      <span>Explore Catalog</span>
                    </Link>
                  </div>

                  {/* Grounded Specs Row */}
                  <div className="pt-6 mt-4 border-t border-[#171717]/10 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
                    {currentSlide.specs.map((sp) => {
                      const IconComp = SPEC_ICONS[sp.icon] || Cpu;
                      return (
                        <div key={sp.label}>
                          <div className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#525252] flex items-center gap-1">
                            <IconComp className="w-3.5 h-3.5 text-[#FF6A00]" />
                            <span>{sp.sub}</span>
                          </div>
                          <div className="font-heading font-black text-sm text-[#171717] mt-0.5">
                            {sp.label}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Column: High-Quality Product Visual */}
                <div className="lg:col-span-5 flex items-center justify-center relative select-none py-4 lg:py-0">
                  <Link
                    href={currentSlide.ctaLink}
                    className="relative z-10 block group/hw cursor-pointer w-full max-w-[420px] lg:max-w-[460px] p-4"
                  >
                    <img
                      src={currentSlide.image}
                      alt={currentSlide.titleLine1}
                      className="w-full h-auto max-h-[340px] object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.12)] group-hover/hw:scale-103 transition-transform duration-500 ease-out mx-auto"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* ========================================================================= */}
      {/* 3-CARD DIFFERENTIATOR ROW: ON-DEMAND ENGINEERING DESKS                     */}
      {/* ========================================================================= */}
      <section className="py-8 bg-[#FAF8F5] border-b border-[#171717]/8 select-none">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5">
            <div>
              <div className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00]">
                Beyond Standard Silicon
              </div>
              <h2 className="font-heading text-lg sm:text-2xl font-black text-[#171717]">
                On-Demand Engineering Desks
              </h2>
            </div>
            <p className="text-xs text-[#525252] max-w-md font-sans">
              Order your electronic components, custom PCBs, 3D printed enclosures, and volume BOM sourcing under one unified verified invoice.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {/* Card 1: PCB Desk */}
            <Link
              href="/pcb"
              className="group relative p-6 rounded-3xl bg-white border border-[#171717]/8 hover:border-[#FF6A00]/50 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between cursor-pointer"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25 group-hover:scale-110 transition-transform">
                  <Layers className="w-6 h-6" />
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-heading font-extrabold border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>48hr Turnaround</span>
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717] group-hover:text-[#FF6A00] transition-colors">
                  Custom PCB Fabrication
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed font-sans">
                  Instant Gerber DRC check, 1-6 layers, FR-4 TG150, HASL lead-free or ENIG gold finish. From ₹180 with zero setup fees.
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-[#171717]/6 flex items-center justify-between text-xs font-heading font-extrabold text-[#FF6A00]">
                <span>Launch Gerber DRC Quoter</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Card 2: 3D Printing Desk */}
            <Link
              href="/3d-printing"
              className="group relative p-6 rounded-3xl bg-white border border-[#171717]/8 hover:border-[#FF6A00]/50 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between cursor-pointer"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25 group-hover:scale-110 transition-transform">
                  <Box className="w-6 h-6" />
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[10px] font-heading font-extrabold border border-blue-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                  <span>24hr Rapid Prototyping</span>
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717] group-hover:text-[#FF6A00] transition-colors">
                  3D Printing On-Demand
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed font-sans">
                  Automated browser STL slicer with live pricing. Tough PLA+, PETG, and Resin enclosures built for your custom circuits.
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-[#171717]/6 flex items-center justify-between text-xs font-heading font-extrabold text-[#FF6A00]">
                <span>Upload STL for Instant Quote</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Card 3: BOM Sourcing RFQ */}
            <Link
              href="/sourcing"
              className="group relative p-6 rounded-3xl bg-white border border-[#171717]/8 hover:border-[#FF6A00]/50 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between cursor-pointer"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25 group-hover:scale-110 transition-transform">
                  <FileSpreadsheet className="w-6 h-6" />
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 text-[10px] font-heading font-extrabold border border-amber-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>Bulk Maker Discounts</span>
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717] group-hover:text-[#FF6A00] transition-colors">
                  BOM Sourcing RFQ
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed font-sans">
                  Upload your Excel or CSV Bill of Materials. Automated part matching with volume price breaks and unified kitted dispatch.
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-[#171717]/6 flex items-center justify-between text-xs font-heading font-extrabold text-[#FF6A00]">
                <span>Upload Excel / CSV BOM</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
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
              <span className="text-[10px] sm:text-[11px] font-heading uppercase font-bold text-[#FF6A00] tracking-wider block">
                SHOP BY CATEGORY
              </span>
              <h2 className="font-heading text-xl sm:text-3xl font-black text-[#171717] mt-0.5">
                Explore Our Hardware Categories
              </h2>
            </div>
            <Link
              href="/catalog"
              className="text-xs font-heading font-bold text-[#FF6A00] hover:text-[#E65F00] flex items-center gap-1 group"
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
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-300 ease-out"
                    loading="lazy"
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
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0E4] border border-[#FF6A00]/30 text-[#FF6A00] text-[10px] font-heading font-extrabold uppercase tracking-wider flex items-center gap-1.5 shadow-2xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] animate-pulse" />
                    <span>Active In-Stock Lots</span>
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-[#525252] font-medium mt-0.5">
                  Pre-dispatch electrical testing with 7-Day DOA replacement warranty
                </p>
              </div>
            </div>

            {/* Daily Operational Cutoff Badge (Zero Dark Patterns / Real Dispatch Information) */}
            <div className="flex items-center gap-2 bg-[#F8F9FA] px-3.5 py-2 rounded-2xl border border-[#171717]/8 text-xs font-heading font-bold text-[#171717] shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Daily Dispatch Cutoff: <strong className="text-[#FF6A00]">4:00 PM IST</strong></span>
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
                  Use coupon code <CopyChip textToCopy="PARTSLY10" className="bg-white text-[#FF6A00] px-2 py-0.5 rounded-lg text-xs" /> at checkout. Valid on orders above ₹499 (max discount ₹500, single coupon per order). Includes free express shipping above ₹1,000.
                </p>
              </div>

              <div className="pt-6 relative z-10 flex items-center justify-between flex-wrap gap-3">
                <Link
                  href="/catalog?category=Development+Boards"
                  className="px-6 py-3 rounded-2xl bg-white text-[#FF6A00] font-heading text-xs sm:text-sm font-bold shadow-md hover:bg-[#FFF0E4] active:scale-95 transition-all flex items-center gap-2 group-hover:shadow-lg cursor-pointer btn-light-sweep"
                >
                  <span>Shop Hardware</span>
                  <span className="material-symbols-outlined text-base">arrow_forward</span>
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
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0E4] border border-[#FF6A00]/30 text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#FF6A00]">
                  <span>✦ 48-Hour Rapid Fabrication</span>
                </div>
                <h3 className="font-heading text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight text-[#171717]">
                  Custom PCB Prototyping from ₹180
                </h3>
                <p className="text-xs sm:text-sm text-[#525252] font-sans max-w-md leading-relaxed">
                  Upload your Gerber files for instant DRC verification, 2/4-layer options, ENIG / HASL finish, and express 48hr delivery to university campuses.
                </p>
              </div>

              <div className="pt-6 relative z-10 flex items-center justify-between flex-wrap gap-3">
                <Link
                  href="/pcb"
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white font-heading text-xs sm:text-sm font-bold shadow-orange-button active:scale-95 transition-all flex items-center gap-2 btn-electric-sweep btn-light-sweep cursor-pointer"
                >
                  <span>Instant Gerber Quote</span>
                  <span className="material-symbols-outlined text-base">upload_file</span>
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
              <span className="text-[10px] sm:text-[11px] font-heading uppercase font-bold text-[#FF6A00] tracking-wider block">
                Edge Compute &amp; IoT
              </span>
              <h2 className="font-heading text-lg sm:text-3xl font-black text-[#171717]">
                Microcontrollers &amp; Development Boards
              </h2>
            </div>
            <Link
              href="/catalog?category=Development+Boards"
              className="text-xs font-heading font-bold text-[#FF6A00] hover:underline flex-shrink-0"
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
              <span className="text-[10px] sm:text-[11px] font-heading uppercase font-bold text-[#FF6A00] tracking-wider block">
                Instrumentation
              </span>
              <h2 className="font-heading text-lg sm:text-3xl font-black text-[#171717]">
                Precision Environmental &amp; Motion Sensors
              </h2>
            </div>
            <Link
              href="/catalog?category=Sensors"
              className="text-xs font-heading font-bold text-[#FF6A00] hover:underline flex-shrink-0"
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
              <span className="text-[10px] sm:text-[11px] font-heading uppercase font-bold text-[#FF6A00] tracking-wider block">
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
                  <span className="material-symbols-outlined text-2xl">layers</span>
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717]">
                  Custom PCB Fab
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed">
                  Precision 1 to 6-layer FR-4 circuit boards with flying-probe electrical testing and 48hr delivery.
                </p>
                <div className="flex flex-wrap gap-1 text-[10px] font-heading font-bold text-[#737373]">
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">ENIG &amp; HASL</span>
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">48hr Dispatch</span>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  href="/pcb"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white text-xs font-heading font-extrabold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer btn-electric-sweep btn-light-sweep"
                >
                  <span>PCB Calculator</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>

            {/* 2. 3D Print Desk */}
            <div className="relative rounded-3xl bg-white border border-[#FF6A00]/25 p-5 space-y-3.5 shadow-2xs hover:shadow-[0_12px_32px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between group signature-surface">
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/20">
                  <span className="material-symbols-outlined text-2xl">view_in_ar</span>
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717]">
                  3D Print On-Demand
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed">
                  Rapid additive manufacturing in PLA, PETG, ABS, and Tough Resin. Upload .STL or .STEP for instant slicing.
                </p>
                <div className="flex flex-wrap gap-1 text-[10px] font-heading font-bold text-[#737373]">
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">0.1mm Tolerance</span>
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">Resin &amp; FDM</span>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  href="/3d-printing"
                  className="w-full py-2.5 rounded-xl bg-[#FFF0E4] hover:bg-[#FF6A00] text-[#FF6A00] hover:text-white border border-[#FF6A00]/30 hover:border-[#FF6A00] text-xs font-heading font-extrabold transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer btn-light-sweep"
                >
                  <span>3D Slicing Desk</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>

            {/* 3. BOM Sourcing RFQ */}
            <div className="relative rounded-3xl bg-white border border-[#FF6A00]/25 p-5 space-y-3.5 shadow-2xs hover:shadow-[0_12px_32px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between group signature-surface">
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/20">
                  <span className="material-symbols-outlined text-2xl">assignment</span>
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717]">
                  BOM Excel RFQ
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed">
                  Upload project Bill of Materials spreadsheets for factory-direct component volume quotes and GST invoices.
                </p>
                <div className="flex flex-wrap gap-1 text-[10px] font-heading font-bold text-[#737373]">
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">Volume Tiers</span>
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">CSV / Excel</span>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  href="/sourcing"
                  className="w-full py-2.5 rounded-xl bg-[#FFF0E4] hover:bg-[#FF6A00] text-[#FF6A00] hover:text-white border border-[#FF6A00]/30 hover:border-[#FF6A00] text-xs font-heading font-extrabold transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer btn-light-sweep"
                >
                  <span>Upload BOM File</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>

            {/* 4. Project Recipes */}
            <div className="relative rounded-3xl bg-white border border-[#FF6A00]/25 p-5 space-y-3.5 shadow-2xs hover:shadow-[0_12px_32px_rgba(255,106,0,0.12)] transition-all flex flex-col justify-between group signature-surface">
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/20">
                  <span className="material-symbols-outlined text-2xl">auto_stories</span>
                </div>
                <h3 className="font-heading text-lg font-black text-[#171717]">
                  Project Recipes
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed">
                  42 Verified hardware starter recipes with Rex AI wiring schematics and 1-click cart bundling.
                </p>
                <div className="flex flex-wrap gap-1 text-[10px] font-heading font-bold text-[#737373]">
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">Rex AI Assist</span>
                  <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#171717]/8">1-Click Kits</span>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  href="/projects"
                  className="w-full py-2.5 rounded-xl bg-[#FFF0E4] hover:bg-[#FF6A00] text-[#FF6A00] hover:text-white border border-[#FF6A00]/30 hover:border-[#FF6A00] text-xs font-heading font-extrabold transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer btn-light-sweep"
                >
                  <span>Explore 42 Kits</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 9. TRUST SECTION (CREDIBLE PAN-INDIA HARDWARE PROCUREMENT DESK)           */}
      {/* ========================================================================= */}
      <section className="py-8 sm:py-12 bg-white">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 p-5 sm:p-7 rounded-3xl bg-[#FFFDFB] border border-[#171717]/8 shadow-2xs">
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center flex-shrink-0 shadow-2xs">
                <span className="material-symbols-outlined text-lg sm:text-2xl">local_shipping</span>
              </div>
              <div className="min-w-0">
                <div className="font-heading text-xs sm:text-sm font-extrabold text-[#171717] truncate">
                  Express Pan-India
                </div>
                <div className="text-[10px] sm:text-[11px] text-[#737373] truncate">Sub-48hr dispatch</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center flex-shrink-0 shadow-2xs">
                <span className="material-symbols-outlined text-lg sm:text-2xl">verified</span>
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
                <span className="material-symbols-outlined text-lg sm:text-2xl">receipt_long</span>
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
                <span className="material-symbols-outlined text-lg sm:text-2xl">published_with_changes</span>
              </div>
              <div className="min-w-0">
                <div className="font-heading text-xs sm:text-sm font-extrabold text-[#171717] truncate">
                  7-Day Replacement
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