"use client";

import React, { useState, useEffect } from "react";
import { X, Check, SlidersHorizontal, Sparkles } from "lucide-react";
import { ComponentItem, filterProducts } from "@/data/componentsCatalog";

export interface MobileCatalogFilterValues {
  category: string;
  minPrice: number;
  maxPrice: number;
  inStockOnly: boolean;
  selectedBrands: string[];
  minRating: number;
  sortBy: string;
}

interface MobileCatalogFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  appliedFilters: MobileCatalogFilterValues;
  onApply: (newFilters: MobileCatalogFilterValues) => void;
  allProducts: ComponentItem[];
  searchQuery?: string;
  categoriesList: string[];
  brandsList: string[];
}

const SORT_OPTIONS = [
  { value: "popular", label: "Featured / Popular" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
];

const PRICE_BRACKETS = [
  { label: "All Prices", min: 0, max: 30000 },
  { label: "Under ₹200", min: 0, max: 200 },
  { label: "₹200 - ₹500", min: 200, max: 500 },
  { label: "₹500 - ₹2k", min: 500, max: 2000 },
  { label: "₹2k - ₹10k", min: 2000, max: 10000 },
  { label: "High-End & AI", min: 10000, max: 30000 },
];

export const MobileCatalogFilterDrawer: React.FC<MobileCatalogFilterDrawerProps> = ({
  isOpen,
  onClose,
  appliedFilters,
  onApply,
  allProducts,
  searchQuery = "",
  categoriesList,
  brandsList,
}) => {
  const [draft, setDraft] = useState<MobileCatalogFilterValues>(appliedFilters);

  // Sync draft with applied filters whenever drawer opens or appliedFilters changes
  useEffect(() => {
    if (isOpen) {
      setDraft(appliedFilters);
    }
  }, [isOpen, appliedFilters]);

  // Lock body scroll while open and handle Escape key
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Real-time preview calculation using existing filterProducts logic
  let previewFiltered = filterProducts(
    allProducts,
    searchQuery,
    draft.category,
    draft.minPrice,
    draft.maxPrice,
    draft.inStockOnly,
    draft.minRating,
    draft.sortBy
  );

  if (draft.selectedBrands.length > 0) {
    previewFiltered = previewFiltered.filter((p) =>
      draft.selectedBrands.includes(p.manufacturer)
    );
  }

  const previewCount = previewFiltered.length;

  // Count active draft filters
  const draftActiveCount =
    (draft.category !== "All Categories" ? 1 : 0) +
    (draft.inStockOnly ? 1 : 0) +
    (draft.minPrice > 0 || draft.maxPrice < 30000 ? 1 : 0) +
    draft.selectedBrands.length +
    (draft.minRating > 0 ? 1 : 0) +
    (draft.sortBy !== "popular" ? 1 : 0);

  const toggleBrand = (brand: string) => {
    setDraft((prev) => ({
      ...prev,
      selectedBrands: prev.selectedBrands.includes(brand)
        ? prev.selectedBrands.filter((b) => b !== brand)
        : [...prev.selectedBrands, brand],
    }));
  };

  const handleClearAll = () => {
    setDraft({
      category: "All Categories",
      minPrice: 0,
      maxPrice: 30000,
      inStockOnly: false,
      selectedBrands: [],
      minRating: 0,
      sortBy: "popular",
    });
  };

  const handleApply = () => {
    onApply(draft);
    onClose();
  };

  return (
    <div
      data-testid="mobile-filter-drawer-backdrop"
      aria-modal="true"
      role="dialog"
      aria-label="Mobile Catalog Filters"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 select-none animate-in fade-in duration-200"
    >
      {/* Sliding Bottom Sheet / Drawer Panel */}
      <div
        data-testid="mobile-filter-drawer-panel"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] bg-white flex flex-col max-h-[88vh] shadow-[0_-12px_48px_rgba(0,0,0,0.22)] border border-[#FF6A00]/25 animate-in slide-in-from-bottom duration-300 ease-out overflow-hidden"
      >
        {/* Visual Swipe Handle on Mobile */}
        <div className="w-12 h-1.5 rounded-full bg-[#E5E7EB] mx-auto mt-2.5 mb-1 sm:hidden flex-shrink-0" />

        {/* ================================================================= */}
        {/* HEADER                                                            */}
        {/* ================================================================= */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#171717]/8 bg-white/98 backdrop-blur-md flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center shadow-2xs">
              <SlidersHorizontal className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-extrabold text-base text-[#171717]">
                  Refine Catalog
                </h3>
                {draftActiveCount > 0 && (
                  <span
                    data-testid="draft-active-badge"
                    className="px-2 py-0.5 rounded-full bg-[#FFF0E4] text-[#FF6A00] text-[10px] font-heading font-extrabold border border-[#FF6A00]/25"
                  >
                    {draftActiveCount} active
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#737373]">
                {allProducts.length} verified electronic components
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            data-testid="close-filter-drawer-btn"
            aria-label="Close filters"
            className="w-8 h-8 rounded-full bg-[#171717]/5 hover:bg-[#FFF0E4] hover:text-[#FF6A00] text-[#737373] flex items-center justify-center transition-colors cursor-pointer active:scale-90"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* ================================================================= */}
        {/* SCROLLABLE FILTER SECTIONS                                        */}
        {/* ================================================================= */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* 1. SORTING */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#737373]">
                Sort Components
              </span>
              <span className="text-[11px] text-[#FF6A00] font-heading font-bold">
                {SORT_OPTIONS.find((s) => s.value === draft.sortBy)?.label}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {SORT_OPTIONS.map((opt) => {
                const isSelected = draft.sortBy === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, sortBy: opt.value }))}
                    data-testid={`sort-option-${opt.value}`}
                    className={`py-2 px-2.5 rounded-xl text-xs font-heading font-bold transition-all flex items-center justify-between cursor-pointer active:scale-[0.98] ${
                      isSelected
                        ? "bg-[#FFF0E4] text-[#FF6A00] border border-[#FF6A00]/40 shadow-2xs font-extrabold"
                        : "bg-[#FAF8F5] text-[#525252] hover:bg-[#F2ECE4] border border-[#171717]/6"
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#FF6A00] flex-shrink-0 ml-1" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. CATEGORY / DEPARTMENT */}
          <div className="space-y-2 pt-3 border-t border-[#171717]/8">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#737373]">
                Hardware Department
              </span>
              {draft.category !== "All Categories" && (
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, category: "All Categories" }))}
                  className="text-[10px] font-heading font-bold text-[#FF6A00] hover:underline"
                >
                  Reset Category
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categoriesList.map((cat) => {
                const isSelected = draft.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, category: cat }))}
                    data-testid={`category-pill-${cat.replace(/\s+/g, "-").toLowerCase()}`}
                    className={`py-1.5 px-3 rounded-xl text-xs font-heading transition-all cursor-pointer flex items-center gap-1.5 active:scale-[0.98] ${
                      isSelected
                        ? "bg-[#FF6A00] text-white font-extrabold shadow-xs"
                        : "bg-[#FAF8F5] text-[#525252] hover:bg-[#FFF0E4]/60 hover:text-[#171717] border border-[#171717]/8"
                    }`}
                  >
                    <span>{cat}</span>
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. IN-STOCK / READY AVAILABILITY TOGGLE */}
          <div className="pt-3 border-t border-[#171717]/8">
            <div
              onClick={() => setDraft((prev) => ({ ...prev, inStockOnly: !prev.inStockOnly }))}
              data-testid="mobile-instock-toggle"
              className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-[#FFFBF8] to-[#FFF4EC] border border-[#FF6A00]/25 cursor-pointer active:scale-[0.99] transition-all"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-heading font-extrabold text-[#171717]">
                    In-Stock Only
                  </h4>
                  <p className="text-[10px] text-[#737373]">
                    Ready for immediate Hyderabad express dispatch
                  </p>
                </div>
              </div>

              {/* Custom Switch Pill */}
              <div
                className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                  draft.inStockOnly ? "bg-[#FF6A00]" : "bg-[#CBD5E1]"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    draft.inStockOnly ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </div>
            </div>
          </div>

          {/* 4. PRICE RANGE & QUICK BRACKETS */}
          <div className="space-y-3 pt-3 border-t border-[#171717]/8">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#737373]">
                Price Ceiling
              </span>
              <span className="text-xs font-mono font-extrabold text-[#FF6A00] bg-[#FFF0E4] px-2.5 py-0.5 rounded-lg border border-[#FF6A00]/25">
                {draft.minPrice > 0 ? `₹${draft.minPrice.toLocaleString("en-IN")} - ` : "Up to "}
                ₹{draft.maxPrice.toLocaleString("en-IN")}
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="30000"
              step="250"
              value={draft.maxPrice}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, maxPrice: Number(e.target.value) }))
              }
              data-testid="price-slider"
              className="w-full accent-[#FF6A00] cursor-pointer"
            />

            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {PRICE_BRACKETS.map((bracket) => {
                const isSelected =
                  draft.minPrice === bracket.min && draft.maxPrice === bracket.max;
                return (
                  <button
                    key={bracket.label}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        minPrice: bracket.min,
                        maxPrice: bracket.max,
                      }))
                    }
                    data-testid={`bracket-${bracket.label.replace(/\s+/g, "-").toLowerCase()}`}
                    className={`text-[10px] font-heading font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer active:scale-95 ${
                      isSelected
                        ? "bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white border-transparent shadow-xs font-bold"
                        : "bg-[#FAF8F5] border-[#171717]/8 text-[#525252] hover:bg-[#FFF0E4]/60"
                    }`}
                  >
                    {bracket.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. MANUFACTURER / BRAND */}
          <div className="space-y-2 pt-3 border-t border-[#171717]/8">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#737373]">
                Manufacturer / Brand
              </span>
              {draft.selectedBrands.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, selectedBrands: [] }))}
                  className="text-[10px] font-heading font-bold text-[#FF6A00] hover:underline"
                >
                  Clear ({draft.selectedBrands.length})
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
              {brandsList.map((brand) => {
                const isChecked = draft.selectedBrands.includes(brand);
                const count = allProducts.filter((p) => p.manufacturer === brand).length;
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => toggleBrand(brand)}
                    data-testid={`brand-checkbox-${brand.replace(/\s+/g, "-").toLowerCase()}`}
                    className={`flex items-center justify-between p-2 rounded-xl text-left border transition-all cursor-pointer active:scale-[0.98] ${
                      isChecked
                        ? "bg-[#FFF0E4] border-[#FF6A00]/40 text-[#171717]"
                        : "bg-[#FAF8F5] border-[#171717]/6 text-[#525252] hover:bg-[#F2ECE4]"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-4 h-4 rounded-md border flex items-center justify-center flex-shrink-0 transition-colors ${
                          isChecked
                            ? "bg-[#FF6A00] border-[#FF6A00] text-white shadow-2xs"
                            : "bg-white border-[#171717]/20"
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="text-xs font-heading font-bold truncate">
                        {brand}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-[#94A3B8] ml-1 flex-shrink-0">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. MINIMUM CUSTOMER RATING */}
          <div className="space-y-2 pt-3 border-t border-[#171717]/8">
            <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#737373]">
              Minimum Customer Rating
            </span>
            <div className="flex gap-2 text-xs font-heading">
              {[4, 3].map((stars) => {
                const isSelected = draft.minRating === stars;
                return (
                  <button
                    key={stars}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        minRating: prev.minRating === stars ? 0 : stars,
                      }))
                    }
                    data-testid={`rating-${stars}-stars`}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border transition-all cursor-pointer active:scale-95 ${
                      isSelected
                        ? "bg-[#FFF0E4] text-[#FF6A00] font-extrabold border-[#FF6A00]/40 shadow-2xs"
                        : "bg-[#FAF8F5] text-[#525252] border-[#171717]/8"
                    }`}
                  >
                    <span className="text-amber-500 font-bold">
                      {"★".repeat(stars)}
                    </span>
                    <span>&amp; Up</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* BOTTOM STICKY ACTION BAR                                          */}
        {/* ================================================================= */}
        <div className="flex items-center gap-3 p-4 border-t border-[#171717]/8 bg-white/98 backdrop-blur-md pb-[max(1rem,env(safe-area-inset-bottom))] flex-shrink-0">
          <button
            type="button"
            onClick={handleClearAll}
            data-testid="mobile-filters-clear-all"
            className="flex-1 py-3 px-3 rounded-xl bg-[#FAF8F5] hover:bg-[#FFF0E4] hover:text-[#FF6A00] text-[#525252] font-heading font-bold text-xs transition-colors border border-[#171717]/10 active:scale-95 cursor-pointer text-center"
          >
            Clear All
          </button>

          <button
            type="button"
            onClick={handleApply}
            data-testid="mobile-filters-apply"
            className="flex-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white font-heading font-extrabold text-xs transition-all shadow-[0_4px_16px_rgba(255,106,0,0.35)] active:scale-95 cursor-pointer text-center"
          >
            Apply Filters ({previewCount} Parts)
          </button>
        </div>
      </div>
    </div>
  );
};
