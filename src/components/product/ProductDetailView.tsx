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
  Star,
  Cpu,
  SlidersHorizontal,
  ExternalLink,
} from "lucide-react";
import { FavoriteHeartButton } from "@/components/ui/FavoriteHeartButton";
import { ProductStickyBuyBar } from "@/components/ProductStickyBuyBar";
import { PincodeDeliveryEstimator } from "@/components/PincodeDeliveryEstimator";
import { AddToCartToast } from "@/components/ui/AddToCartToast";
import { CopyChip } from "@/components/ui/CopyChip";
import { getDisplayManufacturer, type ComponentItem } from "@/lib/catalogTypes";
import { useCart } from "@/context/CartContext";
import {
  parseProductOverview,
  extractProductTechnicalSpecs,
} from "@/lib/productPresentation";
import { getProductUseCaseTags } from "@/lib/seoKeywords";
import { PageFaqSection } from "@/components/seo/PageFaqSection";
import { buildProductFaqs } from "@/lib/faqSchema";

export function ProductDetailView({
  product,
  relatedProducts = [],
}: {
  product: ComponentItem;
  relatedProducts?: ComponentItem[];
}) {
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();

  const [activeTab, setActiveTab] = useState<
    "overview" | "specs" | "authenticity" | "pinout" | "reviews"
  >("overview");
  const [activeDetailTab, setActiveDetailTab] = useState<
    "authenticity" | "pinout" | "reviews"
  >("authenticity");
  const [qty, setQty] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [bundleAdded, setBundleAdded] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const mainBuySectionRef = useRef<HTMLDivElement>(null);
  const overviewSectionRef = useRef<HTMLElement>(null);
  const specsSectionRef = useRef<HTMLElement>(null);
  const detailsSectionRef = useRef<HTMLElement>(null);

  const isInStock =
    (product.inStockCount ?? 1) > 0 &&
    !product.stock?.toLowerCase().includes("out of stock");
  const isLowStock =
    isInStock &&
    product.inStockCount !== undefined &&
    product.inStockCount > 0 &&
    product.inStockCount <= 10;
  const maxQty = Math.min(99, product.inStockCount || 99);

  const currentUnitPrice = product?.price || 0;
  const currentMrp = product?.originalPrice || Math.round(currentUnitPrice * 1.3);

  const parsedOverview = useMemo(() => parseProductOverview(product), [product]);
  const technicalSpecs = useMemo(() => extractProductTechnicalSpecs(product), [product]);
  const useCaseTags = useMemo(() => getProductUseCaseTags(product), [product]);
  const productFaqs = useMemo(() => buildProductFaqs(product), [product]);
  const specSplitIndex = Math.ceil(technicalSpecs.length / 2);
  const leftSpecs = technicalSpecs.slice(0, specSplitIndex);
  const rightSpecs = technicalSpecs.slice(specSplitIndex);

  const jumpToSection = (
    tab: "overview" | "specs" | "authenticity" | "pinout" | "reviews"
  ) => {
    setActiveTab(tab);
    if (tab === "overview") {
      overviewSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (tab === "specs") {
      specsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setActiveDetailTab(tab);
    detailsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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
    if (!isInStock) return;
    addToCart({
      id: product.id,
      name: product.name,
      price: currentUnitPrice,
      specs: product.specs || product.category,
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

  // Complementary maker accessories for the 1-click bundle (real in-stock catalog SKUs)
  const companion1 = {
    id: "rc-1233-syb-46-270-points-solderless-breadboard-for-prototyping-ardu",
    name: "SYB-46 270 Points Solderless Breadboard",
    price: 56,
    specs: "Solderless Prototyping Base",
    image: "/products/items/prt-214-breadboard-400830-point.jpg",
  };

  const companion2 = {
    id: "rc-1242-560pcs-breadboard-jumper-wire-kit-for-diy-electronics-protot",
    name: "560PCS Breadboard Jumper Wire Kit",
    price: 322,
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

  const availableTabs: {
    id: "overview" | "specs" | "authenticity" | "pinout" | "reviews";
    label: string;
  }[] = [
    { id: "overview", label: "Product Overview" },
    { id: "specs", label: "Technical Specifications" },
    { id: "authenticity", label: "Authenticity & Origin" },
    ...(hasPinout ? [{ id: "pinout" as const, label: "Pinout" }] : []),
    { id: "reviews", label: product.reviewCount && product.reviewCount > 0 ? `Reviews (${product.reviewCount})` : "Reviews" },
  ];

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
          specs: product.specs || product.category,
        }}
        onClose={() => setShowToast(false)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Main Content Container */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 pb-12 w-full">
        {/* Breadcrumb: Home > Category > Product Name */}
        <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-2 text-xs text-neutral-500 mb-5 font-sans">
          <Link href="/" className="hover:text-[#171717] transition-colors">Home</Link>
          <span>/</span>
          <Link href={`/catalog?category=${encodeURIComponent(product.category)}`} className="hover:text-[#171717] transition-colors">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#171717] font-semibold truncate max-w-[260px] sm:max-w-none">{product.name}</span>
        </nav>

        {/* Component Header Row (Matching Reference Component Header) */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-neutral-200">
          <div className="space-y-1.5 max-w-3xl">
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight leading-snug">
              {product.name}
            </h1>
            <p className="text-xs sm:text-sm font-sans text-neutral-600">
              {product.specs || "Authentic electronic component verified for prototyping and manufacturing."}
            </p>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <span className="px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-xs font-mono font-bold text-[#171717]">
              {getDisplayManufacturer(product)}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>OEM Verified</span>
            </span>
          </div>
        </div>

        {/* Top Product Shell: 3-Column Industrial Component View (Image | Component Details | Buy Box) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start pt-6">
          {/* Column 1 (4 cols): Clean Unobstructed Photo Canvas */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="w-full relative bg-white border border-neutral-200 rounded-[20px] p-5 sm:p-6 flex items-center justify-center min-h-[300px] sm:min-h-[340px] shadow-2xs overflow-hidden">
              <Link
                href="/catalog"
                className="absolute top-3.5 left-3.5 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 hover:bg-neutral-100 border border-neutral-200 text-xs font-sans font-medium text-[#171717] transition-colors shadow-2xs"
              >
                <span>&larr;</span>
                <span>Catalog</span>
              </Link>

              <FavoriteHeartButton
                isSaved={isWishlisted}
                onToggle={() => toggleWishlist(product.id)}
                size="lg"
                className="absolute top-3.5 right-3.5 z-20"
              />

              <div className="w-full h-full flex items-center justify-center p-4">
                <Image
                  src={thumbnails[0] || "/products/items/prt-001-arduino-uno-r3.jpg"}
                  alt={product.name}
                  width={420}
                  height={420}
                  priority
                  sizes="(max-width: 768px) 100vw, 420px"
                  className="max-h-[190px] sm:max-h-[250px] max-w-full object-contain transition-transform duration-300 hover:scale-105"
                />
              </div>
            </div>
            <p className="text-[11px] text-neutral-500 text-center font-sans">
              Image is for illustrative purposes. Refer to Technical Specifications below.
            </p>
          </div>

          {/* Column 2 (4 cols): Component Reference Table & Technical Links */}
          <div className="lg:col-span-4 font-sans">
            <div className="border-t border-neutral-200 divide-y divide-neutral-200 text-xs sm:text-[13px]">
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="text-neutral-500 font-medium">Manufacturer</span>
                <span className="font-semibold text-[#171717] text-right">
                  {getDisplayManufacturer(product)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="text-neutral-500 font-medium">Manufacturer Part No</span>
                <CopyChip
                  textToCopy={product.sku || product.id.toUpperCase()}
                  title="Copy component SKU"
                  className="bg-neutral-100 border border-neutral-200 hover:border-[#171717] text-[#171717]"
                />
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="text-neutral-500 font-medium">Category</span>
                <Link
                  href={`/catalog?category=${encodeURIComponent(product.category)}`}
                  className="font-semibold text-[#171717] hover:text-[#FF6B35] underline decoration-neutral-300 underline-offset-2 text-right"
                >
                  {product.category}
                </Link>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="text-neutral-500 font-medium">Component Type</span>
                <span className="font-semibold text-[#171717] text-right">
                  {product.techSpecs?.Category || product.specs || product.category}
                </span>
              </div>
              {product.whatsIncluded && product.whatsIncluded.length > 0 && (
                <div className="flex items-start justify-between gap-4 py-3">
                  <span className="text-neutral-500 font-medium shrink-0">Package Contents</span>
                  <span className="font-medium text-[#171717] text-right line-clamp-2">
                    {product.whatsIncluded[0]}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="text-neutral-500 font-medium">Availability</span>
                <span className={`font-semibold text-right ${isInStock ? "text-emerald-700" : "text-red-700"}`}>
                  {isInStock
                    ? `In Stock (${product.inStockCount ?? "Ready"} units)`
                    : "Out of Stock"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="text-neutral-500 font-medium">Technical Datasheet</span>
                <Link
                  href={`/datasheets/${product.id}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#171717] hover:text-[#FF6B35] transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-[#FF6B35]" />
                  <span>Technical Datasheet</span>
                  <ExternalLink className="w-3 h-3 text-neutral-400" />
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-4">
              <button
                type="button"
                onClick={() => jumpToSection("specs")}
                className="px-3.5 py-2 rounded-xl text-xs font-sans font-semibold bg-[#171717] hover:bg-neutral-800 text-white transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>View Full Specs</span>
              </button>
              <button
                type="button"
                onClick={() => jumpToSection("overview")}
                className="px-3.5 py-2 rounded-xl text-xs font-sans font-semibold bg-white text-[#171717] border border-neutral-300 hover:border-[#171717] transition-colors cursor-pointer"
              >
                Product Overview
              </button>
              {hasPinout && (
                <button
                  type="button"
                  onClick={() => jumpToSection("pinout")}
                  className="px-3.5 py-2 rounded-xl text-xs font-sans font-semibold bg-white text-[#171717] border border-neutral-300 hover:border-[#171717] transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>View Pinout</span>
                </button>
              )}
            </div>
          </div>

          {/* Column 3 (4 cols): Commercial Buy Box Card */}
          <div className="lg:col-span-4 flex flex-col gap-4 font-sans bg-white border border-neutral-200 rounded-[20px] p-5 shadow-xs">
            {/* Availability Header */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-neutral-200">
              <div>
                <div className="text-sm font-bold text-[#171717]">
                  {isInStock ? "Available to Order" : "Currently Out of Stock"}
                </div>
                <div className="text-[11px] text-neutral-500">
                  {isInStock ? "Express Shipping • GST Invoice Included" : "Check back soon for restock"}
                </div>
              </div>
              {!isInStock ? (
                <span className="px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-[11px] font-semibold text-red-800">
                  Out of Stock
                </span>
              ) : isLowStock ? (
                <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-900">
                  Only {product.inStockCount} left
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800">
                  In Stock
                </span>
              )}
            </div>

            {/* Pricing Breakdown Table */}
            <div className="rounded-xl border border-neutral-200 overflow-hidden text-xs">
              <div className="grid grid-cols-2 bg-neutral-50 px-3.5 py-2 font-semibold text-neutral-600 border-b border-neutral-200">
                <span>Quantity</span>
                <span className="text-right">Unit Price</span>
              </div>
              <div className="grid grid-cols-2 items-center px-3.5 py-2.5 bg-white">
                <span className="font-mono font-semibold text-[#171717]">1+</span>
                <div className="text-right flex items-center justify-end gap-2">
                  <span className="font-mono text-lg font-extrabold text-[#171717]">
                    ₹{currentUnitPrice}
                  </span>
                  {currentMrp > currentUnitPrice && (
                    <span className="text-[11px] text-neutral-400 font-mono line-through">
                      ₹{currentMrp}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-neutral-600">
              <span>
                Price for: <strong className="text-[#171717]">Each</strong> (incl. 18% GST)
              </span>
              {currentMrp > currentUnitPrice && (
                <span className="text-[11px] font-bold text-[#FF6B35] bg-[#FFF0E4] px-2 py-0.5 rounded-full">
                  {Math.round(((currentMrp - currentUnitPrice) / currentMrp) * 100)}% OFF
                </span>
              )}
            </div>

            {/* Quantity Stepper */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center bg-[#F8F9FA] rounded-[14px] border border-neutral-200 p-1">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  disabled={!isInStock || qty <= 1}
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-white text-[#171717] hover:bg-neutral-100 disabled:opacity-40 font-bold active:scale-95 transition-transform"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max={maxQty}
                  disabled={!isInStock}
                  value={qty}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val) && val >= 1) setQty(Math.min(maxQty, val));
                  }}
                  className="w-12 text-center font-sans font-bold text-xs font-mono bg-transparent focus:outline-none disabled:opacity-50"
                  aria-label="Quantity amount"
                />
                <button
                  type="button"
                  onClick={() => setQty(Math.min(maxQty, qty + 1))}
                  disabled={!isInStock || qty >= maxQty}
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-white text-[#171717] hover:bg-neutral-100 disabled:opacity-40 font-bold active:scale-95 transition-transform"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <span className="text-[11px] text-neutral-500 font-sans text-right">
                {qty * currentUnitPrice >= 999 ? "✓ Free shipping unlocked" : "Free shipping over ₹999"}
              </span>
            </div>

            {/* Single Primary Action: Add to Cart */}
            <div ref={mainBuySectionRef} className="pt-1">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!isInStock}
                className={`w-full py-3.5 px-6 rounded-[14px] font-sans text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  isAdded
                    ? "bg-emerald-600 text-white shadow-[0_4px_16px_rgba(16,185,129,0.3)] cursor-pointer"
                    : isInStock
                    ? "bg-[#FF6B35] hover:bg-[#E55A27] text-white shadow-[0_4px_16px_rgba(255,107,53,0.3)] hover:shadow-[0_6px_22px_rgba(255,107,53,0.4)] active:scale-[0.98] cursor-pointer"
                    : "bg-neutral-200 text-neutral-500 cursor-not-allowed"
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="w-5 h-5 stroke-[2.5]" />
                    <span>Added to Cart!</span>
                  </>
                ) : !isInStock ? (
                  <>
                    <ShoppingCart className="w-5 h-5" />
                    <span>Out of Stock</span>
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
            <PincodeDeliveryEstimator compact className="mt-1" />
          </div>
        </div>

        {/* Black & White Component Section Tabs Bar (Matching Reference Bar) */}
        <div className="mt-10 bg-[#171717] text-white rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto scrollbar-none shadow-xs">
          {availableTabs.map((tab) => {
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => jumpToSection(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-sans font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isTabActive
                    ? "bg-white text-[#171717] font-bold shadow-2xs"
                    : "text-neutral-200 hover:text-white hover:bg-white/10"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Bottom In-View Section 1: Product Overview (Always Visible & Component-Specific) */}
        <section
          id="product-overview"
          ref={overviewSectionRef}
          className="mt-10 scroll-mt-24 space-y-5"
        >
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#171717] pb-3 border-b border-neutral-200">
            Product Overview
          </h2>

          <div className="space-y-3 text-sm text-neutral-700 leading-relaxed font-sans max-w-none">
            {parsedOverview.paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {parsedOverview.features.length > 0 && (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2.5 pt-2 text-xs sm:text-[13px] text-neutral-700 font-sans">
              {parsedOverview.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#171717] shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          )}

          {parsedOverview.precautions.length > 0 && (
            <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-4 space-y-1.5 text-xs text-neutral-700">
              <div className="font-bold text-[#171717] uppercase tracking-wider text-[11px]">
                Operating &amp; Safety Notes
              </div>
              <ul className="list-disc pl-4 space-y-1">
                {parsedOverview.precautions.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}

          {useCaseTags.length > 0 && (
            <div className="pt-2 space-y-2">
              <h3 className="text-[11px] font-heading font-bold uppercase tracking-wider text-neutral-500">
                Common Applications &amp; Related Searches
              </h3>
              <div className="flex flex-wrap gap-2">
                {useCaseTags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/catalog?q=${encodeURIComponent(tag)}`}
                    className="px-3 py-1 rounded-full bg-neutral-100 hover:bg-[#FFF0E4] border border-neutral-200 hover:border-[#FF6A00]/35 text-[11px] font-sans font-medium text-[#171717] hover:text-[#FF6A00] transition-colors"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Bottom In-View Section 2: Technical Specifications (Always Visible 2-Column Matrix) */}
        <section
          id="technical-specifications"
          ref={specsSectionRef}
          className="mt-12 pt-8 border-t border-neutral-200 scroll-mt-24 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-200">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#171717]">
              Technical Specifications
            </h2>
            <Link
              href={`/datasheets/${product.id}`}
              className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-[#171717] hover:text-[#FF6B35] transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-[#FF6B35]" />
              <span>Open Full Technical Datasheet</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10">
            <div className="lg:border-r lg:border-neutral-200 lg:pr-10 divide-y divide-neutral-200/80 border-b border-neutral-200/80 lg:border-b-0">
              {leftSpecs.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-4 py-2.5 text-xs sm:text-[13px]"
                >
                  <span className="text-neutral-500 font-medium">{row.label}</span>
                  <span className="text-[#171717] font-semibold text-right font-mono">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
            <div className="divide-y divide-neutral-200/80">
              {rightSpecs.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-4 py-2.5 text-xs sm:text-[13px]"
                >
                  <span className="text-neutral-500 font-medium">{row.label}</span>
                  <span className="text-[#171717] font-semibold text-right font-mono">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Frequently Bought Together Bundle Card */}
        <div className="mt-12 bg-neutral-50 border border-neutral-200 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-3">
              <span className="text-[10px] font-sans text-[#171717] font-bold uppercase tracking-wider">
                MAKER ESSENTIAL PACK
              </span>
              <h3 className="font-heading text-lg font-bold text-[#171717]">
                Frequently Bought Together
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-neutral-200">
                  <img src={thumbnails[0]} alt={product.name} width={32} height={32} loading="lazy" decoding="async" className="w-8 h-8 object-contain" />
                  <span className="text-xs font-bold text-[#171717]">{product.name} (₹{product.price})</span>
                </div>
                <span className="text-lg font-bold text-[#171717]">+</span>
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-neutral-200">
                  <img src={companion1.image} alt={companion1.name} width={32} height={32} loading="lazy" decoding="async" className="w-8 h-8 object-contain" />
                  <span className="text-xs font-bold text-[#171717]">{companion1.name} (₹{companion1.price})</span>
                </div>
                <span className="text-lg font-bold text-[#171717]">+</span>
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-neutral-200">
                  <img src={companion2.image} alt={companion2.name} width={32} height={32} loading="lazy" decoding="async" className="w-8 h-8 object-contain" />
                  <span className="text-xs font-bold text-[#171717]">{companion2.name} (₹{companion2.price})</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col items-end gap-3 w-full md:w-auto">
              <div className="text-right">
                <div className="text-xs text-neutral-500">Bundle Price:</div>
                <div className="font-heading text-2xl font-bold text-[#171717] font-mono">
                  ₹{bundleFinalPrice}
                </div>
                <div className="text-[10px] text-emerald-700 font-bold">Save ₹{bundleDiscount} with pack</div>
              </div>
              <button
                onClick={handleAddPrototypingBundle}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#171717] hover:bg-[#FF6B35] text-white rounded-xl font-sans text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
              >
                {bundleAdded ? "Bundle Added!" : "1-Click Add All 3 to Cart"}
              </button>
            </div>
          </div>
        </div>

        {/* Engineering Verification, Pinout & Reviews (Black & White Tab Panel) */}
        <section
          id="engineering-details"
          ref={detailsSectionRef}
          className="mt-12 scroll-mt-24"
        >
          <div className="bg-[#171717] text-white rounded-t-2xl px-3 py-2 flex items-center gap-2 overflow-x-auto scrollbar-none">
            <button
              type="button"
              onClick={() => setActiveDetailTab("authenticity")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-sans font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeDetailTab === "authenticity"
                  ? "bg-white text-[#171717] font-bold"
                  : "text-neutral-200 hover:text-white hover:bg-white/10"
              }`}
            >
              Authenticity &amp; Origin
            </button>
            {hasPinout && (
              <button
                type="button"
                onClick={() => setActiveDetailTab("pinout")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-sans font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  activeDetailTab === "pinout"
                    ? "bg-white text-[#171717] font-bold"
                    : "text-neutral-200 hover:text-white hover:bg-white/10"
                }`}
              >
                Pinout
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveDetailTab("reviews")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-sans font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeDetailTab === "reviews"
                  ? "bg-white text-[#171717] font-bold"
                  : "text-neutral-200 hover:text-white hover:bg-white/10"
              }`}
            >
              {product.reviewCount && product.reviewCount > 0 ? `Reviews (${product.reviewCount})` : "Reviews"}
            </button>
          </div>

          <div className="bg-white border border-t-0 border-neutral-200 rounded-b-2xl p-6">
            {activeDetailTab === "authenticity" && (
              <div className="max-w-3xl space-y-4 text-xs">
                <div className="flex items-center gap-2.5 pb-3 border-b border-neutral-200">
                  <ShieldCheck className="w-5 h-5 text-[#171717]" />
                  <div>
                    <h4 className="font-heading font-bold text-[#171717] text-sm">
                      Authenticity, Origin &amp; Inspection Standards
                    </h4>
                    <p className="text-[11px] text-neutral-500">
                      Every component sold on Partsly adheres to verified semiconductor procurement protocols.
                    </p>
                  </div>
                </div>
                <div className="divide-y divide-neutral-200">
                  <div className="flex justify-between gap-4 py-2.5">
                    <span className="text-neutral-500 font-medium">Original Manufacturer</span>
                    <span className="text-[#171717] font-bold font-mono text-right">{getDisplayManufacturer(product)}</span>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <span className="text-neutral-500 font-medium">Supply Channel</span>
                    <span className="text-[#171717] font-semibold text-right">Authorized Franchised Distributors &amp; Factory Reels</span>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <span className="text-neutral-500 font-medium">Incoming Testing Protocol</span>
                    <span className="text-[#171717] font-semibold text-right">40x Optical Laser Marking Check &amp; Pin Continuity Audit</span>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <span className="text-neutral-500 font-medium">Statutory Tax Invoice</span>
                    <span className="text-[#171717] font-bold font-mono text-right">Commercial Order Receipt &bull; State Code: 36 (Telangana)</span>
                  </div>
                </div>
              </div>
            )}

            {activeDetailTab === "pinout" && hasPinout && (
              <div className="space-y-3 max-w-3xl">
                <p className="text-xs text-neutral-600">
                  Hardware pin assignments and standard bus configurations for {product.name}:
                </p>
                <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-white rounded-xl border border-neutral-200">
                    <div className="font-bold text-[#171717] font-heading">Power Rails</div>
                    <div className="font-mono text-[11px] mt-1 text-neutral-600">VCC: 3.3V / 5.0V<br />GND: Common Ground</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-neutral-200">
                    <div className="font-bold text-[#171717] font-heading">Serial / UART</div>
                    <div className="font-mono text-[11px] mt-1 text-neutral-600">TX: Serial Data Out<br />RX: Serial Data In</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-neutral-200">
                    <div className="font-bold text-[#171717] font-heading">I2C / SPI Bus</div>
                    <div className="font-mono text-[11px] mt-1 text-neutral-600">SDA / MOSI: Data<br />SCL / SCK: Clock</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-neutral-200">
                    <div className="font-bold text-[#171717] font-heading">Analog / ADC</div>
                    <div className="font-mono text-[11px] mt-1 text-neutral-600">Multi-channel ADC<br />PWM Timers</div>
                  </div>
                </div>
              </div>
            )}

            {activeDetailTab === "reviews" && (
              <div className="space-y-4 max-w-2xl">
                {product.reviewCount && product.reviewCount > 0 ? (
                  <div className="flex items-center gap-4 bg-neutral-50 p-5 rounded-xl border border-neutral-200">
                    <div className="text-center pr-4 border-r border-neutral-200">
                      <div className="font-heading text-3xl font-bold text-[#171717]">{product.rating}</div>
                      <div className="text-amber-500 text-xs">★</div>
                      <div className="text-[10px] text-neutral-500">{product.reviewCount} verified ratings</div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-6 text-center space-y-2">
                    <div className="w-10 h-10 mx-auto rounded-full bg-[#171717] text-white flex items-center justify-center">
                      <Star className="w-5 h-5" />
                    </div>
                    <h4 className="font-heading font-extrabold text-sm text-[#171717]">
                      No Customer Reviews Yet
                    </h4>
                    <p className="text-xs text-neutral-600 max-w-md mx-auto leading-relaxed">
                      Partsly only publishes verified customer feedback following confirmed hardware dispatch. Order this component to leave the first verified review after delivery!
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <PageFaqSection
          title={`Questions About ${product.name}?`}
          items={productFaqs}
          className="mt-10 pt-6 border-t border-neutral-200"
        />

        {/* You May Also Like Section */}
        {relatedProducts.length > 0 && (
        <div className="mt-12 pt-8 border-t border-neutral-200">
          <h3 className="font-heading text-xl font-bold text-[#171717] mb-6">
            You May Also Like
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {relatedProducts.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.id}`}
                className="group bg-white p-4 rounded-2xl border border-neutral-200 shadow-2xs hover:border-[#171717] hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="h-28 w-full flex items-center justify-center p-2 mb-3 bg-neutral-50 rounded-xl overflow-hidden relative">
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
                  <h4 className="font-heading text-xs font-bold text-[#171717] truncate group-hover:text-[#FF6B35] transition-colors">
                    {p.name}
                  </h4>
                  <div className="font-heading font-bold text-xs text-[#171717] mt-1 font-mono">
                    ₹{p.price}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
        )}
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
