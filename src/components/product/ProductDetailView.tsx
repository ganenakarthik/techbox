"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  FileText,
  Info,
  Package,
  Printer,
  ShoppingCart,
  Star,
  Truck,
  Cpu,
} from "lucide-react";
import { FavoriteHeartButton } from "@/components/ui/FavoriteHeartButton";
import { ProductStickyBuyBar } from "@/components/ProductStickyBuyBar";
import { PincodeDeliveryEstimator } from "@/components/PincodeDeliveryEstimator";
import { AddToCartToast } from "@/components/ui/AddToCartToast";
import { ProductCard } from "@/components/product/ProductCard";
import { PageFaqSection } from "@/components/seo/PageFaqSection";
import type { ComponentItem } from "@/lib/catalogTypes";
import { calculateTierPrice } from "@/lib/catalogTypes";
import { useCart } from "@/context/CartContext";
import { decodeHtmlEntities } from "@/lib/sanitize";
import {
  parseProductOverview,
  extractProductTechnicalSpecs,
} from "@/lib/productPresentation";
import { buildProductFaqs } from "@/lib/faqSchema";
import { getProductUseCaseTags } from "@/lib/seoKeywords";

interface ProductDetailViewProps {
  product: ComponentItem;
  relatedProducts?: ComponentItem[];
}

type DetailTab =
  | "overview"
  | "specs"
  | "ordering"
  | "pinout"
  | "reviews";

function CopyChip({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#171717] hover:text-[#FF5500] transition-colors cursor-pointer"
      title={`Copy ${text}`}
    >
      <span>{copied ? "Copied" : "Copy"}</span>
      {copied ? (
        <Check className="w-3.5 h-3.5 text-emerald-600" />
      ) : (
        <Copy className="w-3.5 h-3.5 text-neutral-500" />
      )}
    </button>
  );
}

