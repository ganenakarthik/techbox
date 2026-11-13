"use client";
import { FavoriteHeartButton } from "@/components/ui/FavoriteHeartButton";
import { RollingNumber } from "@/components/ui/RollingNumber";
import {
  CheckCircle2,
  Check,
  ShoppingCart,
  Camera,
  Cpu,
  Zap,
  Wifi,
  Battery,
  ShieldCheck,
  Truck,
  FileText,
  Download,
  Star,
} from "lucide-react";

import React, { use, useState, useRef, useEffect, useMemo } from "react";
import { ProductStickyBuyBar } from "@/components/ProductStickyBuyBar";
import Link from "next/link";
import Image from "next/image";
import { getProductById, COMPONENTS_CATALOG, ComponentItem } from "@/data/componentsCatalog";
import { useCart } from "@/context/CartContext";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const product = getProductById(resolvedParams.id);
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();

  const [activeTab, setActiveTab] = useState<"overview" | "specs" | "authenticity" | "pinout" | "datasheet" | "reviews">("overview");
  const [viewerMode, setViewerMode] = useState<"photo" | "pinout">("photo");
  const [selectedThumb, setSelectedThumb] = useState(0);
  const [qty, setQty] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [bundleAdded, setBundleAdded] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const mainBuySectionRef = useRef<HTMLDivElement>(null);

  // Monitor when main purchase section scrolls out of view
  useEffect(() => {
    const handleScroll = () => {
      if (!mainBuySectionRef.current) return;
      const rect = mainBuySectionRef.current.getBoundingClientRect();
      // When the bottom of the main buy section scrolls past the top navbar area (< 80px), show sticky bar
      setShowStickyBar(rect.bottom < 80);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!product) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="text-xl font-['Space_Grotesk'] font-bold text-[#101010]">Product Not Found</h2>
        <Link href="/catalog" className="text-xs text-[#ff6a00] font-bold underline">
          &larr; Back to Hardware Catalog
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);

  // Dynamic image gallery: use product image or product.images if provided
  const thumbnails = [product.image || "/products/esp32-clean.png?v=2"];

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: qty,
    }, false);
    setShowToast(true);
    setIsAdded(true);
    setTimeout(() => {
      setShowToast(false);
      setIsAdded(false);
    }, 2400);
  };

  const handleBuyNow = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: qty,
    });
    window.location.href = "/cart";
  };

  // Complementary maker accessories for the 1-click bundle
  const companion1 = {
    id: "prt-214-breadboard-400830-point",
    name: "Breadboard 400/830 point",
    price: 140,
    specs: "Solderless Prototyping Base",
    image: "/products/items/prt-214-breadboard-400830-point.jpg",
  };

  const companion2 = {
    id: "prt-216-jumper-wires-dupont",
    name: "Jumper wires Dupont (Pack of 40)",
    price: 85,
    specs: "Male/Female Jumper Ribbon",
    image: "/products/items/prt-216-jumper-wires-dupont.jpg",
  };

  const bundleTotal = product.price + companion1.price + companion2.price;
  const bundleDiscount = 60;
  const bundleFinalPrice = Math.max(product.price, bundleTotal - bundleDiscount);

  const handleAddPrototypingBundle = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: 1,
    });
    addToCart({
      id: companion1.id,
      name: companion1.name,
      price: companion1.price,
      specs: companion1.specs,
      image: companion1.image,
      quantity: 1,
    });
    addToCart({
      id: companion2.id,
      name: companion2.name,
      price: companion2.price,
      specs: companion2.specs,
      image: companion2.image,
      quantity: 1,
    });
    setBundleAdded(true);
    setIsCartOpen(true);
    setTimeout(() => setBundleAdded(false), 3000);
  };

  // Only MCUs and Dev Boards have hardware pinout diagrams
  const hasPinout = product.category === "Development Boards" || product.category === "Microcontrollers";
  const hasDatasheet = Boolean(product.datasheetUrl);

  const availableTabs: { id: "overview" | "specs" | "authenticity" | "pinout" | "datasheet" | "reviews"; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "specs", label: "Specifications" },
    { id: "authenticity", label: "Authenticity & Warranty" },
    ...(hasPinout ? [{ id: "pinout" as const, label: "Pinout" }] : []),
    ...(hasDatasheet ? [{ id: "datasheet" as const, label: "Datasheet" }] : []),
    { id: "reviews", label: product.reviewCount && product.reviewCount > 0 ? `Reviews (${product.reviewCount})` : "Reviews" },
  ];

  // Dynamic intelligent related products prioritizing compatibleWith, then category, deduplicated
  const relatedProducts = useMemo(() => {
    const list: ComponentItem[] = [];
    const seen = new Set<string>([product.id]);

    // 1. Explicit compatible accessories
    if (product.compatibleWith && Array.isArray(product.compatibleWith)) {
      for (const compId of product.compatibleWith) {
        const item = COMPONENTS_CATALOG.find((p) => p.id === compId || p.sku === compId);
        if (item && !seen.has(item.id)) {
          seen.add(item.id);
          list.push(item);
        }
      }
    }

    // 2. Same category items
    for (const item of COMPONENTS_CATALOG) {
      if (list.length >= 4) break;
      if (item.category === product.category && !seen.has(item.id)) {
        seen.add(item.id);
        list.push(item);
      }
    }

    // 3. Fallback popular essentials
    for (const item of COMPONENTS_CATALOG) {
      if (list.length >= 4) break;
      if (!seen.has(item.id)) {
        seen.add(item.id);
        list.push(item);
      }
    }

    return list.slice(0, 4);
  }, [product]);

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#FFFFFF] text-[#101010] antialiased pb-20">
      {/* Floating Added to Cart Toast */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[#101010] text-white px-5 py-3 rounded-2xl shadow-2xl border border-white/10 animate-in slide-in-from-bottom duration-300">
          <CheckCircle2 className="w-5 h-5 text-[#ff6a00]" />
          <div>
            <p className="font-['Space_Grotesk'] text-xs font-bold">Added {product.name} (x{qty}) to Cart!</p>
            <p className="text-[11px] text-[#8e95a5]">Total in Cart: ₹{(product.price * qty).toFixed(0)}</p>
          </div>
          <button
            onClick={() => setIsCartOpen(true)}
            className="text-[11px] text-[#ff6a00] font-bold underline ml-2"
          >
            Checkout
          </button>
        </div>
      )}

      {/* Main Content Container */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-6 pb-12 w-full">
        {/* Exact Breadcrumb matching Reference: Home > Category > Product Name */}
        <div className="flex items-center gap-2 text-xs text-[#5e5e64] mb-6 font-['Space_Grotesk']">
          <Link href="/" className="hover:text-[#ff6a00] transition-colors">Home</Link>
          <span>&gt;</span>
          <Link href={`/catalog?category=${encodeURIComponent(product.category)}`} className="hover:text-[#ff6a00] transition-colors">
            {product.category}
          </Link>
          <span>&gt;</span>
          <span className="text-[#101010] font-bold">{product.name}</span>
        </div>

        {/* Top Product Shell: 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column (7 cols): Thumbnails + High-res Interactive Canvas */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4 items-start">
            {/* 4 Vertical Thumbnails */}
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible pb-2 sm:pb-0 flex-shrink-0">
              {thumbnails.map((thumb, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedThumb(idx);
                    setViewerMode("photo");
                  }}
                  className={`w-16 h-16 rounded-xl border p-1 bg-white transition-all flex items-center justify-center overflow-hidden ${
                    selectedThumb === idx && viewerMode === "photo"
                      ? "border-[#ff6a00] ring-2 ring-[#ff6a00]/30 shadow-sm"
                      : "border-[#e7e9ed] hover:border-neutral-400"
                  }`}
                >
                  <img src={thumb} alt={`Thumbnail ${idx + 1}`} className="max-h-full max-w-full object-contain" />
                </button>
              ))}
            </div>

            {/* Large Interactive Stage */}
            <div className="flex-1 w-full relative bg-white border border-[#e7e9ed] rounded-3xl p-6 sm:p-8 flex items-center justify-center min-h-[420px] sm:min-h-[480px] shadow-sm overflow-hidden">
              {/* Floating Wishlist Heart */}
              <FavoriteHeartButton
                isSaved={isWishlisted}
                onToggle={() => toggleWishlist(product.id)}
                size="lg"
                className="absolute top-4 right-4 z-20"
              />

              {/* Mode 1: 2D Photo Zoom */}
              {viewerMode === "photo" && (
                <div className="w-full h-full flex items-center justify-center p-4">
                  <Image
                    src={thumbnails[selectedThumb] || "/products/items/prt-001-arduino-uno-r3.jpg"}
                    alt={product.name}
                    width={480}
                    height={480}
                    priority
                    sizes="(max-width: 768px) 100vw, 480px"
                    className="max-h-[380px] max-w-full object-contain transition-transform duration-300 hover:scale-105"
                  />
                </div>
              )}

              {/* Mode 2: Interactive SVG Pinout (Only for Dev Boards and Microcontrollers) */}
              {viewerMode === "pinout" && hasPinout && (
                <div className="w-full h-full flex flex-col items-center justify-center py-2">
                  <div className="text-center mb-2">
                    <span className="text-[10px] font-['Space_Grotesk'] text-[#ff6a00] font-bold uppercase tracking-wider">
                      Interactive Pinout &amp; Bus Map
                    </span>
                    <h4 className="text-xs font-['Space_Grotesk'] font-bold text-[#101010]">
                      {product.name} Pin Definition
                    </h4>
                  </div>
                  <div className="w-full max-w-md bg-[#f8f9fb] p-3 rounded-2xl border border-[#e7e9ed] text-xs font-mono">
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="space-y-1">
                        <div className="p-1 rounded bg-red-100 text-red-900 font-bold">VCC / 3V3 / 5V (Power)</div>
                        <div className="p-1 rounded bg-black/10 text-neutral-800 font-bold">GND (Common Ground)</div>
                        <div className="p-1 rounded bg-amber-100 text-amber-900 font-bold">SDA / MOSI (Data Bus)</div>
                        <div className="p-1 rounded bg-amber-100 text-amber-900 font-bold">SCL / SCK (Clock Bus)</div>
                      </div>
                      <div className="space-y-1">
                        <div className="p-1 rounded bg-blue-100 text-blue-900 font-bold">TX / MISO (Serial Out)</div>
                        <div className="p-1 rounded bg-blue-100 text-blue-900 font-bold">RX / CS (Serial In)</div>
                        <div className="p-1 rounded bg-purple-100 text-purple-900 font-bold">PWM / GPIO Pins</div>
                        <div className="p-1 rounded bg-emerald-100 text-emerald-900 font-bold">ADC (Analog Inputs)</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* View Switcher Capsule (Photo / Pinout) */}
              {hasPinout && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.08)] border border-neutral-200/90 z-20">
                  <button
                    onClick={() => setViewerMode("photo")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-['Space_Grotesk'] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      viewerMode === "photo"
                        ? "bg-[#FF6A00] text-white shadow-xs"
                        : "text-[#525252] hover:text-[#111827] hover:bg-neutral-100/70"
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Photo</span>
                  </button>
                  <button
                    onClick={() => setViewerMode("pinout")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-['Space_Grotesk'] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      viewerMode === "pinout"
                        ? "bg-[#FF6A00] text-white shadow-xs"
                        : "text-[#525252] hover:text-[#111827] hover:bg-neutral-100/70"
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Pinout</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column (5 cols): Commercial Buy Box & Tech Specs */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Title & Ratings */}
            <div className="space-y-1">
              <h1 className="font-['Space_Grotesk'] text-2xl sm:text-3xl font-bold text-[#101010] tracking-tight">
                {product.name}
              </h1>
              <p className="text-sm font-['Space_Grotesk'] text-[#5e5e64]">{product.specs || "Wi-Fi + Bluetooth"}</p>

              {/* Real Compliance Status: No Invented Star Ratings or Fake Bestsellers */}
              <div className="flex items-center gap-3 pt-1">
                {product.reviewCount && product.reviewCount > 0 ? (
                  <div className="flex items-center gap-1 text-xs text-[#101010]">
                    <span className="text-amber-500 font-bold">★</span>
                    <span className="font-bold font-['Space_Grotesk']">{product.rating}</span>
                    <span className="text-[#5e5e64]">({product.reviewCount} verified reviews)</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 text-[11px] font-heading font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Verified Stock</span>
                    </span>
                    <span className="text-xs text-[#737373] font-sans">No customer reviews yet — be the first verified buyer to review</span>
                  </div>
                )}
              </div>
            </div>

            {/* Price Block: Transparent pricing with legal MRP clarity (Zero invented strikethrough math) */}
            <div className="flex items-baseline gap-3 py-2 border-y border-[#e7e9ed]">
              <span className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-bold text-[#101010] font-mono">
                ₹{product.price}
              </span>
              {product.originalPrice && product.originalPrice > product.price ? (
                <span className="text-xs text-neutral-400 font-mono">
                  MRP: <span className="line-through">₹{product.originalPrice}</span>
                </span>
              ) : null}
              <span className="text-[11px] text-emerald-700 font-bold font-heading">
                (Inclusive of all taxes &bull; 18% GST)
              </span>
            </div>

            {/* Short Tech Description */}
            <p className="text-xs text-[#5e5e64] leading-relaxed font-['Inter']">
              {product.description || product.specs || "Authentic electronic component procured for Indian makers, engineering labs, and R&D prototyping."}
            </p>

            {/* Reference Feature Badges */}
            <div className="grid grid-cols-2 gap-2 text-xs font-['Space_Grotesk']">
              <div className="flex items-center gap-2 p-2 bg-[#f8f9fb] rounded-xl border border-[#e7e9ed]">
                <Zap className="w-4 h-4 text-[#ff6a00]" />
                <span>Dual Core 240MHz</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-[#f8f9fb] rounded-xl border border-[#e7e9ed]">
                <Wifi className="w-4 h-4 text-[#ff6a00]" />
                <span>Wi-Fi + Bluetooth</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-[#f8f9fb] rounded-xl border border-[#e7e9ed]">
                <Battery className="w-4 h-4 text-[#ff6a00]" />
                <span>Low Power</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-[#f8f9fb] rounded-xl border border-[#e7e9ed]">
                <Cpu className="w-4 h-4 text-[#ff6a00]" />
                <span>38 GPIO Pins</span>
              </div>
            </div>

            {/* Quantity Stepper & Add to Cart Action */}
            <div ref={mainBuySectionRef} className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs font-['Space_Grotesk'] font-bold text-[#101010]">Quantity:</span>
                <div className="flex items-center bg-[#f8f9fb] rounded-xl border border-[#e7e9ed] p-1">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-[#101010] hover:bg-neutral-100 font-bold"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-['Space_Grotesk'] font-bold text-xs font-mono inline-flex items-center justify-center">
                    <RollingNumber value={qty} />
                  </span>
                  <button
                    onClick={() => setQty(qty + 1)}
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-[#101010] hover:bg-neutral-100 font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Exact Orange Add to Cart Button */}
              <button
                onClick={handleAddToCart}
                className={`w-full py-3.5 px-6 rounded-xl font-['Space_Grotesk'] text-sm font-bold shadow-[0_0_24px_-4px_rgba(255,106,0,0.45)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isAdded
                    ? "bg-emerald-600 text-white animate-btn-success"
                    : "bg-[#ff6a00] hover:bg-[#ff7b1a] text-white"
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5" />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              {/* Secondary Buy Now Outlined Button */}
              <button
                onClick={handleBuyNow}
                className="w-full py-3.5 px-6 bg-white hover:bg-[#f8f9fb] text-[#101010] border border-[#e7e9ed] rounded-xl font-['Space_Grotesk'] text-sm font-bold transition-colors text-center"
              >
                Buy Now
              </button>
            </div>

            {/* Delivery & Trust Indicators */}
            <div className="space-y-2 pt-2 text-xs font-['Space_Grotesk']">
              <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>In Stock • Ships in 24 Hrs</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] text-[#5e5e64] border-t border-[#e7e9ed]">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#ff6a00]" />
                  <span>Tested &amp; Verified</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#ff6a00]" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#ff6a00]" />
                  <span>Easy Returns</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Frequently Bought Together Bundle Card */}
        <div className="mt-12 bg-[#f8f9fb] border border-[#e7e9ed] rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-3">
              <span className="text-[10px] font-['Space_Grotesk'] text-[#ff6a00] font-bold uppercase tracking-wider">
                MAKER ESSENTIAL PACK
              </span>
              <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#101010]">
                Frequently Bought Together
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-[#e7e9ed]">
                  <img src={thumbnails[0]} alt={product.name} className="w-8 h-8 object-contain" />
                  <span className="text-xs font-bold text-[#101010]">{product.name} (₹{product.price})</span>
                </div>
                <span className="text-lg font-bold text-[#ff6a00]">+</span>
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-[#e7e9ed]">
                  <img src={companion1.image} alt={companion1.name} className="w-8 h-8 object-contain" />
                  <span className="text-xs font-bold text-[#101010]">{companion1.name} (₹{companion1.price})</span>
                </div>
                <span className="text-lg font-bold text-[#ff6a00]">+</span>
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-[#e7e9ed]">
                  <img src={companion2.image} alt={companion2.name} className="w-8 h-8 object-contain" />
                  <span className="text-xs font-bold text-[#101010]">{companion2.name} (₹{companion2.price})</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col items-end gap-3 w-full md:w-auto">
              <div className="text-right">
                <div className="text-xs text-[#5e5e64]">Bundle Price:</div>
                <div className="font-['Space_Grotesk'] text-2xl font-bold text-[#101010] font-mono">
                  ₹{bundleFinalPrice}
                </div>
                <div className="text-[10px] text-emerald-700 font-bold">Save ₹{bundleDiscount} with pack</div>
              </div>
              <button
                onClick={handleAddPrototypingBundle}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#ff6a00] hover:bg-[#ff7b1a] text-white rounded-xl font-['Space_Grotesk'] text-xs font-bold shadow transition-all active:scale-95 cursor-pointer"
              >
                {bundleAdded ? "Bundle Added!" : "1-Click Add All 3 to Cart"}
              </button>
            </div>
          </div>
        </div>

        {/* Developer Tabs: Overview, Specifications, Pinout, Datasheet, Reviews */}
        <div className="mt-14">
          <div className="flex items-center gap-6 border-b border-[#e7e9ed] text-xs font-['Space_Grotesk'] font-bold overflow-x-auto scrollbar-none">
            {availableTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 transition-colors relative whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? "text-[#ff6a00] border-b-2 border-[#ff6a00]"
                    : "text-[#5e5e64] hover:text-[#101010]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="py-6">
            {activeTab === "overview" && (
              <div className="space-y-5 max-w-3xl text-xs text-[#5e5e64] leading-relaxed font-['Inter']">
                <p className="text-sm text-[#101010] leading-relaxed font-normal">
                  {product.description || product.specs}
                </p>
                {product.whatsIncluded && product.whatsIncluded.length > 0 && (
                  <div className="bg-[#f8f9fb] p-4 rounded-2xl border border-[#e7e9ed] space-y-2">
                    <h4 className="font-['Space_Grotesk'] text-xs font-bold uppercase tracking-wider text-[#101010]">
                      What&apos;s Included in the Box
                    </h4>
                    <ul className="list-disc pl-5 space-y-1 text-xs text-[#5e5e64]">
                      {product.whatsIncluded.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="p-4 rounded-2xl bg-[#FFF8F2] border border-[#FF6A00]/20 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#ff6a00] shrink-0 mt-0.5" />
                  <div className="text-xs space-y-0.5">
                    <p className="font-['Space_Grotesk'] font-bold text-[#101010]">Partsly Genuine Hardware Assurance</p>
                    <p className="text-[#5e5e64]">
                      Procured through verified authorized distribution channels and inspected inventory reels. Shipped from our fulfillment hub in Hyderabad (36 TG) with full GST tax invoice.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "authenticity" && (
              <div className="max-w-2xl bg-white rounded-2xl border border-[#e7e9ed] overflow-hidden text-xs">
                <div className="p-4 bg-[#FFF8F2] border-b border-[#e7e9ed] flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#ff6a00]" />
                  <div>
                    <h4 className="font-['Space_Grotesk'] font-bold text-[#101010]">
                      Authenticity, Origin &amp; Warranty Standards
                    </h4>
                    <p className="text-[11px] text-[#5e5e64]">
                      Every component sold on Partsly adheres to verified semiconductor procurement protocols.
                    </p>
                  </div>
                </div>
                <div className="divide-y divide-[#e7e9ed]">
                  <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                    <span className="text-[#5e5e64] font-['Space_Grotesk'] font-medium">Original Manufacturer</span>
                    <span className="text-[#101010] font-bold font-mono">{product.manufacturer}</span>
                  </div>
                  <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                    <span className="text-[#5e5e64] font-['Space_Grotesk'] font-medium">Supply Channel</span>
                    <span className="text-[#101010] font-bold">Authorized Franchised Distributors &amp; Factory Reels</span>
                  </div>
                  <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                    <span className="text-[#5e5e64] font-['Space_Grotesk'] font-medium">Hardware Classification</span>
                    <span className="text-[#101010] font-bold">Genuine Silicon IC on Verified Production DevKit</span>
                  </div>
                  <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                    <span className="text-[#5e5e64] font-['Space_Grotesk'] font-medium">Incoming Testing Protocol</span>
                    <span className="text-[#101010] font-bold">40x Optical Laser Marking Check &amp; Pin Continuity Audit</span>
                  </div>
                  <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                    <span className="text-[#5e5e64] font-['Space_Grotesk'] font-medium">Warranty Provider</span>
                    <span className="text-[#101010] font-bold text-[#ff6a00]">7-Day Dead-On-Arrival (DOA) Replacement by Partsly</span>
                  </div>
                  <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                    <span className="text-[#5e5e64] font-['Space_Grotesk'] font-medium">Statutory Tax Invoice</span>
                    <span className="text-[#101010] font-bold font-mono">Commercial Order Receipt &bull; State Code: 36 (Telangana)</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "specs" && (
              <div className="max-w-2xl bg-white rounded-2xl border border-[#e7e9ed] overflow-hidden text-xs">
                <div className="divide-y divide-[#e7e9ed]">
                  <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                    <span className="text-[#5e5e64] font-['Space_Grotesk'] font-medium">Manufacturer</span>
                    <span className="text-[#101010] font-bold font-mono">{product.manufacturer}</span>
                  </div>
                  <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                    <span className="text-[#5e5e64] font-['Space_Grotesk'] font-medium">SKU</span>
                    <span className="text-[#101010] font-bold font-mono">{product.sku}</span>
                  </div>
                  <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                    <span className="text-[#5e5e64] font-['Space_Grotesk'] font-medium">Category</span>
                    <span className="text-[#101010] font-bold font-mono">{product.category}</span>
                  </div>
                  {product.techSpecs && Object.keys(product.techSpecs).length > 0 ? (
                    Object.entries(product.techSpecs).map(([key, val], idx) => (
                      <div key={idx} className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                        <span className="text-[#5e5e64] font-['Space_Grotesk'] font-medium">{key}</span>
                        <span className="text-[#101010] font-bold font-mono">{String(val)}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                      <span className="text-[#5e5e64] font-['Space_Grotesk'] font-medium">Core Specs</span>
                      <span className="text-[#101010] font-bold font-mono">{product.specs}</span>
                    </div>
                  )}
                  <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                    <span className="text-[#5e5e64] font-['Space_Grotesk'] font-medium">Warranty</span>
                    <span className="text-[#101010] font-bold font-mono">7-Day Replacement Guarantee</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "pinout" && hasPinout && (
              <div className="space-y-3 max-w-3xl">
                <p className="text-xs text-[#5e5e64]">Hardware pin assignments and standard bus configurations for {product.name}:</p>
                <div className="bg-[#f8f9fb] p-4 rounded-2xl border border-[#e7e9ed] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-white rounded-xl border border-[#e7e9ed]">
                    <div className="font-bold text-[#ff6a00] font-['Space_Grotesk']">Power Rails</div>
                    <div className="font-mono text-[11px] mt-1 text-[#5e5e64]">VCC: 3.3V / 5.0V<br />GND: Common Ground</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#e7e9ed]">
                    <div className="font-bold text-blue-600 font-['Space_Grotesk']">Serial / UART</div>
                    <div className="font-mono text-[11px] mt-1 text-[#5e5e64]">TX: Serial Data Out<br />RX: Serial Data In</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#e7e9ed]">
                    <div className="font-bold text-emerald-600 font-['Space_Grotesk']">I2C / SPI Bus</div>
                    <div className="font-mono text-[11px] mt-1 text-[#5e5e64]">SDA / MOSI: Data<br />SCL / SCK: Clock</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#e7e9ed]">
                    <div className="font-bold text-amber-600 font-['Space_Grotesk']">Analog / ADC</div>
                    <div className="font-mono text-[11px] mt-1 text-[#5e5e64]">Multi-channel ADC<br />PWM Timers</div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "datasheet" && hasDatasheet && (
              <div className="max-w-xl bg-[#f8f9fb] p-6 rounded-2xl border border-[#e7e9ed] space-y-3">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-red-600" />
                  <div>
                    <h4 className="font-['Space_Grotesk'] text-sm font-bold text-[#101010]">
                      {product.name} Technical Datasheet
                    </h4>
                    <p className="text-[11px] text-[#5e5e64]">Pin definitions, operating voltages, electrical characteristics, and mechanical dimensions.</p>
                  </div>
                </div>
                <a
                  href={product.datasheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#ff6a00] hover:bg-[#ff7b1a] text-white rounded-xl text-xs font-['Space_Grotesk'] font-bold transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Open Official Datasheet PDF</span>
                </a>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="space-y-4 max-w-2xl">
                {product.reviewCount && product.reviewCount > 0 ? (
                  <div className="flex items-center gap-4 bg-[#f8f9fb] p-5 rounded-2xl border border-[#e7e9ed]">
                    <div className="text-center pr-4 border-r border-[#e7e9ed]">
                      <div className="font-['Space_Grotesk'] text-3xl font-bold text-[#101010]">{product.rating}</div>
                      <div className="text-amber-500 text-xs">★</div>
                      <div className="text-[10px] text-[#5e5e64]">{product.reviewCount} verified ratings</div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#171717]/10 bg-[#FAF9F6] p-6 text-center space-y-2">
                    <div className="w-10 h-10 mx-auto rounded-full bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center">
                      <Star className="w-5 h-5" />
                    </div>
                    <h4 className="font-heading font-extrabold text-sm text-[#171717]">
                      No Customer Reviews Yet
                    </h4>
                    <p className="text-xs text-[#737373] max-w-md mx-auto leading-relaxed">
                      Partsly only publishes verified customer feedback following confirmed hardware dispatch. Order this component to leave the first verified review after delivery!
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* You May Also Like Section (Exact from Reference Mockup) */}
        <div className="mt-12 pt-8 border-t border-[#e7e9ed]">
          <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#101010] mb-6">
            You May Also Like
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {relatedProducts.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.id}`}
                className="group bg-white p-4 rounded-2xl border border-[#e7e9ed] shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="h-28 w-full flex items-center justify-center p-2 mb-3 bg-[#f8f9fb] rounded-xl overflow-hidden relative">
                  <Image
                    src={p.image || "/products/items/prt-001-arduino-uno-r3.jpg"}
                    alt={p.name}
                    width={112}
                    height={112}
                    sizes="112px"
                    loading="lazy"
                    decoding="async"
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                  />
                </div>
                <div>
                  <h4 className="font-['Space_Grotesk'] text-xs font-bold text-[#101010] truncate group-hover:text-[#ff6a00] transition-colors">
                    {p.name}
                  </h4>
                  <div className="font-['Space_Grotesk'] font-bold text-xs text-[#101010] mt-1 font-mono">
                    ₹{p.price}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <ProductStickyBuyBar
        product={product}
        qty={qty}
        onQtyChange={setQty}
        onAddToCart={handleAddToCart}
        isAdded={isAdded}
        isVisible={showStickyBar}
      />
    </div>
  );
}
