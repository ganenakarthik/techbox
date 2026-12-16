"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import type { ComponentItem } from "@/lib/catalogTypes";
import { useCart } from "@/context/CartContext";
import { MobileCatalogFilterDrawer } from "@/components/catalog/MobileCatalogFilterDrawer";
import { FavoriteHeartButton } from "@/components/ui/FavoriteHeartButton";
import { QuickViewModal } from "@/components/QuickViewModal";
import HardwareLoader from "@/components/ui/HardwareLoader";
import { decodeHtmlEntities } from "@/lib/sanitize";
import { AddToCartToast } from "@/components/ui/AddToCartToast";
import {
  Eye,
  ShoppingCart,
  Check,
  SlidersHorizontal,
  LayoutGrid,
  List,
  PackageOpen,
  Zap,
  ChevronDown,
  ArrowUpDown,
  Sparkles,
} from "lucide-react";

const CATEGORIES_LIST = [
  "All Categories",
  "Development Boards",
  "Sensors",
  "Modules",
  "Microcontrollers",
  "Motors",
  "Displays",
  "Power",
  "Tools & Accessories",
];

const BRANDS_LIST = [
  "Espressif Systems",
  "Arduino",
  "Raspberry Pi",
  "STMicroelectronics",
  "Bosch Sensortec",
  "InvenSense",
  "Ai-Thinker",
  "Aosong Electronics",
  "TowerPro",
  "StepperOnline",
  "Texas Instruments",
  "Maxim Integrated",
];

