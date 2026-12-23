"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import type { ComponentItem } from "@/lib/catalogTypes";
import { useCart } from "@/context/CartContext";
import { MobileCatalogFilterDrawer } from "@/components/catalog/MobileCatalogFilterDrawer";
import { ProductCard } from "@/components/product/ProductCard";
import { QuickViewModal } from "@/components/QuickViewModal";
import HardwareLoader from "@/components/ui/HardwareLoader";
import { decodeHtmlEntities } from "@/lib/sanitize";
import { AddToCartToast } from "@/components/ui/AddToCartToast";
import { POPULAR_HARDWARE_SEARCHES } from "@/lib/seoKeywords";
import { PageFaqSection } from "@/components/seo/PageFaqSection";
import { CATALOG_FAQS } from "@/lib/faqSchema";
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
  "Partsly",
  "Core Raspberry Pi",
  "Raspberry Pi",
  "Arduino",
  "Waveshare",
  "7Semi",
  "SmartElex",
  "DF Robot",
  "Seeed Studio",
  "Elecrow",
  "Cytron",
  "M5 Stack",
  "ACEBOTT",
  "eSun",
  "Radiolink",
  "Soldron",
  "Mornsun",
  "Witty Fox",
];

const POPULAR_IDEAS = [
  "ESP32",
  "Raspberry Pi",
  "Arduino",
  "Sensors",
  "LiPo Battery",
  "OLED Display",
];

const MAX_CATALOG_PRICE = 1000000;

