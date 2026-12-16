"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Search, X, Check, ShoppingCart, ArrowRight, Sparkles, Cpu, Clock, History, Mic } from "lucide-react";
import type { ComponentItem } from "@/lib/catalogTypes";
import { useCart } from "@/context/CartContext";
import { useVoiceSearch } from "@/hooks/useVoiceSearch";

const TRENDING_SEARCHES = [
  "ESP32",
  "Raspberry Pi 4",
  "Arduino Uno",
  "BME280",
  "NEMA 17",
  "RP2040",
];

const QUICK_CATEGORIES = [
  { label: "Dev Boards", value: "Development Boards" },
  { label: "Sensors", value: "Sensors" },
  { label: "Microcontrollers", value: "Microcontrollers" },
  { label: "Motors", value: "Motors" },
  { label: "Power", value: "Power" },
];

interface SearchAutocompleteProps {
  initialCategory?: string;
  className?: string;
  onCloseMobile?: () => void;
  isMobileModal?: boolean;
}

export const SearchAutocomplete: React.FC<SearchAutocompleteProps> = ({
  initialCategory = "all",
  className = "",
  onCloseMobile,
  isMobileModal = false,
}) => {
  const router = useRouter();
  const { addToCart } = useCart();

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Voice Search Hook for quick speech queries
  const {
    isListening,
    errorMessage: voiceError,
    toggleListening,
  } = useVoiceSearch({
    onResult: (transcript) => {
      setQuery(transcript);
      saveRecentSearch(transcript);
      setSelectedIndex(-1);
      setIsOpen(true);
      inputRef.current?.focus();
    },
  });

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("partsly_recent_searches");
      if (stored) {
        setRecentSearches(JSON.parse(stored).slice(0, 5));
      }
    } catch (_) {}
  }, []);

  const saveRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    try {
      const updated = [trimmed, ...recentSearches.filter((t) => t.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6);
      setRecentSearches(updated);
      localStorage.setItem("partsly_recent_searches", JSON.stringify(updated));
    } catch (_) {}
  };

  const removeRecentSearch = (term: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const updated = recentSearches.filter((t) => t !== term);
      setRecentSearches(updated);
      localStorage.setItem("partsly_recent_searches", JSON.stringify(updated));
    } catch (_) {}
  };

  const [results, setResults] = useState<ComponentItem[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [isSearching, setIsSearching] = useState(false);

  // Query server-side catalog API so the 7.8MB catalog is not shipped in client JS
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setTotalMatches(0);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          query: trimmed,
          limit: "6",
        });
        if (selectedCategory && selectedCategory !== "all") {
          params.set("category", selectedCategory);
        }
        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Search request failed");
        const data = await res.json();
        setResults(Array.isArray(data.products) ? data.products : []);
        setTotalMatches(typeof data.totalCount === "number" ? data.totalCount : 0);
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          setResults([]);
          setTotalMatches(0);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, selectedCategory]);

  // Click outside listener
  useEffect(() => {
    if (isMobileModal) return; // Mobile modal handles its own close
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobileModal]);

  // Scroll active item into view during keyboard navigation
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const activeEl = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [selectedIndex]);

  // Execute catalog search
  const executeFullSearch = (searchTerm: string) => {
    const term = searchTerm.trim();
    if (!term) return;
    saveRecentSearch(term);
    setIsOpen(false);
    if (onCloseMobile) onCloseMobile();
    const catParam = selectedCategory === "all" ? "All Categories" : selectedCategory;
    router.push(`/catalog?q=${encodeURIComponent(term)}&category=${encodeURIComponent(catParam)}`);
  };

  // Navigate to product detail page
  const handleSelectProduct = (product: ComponentItem) => {
    saveRecentSearch(product.name);
    setIsOpen(false);
    if (onCloseMobile) onCloseMobile();
    router.push(`/product/${product.id}`);
  };

  // Quick Add to Cart with feedback
  const handleQuickAddToCart = (e: React.MouseEvent, product: ComponentItem) => {
    e.stopPropagation();
    e.preventDefault();

    addToCart(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice,
        specs: product.specs,
        image: product.image,
        quantity: 1,
      },
      false
    );

    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1800);
  };

  // Keyboard Navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // If not open, Enter submits search
    if (!isOpen) {
      if (e.key === "Enter") {
        e.preventDefault();
        executeFullSearch(query);
      }
      return;
    }

    const maxIndex = results.length > 0 ? results.length : -1; // index = results.length is "View all results"

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < maxIndex ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : maxIndex));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < results.length) {
        handleSelectProduct(results[selectedIndex]);
      } else if (selectedIndex === results.length && results.length > 0) {
        executeFullSearch(query);
      } else if (query.trim()) {
        executeFullSearch(query);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleClear = () => {
    setQuery("");
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  const hasQuery = query.trim().length > 0;

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Search Input Capsule */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          executeFullSearch(query);
        }}
        onClick={() => {
          if (!isOpen) setIsOpen(true);
        }}
        className={`liquid-glass-search rounded-full pl-2 pr-1.5 py-1.5 flex items-center gap-1.5 sm:gap-2 shadow-xs group transition-all duration-200 ${
          isOpen
            ? "ring-2 ring-[#FF6A00] border-[#FF6A00] shadow-[0_4px_24px_rgba(255,106,0,0.22)] bg-white"
            : "bg-white/95 hover:border-[#FF6A00]/40"
        }`}
      >
        {/* Category Pill Dropdown removed per UI simplification */}

        {/* Input Field */}
        <div className="relative flex-1 flex items-center min-w-0">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(-1);
              if (!isOpen) setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onClick={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search genuine parts, ESP32, Raspberry Pi, sensors, SKUs..."
            className="w-full bg-transparent px-1.5 sm:px-2 py-1 text-xs sm:text-sm text-[#171717] placeholder:text-[#94A3B8] focus:outline-none font-sans font-medium min-w-0"
            autoComplete="off"
            spellCheck="false"
            aria-label="Search components"
          />

          {/* Clear Button */}
          {hasQuery && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search query"
              className="w-5 h-5 rounded-full text-[#94A3B8] hover:text-[#171717] hover:bg-[#F1F5F9] flex items-center justify-center transition-colors mr-1 cursor-pointer"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Keyboard shortcut hint (hidden when input is active or on smaller screens) */}
        {!hasQuery && (
          <div className="hidden lg:flex items-center gap-0.5 bg-white border border-[#171717]/10 px-2 py-0.5 rounded-full text-[10px] font-mono text-[#737373] select-none shadow-2xs flex-shrink-0">
            <span>⌘</span>
            <span>K</span>
          </div>
        )}

        {/* Voice Search (Mic) Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleListening();
          }}
          aria-label={isListening ? "Stop voice search" : "Search components with voice"}
          title={isListening ? "Listening... Click to stop" : "Search by voice (e.g. 'ESP32')"}
          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ${
            isListening
              ? "text-white bg-[#FF6A00] ring-2 ring-[#FF6A00]/40 shadow-xs scale-105"
              : "text-[#737373] hover:text-[#FF6A00] hover:bg-[#FFF0E4]"
          }`}
        >
          <Mic className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isListening ? "animate-pulse" : ""}`} />
        </button>

        {/* Action Button */}
        <button
          type="submit"
          aria-label="Search Hardware Catalog"
          className="btn-electric-sweep w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white flex items-center justify-center transition-all shadow-[0_2px_12px_rgba(255,106,0,0.35)] hover:scale-105 active:scale-95 cursor-pointer flex-shrink-0"
          title="Search Hardware Catalog"
        >
          <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
        </button>
      </form>

      {/* Autocomplete Dropdown - 100% Solid Pure White Background with Premium Elevation */}
      {isOpen && (
        <div
          className={`absolute left-0 right-0 top-full mt-2 z-50 overflow-hidden rounded-2xl bg-white border-2 border-[#FF6A00]/30 shadow-[0_24px_60px_-10px_rgba(0,0,0,0.18),0_12px_24px_-5px_rgba(255,106,0,0.15)] animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[75vh] select-none`}
        >
          {/* Header indicator when category is scoped */}
          {selectedCategory !== "all" && (
            <div className="px-4 py-2 bg-[#FFF0E4] border-b border-[#FF6A00]/20 flex items-center justify-between text-[11px] font-bold text-[#FF6A00]">
              <span className="flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                Searching in: <strong className="text-[#171717]">{selectedCategory}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="text-[10px] underline hover:text-[#171717] cursor-pointer"
              >
                Reset to All
              </button>
            </div>
          )}

          {/* Results list or empty/trending states */}
          <div ref={listRef} className="overflow-y-auto divide-y divide-[#171717]/6 flex-1 bg-white">
            {hasQuery ? (
              isSearching && results.length === 0 ? (
                <div className="p-6 text-center bg-white text-xs text-[#64748B] font-medium">
                  Searching verified catalog...
                </div>
              ) : results.length > 0 ? (
                <>
                  {/* Results Count Header */}
                  <div className="px-4 py-2.5 bg-[#F8F9FA] text-[11px] font-bold uppercase tracking-wider text-[#64748B] flex items-center justify-between border-b border-[#171717]/6">
                    <span className="flex items-center gap-1.5 text-[#171717]">
                      <Cpu className="w-3.5 h-3.5 text-[#FF6A00]" />
                      Matching Silicon ({totalMatches})
                    </span>
                    <span className="text-[10px] text-[#94A3B8] font-mono">Use ↑↓ keys to navigate</span>
                  </div>

                  {/* Product Suggestion Rows */}
                  {results.map((product, idx) => {
                    const isSelected = selectedIndex === idx;
                    const isAdded = addedIds[product.id];
                    const isInStock = product.inStockCount > 0 || product.stock.toLowerCase().includes("in stock");

                    return (
                      <div
                        key={product.id}
                        data-index={idx}
                        onClick={() => handleSelectProduct(product)}
                        className={`group px-3.5 sm:px-4 py-3 flex items-center justify-between gap-3 cursor-pointer transition-all duration-150 bg-white ${
                          isSelected
                            ? "bg-[#FFF0E4] border-l-4 border-l-[#FF6A00]"
                            : "hover:bg-[#FFF8F3] border-l-4 border-l-transparent"
                        }`}
                      >
                        {/* Thumbnail + Details */}
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {/* Image Box */}
                          <div className="w-12 h-12 rounded-xl bg-white border border-[#171717]/10 p-1 flex items-center justify-center flex-shrink-0 shadow-2xs group-hover:border-[#FF6A00]/40 transition-colors relative overflow-hidden">
                            {product.image ? (
                              <Image
                                src={product.image}
                                alt={product.name}
                                width={48}
                                height={48}
                                className="w-full h-full object-contain"
                                unoptimized={product.image.startsWith("http")}
                              />
                            ) : (
                              <Cpu className="w-6 h-6 text-[#94A3B8]" />
                            )}
                          </div>

                          {/* Info Column */}
                          <div className="min-w-0 flex-1">
                            {/* Brand & SKU pill */}
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-[10px] font-bold tracking-wider uppercase text-[#64748B] truncate">
                                {product.manufacturer}
                              </span>
                              {product.sku && (
                                <span className="text-[9px] font-mono text-[#FF6A00] bg-[#FFF0E4] px-1.5 py-0.5 rounded border border-[#FF6A00]/25 flex-shrink-0 font-bold">
                                  {product.sku}
                                </span>
                              )}
                            </div>

                            {/* Product Name */}
                            <div className="text-xs sm:text-[13px] font-extrabold text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                              {product.name}
                            </div>

                            {/* Key Spec Line */}
                            <div className="text-[11px] text-[#64748B] truncate mt-0.5 font-medium">
                              {product.specs}
                            </div>
                          </div>
                        </div>

                        {/* Price, Stock & Quick Add */}
                        <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
                          {/* Price & Stock Column */}
                          <div className="text-right">
                            <div className="text-xs sm:text-sm font-black text-[#171717]">
                              ₹{product.price.toLocaleString("en-IN")}
                            </div>
                            <div className="text-[10px] font-medium flex items-center justify-end gap-1 mt-0.5">
                              {isInStock ? (
                                <span className="text-emerald-700 flex items-center gap-1 font-bold">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                                  In Stock
                                </span>
                              ) : (
                                <span className="text-amber-600 font-bold">Backorder</span>
                              )}
                            </div>
                          </div>

                          {/* Quick Add Button */}
                          <button
                            type="button"
                            onClick={(e) => handleQuickAddToCart(e, product)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                              isAdded
                                ? "bg-emerald-600 text-white shadow-[0_2px_10px_rgba(16,185,129,0.35)]"
                                : "bg-[#FFF0E4] hover:bg-[#FF6A00] text-[#FF6A00] hover:text-white border border-[#FF6A00]/35 active:scale-95"
                            }`}
                            title={`Quick add ${product.name} to cart`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                                <span className="text-[11px]">Added</span>
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline text-[11px]">Add</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {/* "View all X results" row */}
                  <div
                    data-index={results.length}
                    onClick={() => executeFullSearch(query)}
                    className={`p-3.5 flex items-center justify-between text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
                      selectedIndex === results.length
                        ? "bg-[#FF6A00] text-white"
                        : "bg-[#FFF0E4] hover:bg-[#FF6A00] text-[#FF6A00] hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Search className="w-4 h-4" />
                      View all {totalMatches} results for &ldquo;{query}&rdquo;
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </>
              ) : (
                /* Empty state when no matches found - 100% Solid White */
                <div className="p-8 text-center bg-white">
                  <div className="w-12 h-12 rounded-2xl bg-[#FFF0E4] border border-[#FF6A00]/25 text-[#FF6A00] mx-auto flex items-center justify-center mb-3">
                    <Search className="w-6 h-6 stroke-[1.5]" />
                  </div>
                  <h4 className="text-sm font-bold text-[#171717] mb-1">
                    No hardware matches found for &ldquo;{query}&rdquo;
                  </h4>
                  <p className="text-xs text-[#64748B] max-w-sm mx-auto mb-4">
                    Check your spelling or search by MPN/SKU (e.g. <code>PRT-ESP32</code>, <code>Arduino</code>, <code>ESP32</code>, <code>BME280</code>).
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => executeFullSearch("")}
                      className="px-4 py-2 rounded-full text-xs font-bold bg-[#171717] hover:bg-[#FF6A00] text-white transition-colors cursor-pointer"
                    >
                      Browse Entire Catalog
                    </button>
                  </div>
                </div>
              )
            ) : (
              /* Idle / Initial State: Trending searches & Category shortcuts */
              <div className="p-4 sm:p-5 space-y-4 bg-white">
                {/* Recent Searches (if available) */}
                {recentSearches.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                        <History className="w-3.5 h-3.5 text-[#FF6A00]" />
                        Recent Searches
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setRecentSearches([]);
                          localStorage.removeItem("partsly_recent_searches");
                        }}
                        className="text-[10px] text-[#94A3B8] hover:text-red-500 transition-colors cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {recentSearches.map((term) => (
                        <div
                          key={term}
                          onClick={() => {
                            setQuery(term);
                            executeFullSearch(term);
                          }}
                          className="inline-flex items-center gap-1.5 bg-[#F8F9FA] hover:bg-[#FFF0E4] hover:text-[#FF6A00] text-[#171717] text-xs font-medium px-3 py-1 rounded-full border border-[#171717]/8 hover:border-[#FF6A00]/30 transition-all cursor-pointer group"
                        >
                          <Clock className="w-3 h-3 text-[#94A3B8] group-hover:text-[#FF6A00]" />
                          <span>{term}</span>
                          <span
                            onClick={(e) => removeRecentSearch(term, e)}
                            className="text-[#94A3B8] hover:text-red-500 ml-0.5 text-xs font-bold leading-none"
                            title="Remove"
                          >
                            &times;
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Trending Searches */}
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5 mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#FF6A00]" />
                    Trending Hardware Searches
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {TRENDING_SEARCHES.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setQuery(item);
                          executeFullSearch(item);
                        }}
                        className="bg-[#FFF0E4]/90 hover:bg-[#FF6A00] hover:text-white text-[#FF6A00] text-xs font-bold px-3 py-1.5 rounded-full border border-[#FF6A00]/25 transition-all cursor-pointer flex items-center gap-1"
                      >
                        <span>{item}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Categories */}
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5 mb-2">
                    <Cpu className="w-3.5 h-3.5 text-[#FF6A00]" />
                    Browse Hardware Departments
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {QUICK_CATEGORIES.map((cat) => (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat.value);
                          router.push(`/catalog?category=${encodeURIComponent(cat.value)}`);
                          setIsOpen(false);
                          if (onCloseMobile) onCloseMobile();
                        }}
                        className="p-2.5 rounded-xl bg-[#F8F9FA] hover:bg-[#FFF0E4] border border-[#171717]/8 hover:border-[#FF6A00]/30 text-left transition-all cursor-pointer group"
                      >
                        <span className="block text-xs font-bold text-[#171717] group-hover:text-[#FF6A00]">
                          {cat.label}
                        </span>
                        <span className="block text-[10px] text-[#64748B]">Explore parts →</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchAutocomplete;
