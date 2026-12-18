"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Check,
  ShoppingCart,
  ShieldCheck,
  FileText,
  Download,
  Star,
} from "lucide-react";
import { FavoriteHeartButton } from "@/components/ui/FavoriteHeartButton";
import { ProductStickyBuyBar } from "@/components/ProductStickyBuyBar";
import { PincodeDeliveryEstimator } from "@/components/PincodeDeliveryEstimator";
import { AddToCartToast } from "@/components/ui/AddToCartToast";
import { COMPONENTS_CATALOG, ComponentItem } from "@/data/componentsCatalog";
import { useCart } from "@/context/CartContext";

export function ProductDetailView({
  product,
  relatedProducts: initialRelatedProducts,
}: {
  product: ComponentItem;
  relatedProducts?: ComponentItem[];
}) {
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();

  const [activeTab, setActiveTab] = useState<"overview" | "specs" | "authenticity" | "pinout" | "datasheet" | "reviews">("overview");
  const [selectedThumb, setSelectedThumb] = useState(0);
  const [qty, setQty] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [bundleAdded, setBundleAdded] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const mainBuySectionRef = useRef<HTMLDivElement>(null);

  // Variant Selection State (Package Footprint & PCB Substrate Color)
  const isSensorCategory = product?.category === "Sensors";
  const [selectedPackage, setSelectedPackage] = useState<string>(isSensorCategory ? "dip-pin" : "dip-30");
  const [selectedColor, setSelectedColor] = useState<string>("Black PCB");

  const packageOptions = useMemo(() => {
    if (isSensorCategory) {
      return [
        { id: "dip-pin", label: "Pre-Soldered Pins (DIP)", outOfStock: false, delta: 0 },
        { id: "loose-header", label: "Loose Straight Headers", outOfStock: false, delta: -10 },
        { id: "smd-bare", label: "SMD Bare Module", outOfStock: true, delta: -25 },
      ];
    }
    return [
      { id: "dip-30", label: "DIP-30 (Breadboard Friendly)", outOfStock: false, delta: 0 },
      { id: "smd-32", label: "SMD-32 (High Density)", outOfStock: false, delta: 20 },
      { id: "module-only", label: "Module Only (Bare IC)", outOfStock: true, delta: -30 },
    ];
  }, [isSensorCategory]);

  const activePackage = packageOptions.find((p) => p.id === selectedPackage) || packageOptions[0];
  const currentUnitPrice = (product?.price || 0) + (activePackage?.delta || 0);
  const currentMrp = product?.originalPrice
    ? product.originalPrice + (activePackage?.delta || 0)
    : Math.round(currentUnitPrice * 1.3);

  // Monitor when main purchase section scrolls out of view
  useEffect(() => {
    const handleScroll = () => {
      if (!mainBuySectionRef.current) return;
      const rect = mainBuySectionRef.current.getBoundingClientRect();
      setShowStickyBar(rect.bottom < 80);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isWishlisted = wishlist.includes(product.id);

  // Dynamic image gallery: use product image or product.images if provided
  const thumbnails = [product.image || "/products/esp32-clean.png?v=2"];

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: `${product.name} (${activePackage.label.split(" ")[0]}, ${selectedColor})`,
      price: currentUnitPrice,
      specs: `${activePackage.label} · ${selectedColor} · ${product.specs || ""}`,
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

  // Dynamic intelligent related products prioritizing compatibleWith, then server-provided or category items, deduplicated
  const relatedProducts = useMemo(() => {
    if (
      initialRelatedProducts &&
      initialRelatedProducts.length > 0 &&
      !(product.compatibleWith && product.compatibleWith.length > 0)
    ) {
      return initialRelatedProducts.slice(0, 4);
    }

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
  }, [product, initialRelatedProducts]);

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#FFFFFF] text-[#101010] antialiased pb-mobile-dock md:pb-20">
      {/* Premium Liquid Glass Toast Notification */}
      <AddToCartToast
        isOpen={showToast}
        product={{
          id: product.id,
          name: product.name,
          price: currentUnitPrice * qty,
          image: product.image,
          specs: activePackage.label,
        }}
        onClose={() => setShowToast(false)}
        onOpenCart={() => setIsCartOpen(true)}
      />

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

        {/* Top Product Shell: 2-Column Split (Clean Minimalist Photo & High-Conversion Buy Box) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column (7 cols): Clean Unobstructed Photo Canvas */}
          <div className="lg:col-span-7 flex flex-col gap-4 items-start">
            {/* Clean Interactive Stage: Only Back Link + Wishlist Heart */}
            <div className="w-full relative bg-white border border-neutral-200/90 rounded-[24px] p-6 sm:p-10 flex items-center justify-center min-h-[380px] sm:min-h-[460px] shadow-xs overflow-hidden">
              {/* Back to Catalog Pill */}
              <Link
                href="/catalog"
                className="absolute top-4 left-4 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-[16px] bg-white/95 hover:bg-neutral-100 border border-neutral-200 text-xs font-sans font-medium text-neutral-700 transition-colors shadow-2xs"
              >
                <span>&larr;</span>
                <span className="hidden sm:inline">Back to Catalog</span>
                <span className="sm:hidden">Back</span>
              </Link>

              {/* Floating Wishlist Heart */}
              <FavoriteHeartButton
                isSaved={isWishlisted}
                onToggle={() => toggleWishlist(product.id)}
                size="lg"
                className="absolute top-4 right-4 z-20"
              />

              {/* Unobstructed High-Resolution Component Image */}
              <div className="w-full h-full flex items-center justify-center p-4">
                <Image
                  src={thumbnails[0] || "/products/items/prt-001-arduino-uno-r3.jpg"}
                  alt={product.name}
                  width={480}
                  height={480}
                  priority
                  sizes="(max-width: 768px) 100vw, 480px"
                  className="max-h-[190px] sm:max-h-[320px] max-w-full object-contain transition-transform duration-300 hover:scale-105"
                />
              </div>
            </div>
          </div>

          {/* Right Column (5 cols): Commercial Buy Box & Variant Matrix */}
          <div className="lg:col-span-5 flex flex-col gap-4 font-sans">
            {/* 1. Title & OEM Verified Checkmark */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight">
                  {product.name}
                </h1>
                <span className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 shadow-2xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>OEM Verified</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm font-sans text-neutral-500">
                {product.specs || "Authentic electronic component verified for prototyping and manufacturing."}
              </p>
            </div>

            {/* 2. Price Block & Green In-Stock Pill */}
            <div className="space-y-2 pt-2 border-t border-neutral-200/80">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="font-mono text-3xl sm:text-4xl font-extrabold text-[#171717]">
                  ₹{currentUnitPrice}
                </span>
                {currentMrp > currentUnitPrice && (
                  <>
                    <span className="text-xs sm:text-sm text-neutral-400 font-mono line-through">
                      ₹{currentMrp} MRP
                    </span>
                    <span className="text-[11px] font-bold text-[#FF6B35] bg-[#FFF0E4] px-2 py-0.5 rounded-full">
                      {Math.round(((currentMrp - currentUnitPrice) / currentMrp) * 100)}% OFF
                    </span>
                  </>
                )}
              </div>

              {/* Small Green Pill under price */}
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>In Stock &bull; Express Shipping</span>
                </div>
              </div>
            </div>

            {["Development Boards", "Microcontrollers", "Sensors", "Modules"].includes(product?.category || "") && (
              <>
            {/* 3. Variant Selectors: Package Type Chips */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-sans font-bold text-[#171717]">Package Footprint:</span>
                <span className="text-neutral-500 text-[11px] font-mono">{activePackage.label}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {packageOptions.map((pkg) => {
                  const isSelected = selectedPackage === pkg.id;
                  const isOOS = pkg.outOfStock;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      disabled={isOOS}
                      onClick={() => !isOOS && setSelectedPackage(pkg.id)}
                      className={`px-3.5 py-2 rounded-[16px] text-xs font-sans font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                        isSelected
                          ? "bg-[#FF6B35] text-white shadow-xs"
                          : isOOS
                          ? "bg-neutral-100 text-neutral-400 border border-neutral-200 line-through cursor-not-allowed opacity-60"
                          : "bg-white text-neutral-800 border border-neutral-200 hover:border-[#FF6B35]/60 hover:bg-[#FFF9F5]"
                      }`}
                    >
                      <span>{pkg.label}</span>
                      {isSelected && <span className="text-[10px] opacity-90">[Selected]</span>}
                      {isOOS && <span className="text-[9.5px] font-normal no-underline">(OOS)</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Variant Selectors: PCB Substrate / Color */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-sans font-bold text-[#171717]">PCB Substrate / Color:</span>
                <span className="text-neutral-500 text-[11px] font-mono">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {["Black PCB", "Blue PCB"].map((color) => {
                  const isSelected = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`px-3.5 py-1.5 rounded-[16px] text-xs font-sans font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? "bg-[#171717] text-white shadow-xs"
                          : "bg-white text-neutral-800 border border-neutral-200 hover:border-neutral-400"
                      }`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>
              </>
            )}

            {/* 5. Quantity Stepper */}
            <div className="flex items-center gap-4 pt-2">
              <span className="text-xs font-sans font-bold text-[#171717]">Quantity:</span>
              <div className="flex items-center bg-[#F8F9FA] rounded-[16px] border border-neutral-200 p-1">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-white text-[#171717] hover:bg-neutral-100 font-bold active:scale-95 transition-transform"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max="999"
                  value={qty}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val) && val >= 1) setQty(val);
                  }}
                  className="w-12 text-center font-sans font-bold text-xs font-mono bg-transparent focus:outline-none"
                  aria-label="Quantity amount"
                />
                <button
                  type="button"
                  onClick={() => setQty(qty + 1)}
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-white text-[#171717] hover:bg-neutral-100 font-bold active:scale-95 transition-transform"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <span className="text-[11px] text-neutral-500 font-sans">
                {qty * currentUnitPrice >= 999 ? "✓ Free shipping unlocked" : `Free shipping over ₹999`}
              </span>
            </div>

            {/* 6. Single Primary Action: One Add to Cart Button (No Competing 3-Button Row) */}
            <div ref={mainBuySectionRef} className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className={`w-full py-3.5 px-6 rounded-[16px] font-sans text-sm font-bold shadow-[0_4px_16px_rgba(255,107,53,0.3)] hover:shadow-[0_6px_22px_rgba(255,107,53,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isAdded
                    ? "bg-emerald-600 text-white"
                    : "bg-[#FF6B35] hover:bg-[#E55A27] text-white"
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="w-5 h-5 stroke-[2.5]" />
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5" />
                    <span>Add to Cart &bull; ₹{(currentUnitPrice * qty).toLocaleString("en-IN")}</span>
                  </>
                )}
              </button>
            </div>

            {/* Delivery & Pincode Serviceability Estimator */}
            <PincodeDeliveryEstimator className="mt-2" />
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
              <div className="space-y-4 max-w-2xl">
                <div className="bg-white rounded-[16px] border border-[#e7e9ed] overflow-hidden text-xs">
                  <div className="divide-y divide-[#e7e9ed]">
                    <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                      <span className="text-[#5e5e64] font-sans font-medium">Manufacturer</span>
                      <span className="text-[#101010] font-bold font-mono">{product.manufacturer}</span>
                    </div>
                    <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                      <span className="text-[#5e5e64] font-sans font-medium">SKU</span>
                      <span className="text-[#101010] font-bold font-mono">{product.sku}</span>
                    </div>
                    <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                      <span className="text-[#5e5e64] font-sans font-medium">Category</span>
                      <span className="text-[#101010] font-bold font-mono">{product.category}</span>
                    </div>
                    {product.techSpecs && Object.keys(product.techSpecs).length > 0 ? (
                      Object.entries(product.techSpecs).map(([key, val], idx) => (
                        <div key={idx} className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                          <span className="text-[#5e5e64] font-sans font-medium">{key}</span>
                          <span className="text-[#101010] font-bold font-mono">{String(val)}</span>
                        </div>
                      ))
                    ) : (
                      <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                        <span className="text-[#5e5e64] font-sans font-medium">Core Specs</span>
                        <span className="text-[#101010] font-bold font-mono">{product.specs}</span>
                      </div>
                    )}
                    <div className="flex justify-between p-3.5 hover:bg-[#f8f9fb]">
                      <span className="text-[#5e5e64] font-sans font-medium">Warranty</span>
                      <span className="text-[#101010] font-bold font-mono">7-Day Replacement Guarantee</span>
                    </div>
                  </div>
                </div>

                {/* Inline Datasheet Download Link under Technical Specs */}
                <div className="p-4 rounded-[16px] bg-[#F8F9FA] border border-neutral-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-neutral-200 text-[#FF6B35] flex items-center justify-center">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-sans font-bold text-[#171717]">Technical Datasheet (PDF)</h4>
                      <p className="text-[11px] text-neutral-500 font-sans">Official pinouts, voltage tolerances, and mechanical dimensions</p>
                    </div>
                  </div>
                  <Link
                    href={`/datasheets/${product.id}`}
                    className="px-4 py-2 rounded-[16px] bg-white hover:bg-[#FFF0E4] text-[#171717] border border-neutral-200 text-xs font-sans font-semibold flex items-center gap-1.5 shadow-2xs hover:border-[#FF6B35] hover:text-[#FF6B35] transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#FF6B35]" />
                    <span>View Datasheet Specs</span>
                  </Link>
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
                <Link
                  href={`/datasheets/${product.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#ff6a00] hover:bg-[#ff7b1a] text-white rounded-xl text-xs font-['Space_Grotesk'] font-bold transition-all cursor-pointer shadow-xs"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Open Interactive Technical Datasheet</span>
                </Link>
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

        {/* You May Also Like Section */}
        <div className="mt-12 pt-8 border-t border-[#e7e9ed]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#101010]">
              You May Also Like
            </h3>
            <div className="flex items-center gap-4 text-xs font-sans font-semibold">
              <Link
                href={`/catalog?category=${encodeURIComponent(product.category)}`}
                className="text-[#C44D00] hover:underline"
              >
                Explore {product.category} &rarr;
              </Link>
              <Link
                href="/catalog?category=Power"
                className="text-[#525252] hover:text-[#FF6A00] transition-colors"
              >
                Batteries &amp; Power &rarr;
              </Link>
            </div>
          </div>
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
        product={{
          ...product,
          price: currentUnitPrice,
          name: `${product.name} (${activePackage.label.split(" ")[0]})`,
        }}
        qty={qty}
        onQtyChange={setQty}
        onAddToCart={handleAddToCart}
        isAdded={isAdded}
        isVisible={showStickyBar}
      />
    </div>
  );
}