const SORT_OPTIONS = [
  { value: "popular", label: "Featured / Most Popular" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Highest Customer Rating" },
];

function CatalogContent() {
  const searchParams = useSearchParams();
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();
  const [productsList, setProductsList] = useState<ComponentItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalCatalogCount, setTotalCatalogCount] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [page, setPage] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  // Initialize from searchParams if present (?search=..., ?q=..., ?query=...)
  const initialCategory = searchParams.get("category") || "All Categories";
  const initialQuery =
    searchParams.get("search") ||
    searchParams.get("q") ||
    searchParams.get("query") ||
    "";
  const isWishlistOnly = searchParams.get("wishlist") === "true";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(200000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("popular");
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastProduct, setToastProduct] = useState<ComponentItem | null>(null);
  const [addedCardId, setAddedCardId] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<ComponentItem | null>(null);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, selectedCategory, selectedBrands, minPrice, maxPrice, inStockOnly, minRating, sortBy, isWishlistOnly]);

  // Click outside and Escape dismiss listener for sort popover
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setIsSortOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Sync with searchParams if URL changes
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) {
      const decodedCat = decodeURIComponent(cat).replace(/\+/g, " ").trim();
      setSelectedCategory(decodedCat);
    } else {
      setSelectedCategory("All Categories");
    }
    const q =
      searchParams.get("search") ??
      searchParams.get("q") ??
      searchParams.get("query");
    setSearchQuery(q ? q.trim() : "");
  }, [searchParams]);

  // Fetch server-filtered, SQL-sorted, paginated products from D1 via /api/products
  useEffect(() => {
    const controller = new AbortController();
    const isAppend = page > 1;
    if (isAppend) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }

    const params = new URLSearchParams();
    if (isWishlistOnly) {
      if (wishlist.length === 0) {
        setProductsList([]);
        setTotalCount(0);
        setTotalPages(1);
        setIsLoading(false);
        setIsLoadingMore(false);
        return () => controller.abort();
      }
      params.set("ids", wishlist.join(","));
    } else {
      params.set("page", String(page));
      params.set("limit", "48");
      params.set("sort", sortBy);
      if (selectedCategory && selectedCategory !== "All Categories") {
        params.set("category", selectedCategory);
      }
      if (searchQuery.trim()) {
        params.set("query", searchQuery.trim());
      }
      if (selectedBrands.length > 0) {
        params.set("brand", selectedBrands.join(","));
      }
      if (minPrice > 0) {
        params.set("minPrice", String(minPrice));
      }
      if (maxPrice < 200000) {
        params.set("maxPrice", String(maxPrice));
      }
      if (inStockOnly) {
        params.set("inStockOnly", "true");
      }
      if (minRating > 0) {
        params.set("minRating", String(minRating));
      }
    }

    fetch(`/api/products?${params.toString()}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.products)) {
          const incoming: ComponentItem[] = data.products;
          if (isAppend) {
            setProductsList((prev) => {
              const seen = new Set(prev.map((p) => p.id));
              const merged = [...prev];
              for (const item of incoming) {
                if (!seen.has(item.id)) {
                  seen.add(item.id);
                  merged.push(item);
                }
              }
              return merged;
            });
          } else {
            setProductsList(incoming);
          }
          const resolvedTotal = Number(data.totalCount ?? incoming.length);
          setTotalCount(resolvedTotal);
          setTotalPages(Number(data.totalPages ?? 1));
          if (
            !isWishlistOnly &&
            selectedCategory === "All Categories" &&
            !searchQuery.trim() &&
            selectedBrands.length === 0 &&
            minPrice === 0 &&
            maxPrice === 200000 &&
            !inStockOnly &&
            minRating === 0
          ) {
            setTotalCatalogCount(resolvedTotal);
          }
        }
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          console.warn("Catalog fetch error:", err);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      });

    return () => controller.abort();
  }, [page, searchQuery, selectedCategory, selectedBrands, minPrice, maxPrice, inStockOnly, minRating, sortBy, isWishlistOnly, wishlist]);

  const syncCatalogUrlParams = (updates: { category?: string | null; clearSearch?: boolean }) => {
    try {
      const url = new URL(window.location.href);
      if (updates.category !== undefined) {
        if (updates.category && updates.category !== "All Categories") {
          url.searchParams.set("category", updates.category);
        } else {
          url.searchParams.delete("category");
        }
      }
      if (updates.clearSearch) {
        url.searchParams.delete("search");
        url.searchParams.delete("q");
        url.searchParams.delete("query");
      }
      window.history.replaceState({}, "", url.toString());
      window.dispatchEvent(new Event("partsly:urlchange"));
    } catch {
      // ignore
    }
  };

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    syncCatalogUrlParams({ category: cat });
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    syncCatalogUrlParams({ clearSearch: true });
  };

  const handleResetAllFilters = () => {
    setSelectedCategory("All Categories");
    setSearchQuery("");
    setSelectedBrands([]);
    setMinPrice(0);
    setMaxPrice(200000);
    setInStockOnly(false);
    setMinRating(0);
    syncCatalogUrlParams({ category: "All Categories", clearSearch: true });
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const formatShortSpec = (specs?: string) => {
    if (!specs) return "Verified Genuine SKU";
    const parts = specs.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length <= 1) return specs;
    return parts.slice(0, 3).join(" · ");
  };

  const handleAddToCart = (product: ComponentItem) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: 1,
    });
    setAddedCardId(product.id);
    setToastProduct(product);
    setToastMessage(`Added "${product.name}" to cart!`);
    setTimeout(() => setAddedCardId(null), 1800);
  };

  const handleBuyNow = (product: ComponentItem) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: 1,
    });
    window.location.href = "/cart";
  };

  const filtered = productsList;

  const activeFiltersCount =
    (selectedCategory !== "All Categories" ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (minPrice > 0 || maxPrice < 200000 ? 1 : 0) +
    selectedBrands.length +
    (minRating > 0 ? 1 : 0) +
    (sortBy !== "popular" ? 1 : 0);

  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen text-[#171717] antialiased pb-mobile-dock md:pb-16 font-sans selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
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

      {/* Top Breadcrumb & Status Ribbon */}
      <div className="border-b border-[#171717]/8 bg-[#F8F9FA]/80 backdrop-blur-md py-3.5">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs font-heading text-[#525252]">
          <div className="flex items-center gap-2">
            <Link href="/" className="hover:text-[#FF6A00] transition-colors font-medium">Home</Link>
            <span className="text-[#94A3B8]">&gt;</span>
            <span className="text-[#171717] font-bold">
              {isWishlistOnly ? "My Wishlist" : selectedCategory}
            </span>
            <span className="hidden sm:inline text-[#737373] font-normal">({totalCount} verified components)</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-emerald-700 font-semibold text-[11px] bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex-shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>4,460+ Verified SKUs</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ========================================================================= */}
          {/* LEFT SIDEBAR: FACETED ARCHITECTURAL FILTERS                               */}
          {/* ========================================================================= */}
          <aside className="lg:col-span-3 hidden lg:flex flex-col gap-6 sticky top-24 pr-2">
            <div className="rounded-[28px] p-6 bg-white border border-[#FF6A00]/15 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-6">
              {/* Filter Header */}
              <div className="flex items-center justify-between pb-3.5 border-b border-[#171717]/8">
                <div className="flex items-center gap-2 font-heading font-extrabold text-sm text-[#171717]">
                  <div className="w-8 h-8 rounded-xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center shadow-2xs">
                    <SlidersHorizontal className="w-4 h-4" />
                  </div>
                  <span>Refine Catalog</span>
                </div>
                {(selectedCategory !== "All Categories" ||
                  selectedBrands.length > 0 ||
                  maxPrice < 200000 ||
                  minPrice > 0 ||
                  inStockOnly ||
                  minRating > 0 ||
                  searchQuery) && (
                  <button
                    onClick={handleResetAllFilters}
                    className="text-xs font-heading text-[#FF6A00] hover:text-[#FF8A24] font-extrabold cursor-pointer transition-colors"
                  >
                    Reset All
                  </button>
                )}
              </div>

              {/* Department / Category Tree with Glow */}
              <div className="space-y-2.5">
                <h2 className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#737373]">
                  Department
                </h2>
                <div className="space-y-1 text-xs font-heading">
                  {CATEGORIES_LIST.map((cat) => {
                    const isSelected = selectedCategory.toLowerCase().trim() === cat.toLowerCase().trim();
                    return (
                      <button
                        key={cat}
                        onClick={() => handleSelectCategory(cat)}
                        className={`w-full text-left py-2 px-3 rounded-xl transition-all flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? "bg-[#FFF0E4] text-[#FF6A00] font-extrabold shadow-[0_2px_12px_rgba(255,106,0,0.18)] border border-[#FF6A00]/30"
                            : "text-[#525252] hover:text-[#171717] hover:bg-[#FAF8F5]"
                        }`}
                      >
                        <span>{cat}</span>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 font-bold text-[#FF6A00]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price Filter Slider & Quick Brackets */}
              <div className="space-y-3 pt-4 border-t border-[#171717]/8">
                <div className="flex items-center justify-between">
                  <h2 className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#737373]">
                    Price Ceiling
                  </h2>
                  <span className="text-xs font-mono font-bold text-[#FF6A00] bg-[#FFF0E4] px-2.5 py-0.5 rounded-lg border border-[#FF6A00]/20">
                    Up to ₹{maxPrice.toLocaleString("en-IN")}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="200000"
                  step="250"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#FF6A00] cursor-pointer"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    { label: "Under ₹200", min: 0, max: 200 },
                    { label: "₹200 - ₹500", min: 200, max: 500 },
                    { label: "₹500 - ₹2k", min: 500, max: 2000 },
                    { label: "₹2k - ₹10k", min: 2000, max: 10000 },
                    { label: "High-End & AI", min: 10000, max: 200000 },
                  ].map((range) => (
                    <button
                      key={range.label}
                      onClick={() => {
                        setMinPrice(range.min);
                        setMaxPrice(range.max);
                      }}
                      className={`text-[10px] font-heading font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                        minPrice === range.min && maxPrice === range.max
                          ? "bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white border-transparent shadow-xs"
                          : "bg-[#FAF8F5] border-[#171717]/8 text-[#525252] hover:bg-[#FFF0E4]/60"
                      }`}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* In-Stock Only Custom Switch */}
              <div className="pt-4 border-t border-[#171717]/8">
                <label className="group flex items-center justify-between cursor-pointer text-xs font-heading font-bold text-[#171717]">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>In-Stock Only</span>
                  </div>
                  <div
                    onClick={(e) => {
                      e.preventDefault();
                      setInStockOnly(!inStockOnly);
                    }}
                    className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 cursor-pointer ${
                      inStockOnly ? "bg-[#FF6A00]" : "bg-[#E5E7EB]"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        inStockOnly ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </div>
                </label>
              </div>

              {/* Customer Rating Filter */}
              <div className="space-y-2 pt-4 border-t border-[#171717]/8">
                <h2 className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#737373]">
                  Minimum Rating
                </h2>
                <div className="space-y-1.5 text-xs font-heading">
                  {[4, 3].map((stars) => (
                    <button
                      key={stars}
                      onClick={() => setMinRating(minRating === stars ? 0 : stars)}
                      className={`flex items-center justify-between w-full text-left py-1.5 px-2.5 rounded-xl transition-all cursor-pointer ${
                        minRating === stars
                          ? "bg-[#FFF0E4] font-bold border border-[#FF6A00]/25 text-[#FF6A00]"
                          : "hover:bg-[#FAF8F5] text-[#525252]"
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span className="text-amber-500 font-bold">
                          {"★".repeat(stars)}{"☆".repeat(5 - stars)}
                        </span>
                        <span className="text-xs">&amp; Up</span>
                      </span>
                      {minRating === stars && (
                        <Check className="w-3.5 h-3.5 font-bold text-[#FF6A00]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Brand Custom Checkboxes */}
              <div className="space-y-2 pt-4 border-t border-[#171717]/8">
                <div className="flex items-center justify-between">
                  <h2 className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#737373]">
                    Manufacturer / Brand
                  </h2>
                  {selectedBrands.length > 0 && (
                    <button
                      onClick={() => setSelectedBrands([])}
                      className="text-[10px] font-heading font-bold text-[#FF6A00]"
                    >
                      Clear ({selectedBrands.length})
                    </button>
                  )}
                </div>
                <div className="space-y-1 text-xs font-heading max-h-56 overflow-y-auto pr-1">
                  {BRANDS_LIST.map((brand) => {
                    const isChecked = selectedBrands.includes(brand);
                    const brandCount = productsList.filter((p) => p.manufacturer === brand).length;
                    return (
                      <label
                        key={brand}
                        onClick={() => toggleBrand(brand)}
                        className="group flex items-center justify-between p-1.5 rounded-xl hover:bg-[#FAF8F5] cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {/* Custom Orange Checkbox */}
                          <div
                            className={`w-4.5 h-4.5 rounded-lg border flex items-center justify-center transition-all ${
                              isChecked
                                ? "bg-[#FF6A00] border-[#FF6A00] text-white shadow-xs"
                                : "bg-[#FAF8F5] border-[#171717]/15 group-hover:border-[#FF6A00]/40"
                            }`}
                          >
                            {isChecked && (
                              <Check className="w-3 h-3 text-white stroke-[3]" />
                            )}
                          </div>
                          <span className={`truncate text-xs ${isChecked ? "font-bold text-[#171717]" : "text-[#525252]"}`}>
                            {brand}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-[#94A3B8]">
                          {brandCount}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>

          {/* ========================================================================= */}
          {/* MAIN RESULTS AREA (ELEVATED PRODUCT GRID & TOOLBAR)                       */}
          {/* ========================================================================= */}
          <section className="lg:col-span-9 w-full" aria-label="Catalog results">
            <h1 className="font-heading text-xl sm:text-2xl font-black text-[#171717] tracking-tight mb-3">
              {isWishlistOnly
                ? "My Saved Wishlist"
                : selectedCategory === "All Categories"
                ? "Electronic Components & Hardware Catalog"
                : selectedCategory}
            </h1>
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-4 border-b border-[#171717]/8">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowMobileFilters(true)}
                  data-testid="mobile-filters-trigger"
                  className="lg:hidden px-3.5 py-2 border border-[#FF6A00]/30 rounded-xl text-xs font-heading font-extrabold flex items-center gap-1.5 bg-[#FFF0E4] hover:bg-[#FFE2CE] text-[#FF6A00] shadow-2xs active:scale-95 transition-all cursor-pointer flex-shrink-0"
                  title="Open mobile filters & sorting"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filters {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ""}</span>
                </button>
                <div className="text-[11px] sm:text-xs font-heading text-[#525252] min-w-0 truncate">
                  Showing <strong className="text-[#171717] font-extrabold">{filtered.length}</strong> of{" "}
                  <strong className="text-[#171717] font-extrabold">{totalCount}</strong>
                  <span className="hidden xs:inline"> components</span>
                  {totalCatalogCount > totalCount && (
                    <span className="text-[#737373] ml-1 hidden sm:inline">
                      ({totalCatalogCount - totalCount} {totalCatalogCount - totalCount === 1 ? "part" : "parts"} hidden
                      {maxPrice < 200000 ? ` · price ≤ ₹${maxPrice.toLocaleString("en-IN")}` : ""})
                    </span>
                  )}
                  {searchQuery && (
                    <span> for &quot;<strong className="text-[#FF6A00]">{searchQuery}</strong>&quot;</span>
                  )}
                </div>
              </div>

              {/* Sort Dropdown & View Mode */}
              <div className="flex items-center gap-3">
                {/* Custom Elegant Sort Dropdown Popover */}
                <div ref={sortRef} className="relative flex items-center gap-2 text-xs font-heading">
                  <span className="text-[#737373] hidden sm:inline whitespace-nowrap">Sort by:</span>
                  <button
                    type="button"
                    onClick={() => setIsSortOpen((prev) => !prev)}
                    aria-haspopup="listbox"
                    aria-expanded={isSortOpen}
                    data-testid="catalog-sort-button"
                    className={`flex items-center gap-2 border rounded-xl px-3 py-2 text-xs font-heading font-semibold text-[#171717] bg-white transition-all cursor-pointer shadow-2xs ${
                      isSortOpen
                        ? "border-[#FF6A00] ring-2 ring-[#FF6A00]/20 bg-[#FFFBF8]"
                        : "border-[#171717]/10 hover:border-[#FF6A00]/40"
                    }`}
                  >
                    <span>
                      {SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label || "Featured / Most Popular"}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#737373] transition-transform duration-200 ${
                        isSortOpen ? "rotate-180 text-[#FF6A00]" : ""
                      }`}
                    />
                  </button>

                  {isSortOpen && (
                    <div
                      role="listbox"
                      className="absolute right-0 top-full mt-1.5 w-56 sm:w-60 z-30 bg-white rounded-2xl border border-[#171717]/10 shadow-[0_12px_32px_rgba(0,0,0,0.14)] p-1.5 animate-in fade-in zoom-in-95 duration-150"
                    >
                      {SORT_OPTIONS.map((opt) => {
                        const isSelected = sortBy === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              setSortBy(opt.value);
                              setIsSortOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-heading transition-all text-left cursor-pointer ${
                              isSelected
                                ? "bg-[#FFF0E4] text-[#FF6A00] font-bold"
                                : "text-[#171717] hover:bg-[#F8F9FA] font-medium"
                            }`}
                          >
                            <span>{opt.label}</span>
                            {isSelected && (
                              <Check className="w-4 h-4 text-[#FF6A00] stroke-[2.5] flex-shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* View Mode Toggle */}
                <div className="hidden sm:flex items-center border border-[#171717]/10 rounded-xl overflow-hidden p-0.5 bg-[#F8F9FA]">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                      viewMode === "grid" ? "bg-white shadow-2xs text-[#FF6A00]" : "text-[#737373]"
                    }`}
                    title="Grid View"
                    aria-label="Grid View"
                  >
                    <LayoutGrid className="w-4 h-4 block" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                      viewMode === "list" ? "bg-white shadow-2xs text-[#FF6A00]" : "text-[#737373]"
                    }`}
                    title="List View"
                    aria-label="List View"
                  >
                    <List className="w-4 h-4 block" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Applied-Filter Chips Bar */}
            {(selectedCategory !== "All Categories" ||
              selectedBrands.length > 0 ||
              maxPrice < 200000 ||
              minPrice > 0 ||
              inStockOnly ||
              minRating > 0 ||
              searchQuery) && (
              <div className="flex flex-wrap items-center gap-2 mb-6 p-3 rounded-2xl bg-[#FFFBF8] border border-[#FF6A00]/15">
                <span className="text-xs font-heading font-extrabold text-[#737373] mr-1">
                  Active Filters:
                </span>

                {searchQuery && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-[#171717] text-xs font-heading font-bold border border-[#FF6A00]/25 shadow-2xs">
                    <span>Search: &quot;{searchQuery}&quot;</span>
                    <button onClick={handleClearSearch} className="hover:text-[#FF6A00] ml-0.5">&times;</button>
                  </span>
                )}

                {selectedCategory !== "All Categories" && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-[#FF6A00] text-xs font-heading font-bold border border-[#FF6A00]/25 shadow-2xs">
                    <span>{selectedCategory}</span>
                    <button onClick={() => handleSelectCategory("All Categories")} className="hover:text-red-500 ml-0.5">&times;</button>
                  </span>
                )}

                {selectedBrands.map((b) => (
                  <span key={b} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-[#171717] text-xs font-heading font-bold border border-[#171717]/10 shadow-2xs">
                    <span>{b}</span>
                    <button onClick={() => toggleBrand(b)} className="hover:text-[#FF6A00] ml-0.5">&times;</button>
                  </span>
                ))}

                {(minPrice > 0 || maxPrice < 200000) && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-[#171717] text-xs font-heading font-bold border border-[#171717]/10 shadow-2xs">
                    <span>₹{minPrice} - ₹{maxPrice}</span>
                    <button onClick={() => { setMinPrice(0); setMaxPrice(200000); }} className="hover:text-[#FF6A00] ml-0.5">&times;</button>
                  </span>
                )}

                {inStockOnly && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-heading font-bold border border-emerald-300 shadow-2xs">
                    <span>In Stock Only</span>
                    <button onClick={() => setInStockOnly(false)} className="hover:text-emerald-950 ml-0.5">&times;</button>
                  </span>
                )}

                {minRating > 0 && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-amber-600 text-xs font-heading font-bold border border-amber-300 shadow-2xs">
                    <span>{minRating}★ & Up</span>
                    <button onClick={() => setMinRating(0)} className="hover:text-red-500 ml-0.5">&times;</button>
                  </span>
                )}

                <button
                  onClick={handleResetAllFilters}
                  className="text-xs font-heading font-bold text-[#FF6A00] hover:underline ml-auto"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Polished Slide-Up Mobile Filter Modal */}
            <MobileCatalogFilterDrawer
              isOpen={showMobileFilters}
              onClose={() => setShowMobileFilters(false)}
              appliedFilters={{
                category: selectedCategory,
                minPrice,
                maxPrice,
                inStockOnly,
                selectedBrands,
                minRating,
                sortBy,
              }}
              onApply={(newFilters) => {
                handleSelectCategory(newFilters.category);
                setMinPrice(newFilters.minPrice);
                setMaxPrice(newFilters.maxPrice);
                setInStockOnly(newFilters.inStockOnly);
                setSelectedBrands(newFilters.selectedBrands);
                setMinRating(newFilters.minRating);
                setSortBy(newFilters.sortBy);
              }}
              allProducts={productsList}
              searchQuery={searchQuery}
              categoriesList={CATEGORIES_LIST}
              brandsList={BRANDS_LIST}
            />

            {/* Results Grid / List */}
            {isLoading && filtered.length === 0 ? (
              <div className="py-20 bg-white rounded-3xl border border-[#171717]/8 p-8 flex items-center justify-center shadow-sm">
                <HardwareLoader
                  size="md"
                  label="Loading hardware catalog..."
                  sublabel="Querying verified components from Cloudflare D1"
                />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-[#171717]/8 p-8 space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center mx-auto shadow-xs">
                  <PackageOpen className="w-8 h-8" />
                </div>
                <h2 className="font-heading text-lg font-extrabold text-[#171717]">
                  No components match your active filters
                </h2>
                <p className="text-xs text-[#525252] max-w-sm mx-auto font-sans leading-relaxed">
                  Try clearing your brand selections, expanding the price slider, or jumping directly to our most popular hardware departments below:
                </p>

                {/* Helpful Category Jump Pills for Zero Results */}
                <div className="pt-2 flex flex-wrap items-center justify-center gap-2 max-w-md mx-auto">
                  {["Development Boards", "Sensors", "Microcontrollers", "Displays", "Motors", "Power"].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setSearchQuery("");
                        setSelectedBrands([]);
                        setMinPrice(0);
                        setMaxPrice(10000);
                        setInStockOnly(false);
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#FFF0E4] border border-[#171717]/10 hover:border-[#FF6A00]/40 text-xs font-heading font-bold text-[#171717] hover:text-[#FF6A00] transition-all cursor-pointer shadow-2xs"
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      handleSelectCategory("All Categories");
                      setSearchQuery("");
                      setSelectedBrands([]);
                      setMinPrice(0);
                      setMaxPrice(10000);
                      setInStockOnly(false);
                    }}
                    className="px-5 py-2.5 bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white rounded-xl text-xs font-heading font-extrabold shadow-sm active:scale-95 transition-all cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              </div>
            ) : viewMode === "grid" ? (
              /* Elevated Grid View (Proportional Cards, Zero Waste Image Stage, Clean Line Limits) */
              <div className="mt-3 grid grid-cols-1 min-[390px]:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4 lg:gap-5">
                {filtered.map((item, idx) => {
                  const discount = item.originalPrice
                    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                    : null;
                  const isWish = wishlist.includes(item.id);
                  const isJustAdded = addedCardId === item.id;
                  const isLowStock = item.inStockCount !== undefined && item.inStockCount > 0 && item.inStockCount <= 10;
                  const operatingVoltage = item.techSpecs?.["Operating Voltage"];

                  return (
                    <div
                      key={item.id}
                      className="group relative flex flex-col h-full bg-white rounded-[18px] sm:rounded-[24px] p-2.5 sm:p-4 border border-[#171717]/8 hover:border-[#FF6A00]/40 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_28px_rgba(255,106,0,0.12)] transition-all duration-300 product-card-lift select-none"
                    >
                      {/* Product Inset Image Stage - Aspect Square for Zero Wasted Space */}
                      <div className="relative w-full aspect-square rounded-[14px] sm:rounded-[18px] bg-[#FAF8F5] p-2 sm:p-3 flex items-center justify-center overflow-hidden transition-all duration-300 group-hover:bg-[#FFF4EB]">
                        {/* Subtle Ambient Orange Glow behind hardware */}
                        <div className="pointer-events-none absolute inset-0 bg-radial from-[#FF6A00]/8 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                        {/* Floating Wishlist Heart */}
                        <FavoriteHeartButton
                          isSaved={isWish}
                          onToggle={() => toggleWishlist(item.id)}
                          size="sm"
                          className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 z-10"
                        />

                        {/* Category / Stock Badge (Top-Left) */}
                        <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 z-10 flex flex-col gap-1 items-start pointer-events-none">
                          {isLowStock ? (
                            <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-300 text-[8.5px] sm:text-[9.5px] font-heading font-extrabold shadow-2xs">
                              Only {item.inStockCount} left!
                            </span>
                          ) : item.badge ? (
                            <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-md border border-[#171717]/10 text-[8.5px] sm:text-[9.5px] font-heading font-extrabold text-[#171717] shadow-2xs">
                              {item.badge}
                            </span>
                          ) : (
                            <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/60 text-[8.5px] sm:text-[9.5px] font-heading font-extrabold text-emerald-800 shadow-2xs">
                              In Stock
                            </span>
                          )}
                        </div>

                        {/* Quick View Button (Shows on Desktop Hover) */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setQuickViewProduct(item);
                          }}
                          className="hidden sm:flex absolute bottom-2.5 right-2.5 z-20 opacity-0 group-hover:opacity-100 transition-all duration-200 bg-white/95 hover:bg-[#FF6A00] text-[#171717] hover:text-white px-2.5 py-1 rounded-full border border-[#171717]/10 text-[10px] font-heading font-extrabold shadow-sm items-center gap-1 cursor-pointer backdrop-blur-xs active:scale-95"
                          title="Quick View"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Quick View</span>
                        </button>

                        {/* Clean Centered Image filling prominent area */}
                        <Link href={`/product/${item.id}`} className="w-full h-full flex items-center justify-center p-1 relative">
                          <Image
                            src={item.image || "/products/items/prt-001-arduino-uno-r3.jpg"}
                            alt={item.name}
                            width={240}
                            height={240}
                            sizes="(max-width: 640px) 180px, (max-width: 1024px) 240px, 280px"
                            priority={idx < 4}
                            loading={idx < 4 ? undefined : "lazy"}
                            decoding="async"
                            className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300 ease-out"
                          />
                        </Link>
                      </div>

                      {/* Product Details Section */}
                      <div className="flex-1 flex flex-col pt-2 sm:pt-3">
                        {/* Manufacturer Brand */}
                        <span className="font-mono text-[9px] sm:text-[10.5px] font-bold text-[#737373] uppercase tracking-wider truncate block">
                          Partsly
                        </span>

                        {/* Clear Product Name with Decoded Entities & Uniform Height */}
                        <Link href={`/product/${item.id}`} className="mt-0.5 sm:mt-1 block">
                          <h2 className="font-heading font-extrabold text-[12px] sm:text-[14px] text-[#171717] group-hover:text-[#FF6A00] transition-colors leading-snug line-clamp-2 h-[2.1rem] sm:h-[2.4rem]">
                            {decodeHtmlEntities(item.name)}
                          </h2>
                        </Link>

                        {/* Specifications with Strict 1-Line Limit */}
                        <div className="mt-1 flex items-center gap-1 overflow-hidden h-4 sm:h-5">
                          {operatingVoltage && (
                            <span className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded bg-[#FFF0E4] border border-[#FF6A00]/25 text-[8.5px] sm:text-[9px] font-heading font-extrabold text-[#FF6A00] shrink-0">
                              <Zap className="w-2.5 h-2.5" /> {operatingVoltage}
                            </span>
                          )}
                          <span className="text-[9.5px] sm:text-[11px] text-[#525252] font-medium font-sans truncate" title={item.specs || item.description}>
                            {formatShortSpec(decodeHtmlEntities(item.specs || item.description))}
                          </span>
                        </div>

                        {/* Pricing Row: Strikethrough + Discount + Main Price */}
                        <div className="mt-auto pt-2 sm:pt-2.5">
                          <div className="flex items-center gap-1.5 h-3.5 sm:h-4">
                            {item.originalPrice && item.originalPrice > item.price ? (
                              <>
                                <span className="text-[10px] sm:text-[11px] text-[#71717A] line-through font-mono">
                                  ₹{item.originalPrice.toLocaleString("en-IN")}
                                </span>
                                {discount && (
                                  <span className="text-[8.5px] sm:text-[9.5px] font-heading font-extrabold text-white bg-emerald-700 px-1.5 py-0.2 rounded-full">
                                    {discount}%
                                  </span>
                                )}
                              </>
                            ) : null}
                          </div>

                          <div className="flex items-baseline justify-between mt-0.5">
                            <div className="flex items-baseline gap-1">
                              <span className="price-scannable font-heading text-sm sm:text-lg font-extrabold text-[#FF6A00] tracking-tight tabular-nums">
                                ₹{item.price.toLocaleString("en-IN")}
                              </span>
                              <span className="text-[9px] sm:text-[10px] text-[#737373] font-heading font-medium">/ unit</span>
                            </div>
                            {item.badge && (
                              <span className="text-[8.5px] sm:text-[9.5px] font-heading font-extrabold text-[#FF6A00] bg-[#FFF0E4] px-1.5 py-0.5 rounded-full border border-[#FF6A00]/25 hidden sm:inline">
                                {item.badge}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Add to Cart Button (Compact & Obscurity-Proof) */}
                      <div className="pt-2 sm:pt-2.5 mt-1.5 border-t border-[#171717]/6">
                        <button
                          onClick={() => handleAddToCart(item)}
                          className={`w-full h-8 sm:h-9.5 rounded-full font-heading text-[11px] sm:text-xs font-extrabold transition-all duration-200 flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer shadow-xs active:scale-95 ${
                            isJustAdded
                              ? "bg-emerald-600 text-white shadow-emerald-500/25"
                              : "bg-[#171717] hover:bg-[#FF6A00] text-white hover:shadow-[0_4px_16px_rgba(255,106,0,0.3)]"
                          }`}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Added!</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-3.5 h-3.5" />
                              <span>Add to cart</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Elevated List View Matching Reference */
              <div className="flex flex-col gap-3.5">
                {filtered.map((item, idx) => {
                  const isJustAdded = addedCardId === item.id;
                  const discount = item.originalPrice
                    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                    : null;

                  return (
                    <div
                      key={item.id}
                      className="product-card-lift group bg-white rounded-[26px] p-4 sm:p-5 border border-[#171717]/6 hover:border-[#FF6A00]/30 transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_16px_36px_rgba(255,106,0,0.1)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
                    >
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        <Link
                          href={`/product/${item.id}`}
                          className="w-24 h-24 sm:w-28 sm:h-28 rounded-[20px] bg-[#FAF8F5] group-hover:bg-[#FFF4EB] p-3 flex-shrink-0 flex items-center justify-center overflow-hidden border border-[#171717]/6 transition-colors relative"
                        >
                          <Image
                            src={item.image || "/products/items/prt-001-arduino-uno-r3.jpg"}
                            alt={item.name}
                            width={112}
                            height={112}
                            sizes="112px"
                            priority={idx < 2}
                            loading={idx < 2 ? undefined : "lazy"}
                            decoding="async"
                            className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform"
                          />
                        </Link>
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-heading font-extrabold text-[#737373] uppercase tracking-wider">
                              Partsly
                            </span>
                            {item.reviewCount && item.reviewCount > 0 ? (
                              <>
                                <span className="text-amber-500 text-xs">★</span>
                                <span className="text-[11px] font-extrabold text-[#171717] font-heading">
                                  {item.rating}
                                </span>
                              </>
                            ) : (
                              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.2 rounded-full border border-emerald-200/60">
                                In Stock
                              </span>
                            )}
                          </div>
                          <Link href={`/product/${item.id}`}>
                            <h2 className="font-heading text-base font-extrabold text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                              {decodeHtmlEntities(item.name)}
                            </h2>
                          </Link>
                          <p className="text-xs text-[#737373] font-sans line-clamp-1">{decodeHtmlEntities(item.specs || item.description)}</p>
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[10px] font-heading font-extrabold text-emerald-800 border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span>In Stock &bull; Free Express Delivery Available</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-[#171717]/6">
                        <div className="text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {item.originalPrice && (
                              <span className="text-xs text-[#94A3B8] line-through font-mono">
                                ₹{item.originalPrice.toLocaleString("en-IN")}
                              </span>
                            )}
                            {discount && (
                              <span className="text-[10px] font-heading font-extrabold text-white bg-emerald-700 px-1.5 py-0.5 rounded-full">
                                {discount}% OFF
                              </span>
                            )}
                          </div>
                          <div className="font-heading font-extrabold text-2xl text-[#FF6A00] price-scannable">
                            ₹{item.price.toLocaleString("en-IN")}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleAddToCart(item)}
                            className={`h-11 px-5 rounded-full font-heading text-xs font-extrabold transition-all active:scale-95 shadow-xs flex items-center gap-1.5 cursor-pointer ${
                              isJustAdded
                                ? "bg-emerald-600 text-white"
                                : "bg-[#171717] hover:bg-[#FF6A00] text-white btn-electric-sweep"
                            }`}
                          >
                            {isJustAdded ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <ShoppingCart className="w-4 h-4" />
                            )}
                            <span>{isJustAdded ? "Added!" : "Add to cart"}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!isWishlistOnly && page < totalPages && filtered.length < totalCount && (
              <div className="mt-8 flex flex-col items-center gap-2">
                <p className="text-xs text-neutral-500 font-sans">
                  Showing {filtered.length} of {totalCount} components
                </p>
                <button
                  type="button"
                  disabled={isLoadingMore}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="px-6 py-3 rounded-full bg-[#171717] hover:bg-[#FF6A00] disabled:opacity-60 text-white font-heading text-xs font-bold transition-colors cursor-pointer"
                >
                  {isLoadingMore
                    ? "Loading next components..."
                    : `Load More Components (${Math.min(48, totalCount - filtered.length)} more)`}
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF7F2]/40 flex items-center justify-center p-12">
          <HardwareLoader
            size="md"
            label="Loading hardware catalog..."
            sublabel="Querying components, microcontrollers & IC inventory"
          />
        </div>
      }
    >
      <CatalogContent />
    </Suspense>
  );
}