const SORT_OPTIONS = [
  { value: "popular", label: "Featured / Most Popular" },
  { value: "newest", label: "Newest Arrivals" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Highest Customer Rating" },
];

const CATALOG_STATE_PREFIX = "partsly:catalog-state:";
const CATALOG_STATE_TTL_MS = 30 * 60 * 1000;

interface CatalogSnapshot {
  scrollY: number;
  page: number;
  productsList: ComponentItem[];
  totalCount: number;
  totalPages: number;
  brandCounts: Record<string, number>;
  selectedBrands: string[];
  minPrice: number;
  maxPrice: number;
  inStockOnly: boolean;
  minRating: number;
  sortBy: string;
  viewMode: "grid" | "list";
  restoreOnReturn: boolean;
  savedAt: number;
}

function getCatalogStorageKey(searchParamsString: string): string {
  return `${CATALOG_STATE_PREFIX}${searchParamsString || "__all__"}`;
}

function readCatalogSnapshot(storageKey: string): CatalogSnapshot | null {
  try {
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CatalogSnapshot;
    if (!parsed || typeof parsed.savedAt !== "number") return null;
    if (Date.now() - parsed.savedAt > CATALOG_STATE_TTL_MS) {
      window.sessionStorage.removeItem(storageKey);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCatalogSnapshot(storageKey: string, snapshot: CatalogSnapshot): void {
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(snapshot));
  } catch {
    // Fallback without cached productsList if sessionStorage quota is tight
    try {
      window.sessionStorage.setItem(
        storageKey,
        JSON.stringify({ ...snapshot, productsList: [] })
      );
    } catch {
      // ignore storage failures
    }
  }
}

function CatalogContent() {
  const searchParams = useSearchParams();
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();
  const [productsList, setProductsList] = useState<ComponentItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [brandCounts, setBrandCounts] = useState<Record<string, number>>({});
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
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() => {
    const b = searchParams.get("brand");
    return b ? b.split(",").map((v) => v.trim()).filter(Boolean) : [];
  });
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(MAX_CATALOG_PRICE);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("popular");
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastProduct, setToastProduct] = useState<ComponentItem | null>(null);
  const [addedCardId, setAddedCardId] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<ComponentItem | null>(null);

  const searchParamsKey = searchParams.toString();
  const storageKey = getCatalogStorageKey(searchParamsKey);
  const wishlistKey = isWishlistOnly ? wishlist.join(",") : "";

  const skipNextPageResetRef = useRef(false);
  const isWaitingForRestoreFlushRef = useRef(false);
  const restoredSignatureRef = useRef<string | null>(null);
  const hasRestoredForKeyRef = useRef<string | null>(null);
  const pendingScrollYRef = useRef<number | null>(null);

  const currentFilterSignature = JSON.stringify({
    page,
    searchQuery,
    selectedCategory,
    selectedBrands,
    minPrice,
    maxPrice,
    inStockOnly,
    minRating,
    sortBy,
    isWishlistOnly,
    wishlistKey,
  });
  const catalogStateRef = useRef<{
    storageKey: string;
    page: number;
    productsList: ComponentItem[];
    totalCount: number;
    totalPages: number;
    brandCounts: Record<string, number>;
    selectedBrands: string[];
    minPrice: number;
    maxPrice: number;
    inStockOnly: boolean;
    minRating: number;
    sortBy: string;
    viewMode: "grid" | "list";
  }>({
    storageKey,
    page: 1,
    productsList: [],
    totalCount: 0,
    totalPages: 1,
    brandCounts: {},
    selectedBrands: [],
    minPrice: 0,
    maxPrice: MAX_CATALOG_PRICE,
    inStockOnly: false,
    minRating: 0,
    sortBy: "popular",
    viewMode: "grid",
  });

  // Keep latest catalog snapshot data in a ref for capture-phase navigation saving
  useEffect(() => {
    catalogStateRef.current = {
      storageKey,
      page,
      productsList,
      totalCount,
      totalPages,
      brandCounts,
      selectedBrands,
      minPrice,
      maxPrice,
      inStockOnly,
      minRating,
      sortBy,
      viewMode,
    };
  }, [
    storageKey,
    page,
    productsList,
    totalCount,
    totalPages,
    brandCounts,
    selectedBrands,
    minPrice,
    maxPrice,
    inStockOnly,
    minRating,
    sortBy,
    viewMode,
  ]);

  // Restore saved catalog state & exact scroll position when returning from a product page
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (hasRestoredForKeyRef.current === storageKey) return;
    hasRestoredForKeyRef.current = storageKey;

    const saved = readCatalogSnapshot(storageKey);
    if (!saved || !saved.restoreOnReturn) return;

    // Clear flag so intentional fresh reloads start cleanly at the top
    writeCatalogSnapshot(storageKey, { ...saved, restoreOnReturn: false });

    skipNextPageResetRef.current = true;
    setSelectedBrands(Array.isArray(saved.selectedBrands) ? saved.selectedBrands : []);
    setMinPrice(typeof saved.minPrice === "number" ? saved.minPrice : 0);
    setMaxPrice(typeof saved.maxPrice === "number" ? saved.maxPrice : MAX_CATALOG_PRICE);
    setInStockOnly(Boolean(saved.inStockOnly));
    setMinRating(typeof saved.minRating === "number" ? saved.minRating : 0);
    setSortBy(saved.sortBy || "popular");
    setViewMode(saved.viewMode === "list" ? "list" : "grid");
    setPage(saved.page > 0 ? saved.page : 1);

    if (Array.isArray(saved.productsList) && saved.productsList.length > 0) {
      const restoredPage = saved.page > 0 ? saved.page : 1;
      const restoredBrands = Array.isArray(saved.selectedBrands) ? saved.selectedBrands : [];
      const restoredMinPrice = typeof saved.minPrice === "number" ? saved.minPrice : 0;
      const restoredMaxPrice = typeof saved.maxPrice === "number" ? saved.maxPrice : MAX_CATALOG_PRICE;
      const restoredInStock = Boolean(saved.inStockOnly);
      const restoredMinRating = typeof saved.minRating === "number" ? saved.minRating : 0;
      const restoredSort = saved.sortBy || "popular";

      restoredSignatureRef.current = JSON.stringify({
        page: restoredPage,
        searchQuery,
        selectedCategory,
        selectedBrands: restoredBrands,
        minPrice: restoredMinPrice,
        maxPrice: restoredMaxPrice,
        inStockOnly: restoredInStock,
        minRating: restoredMinRating,
        sortBy: restoredSort,
        isWishlistOnly,
        wishlistKey,
      });
      isWaitingForRestoreFlushRef.current = true;

      setProductsList(saved.productsList);
      setTotalCount(saved.totalCount ?? saved.productsList.length);
      setTotalPages(saved.totalPages ?? 1);
      if (saved.brandCounts && typeof saved.brandCounts === "object") {
        setBrandCounts(saved.brandCounts);
      }
      setIsLoading(false);
    }

    pendingScrollYRef.current = typeof saved.scrollY === "number" ? saved.scrollY : 0;
  }, [storageKey]);

  // Execute exact scroll restoration once restored/fetched items are rendered
  useEffect(() => {
    if (isLoading || pendingScrollYRef.current === null) return;
    const targetY = pendingScrollYRef.current;
    pendingScrollYRef.current = null;

    const raf1 = window.requestAnimationFrame(() => {
      window.scrollTo({ top: targetY, behavior: "instant" as ScrollBehavior });
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: "instant" as ScrollBehavior });
      });
    });

    return () => window.cancelAnimationFrame(raf1);
  }, [isLoading, productsList.length]);

  // Save catalog scroll position & loaded items before navigating into a product detail view
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleProductLinkClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      if (!href.startsWith("/product/") && !href.startsWith("/datasheets/")) return;

      const s = catalogStateRef.current;
      writeCatalogSnapshot(s.storageKey, {
        scrollY: window.scrollY,
        page: s.page,
        productsList: s.productsList,
        totalCount: s.totalCount,
        totalPages: s.totalPages,
        brandCounts: s.brandCounts,
        selectedBrands: s.selectedBrands,
        minPrice: s.minPrice,
        maxPrice: s.maxPrice,
        inStockOnly: s.inStockOnly,
        minRating: s.minRating,
        sortBy: s.sortBy,
        viewMode: s.viewMode,
        restoreOnReturn: true,
        savedAt: Date.now(),
      });
    };

    document.addEventListener("click", handleProductLinkClick, true);
    return () => document.removeEventListener("click", handleProductLinkClick, true);
  }, []);

  useEffect(() => {
    if (skipNextPageResetRef.current) {
      skipNextPageResetRef.current = false;
      return;
    }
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
    const brandParam = searchParams.get("brand");
    setSelectedBrands(
      brandParam ? brandParam.split(",").map((v) => v.trim()).filter(Boolean) : []
    );
    setPage(1);
  }, [searchParams]);

  // Fetch server-filtered, SQL-sorted, paginated products from D1 via /api/products
  useEffect(() => {
    if (restoredSignatureRef.current !== null) {
      if (restoredSignatureRef.current === currentFilterSignature) {
        isWaitingForRestoreFlushRef.current = false;
        return;
      }
      if (isWaitingForRestoreFlushRef.current) {
        return;
      }
      // User changed a filter/search/sort or clicked Load More: clear restored snapshot guard
      restoredSignatureRef.current = null;
    }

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
      if (maxPrice < MAX_CATALOG_PRICE) {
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
          if (data.brandCounts && typeof data.brandCounts === "object") {
            setBrandCounts(data.brandCounts);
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
  }, [page, searchQuery, selectedCategory, selectedBrands, minPrice, maxPrice, inStockOnly, minRating, sortBy, isWishlistOnly, wishlistKey, currentFilterSignature]);

  const syncCatalogUrlParams = (updates: {
    category?: string | null;
    query?: string | null;
    brand?: string[] | null;
    clearSearch?: boolean;
  }) => {
    try {
      const url = new URL(window.location.href);
      if (updates.category !== undefined) {
        if (updates.category && updates.category !== "All Categories") {
          url.searchParams.set("category", updates.category);
        } else {
          url.searchParams.delete("category");
        }
      }
      if (updates.brand !== undefined) {
        if (updates.brand && updates.brand.length > 0) {
          url.searchParams.set("brand", updates.brand.join(","));
        } else {
          url.searchParams.delete("brand");
        }
      }
      if (updates.clearSearch) {
        url.searchParams.delete("search");
        url.searchParams.delete("q");
        url.searchParams.delete("query");
      } else if (updates.query !== undefined) {
        url.searchParams.delete("search");
        url.searchParams.delete("query");
        if (updates.query && updates.query.trim()) {
          url.searchParams.set("q", updates.query.trim());
        } else {
          url.searchParams.delete("q");
        }
      }
      window.history.replaceState({}, "", url.toString());
      window.dispatchEvent(new Event("partsly:urlchange"));
    } catch {
      // ignore
    }
  };

  const handleSelectPopularIdea = (idea: string) => {
    const isSame = searchQuery.trim().toLowerCase() === idea.toLowerCase();
    const nextQ = isSame ? "" : idea;
    setPage(1);
    setSearchQuery(nextQ);
    syncCatalogUrlParams(nextQ ? { query: nextQ } : { clearSearch: true });
  };

  const handleSelectCategory = (cat: string) => {
    setPage(1);
    setSelectedCategory(cat);
    syncCatalogUrlParams({ category: cat });
  };

  const handleClearSearch = () => {
    setPage(1);
    setSearchQuery("");
    syncCatalogUrlParams({ clearSearch: true });
  };

  const handleResetAllFilters = () => {
    setPage(1);
    setSelectedCategory("All Categories");
    setSearchQuery("");
    setSelectedBrands([]);
    setMinPrice(0);
    setMaxPrice(MAX_CATALOG_PRICE);
    setInStockOnly(false);
    setMinRating(0);
    syncCatalogUrlParams({ category: "All Categories", brand: [], clearSearch: true });
  };

  const toggleBrand = (brand: string) => {
    const next = selectedBrands.includes(brand)
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand];
    setPage(1);
    setSelectedBrands(next);
    syncCatalogUrlParams({ brand: next });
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
    (minPrice > 0 || maxPrice < MAX_CATALOG_PRICE ? 1 : 0) +
    selectedBrands.length +
    (minRating > 0 ? 1 : 0) +
    (sortBy !== "popular" ? 1 : 0);

  const hasFacetContext =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== "All Categories" ||
    inStockOnly ||
    minPrice > 0 ||
    maxPrice < MAX_CATALOG_PRICE ||
    minRating > 0;

  const brandFacetRows = (() => {
    const countMap = new Map<string, { label: string; count: number }>();
    for (const brand of BRANDS_LIST) {
      countMap.set(brand.toLowerCase(), { label: brand, count: 0 });
    }
    for (const [rawBrand, rawCount] of Object.entries(brandCounts)) {
      const label = rawBrand.trim();
      if (!label) continue;
      const key = label.toLowerCase();
      const existing = countMap.get(key);
      if (existing) {
        existing.count += Number(rawCount || 0);
      } else {
        countMap.set(key, { label, count: Number(rawCount || 0) });
      }
    }
    for (const checkedBrand of selectedBrands) {
      const key = checkedBrand.toLowerCase();
      if (!countMap.has(key)) {
        countMap.set(key, { label: checkedBrand, count: 0 });
      }
    }

    const sorted = Array.from(countMap.values()).sort((a, b) => {
      const aChecked = selectedBrands.some((s) => s.toLowerCase() === a.label.toLowerCase()) ? 1 : 0;
      const bChecked = selectedBrands.some((s) => s.toLowerCase() === b.label.toLowerCase()) ? 1 : 0;
      if (aChecked !== bChecked) return bChecked - aChecked;
      if (b.count !== a.count) return b.count - a.count;
      return a.label.localeCompare(b.label);
    });

    const filteredByContext =
      hasFacetContext && Object.keys(brandCounts).length > 0
        ? sorted.filter(
            (entry) =>
              entry.count > 0 ||
              selectedBrands.some((s) => s.toLowerCase() === entry.label.toLowerCase())
          )
        : sorted;

    return filteredByContext.length > 0 ? filteredByContext : sorted;
  })();

  const mergedBrandNames = brandFacetRows.map((row) => row.label);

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
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 text-xs font-heading text-[#525252]">
          <div className="flex items-center gap-2 min-w-0">
            <Link href="/" className="hover:text-[#FF6A00] transition-colors font-medium">Home</Link>
            <span className="text-[#94A3B8]">&gt;</span>
            <h1 className="text-xs sm:text-sm text-[#171717] font-extrabold truncate">
              {isWishlistOnly
                ? "My Wishlist"
                : selectedCategory === "All Categories"
                  ? "Electronic Components Catalog"
                  : selectedCategory}
            </h1>
            <span className="hidden sm:inline text-[#737373] font-normal">({totalCount} verified components)</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 w-full">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* ========================================================================= */}
          {/* LEFT SIDEBAR: CLEAN AMAZON-STYLE FACETED CATALOG FILTERS                  */}
          {/* ========================================================================= */}
          <aside
            data-testid="catalog-filter-sidebar"
            className="md:col-span-4 lg:col-span-3 hidden md:block sticky top-36 max-h-[calc(100vh-9.5rem)] overflow-y-auto overscroll-contain bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-2xs"
          >
            <div className="bg-white divide-y divide-neutral-200 text-xs font-sans">
              {/* Header */}
              <div className="flex items-center justify-between pb-3">
                <span className="font-heading font-extrabold text-sm text-[#171717]">
                  Refine Catalog
                </span>
                {(selectedCategory !== "All Categories" ||
                  selectedBrands.length > 0 ||
                  maxPrice < MAX_CATALOG_PRICE ||
                  minPrice > 0 ||
                  inStockOnly ||
                  minRating > 0 ||
                  searchQuery) && (
                  <button
                    type="button"
                    onClick={handleResetAllFilters}
                    className="text-xs font-semibold text-[#FF6A00] hover:underline cursor-pointer"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {/* 1. Popular Hardware Ideas (Quick Picks) */}
              <div className="py-4 space-y-2">
                <h2 className="text-[13px] font-bold text-[#171717]">
                  Popular Hardware Ideas
                </h2>
                <ul className="space-y-1.5">
                  {POPULAR_IDEAS.map((idea) => {
                    const isIdeaActive = searchQuery.trim().toLowerCase() === idea.toLowerCase();
                    return (
                      <li key={idea}>
                        <button
                          type="button"
                          onClick={() => handleSelectPopularIdea(idea)}
                          className={`text-left text-[13px] transition-colors cursor-pointer ${
                            isIdeaActive
                              ? "font-bold text-[#FF6A00]"
                              : "text-[#171717] hover:text-[#FF6A00]"
                          }`}
                        >
                          {idea}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* 2. Department / Categories */}
              <div className="py-4 space-y-2">
                <h2 className="text-[13px] font-bold text-[#171717]">
                  Department
                </h2>
                <ul className="space-y-1.5">
                  {CATEGORIES_LIST.map((cat) => {
                    const isSelected = selectedCategory.toLowerCase().trim() === cat.toLowerCase().trim();
                    return (
                      <li key={cat}>
                        <button
                          type="button"
                          onClick={() => handleSelectCategory(cat)}
                          className={`w-full text-left text-[13px] flex items-center justify-between transition-colors cursor-pointer ${
                            isSelected
                              ? "font-bold text-[#171717]"
                              : "text-neutral-700 hover:text-[#FF6A00]"
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            {isSelected && <span className="text-[#FF6A00] font-bold">›</span>}
                            <span>{cat}</span>
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* 3. Availability */}
              <div className="py-4 space-y-3">
                <div className="space-y-2">
                  <h2 className="text-[13px] font-bold text-[#171717]">
                    Availability &amp; Dispatch
                  </h2>
                  <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#171717] hover:text-[#FF6A00]">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => {
                        setPage(1);
                        setInStockOnly(e.target.checked);
                      }}
                      className="w-4 h-4 rounded border-neutral-300 accent-[#171717] cursor-pointer"
                    />
                    <span>In Stock Only (Express Dispatch)</span>
                  </label>
                </div>
              </div>

              {/* 4. Price */}
              <div className="py-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[13px] font-bold text-[#171717]">Price</h2>
                  <span className="text-[11px] font-mono text-neutral-600">
                    Up to ₹{maxPrice.toLocaleString("en-IN")}
                  </span>
                </div>
                <ul className="space-y-1.5 text-[13px]">
                  {[
                    { label: "Any Price", min: 0, max: MAX_CATALOG_PRICE },
                    { label: "Under ₹200", min: 0, max: 200 },
                    { label: "₹200 – ₹500", min: 200, max: 500 },
                    { label: "₹500 – ₹2,000", min: 500, max: 2000 },
                    { label: "₹2,000 – ₹10,000", min: 2000, max: 10000 },
                    { label: "₹10,000 – ₹1,00,000", min: 10000, max: 100000 },
                    { label: "Over ₹1,00,000", min: 100000, max: MAX_CATALOG_PRICE },
                  ].map((range) => {
                    const isRangeActive = minPrice === range.min && maxPrice === range.max;
                    return (
                      <li key={range.label}>
                        <button
                          type="button"
                          onClick={() => {
                            setPage(1);
                            setMinPrice(range.min);
                            setMaxPrice(range.max);
                          }}
                          className={`text-left transition-colors cursor-pointer ${
                            isRangeActive
                              ? "font-bold text-[#171717]"
                              : "text-neutral-700 hover:text-[#FF6A00]"
                          }`}
                        >
                          {range.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <input
                  type="range"
                  min="0"
                  max={MAX_CATALOG_PRICE}
                  step="1000"
                  value={maxPrice}
                  aria-label="Maximum price ceiling"
                  onChange={(e) => {
                    setPage(1);
                    setMaxPrice(Number(e.target.value));
                  }}
                  className="w-full accent-[#171717] cursor-pointer pt-1"
                />
              </div>

              {/* 5. Customer Reviews */}
              <div className="py-4 space-y-2">
                <h2 className="text-[13px] font-bold text-[#171717]">
                  Customer Reviews
                </h2>
                <div className="space-y-1.5">
                  {[4, 3].map((stars) => {
                    const isRatingActive = minRating === stars;
                    return (
                      <button
                        key={stars}
                        type="button"
                        onClick={() => setMinRating(isRatingActive ? 0 : stars)}
                        className={`flex items-center gap-1.5 w-full text-left py-0.5 transition-colors cursor-pointer ${
                          isRatingActive ? "font-bold text-[#171717]" : "text-neutral-700 hover:text-[#FF6A00]"
                        }`}
                      >
                        <span className="text-[#FF9900] text-sm tracking-tight leading-none">
                          {"★".repeat(stars)}{"☆".repeat(5 - stars)}
                        </span>
                        <span className="text-xs">&amp; Up</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 6. Brands */}
              <div className="py-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-[13px] font-bold text-[#171717]">
                    Brands
                  </h2>
                  {selectedBrands.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedBrands([])}
                      className="text-[11px] font-semibold text-[#FF6A00] hover:underline cursor-pointer"
                    >
                      Clear ({selectedBrands.length})
                    </button>
                  )}
                </div>
                <div className="space-y-1.5">
                  {(showAllBrands ? brandFacetRows : brandFacetRows.slice(0, 8)).map(({ label: brand, count: brandCount }) => {
                    const isChecked = selectedBrands.some(
                      (b) => b.toLowerCase() === brand.toLowerCase()
                    );
                    return (
                      <label
                        key={brand}
                        className="flex items-center justify-between gap-2 cursor-pointer text-[13px] text-[#171717] hover:text-[#FF6A00]"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleBrand(brand)}
                            className="w-4 h-4 rounded border-neutral-300 accent-[#171717] cursor-pointer shrink-0"
                          />
                          <span className={`truncate ${isChecked ? "font-bold" : ""}`}>
                            {brand}
                          </span>
                        </span>
                        <span className="text-[11px] font-mono text-neutral-400 shrink-0">
                          {brandCount}
                        </span>
                      </label>
                    );
                  })}
                </div>
                {brandFacetRows.length > 8 && (
                  <button
                    type="button"
                    onClick={() => setShowAllBrands((prev) => !prev)}
                    className="text-xs font-semibold text-[#007185] hover:text-[#FF6A00] hover:underline pt-1 cursor-pointer"
                  >
                    {showAllBrands ? "See less" : `See more (${brandFacetRows.length - 8})`}
                  </button>
                )}
              </div>
            </div>
          </aside>

          {/* ========================================================================= */}
          {/* MAIN RESULTS AREA (ELEVATED PRODUCT GRID & TOOLBAR)                       */}
          {/* ========================================================================= */}
          <section aria-label="Component catalog results" className="md:col-span-8 lg:col-span-9 w-full">
            {/* Direct Catalog Search Input + Always-Visible Quick Filters */}
            <div className="mb-3 space-y-2.5">
              <div className="relative flex items-center">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPage(1);
                    setSearchQuery(val);
                    syncCatalogUrlParams(val.trim() ? { query: val } : { clearSearch: true });
                  }}
                  placeholder="Search parts, Arduino, ESP32, Raspberry Pi, sensors, HMI, SKU..."
                  aria-label="Filter catalog by keyword or SKU"
                  data-testid="catalog-inline-search"
                  className="w-full rounded-2xl border border-[#171717]/15 bg-[#F8F9FA] focus:bg-white focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 px-4 py-2.5 pr-20 text-xs sm:text-sm text-[#171717] placeholder:text-neutral-500 focus:outline-none transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-3 px-2.5 py-1 rounded-full bg-white border border-neutral-200 text-xs font-semibold text-neutral-600 hover:text-[#FF6A00] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                <button
                  type="button"
                  onClick={() => setShowMobileFilters(true)}
                  data-testid="mobile-filters-trigger"
                  className="md:hidden px-3.5 py-2 border border-[#FF6A00]/30 rounded-full text-xs font-heading font-extrabold flex items-center gap-1.5 bg-[#FFF0E4] hover:bg-[#FFE2CE] text-[#FF6A00] shadow-2xs active:scale-95 transition-all cursor-pointer flex-shrink-0"
                  title="Open all catalog filters & sorting"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>All Filters {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ""}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setSortBy((prev) => (prev === "newest" ? "popular" : "newest"));
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-heading font-bold border transition-all cursor-pointer flex-shrink-0 ${
                    sortBy === "newest"
                      ? "bg-[#171717] text-white border-[#171717]"
                      : "bg-white text-[#171717] border-[#171717]/15 hover:border-[#FF6A00]/50 hover:text-[#FF6A00]"
                  }`}
                >
                  Newest Arrivals
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setInStockOnly((prev) => !prev);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-heading font-bold border transition-all cursor-pointer flex-shrink-0 ${
                    inStockOnly
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white text-[#171717] border-[#171717]/15 hover:border-emerald-500/50 hover:text-emerald-700"
                  }`}
                >
                  In Stock Only
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPopularIdea("Raspberry Pi")}
                  className={`px-3 py-1.5 rounded-full text-xs font-heading font-bold border transition-all cursor-pointer flex-shrink-0 ${
                    searchQuery.trim().toLowerCase() === "raspberry pi"
                      ? "bg-[#FF6A00] text-white border-[#FF6A00]"
                      : "bg-white text-[#171717] border-[#171717]/15 hover:border-[#FF6A00]/50 hover:text-[#FF6A00]"
                  }`}
                >
                  Raspberry Pi
                </button>
                {["Development Boards", "Displays", "Sensors", "Motors"].map((cat) => {
                  const isCatActive = selectedCategory.toLowerCase() === cat.toLowerCase();
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleSelectCategory(isCatActive ? "All Categories" : cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-heading font-bold border transition-all cursor-pointer flex-shrink-0 ${
                        isCatActive
                          ? "bg-[#FF6A00] text-white border-[#FF6A00]"
                          : "bg-white text-[#171717] border-[#171717]/15 hover:border-[#FF6A00]/50 hover:text-[#FF6A00]"
                      }`}
                    >
                      {cat === "Motors" ? "Motors & Drones" : cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-4 border-b border-[#171717]/8">
              <div className="flex items-center gap-3">
                <div className="text-[11px] sm:text-xs font-heading text-[#525252] min-w-0 truncate">
                  Showing <strong className="text-[#171717] font-extrabold">{filtered.length}</strong> of{" "}
                  <strong className="text-[#171717] font-extrabold">{totalCount}</strong>
                  <span className="hidden xs:inline"> components</span>
                  {selectedCategory !== "All Categories" && (
                    <span className="text-[#737373] ml-1 hidden sm:inline">
                      in <strong className="text-[#171717]">{selectedCategory}</strong>
                    </span>
                  )}
                  {maxPrice < MAX_CATALOG_PRICE && (
                    <span className="text-[#737373] ml-1 hidden sm:inline">
                      &middot; price &le; ₹{maxPrice.toLocaleString("en-IN")}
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
              maxPrice < MAX_CATALOG_PRICE ||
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

                {(minPrice > 0 || maxPrice < MAX_CATALOG_PRICE) && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-[#171717] text-xs font-heading font-bold border border-[#171717]/10 shadow-2xs">
                    <span>₹{minPrice.toLocaleString("en-IN")} - ₹{maxPrice.toLocaleString("en-IN")}</span>
                    <button onClick={() => { setPage(1); setMinPrice(0); setMaxPrice(MAX_CATALOG_PRICE); }} className="hover:text-[#FF6A00] ml-0.5">&times;</button>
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
                setPage(1);
                handleSelectCategory(newFilters.category);
                setMinPrice(newFilters.minPrice);
                setMaxPrice(newFilters.maxPrice);
                setInStockOnly(newFilters.inStockOnly);
                setSelectedBrands(newFilters.selectedBrands);
                syncCatalogUrlParams({ brand: newFilters.selectedBrands });
                setMinRating(newFilters.minRating);
                setSortBy(newFilters.sortBy);
              }}
              allProducts={productsList}
              totalCatalogCount={totalCount}
              brandCounts={brandCounts}
              maxPriceCeiling={MAX_CATALOG_PRICE}
              searchQuery={searchQuery}
              categoriesList={CATEGORIES_LIST}
              brandsList={mergedBrandNames}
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
                <h3 className="font-heading text-lg font-extrabold text-[#171717]">
                  No components match your active filters
                </h3>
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
                {filtered.map((item, idx) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    isAdded={addedCardId === item.id}
                    onAddToCart={handleAddToCart}
                    isWishlisted={wishlist.includes(item.id)}
                    onToggleWishlist={toggleWishlist}
                    priorityImage={idx < 4}
                  />
                ))}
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
                              {item.manufacturer || "Partsly"}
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
            {/* Popular Non-Model Searches & Engineering Applications */}
            <div className="mt-10 pt-6 border-t border-[#171717]/8 space-y-3">
              <h2 className="font-heading text-sm font-extrabold text-[#171717]">
                Popular Hardware Searches &amp; Project Applications
              </h2>
              <div className="flex flex-wrap gap-2">
                {POPULAR_HARDWARE_SEARCHES.map((topic) => (
                  <Link
                    key={topic.label}
                    href={topic.href}
                    className="px-3 py-1.5 rounded-full bg-white hover:bg-[#FFF0E4] border border-[#171717]/10 hover:border-[#FF6A00]/40 text-xs font-sans font-semibold text-[#171717] hover:text-[#FF6A00] transition-colors"
                  >
                    {topic.label}
                  </Link>
                ))}
              </div>
            </div>

            <PageFaqSection
              title="Questions About Ordering Components From Our Catalog?"
              items={CATALOG_FAQS}
              className="mt-6 border-t border-[#171717]/8"
            />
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
        <div className="min-h-screen bg-white flex items-center justify-center p-12">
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
