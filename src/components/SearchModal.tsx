"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { COMPONENTS_CATALOG, ComponentItem } from "../data/componentsCatalog";
import { searchComponents } from "@/lib/search";
import { useCart } from "@/context/CartContext";
import {
  ShoppingCart,
  Check,
  Search,
  X,
  History,
  Flame,
  SearchX,
  Cpu,
  Radio,
  Tv,
  BatteryCharging,
  Factory,
} from "lucide-react";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct?: (product: ComponentItem) => void;
}

const CATEGORY_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  developer_board: Cpu,
  sensors: Radio,
  memory: Cpu,
  precision_manufacturing: Factory,
  tv: Tv,
  battery_charging_full: BatteryCharging,
};

const POPULAR_CATEGORIES = [
  { label: "Dev Boards", category: "Development Boards", icon: "developer_board" },
  { label: "Sensors", category: "Sensors", icon: "sensors" },
  { label: "Microcontrollers", category: "Microcontrollers", icon: "memory" },
  { label: "Motors & Actuators", category: "Motors", icon: "precision_manufacturing" },
  { label: "Displays", category: "Displays", icon: "tv" },
  { label: "Power & Battery", category: "Power", icon: "battery_charging_full" },
];

const DEFAULT_RECENT = ["ESP32", "Arduino Uno", "BME280", "RP2040", "NEMA 17"];

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onSelectProduct }) => {
  const router = useRouter();
  const { addToCart } = useCart();
  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  // Load and save recent searches
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("partsly_recent_searches");
        if (stored) {
          setRecentSearches(JSON.parse(stored));
        } else {
          setRecentSearches(DEFAULT_RECENT);
        }
      } catch (_) {
        setRecentSearches(DEFAULT_RECENT);
      }
    }
  }, []);

  const saveRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => {
      const updated = [trimmed, ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, 8);
      try {
        localStorage.setItem("partsly_recent_searches", JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });
  };

  const removeRecentSearch = (term: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches((prev) => {
      const updated = prev.filter((item) => item !== term);
      try {
        localStorage.setItem("partsly_recent_searches", JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });
  };

  const clearAllRecent = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches([]);
    try {
      localStorage.removeItem("partsly_recent_searches");
    } catch (_) {}
  };

  // Keyboard Navigation & Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) {
          onClose();
        }
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setSelectedIndex(-1);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const { results, totalMatches } = searchComponents(COMPONENTS_CATALOG, query, "all", 8);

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

  const handleSelectProduct = (product: ComponentItem) => {
    saveRecentSearch(product.name);
    if (onSelectProduct) {
      onSelectProduct(product);
    } else {
      router.push(`/product/${product.id}`);
    }
    onClose();
  };

  const handleExecuteSearch = (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    saveRecentSearch(searchTerm);
    router.push(`/catalog?q=${encodeURIComponent(searchTerm.trim())}`);
    onClose();
  };

  const handleCategoryClick = (categoryName: string) => {
    router.push(`/catalog?category=${encodeURIComponent(categoryName)}`);
    onClose();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && results[selectedIndex]) {
        handleSelectProduct(results[selectedIndex]);
      } else if (query.trim()) {
        handleExecuteSearch(query);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 backdrop-blur-sm pt-12 sm:pt-20 p-4 transition-all animate-in fade-in duration-200 select-none">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-[28px] border-2 border-[#FF6A00]/30 bg-white shadow-[0_24px_70px_rgba(255,106,0,0.22)] animate-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
        {/* Search Header Input Bar */}
        <div className="relative border-b border-[#FF6A00]/15 p-4 sm:p-5 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleExecuteSearch(query);
            }}
            className="relative flex items-center"
          >
            <Search className="absolute left-4 text-[#FF6A00] w-5 h-5 pointer-events-none" />

            <input
              ref={inputRef}
              type="text"
              placeholder="Search components, MPN, SKU, category (e.g. ESP32, Arduino, Sensor)..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(-1);
              }}
              onKeyDown={handleInputKeyDown}
              className="w-full rounded-2xl border border-[#FF6A00]/20 bg-[#FFFBF8] pl-12 pr-28 py-4 text-sm sm:text-base text-[#171717] placeholder:text-[#94A3B8] focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 focus:outline-none focus:shadow-[0_4px_20px_rgba(255,106,0,0.14)] font-sans font-medium transition-all"
            />

            <div className="absolute right-3 flex items-center gap-1.5">
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedIndex(-1);
                    inputRef.current?.focus();
                  }}
                  className="p-1.5 rounded-full text-[#737373] hover:text-[#171717] hover:bg-[#F8F9FA] transition-colors cursor-pointer"
                  title="Clear input"
                >
                  <X className="w-4 h-4 leading-none" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="p-1.5 sm:px-2.5 sm:py-1 rounded-xl bg-white border border-[#171717]/10 text-xs font-heading font-bold text-[#525252] hover:text-[#FF6A00] hover:border-[#FF6A00]/40 cursor-pointer shadow-2xs transition-colors flex items-center gap-1 active:scale-95"
              >
                <X className="w-4 h-4 leading-none" />
                <span className="hidden sm:inline text-[11px] font-mono font-bold">ESC</span>
              </button>
            </div>
          </form>
        </div>

        {/* Scrollable Content: Live Suggestions OR Recent & Popular */}
        <div ref={resultsContainerRef} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6">
          {query.trim() === "" ? (
            /* When Query is Empty: Recent Searches & Popular Categories */
            <div className="space-y-6">
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-heading font-extrabold uppercase tracking-wider text-[#737373] flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-[#FF6A00]" />
                      <span>Recent Searches</span>
                    </span>
                    <button
                      onClick={clearAllRecent}
                      className="text-[11px] font-heading font-bold text-[#94A3B8] hover:text-[#FF6A00] transition-colors cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <div
                        key={term}
                        onClick={() => {
                          setQuery(term);
                          handleExecuteSearch(term);
                        }}
                        className="group flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#FFF0E4] border border-[#171717]/8 hover:border-[#FF6A00]/30 text-xs font-heading font-semibold text-[#171717] hover:text-[#FF6A00] transition-all cursor-pointer shadow-2xs"
                      >
                        <Search className="w-3 h-3 text-[#94A3B8] group-hover:text-[#FF6A00]" />
                        <span>{term}</span>
                        <button
                          onClick={(e) => removeRecentSearch(term, e)}
                          className="ml-1 text-[#94A3B8] hover:text-[#FF6A00] cursor-pointer"
                          title="Remove item"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Departments */}
              <div className="space-y-2.5">
                <span className="text-xs font-heading font-extrabold uppercase tracking-wider text-[#737373] flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#FF6A00]" />
                  <span>Popular Departments</span>
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {POPULAR_CATEGORIES.map((cat) => {
                    const IconComp = CATEGORY_ICON_MAP[cat.icon] || Cpu;
                    return (
                      <button
                        key={cat.category}
                        onClick={() => handleCategoryClick(cat.category)}
                        className="group flex items-center gap-2.5 p-3 rounded-2xl bg-[#FFFBF8] hover:bg-white border border-[#FF6A00]/15 hover:border-[#FF6A00]/40 transition-all hover:shadow-[0_4px_16px_rgba(255,106,0,0.14)] text-left cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-xl bg-[#FFF0E4] text-[#FF6A00] group-hover:bg-[#FF6A00] group-hover:text-white flex items-center justify-center transition-all shadow-2xs">
                          <IconComp className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-heading font-bold text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                          {cat.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : results.length === 0 ? (
            /* No Results Found State */
            <div className="py-14 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center text-2xl border border-[#FF6A00]/25 shadow-2xs">
                <SearchX className="w-7 h-7" />
              </div>
              <p className="text-base font-heading font-extrabold text-[#171717]">
                No matching hardware found for &quot;{query}&quot;
              </p>
              <p className="text-xs text-[#737373] font-sans max-w-sm mx-auto">
                Check for typos or try searching by generic keywords like &quot;ESP32&quot;, &quot;Arduino&quot;, &quot;Sensors&quot;, or &quot;Stepper Motor&quot;.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => handleExecuteSearch(query)}
                  className="px-5 py-2 rounded-full bg-[#FF6A00] hover:bg-[#FF8A24] text-white font-heading font-bold text-xs transition-colors cursor-pointer shadow-xs"
                >
                  Search Full Catalog &rarr;
                </button>
              </div>
            </div>
          ) : (
            /* Beautiful Live Suggestions with Product Images & Prices */
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-1 text-xs font-heading text-[#737373]">
                <span>Showing {results.length} silicon matches</span>
                <span className="text-[#FF6A00] font-bold">Use ↑ ↓ keys to navigate</span>
              </div>

              <div className="divide-y divide-[#171717]/6">
                {results.map((item, idx) => {
                  const isHighlighted = idx === selectedIndex;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectProduct(item)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`group flex cursor-pointer items-center justify-between p-3 sm:p-3.5 rounded-2xl transition-all ${
                        isHighlighted
                          ? "bg-[#FFF5ED] border border-[#FF6A00]/30 shadow-xs"
                          : "hover:bg-[#FAF8F5] border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Product Image Inset Stage */}
                        <div className="w-12 h-12 sm:w-14 sm:h-14 min-w-[48px] min-h-[48px] max-w-[48px] max-h-[48px] sm:min-w-[56px] sm:min-h-[56px] rounded-xl bg-white border border-[#171717]/10 p-1 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform overflow-hidden">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-contain"
                            loading="lazy"
                          />
                        </div>

                        {/* Product Metadata */}
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-heading font-extrabold text-[#171717] group-hover:text-[#FF6A00] transition-colors truncate">
                            {item.name}
                          </h4>
                          <p className="text-[11px] text-[#525252] font-sans truncate mt-0.5">
                            {item.specs}
                          </p>
                          <div className="flex items-center gap-2 text-[10px] font-heading font-semibold text-[#737373] mt-1">
                            <span className="text-[#171717]">{item.manufacturer}</span>
                            <span>&bull;</span>
                            <span className="font-mono bg-[#F1F3F5] px-1.5 py-0.2 rounded text-[#525252]">
                              {item.sku}
                            </span>
                            <span>&bull;</span>
                            <span className="text-emerald-700 font-bold flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              {item.stock}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Price, Navigation Pill & Quick Add Button */}
                      <div className="flex items-center gap-3 shrink-0 ml-3">
                        <div className="text-right">
                          <div className="font-heading font-extrabold text-base sm:text-lg text-[#FF6A00] tabular-nums tracking-tight">
                            ₹{item.price.toLocaleString("en-IN")}
                          </div>
                          <span className="text-[11px] font-heading font-extrabold text-[#171717] group-hover:text-[#FF6A00] inline-flex items-center gap-1 transition-colors">
                            <span>View</span>
                            <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleQuickAddToCart(e, item)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1 cursor-pointer shadow-2xs ${
                            addedIds[item.id]
                              ? "bg-emerald-600 text-white shadow-[0_2px_10px_rgba(16,185,129,0.35)]"
                              : "bg-[#FFF0E4] hover:bg-[#FF6A00] text-[#FF6A00] hover:text-white border border-[#FF6A00]/30 active:scale-95"
                          }`}
                          title={`Quick add ${item.name} to cart`}
                        >
                          {addedIds[item.id] ? (
                            <>
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                              <span className="text-[11px]">Added</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-3.5 h-3.5" />
                              <span className="text-[11px]">Add</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* View all in catalog button */}
              <div className="pt-2 text-center">
                <button
                  onClick={() => handleExecuteSearch(query)}
                  className="w-full py-2.5 rounded-xl bg-[#FFF0E4] hover:bg-[#FFE6D4] text-[#FF6A00] font-heading font-extrabold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>See all matches for &quot;{query}&quot; in catalog</span>
                  <span>&rarr;</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Keyboard Legend */}
        <div className="border-t border-[#FF6A00]/15 bg-[#FAF8F5] px-5 py-2.5 flex items-center justify-between text-[11px] font-heading text-[#737373]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#171717]/10 text-[10px] font-mono shadow-2xs font-bold text-[#171717]">
                ↑↓
              </kbd>
              <span>to navigate</span>
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#171717]/10 text-[10px] font-mono shadow-2xs font-bold text-[#171717]">
                ↵
              </kbd>
              <span>to select</span>
            </span>
          </div>
          <span className="hidden sm:inline text-[#FF6A00] font-bold">Partsly Silicon Live Index</span>
        </div>
      </div>
    </div>
  );
};