export function ProductDetailView({
  product,
  relatedProducts = [],
}: ProductDetailViewProps) {
  const { addToCart, toggleWishlist, isWishlisted, setIsCartOpen } = useCart();

  const cleanName = useMemo(
    () => decodeHtmlEntities(product.name || "Hardware Component"),
    [product.name]
  );
  const cleanSpecs = useMemo(
    () => decodeHtmlEntities(product.specs || ""),
    [product.specs]
  );
  const cleanManufacturer = useMemo(
    () => decodeHtmlEntities(product.manufacturer || "Partsly Verified"),
    [product.manufacturer]
  );

  const inStock =
    (product.inStockCount ?? 0) > 0 &&
    !(product.stock || "").toLowerCase().includes("out of stock");
  const maxQty = inStock ? Math.min(99, Math.max(1, product.inStockCount || 99)) : 1;

  const [qty, setQty] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [relatedAddedId, setRelatedAddedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");
  const [imgError, setImgError] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const heroBuyRef = useRef<HTMLDivElement | null>(null);
  const overviewRef = useRef<HTMLElement | null>(null);
  const specsRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = heroBuyRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const wishlisted = isWishlisted(product.id);
  const unitPrice = useMemo(
    () => calculateTierPrice(product, qty),
    [product, qty]
  );
  const totalPrice = unitPrice * qty;

  const overview = useMemo(() => parseProductOverview(product), [product]);
  const specRows = useMemo(
    () => extractProductTechnicalSpecs(product),
    [product]
  );
  const halfSpecIdx = Math.ceil(specRows.length / 2);
  const leftSpecs = specRows.slice(0, halfSpecIdx);
  const rightSpecs = specRows.slice(halfSpecIdx);

  const supportsPinoutTab = useMemo(() => {
    const cat = (product.category || "").toLowerCase();
    return (
      cat.includes("microcontroller") ||
      cat.includes("development") ||
      cat.includes("sensor") ||
      cat.includes("module") ||
      cat.includes("display") ||
      cat.includes("power")
    );
  }, [product.category]);

  const useCaseTags = useMemo(() => getProductUseCaseTags(product), [product]);
  const productFaqs = useMemo(() => buildProductFaqs(product), [product]);

  const handleAddToCart = () => {
    if (!inStock) return;
    addToCart(
      {
        id: product.id,
        name: cleanName,
        price: unitPrice,
        originalPrice: product.originalPrice,
        specs: cleanSpecs || product.category,
        image: product.image,
        quantity: qty,
      },
      false
    );
    setIsAdded(true);
    setToastOpen(true);
    setTimeout(() => setIsAdded(false), 1800);
  };

  const handleRelatedAddToCart = (item: ComponentItem) => {
    const itemInStock =
      (item.inStockCount ?? 0) > 0 &&
      !(item.stock || "").toLowerCase().includes("out of stock");
    if (!itemInStock) return;

    addToCart(
      {
        id: item.id,
        name: decodeHtmlEntities(item.name),
        price: item.price,
        originalPrice: item.originalPrice,
        specs: decodeHtmlEntities(item.specs || item.category),
        image: item.image,
        quantity: 1,
      },
      false
    );
    setRelatedAddedId(item.id);
    setToastOpen(true);
    setTimeout(() => setRelatedAddedId(null), 1500);
  };

  const jumpToSection = (tab: DetailTab, ref?: React.RefObject<HTMLElement | null>) => {
    setActiveTab(tab);
    if (ref?.current && typeof ref.current.scrollIntoView === "function") {
      ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const specBadgeList = useMemo(() => {
    if (!cleanSpecs) return [];
    return cleanSpecs
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 5);
  }, [cleanSpecs]);

  return (
    <div className="bg-[#FAFAFA] min-h-screen pb-16">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        {/* Top Breadcrumb & Action Utility Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500 pb-4 border-b border-neutral-200">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5">
            <Link
              href="/"
              className="hover:text-[#171717] transition-colors font-medium"
            >
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/catalog?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[#171717] transition-colors font-medium"
            >
              {product.category}
            </Link>
            <span>/</span>
            <span className="text-[#171717] font-semibold truncate max-w-[260px] sm:max-w-md">
              {cleanName}
            </span>
          </nav>

          <button
            type="button"
            onClick={() => window.print()}
            className="hidden sm:inline-flex items-center gap-1.5 text-neutral-600 hover:text-[#171717] transition-colors cursor-pointer font-medium"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Page</span>
          </button>
        </div>

        {/* Component Title & Manufacturer Header Band */}
        <header className="pt-5 pb-5 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-4xl">
            <h1 className="font-heading text-2xl sm:text-[28px] font-black text-[#171717] tracking-tight leading-tight">
              {cleanName}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-600 font-sans leading-relaxed">
              {cleanSpecs
                ? `${cleanManufacturer} — ${cleanSpecs}`
                : `${cleanManufacturer} • ${product.category}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center px-3 py-1 rounded-md border border-neutral-200 bg-white text-xs font-bold text-[#171717]">
              {cleanManufacturer}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#171717] text-white text-[11px] font-mono font-semibold uppercase tracking-wider">
              OEM Verified
            </span>
          </div>
        </header>

        {/* Main 3-Column Farnell-Inspired Component Top View */}
        <div
          ref={heroBuyRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Column 1 (4 cols): Product Image Stage */}
          <div className="lg:col-span-4 bg-white border border-neutral-200 rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <Link
                href="/catalog"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-[#171717] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Catalog</span>
              </Link>
              <FavoriteHeartButton
                isSaved={wishlisted}
                onToggle={() => toggleWishlist(product.id)}
                title={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
              />
            </div>

            <div className="flex items-start gap-1.5 text-[11px] text-neutral-500 leading-snug">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-neutral-400" />
              <span>
                Image is for illustrative purposes. Refer to Technical Specifications below.
              </span>
            </div>

            <div className="relative aspect-square w-full bg-[#FAFAFA] border border-neutral-100 rounded-lg overflow-hidden">
              {!imgError && product.image ? (
                <Image
                  src={product.image}
                  alt={cleanName}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-contain p-6"
                  priority
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-neutral-400 gap-2">
                  <Cpu className="w-10 h-10 stroke-[1.5]" />
                  <span className="font-mono text-xs">{product.sku}</span>
                </div>
              )}
            </div>

            {/* Thumbnail Strip */}
            <div className="flex items-center gap-2 pt-1">
              <div className="relative w-14 h-14 rounded-md border-2 border-[#171717] bg-[#FAFAFA] overflow-hidden">
                {!imgError && product.image ? (
                  <Image
                    src={product.image}
                    alt={`${cleanName} thumbnail`}
                    fill
                    sizes="56px"
                    className="object-contain p-1.5"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-neutral-400">
                    <Cpu className="w-5 h-5" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Column 2 (4 cols): Key Metadata & Documentation Matrix */}
          <div className="lg:col-span-4 bg-white border border-neutral-200 rounded-xl overflow-hidden">
            <dl className="divide-y divide-neutral-200 text-xs sm:text-[13px]">
              <div className="grid grid-cols-12 gap-2 px-4 py-3">
                <dt className="col-span-5 text-neutral-500 font-medium">
                  Manufacturer
                </dt>
                <dd className="col-span-7 text-[#171717] font-semibold">
                  {cleanManufacturer}
                </dd>
              </div>

              <div className="grid grid-cols-12 gap-2 px-4 py-3 items-center">
                <dt className="col-span-5 text-neutral-500 font-medium">
                  Manufacturer Part No
                </dt>
                <dd className="col-span-7 flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#171717]">
                    {product.sku}
                  </span>
                  <CopyChip text={product.sku} />
                </dd>
              </div>

              <div className="grid grid-cols-12 gap-2 px-4 py-3">
                <dt className="col-span-5 text-neutral-500 font-medium">
                  Product Range
                </dt>
                <dd className="col-span-7">
                  <Link
                    href={`/catalog?category=${encodeURIComponent(product.category)}`}
                    className="font-semibold text-[#171717] hover:text-[#FF5500] underline underline-offset-2 transition-colors"
                  >
                    {product.category}
                  </Link>
                </dd>
              </div>

              <div className="grid grid-cols-12 gap-2 px-4 py-3">
                <dt className="col-span-5 text-neutral-500 font-medium">
                  Classification
                </dt>
                <dd className="col-span-7 text-[#171717]">
                  {cleanSpecs || product.category}
                </dd>
              </div>

              <div className="grid grid-cols-12 gap-2 px-4 py-3 items-center">
                <dt className="col-span-5 text-neutral-500 font-medium">
                  Technical Datasheet
                </dt>
                <dd className="col-span-7">
                  <Link
                    href={`/datasheets/${product.id}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#FF5500] hover:underline"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Technical Datasheet</span>
                  </Link>
                </dd>
              </div>

              <div className="grid grid-cols-12 gap-2 px-4 py-3">
                <dt className="col-span-5 text-neutral-500 font-medium">
                  Availability
                </dt>
                <dd className="col-span-7">
                  {inStock ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>{product.inStockCount} Units In Stock</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-rose-700">
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                      <span>Out of Stock</span>
                    </span>
                  )}
                </dd>
              </div>

              {specBadgeList.length > 0 && (
                <div className="px-4 py-3 space-y-2 bg-[#FAFAFA]">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-500">
                    Key Attributes
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {specBadgeList.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded border border-neutral-200 bg-white text-[11px] font-mono text-neutral-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </dl>
          </div>

          {/* Column 3 (4 cols): Commercial Order Box */}
          <div className="lg:col-span-4 bg-white border border-neutral-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h2 className="text-lg font-extrabold text-[#171717]">
                  {inStock ? "Available to Order" : "Out of Stock"}
                </h2>
                <p className="text-xs text-neutral-500">
                  {inStock
                    ? "Same-day dispatch from Hyderabad before 2:00 PM IST"
                    : "Currently unavailable for immediate dispatch"}
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs font-semibold text-[#171717] bg-neutral-100 px-2.5 py-1 rounded-md">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{product.rating.toFixed(1)}</span>
              </div>
            </div>

            <div className="rounded-lg bg-neutral-50 border border-neutral-200 p-3 text-xs text-neutral-600 leading-relaxed">
              Tested before dispatch and packed with anti-static protection. 18% GST tax invoice included with every order.
            </div>

            {/* Quantity & Unit Pricing Table */}
            <div className="border border-neutral-200 rounded-lg overflow-hidden text-xs">
              <div className="grid grid-cols-2 bg-neutral-100 px-3 py-2 font-semibold text-neutral-600">
                <span>Quantity</span>
                <span className="text-right">Unit Price (INR)</span>
              </div>
              <div className="grid grid-cols-2 px-3 py-2.5 bg-emerald-50/40 font-mono font-bold text-[#171717]">
                <span>1+</span>
                <span className="text-right">
                  ₹{unitPrice.toLocaleString("en-IN")}
                  {product.originalPrice > unitPrice && (
                    <span className="ml-2 text-neutral-400 line-through font-normal">
                      ₹{product.originalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Total Price Display */}
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-xs font-medium text-neutral-500">
                Total ({qty} {qty === 1 ? "unit" : "units"})
              </span>
              <span className="font-mono text-2xl font-black text-[#171717] tabular-nums">
                ₹{totalPrice.toLocaleString("en-IN")}
              </span>
            </div>

            {/* Stepper + Primary CTA */}
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-neutral-300 rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  disabled={!inStock || qty <= 1}
                  className="w-9 h-10 flex items-center justify-center text-sm font-bold text-[#171717] hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-10 text-center font-mono text-sm font-bold text-[#171717] tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.min(maxQty, prev + 1))}
                  disabled={!inStock || qty >= maxQty}
                  className="w-9 h-10 flex items-center justify-center text-sm font-bold text-[#171717] hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              {inStock ? (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`flex-1 h-10 px-4 rounded-lg font-mono text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    isAdded
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-[#FF5500] hover:bg-[#E04B00]"
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      <span>
                        Add to Cart • ₹{totalPrice.toLocaleString("en-IN")}
                      </span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="flex-1 h-10 px-4 rounded-lg font-mono text-xs sm:text-sm font-bold bg-neutral-200 text-neutral-500 cursor-not-allowed"
                >
                  Out of Stock
                </button>
              )}
            </div>

            <PincodeDeliveryEstimator />
          </div>
        </div>

        {/* Quick Section Anchor Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-white border border-neutral-200 rounded-lg text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono uppercase tracking-wider text-neutral-500 text-[11px]">
              Component Sections:
            </span>
            <button
              type="button"
              onClick={() => jumpToSection("overview", overviewRef)}
              className="px-2.5 py-1 rounded border border-neutral-200 font-semibold text-[#171717] hover:border-[#171717] transition-colors cursor-pointer"
            >
              Product Overview
            </button>
            <button
              type="button"
              onClick={() => jumpToSection("specs", specsRef)}
              className="px-2.5 py-1 rounded border border-neutral-200 font-semibold text-[#171717] hover:border-[#171717] transition-colors cursor-pointer"
            >
              Technical Specifications
            </button>
          </div>
          <Link
            href={`/datasheets/${product.id}`}
            className="inline-flex items-center gap-1.5 font-semibold text-[#FF5500] hover:underline"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Open Full Datasheet</span>
          </Link>
        </div>

        {/* Black & White Component Detail Navigation Bar */}
        <div className="mt-6 bg-[#171717] p-1.5 rounded-xl flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => jumpToSection("overview", overviewRef)}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              activeTab === "overview"
                ? "bg-white text-[#171717]"
                : "text-neutral-300 hover:text-white"
            }`}
          >
            Product Overview
          </button>

          <button
            type="button"
            onClick={() => jumpToSection("specs", specsRef)}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              activeTab === "specs"
                ? "bg-white text-[#171717]"
                : "text-neutral-300 hover:text-white"
            }`}
          >
            Technical Specifications
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("ordering")}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              activeTab === "ordering"
                ? "bg-white text-[#171717]"
                : "text-neutral-300 hover:text-white"
            }`}
          >
            Ordering & Documentation
          </button>

          {supportsPinoutTab && (
            <button
              type="button"
              onClick={() => setActiveTab("pinout")}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === "pinout"
                  ? "bg-white text-[#171717]"
                  : "text-neutral-300 hover:text-white"
              }`}
            >
              Pinout
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              activeTab === "reviews"
                ? "bg-white text-[#171717]"
                : "text-neutral-300 hover:text-white"
            }`}
          >
            Customer Reviews ({product.reviewCount})
          </button>
        </div>

        {/* Interactive Tab Panel (Ordering / Pinout / Reviews when selected) */}
        {activeTab === "ordering" && (
          <section className="mt-4 bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-3">
              <h3 className="text-base sm:text-lg font-bold text-[#171717]">
                Ordering &amp; Documentation
              </h3>
              <Link
                href={`/datasheets/${product.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF5500] hover:underline"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>View Component Datasheet</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm text-neutral-700">
              <div className="space-y-2">
                <div className="font-bold text-[#171717] flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#FF5500]" />
                  <span>Package Contents</span>
                </div>
                {product.whatsIncluded && product.whatsIncluded.length > 0 ? (
                  <ul className="list-disc pl-5 space-y-1">
                    {product.whatsIncluded.map((item) => (
                      <li key={item}>{decodeHtmlEntities(item)}</li>
                    ))}
                  </ul>
                ) : (
                  <p>1 × {cleanName} in ESD-safe industrial packaging.</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="font-bold text-[#171717] flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#FF5500]" />
                  <span>Dispatch &amp; Tax Billing</span>
                </div>
                <p>
                  SKU <span className="font-mono font-bold">{product.sku}</span> ships from our Hyderabad fulfillment hub with itemized 18% GST invoicing for college labs, startups, and procurement teams.
                </p>
              </div>
            </div>
          </section>
        )}

        {activeTab === "pinout" && supportsPinoutTab && (
          <section className="mt-4 bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-3">
            <h3 className="text-base sm:text-lg font-bold text-[#171717]">
              Pinout &amp; Integration Notes
            </h3>
            <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
              Verify operating voltage levels ({cleanSpecs || product.category}) and logic polarity before powering the circuit. Refer to the dedicated{" "}
              <Link
                href={`/datasheets/${product.id}`}
                className="font-semibold text-[#FF5500] hover:underline"
              >
                Technical Datasheet
              </Link>{" "}
              for complete signal mapping and interface references.
            </p>
          </section>
        )}

        {activeTab === "reviews" && (
          <section className="mt-4 bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base sm:text-lg font-bold text-[#171717]">
                Customer Reviews
              </h3>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717]">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>
                  {product.rating.toFixed(1)} / 5 ({product.reviewCount} verified ratings)
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-neutral-600">
              Hardware scores reflect verified feedback from robotics labs, prototyping engineers, and academic project builds across India.
            </p>
          </section>
        )}

        {/* Always-Visible Bottom Section 1: Product Overview (Per-Component) */}
        <section
          id="product-overview"
          ref={overviewRef}
          className="mt-8 bg-white border border-neutral-200 rounded-xl p-6 sm:p-8"
        >
          <h2 className="text-xl sm:text-2xl font-bold text-[#171717] mb-4">
            Product Overview
          </h2>

          <div className="space-y-3 text-sm text-[#404040] leading-relaxed">
            {overview.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {overview.features.length > 0 && (
            <ul className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2.5 text-xs sm:text-sm text-[#262626]">
              {overview.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#171717] shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          )}

          {overview.precautions.length > 0 && (
            <div className="mt-6 pt-5 border-t border-neutral-200">
              <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-[#171717] mb-2">
                Handling &amp; Precautions
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2 text-xs text-neutral-600">
                {overview.precautions.map((note, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-neutral-400 shrink-0" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {useCaseTags.length > 0 && (
            <div className="mt-6 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-500">
                Applications:
              </span>
              {useCaseTags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded bg-neutral-100 text-[11px] font-medium text-neutral-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Always-Visible Bottom Section 2: Technical Specifications Matrix (Per-Component) */}
        <section
          id="technical-specifications"
          ref={specsRef}
          className="mt-6 bg-white border border-neutral-200 rounded-xl p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="text-xl sm:text-2xl font-bold text-[#171717]">
              Technical Specifications
            </h2>
            <Link
              href={`/datasheets/${product.id}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF5500] hover:underline"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>View Datasheet</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-10">
            <div className="lg:border-r lg:border-neutral-200 lg:pr-8">
              <dl className="divide-y divide-neutral-200 text-xs sm:text-[13px]">
                {leftSpecs.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-12 gap-3 py-3 items-start"
                  >
                    <dt className="col-span-5 text-neutral-500 font-normal">
                      {row.label}
                    </dt>
                    <dd className="col-span-7 text-[#171717] font-medium break-words">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <dl className="divide-y divide-neutral-200 text-xs sm:text-[13px]">
                {rightSpecs.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-12 gap-3 py-3 items-start"
                  >
                    <dt className="col-span-5 text-neutral-500 font-normal">
                      {row.label}
                    </dt>
                    <dd className="col-span-7 text-[#171717] font-medium break-words">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Product FAQs */}
        <PageFaqSection
          title={`${cleanName} — Common Questions`}
          items={productFaqs}
          className="mt-4"
        />

        {/* Related Hardware Section */}
        {relatedProducts.length > 0 && (
          <section className="mt-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg sm:text-xl font-bold text-[#171717]">
                You May Also Like
              </h2>
              <Link
                href={`/catalog?category=${encodeURIComponent(product.category)}`}
                className="text-xs font-bold text-[#FF5500] hover:underline"
              >
                Explore {product.category}
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.slice(0, 4).map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  isAdded={relatedAddedId === item.id}
                  isWishlisted={isWishlisted(item.id)}
                  onToggleWishlist={toggleWishlist}
                  onAddToCart={handleRelatedAddToCart}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Bottom Quick-Add Bar */}
      <ProductStickyBuyBar
        product={product}
        qty={qty}
        onQtyChange={setQty}
        onAddToCart={handleAddToCart}
        isAdded={isAdded}
        isVisible={showStickyBar}
      />

      {/* Add to Cart Confirmation Toast */}
      <AddToCartToast
        isOpen={toastOpen}
        product={{
          id: product.id,
          name: cleanName,
          price: unitPrice,
          image: product.image,
          specs: cleanSpecs || product.category,
        }}
        onClose={() => setToastOpen(false)}
        onOpenCart={() => {
          setToastOpen(false);
          setIsCartOpen(true);
        }}
      />
    </div>
  );
}

export default ProductDetailView;
