"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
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
import { PartslyInteractiveHeroBanner } from "@/components/PartslyInteractiveHeroBanner";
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
  ctaLabel: string;
  href: string;
  image: string;
  alt: string;
  colSpan: string;
  imageClass: string;
  hoverScaleClass?: string;
  wrapperClass?: string;
}

const HERO_SHOWCASE_CARDS: HeroShowcaseCard[] = [
  {
    id: "raspberry-pi",
    title: "Raspberry Pi",
    ctaLabel: "Explore Raspberry Pi",
    href: "/catalog?search=Raspberry+Pi",
    image: "/products/hero-raspberry-pi.jpg",
    alt: "Raspberry Pi Single Board Computers",
    colSpan: "lg:col-span-5",
    imageClass: "object-cover object-right brightness-[1.11] contrast-[1.05]",
  },
  {
    id: "drones",
    title: "Drones",
    ctaLabel: "Shop Drones & Parts",
    href: "/catalog?search=drone",
    image: "/products/hero-drones.jpg",
    alt: "Drones, Flight Controllers, BLDC Motors & Propellers",
    colSpan: "lg:col-span-4",
    wrapperClass: "inset-y-0 right-0 left-[22%] sm:left-[26%]",
    imageClass: "object-contain object-right-bottom scale-[1.06] translate-y-2 brightness-[1.12] contrast-[1.05]",
    hoverScaleClass: "group-hover:scale-[1.15]",
  },
  {
    id: "esp-boards",
    title: "ESP Boards",
    ctaLabel: "Browse ESP Boards",
    href: "/catalog?search=ESP",
    image: "/products/hero-esp-boards.jpg",
    alt: "ESP32 and ESP8266 Wi-Fi Bluetooth Development Boards",
    colSpan: "lg:col-span-3",
    imageClass: "object-cover object-right-bottom brightness-[1.11] contrast-[1.05]",
  },
  {
    id: "sensors-iot",
    title: "Sensors and IoT",
    ctaLabel: "Shop Sensors & IoT",
    href: "/catalog?category=Sensors",
    image: "/products/hero-sensors-iot.jpg",
    alt: "Environmental, Motion and Gas Sensors for IoT",
    colSpan: "lg:col-span-3",
    imageClass: "object-cover object-bottom scale-[1.14] origin-bottom brightness-[1.12] contrast-[1.05]",
    hoverScaleClass: "group-hover:scale-[1.20]",
  },
  {
    id: "3d-printing",
    title: "3D Printing",
    ctaLabel: "Upload 3D Print",
    href: "/3d-printing",
    image: "/products/hero-3d-printing.jpg",
    alt: "Custom 3D Printed Enclosures and Parts",
    colSpan: "lg:col-span-6",
    imageClass: "object-cover object-right brightness-[1.11] contrast-[1.05]",
  },
  {
    id: "pcb-designing",
    title: "PCB Designing",
    ctaLabel: "Quote Custom PCBs",
    href: "/pcb",
    image: "/products/hero-pcb-designing.jpg",
    alt: "Custom 1-6 Layer PCB Fabrication",
    colSpan: "lg:col-span-3",
    imageClass: "object-cover object-right-bottom brightness-[1.11] contrast-[1.05]",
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
          <div className="mb-4 sm:mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h1 className="font-heading text-xl sm:text-2xl lg:text-[26px] font-black tracking-tight text-[#171717]">
                Electronic Components, PCB Fabrication &amp; 3D Printing in India
              </h1>
              <p className="text-xs sm:text-sm text-[#525252] mt-0.5 font-sans">
                4,300+ genuine Raspberry Pi, ESP32, Arduino, sensors &amp; rapid fabrication with 18% GST invoices and fast Hyderabad dispatch.
              </p>
            </div>
            <Link
              href="/catalog"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 text-xs sm:text-sm font-heading font-bold text-[#C44D00] hover:underline shrink-0"
            >
              Shop 4,300+ Verified Parts &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 sm:gap-5 w-full min-w-0">
            {HERO_SHOWCASE_CARDS.map((card, idx) => (
              <Link
                key={card.id}
                href={card.href}
                className={`group relative rounded-[18px] p-5 sm:p-6 border border-[#E8EAEE] bg-[#FAFAFB] hover:bg-[#FFF8F2] hover:border-[#FF6A00]/75 transition-all duration-200 flex flex-col items-start justify-start min-h-[176px] sm:min-h-[218px] shadow-[0_2px_10px_rgba(0,0,0,0.025)] hover:shadow-[0_10px_28px_rgba(255,106,0,0.1)] active:scale-[0.99] overflow-hidden ${card.colSpan}`}
              >
                <div className={`absolute ${card.wrapperClass || "inset-0"} pointer-events-none select-none`}>
                  <Image
                    src={card.image}
                    alt={card.alt}
                    fill
                    priority={idx < 3}
                    fetchPriority={idx === 0 ? "high" : undefined}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 45vw"
                    className={`${card.imageClass} ${card.hoverScaleClass || "group-hover:scale-105"} mix-blend-multiply transition-transform duration-300 ease-out`}
                  />
                </div>

                <div className="relative z-10 flex flex-col items-start gap-1.5 max-w-[78%]">
                  <h2 className="font-heading text-xl sm:text-[22px] font-black tracking-tight leading-tight text-[#171717] group-hover:text-[#FF6A00] transition-colors">
                    {card.title}
                  </h2>
                  <span className="inline-block text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#171717] underline underline-offset-4 decoration-2 decoration-[#171717] group-hover:text-[#E05500] group-hover:decoration-[#FF6A00] transition-colors">
                    {card.ctaLabel}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. INTERACTIVE VIDEO & 3D HARDWARE HERO BANNER (1280x500)                 */}
      {/* ========================================================================= */}
      <PartslyInteractiveHeroBanner />

      {/* ========================================================================= */}
      {/* 3. ON-DEMAND ENGINEERING SERVICES (CLEAR FABRICATION & SOURCING DESKS)    */}
      {/* ========================================================================= */}

      {/* ========================================================================= */}
      {/* 4. TRENDING PRODUCTS & SILICON FLASH DEALS (DIRECT ADD TO CART)            */}
      {/* ========================================================================= */}
      <section className="py-6 sm:py-10 lg:py-12 bg-[#F8F9FA] border-y border-[#FF6A00]/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] sm:text-[11px] font-heading uppercase font-bold text-[#C44D00] tracking-wider block">
                Fast-Moving Inventory
              </span>
              <h2 className="font-heading text-lg sm:text-2xl font-black text-[#171717]">
                Featured Electronic Components &amp; Deals
              </h2>
            </div>
            <Link
              href="/catalog?sort=newest"
              className="text-xs font-heading font-bold text-[#C44D00] hover:underline flex-shrink-0"
            >
              View newest drops &rarr;
            </Link>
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
          <div className="grid grid-cols-1 gap-6">
            {/* Rapid Fabrication Studio Card */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-[#FFFBF8] to-[#FFF5EC] p-5 sm:p-9 text-[#171717] shadow-[0_12px_36px_rgba(255,106,0,0.12)] border border-[#FF6A00]/30 flex flex-col justify-between group signature-surface">
              <CircuitTraceAccent className="top-3 right-5 text-[#FF6A00] opacity-40" variant="corner" />
              <div className="pointer-events-none absolute top-0 right-0 w-60 h-60 rounded-full bg-[#FF6A00]/15 blur-3xl group-hover:bg-[#FF6A00]/25 transition-all duration-700" />

              <div className="space-y-3.5 relative z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-[11px] font-heading font-extrabold uppercase tracking-wider text-amber-800">
                  <span>✦ Development Preview &bull; Prototyping Estimator</span>
                </div>
                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight text-[#171717]">
                  Custom PCB Prototyping Estimator
                </h2>
                <p className="text-xs sm:text-sm text-[#525252] font-sans max-w-md leading-relaxed">
                  Upload your Gerber files for automated DRC verification, layer options, and instant prototyping quotes with 4–6 day express turnaround.
                </p>
              </div>

              <div className="pt-6 relative z-10 flex items-center justify-between flex-wrap gap-3">
                <Link
                  href="/pcb"
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white font-heading text-xs sm:text-sm font-bold shadow-orange-button active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Preview PCB Estimator</span>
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
      <section className="py-8 sm:py-12 lg:py-14 bg-[#FFFBF8]/50 border-b border-[#FF6A00]/10 overflow-hidden [content-visibility:auto] [contain-intrinsic-size:1px_520px]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-heading uppercase font-bold text-[#C44D00] tracking-wider block">
                Edge Compute &amp; IoT
              </span>
              <h2 className="font-heading text-lg sm:text-3xl font-black text-[#171717]">
                Microcontrollers &amp; Development Boards
              </h2>
            </div>
            <Link
              href="/catalog?category=Development+Boards"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 text-xs sm:text-sm font-heading font-bold text-[#C44D00] hover:underline flex-shrink-0"
            >
              See all Dev Boards &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {devBoardProducts.map(renderProductCard)}
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-12 lg:py-14 bg-white border-b border-[#FF6A00]/10 overflow-hidden [content-visibility:auto] [contain-intrinsic-size:1px_520px]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-heading uppercase font-bold text-[#C44D00] tracking-wider block">
                Instrumentation
              </span>
              <h2 className="font-heading text-lg sm:text-3xl font-black text-[#171717]">
                Precision Environmental &amp; Motion Sensors
              </h2>
            </div>
            <Link
              href="/catalog?category=Sensors"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 text-xs sm:text-sm font-heading font-bold text-[#C44D00] hover:underline flex-shrink-0"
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
        <section className="py-8 sm:py-12 lg:py-14 bg-[#FFFBF8]/60 border-b border-[#FF6A00]/10 overflow-hidden [content-visibility:auto] [contain-intrinsic-size:1px_520px]">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-heading uppercase font-bold text-[#C44D00] tracking-wider block">
                  High-Demand Lab Essentials
                </span>
                <h2 className="font-heading text-lg sm:text-3xl font-black text-[#171717]">
                  Power Batteries, 3D Printing &amp; Maker Staples
                </h2>
              </div>
              <Link
                href="/catalog?category=Power"
                className="inline-flex items-center min-h-[44px] sm:min-h-0 text-xs sm:text-sm font-heading font-bold text-[#C44D00] hover:underline flex-shrink-0"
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
      <section className="py-8 sm:py-12 bg-[#FAF8F5] border-b border-[#171717]/8 [content-visibility:auto] [contain-intrinsic-size:1px_440px]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-xs font-heading uppercase font-bold text-[#C44D00] tracking-wider block">
                Browse By Use Case
              </span>
              <h2 className="font-heading text-lg sm:text-2xl font-black text-[#171717]">
                Popular Searches Across Robotics, IoT &amp; Power
              </h2>
            </div>
            <Link
              href="/catalog"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 text-xs sm:text-sm font-heading font-bold text-[#C44D00] hover:underline shrink-0"
            >
              Explore full catalog &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {POPULAR_HARDWARE_SEARCHES.map((topic) => (
              <Link
                key={topic.label}
                href={topic.href}
                className="group min-h-[56px] p-3.5 rounded-2xl bg-white border border-[#171717]/8 hover:border-[#FF6A00]/40 shadow-2xs transition-all flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-heading text-xs sm:text-[13px] font-extrabold text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                    {topic.label}
                  </div>
                  <div className="text-xs text-[#525252] truncate mt-0.5">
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
      {/* 8A. ENGINEERING HARDWARE & PROCUREMENT GUIDE (500+ WORD SEO DEPTH)        */}
      {/* ========================================================================= */}
      <section className="py-8 sm:py-10 bg-white border-b border-[#171717]/8 [content-visibility:auto] [contain-intrinsic-size:1px_360px]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="space-y-1.5">
            <span className="text-[10px] sm:text-[11px] font-heading uppercase font-bold text-[#C44D00] tracking-wider block">
              Built For Indian Engineers, Students &amp; R&amp;D Teams
            </span>
            <h2 className="font-heading text-lg sm:text-2xl font-black text-[#171717]">
              Why Hardware Builders Source Components, Drones &amp; PCBs From Partsly
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs sm:text-[13px] text-[#525252] leading-relaxed font-sans">
            <div className="space-y-2">
              <h3 className="font-heading text-sm font-extrabold text-[#171717]">
                Genuine Microcontrollers, Sensors &amp; HMI Displays
              </h3>
              <p>
                Partsly is an electronic components store in India stocking over 4,300+ parts—ranging from Raspberry Pi boards and accessories to ESP32 development boards, Arduino boards online, IoT sensors (temperature, ultrasonic, and IR), HMI displays, and regulated power modules. Every semiconductor lot is ESD-inspected prior to shipping.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-heading text-sm font-extrabold text-[#171717]">
                Agricultural Drones, Robotics &amp; Rapid Fabrication
              </h3>
              <p>
                Whether you are buying robotics components online, IoT components online, drones, servo and stepper motors, or motor drivers, Partsly brings hardware and rapid prototyping together. Use our PCB fabrication services in India for 1–6 layer FR4 circuit boards or upload STL and STEP files for custom 3D printing services in India.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-heading text-sm font-extrabold text-[#171717]">
                18% GST Invoices, Bulk BOM RFQ &amp; Fast India Delivery
              </h3>
              <p>
                As an electronics components supplier in India, Partsly serves student college projects, startups, and wholesale R&amp;D teams with no minimum order quantity. Upload Excel or CSV Bills of Materials to our sourcing desk for batch pricing, claim 18% GST Input Tax Credit, and track express courier dispatches from Hyderabad nationwide.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8B. FREQUENTLY ASKED QUESTIONS (AEO QUESTION & ANSWER COVERAGE)          */}
      {/* ========================================================================= */}
      <div className="bg-white border-b border-[#171717]/8 [content-visibility:auto] [contain-intrinsic-size:1px_400px]">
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