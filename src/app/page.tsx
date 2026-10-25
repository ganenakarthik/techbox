"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { COMPONENTS_CATALOG, ComponentItem } from "@/data/componentsCatalog";

const CATEGORIES = [
  {
    id: "Development Boards",
    name: "Dev Boards",
    icon: "developer_board",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAD_bGlmTjeYkGw_vpgpZ4HtsVPZU61J7Go8oBONZPHwjsbRxlgOHvfuo5QN_NdtJbSS1LHnMBwlnaTSXHVbLUp8DrtrOHZzFHwAei6_RItmKySKqMDZvtNS-MI3i979fhyVFefDlDOL6V03Zd5EFp3qDCHkm1pKhme3O-7PLlqv7wI6wXKYrsTWvs1SU0HlQEMR01_HXqwPt0h72h9DJWnHmWfQRa31XIUCWEWyP6hakKPfduww2jI",
  },
  {
    id: "Sensors",
    name: "Sensors",
    icon: "sensors",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
  },
  {
    id: "Modules",
    name: "Modules",
    icon: "memory",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
  },
  {
    id: "Microcontrollers",
    name: "Microcontrollers",
    icon: "settings_input_component",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBfCl0fd_eMZXFUvW5nyiDQKck_SOEMhjvp5W-JSLqrUD4dWQll23TA4Aap3sN6VE5f5RAdYOZW3kYk22CXvUUk2vmf0NrVQPXNBOr3cFmCtxJlb3eDtgsUl2GAErW0QKvVp59UAJQzHGBWg-7-XusDpIRfw6JS0fg5cNQ4JtqwzsD4SzD403LtlPZsjJ4x9TR36yKaZrHxDwxprV62A8sqAHzWujHtQCSccZCqlebxHxKGPkVP2bVS",
  },
  {
    id: "Motors",
    name: "Motors & Drivers",
    icon: "precision_manufacturing",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuADaBo0Kqr4P5TWijj27Sjq5bbZXpsieqttEmWRtveeO_fAG6Vtr5uthWNId83cxZhRrvKN1Co7Tzial2DIGN0sB-MPpyeWVriMQq6nZTjPkEMn7MYl5ekXcXcDAQgJC_V4KXv6TkhLPlo89YlhUwWpY3g3E-h52eiCN2jm0Fftu4tz33Qh_1Q8F446q80OKvJHc6hcJHdV8ujDeyHajpp7uXVCBetNxmlk1q-rne3wEFC_IgybXThu",
  },
  {
    id: "Displays",
    name: "Displays",
    icon: "tv",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBCX3Pd_aohlWrHznV5u9_cBOOQ3hkomk_QPw4OOxFKQaEC66uYHuT9gnkMTPakdrMHanF-CucHasb8PedRG3frb0cziHfPLE2rXgpNrNbzyWd2bbrytZp0tGe4rWoNWDTWlCS2z54gleNKP3hblnfV2o8mwUJWE5mEYkzM3b5FRdgJS9JyURsbo2HvEQd3vOh3JvPzjk8rYkUgqW_btHXCFPQQjxVBLNw3IYXk8B7oZNwVnRvQv6hT",
  },
  {
    id: "Power",
    name: "Power & Battery",
    icon: "battery_charging_full",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDiPz5-ZgBTegM6srTzAv-_TpWlhoGT87JePWm1UsP1FARxrCLKQfdiuC4Y-0bOUAmY58rzUVCSrQT6y3qajLhvW5NpYCOTBR_O3x01l361XrX-YoAi0WtuWkQdzDjrQCnMN0_6GHbXCJLX_jsoTD4m79xqIPBXrOzJg3ayaAwl_xVE-dfHP_YbYWMWdrcg9dij6c7_r-gT7GDoNTLLv8CDG0vbnRIBrzZ8fQ75Y_phSVFuoomgXP2-",
  },
  {
    id: "Tools & Accessories",
    name: "Tools & Lab",
    icon: "build",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAcCvtTsJ8TYi4drvJmTB2VQPC50IjYQIW3nnyzwjNfIf7ftTSca3hZ7oyT--1IQeM9SV34TWDpAa2C3uNqGWrwLVLKmNFMk8yjvbv-yjVxohN6hO7wjQqwlC3VTLr-IO64Wz4hRUn-ZQF2ew1iyZRaaTFCyVqnfGQ8KlXCHOjpfZ3K5a_x9uAryXOEeNWk0yueD_XXzQ-SXkqud67OdZqRwA4-OVekVctx9TRM4ieGNriLZ3lUmlgO",
  },
];

const PROMO_SLIDES = [
  {
    tag: "FESTIVAL OF SILICON",
    title: "Electronics & Robotics Mega Sale",
    subtitle: "Up to 50% Off on ESP32, Raspberry Pi, Arduino & Sensors with 100% Genuine Silicon Guarantee",
    ctaText: "Shop All Deals",
    ctaLink: "/catalog",
    bgGradient: "from-[#FF6A00] to-[#CC4E00]",
    featuredItem: {
      name: "ESP32 Dev Board (CP2102)",
      price: "₹399",
      mrp: "₹699",
      badge: "43% OFF",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBsUrpGYkwglWYMfXJ4IrG1dLRMJeKQE8Z-erH_WXemLnGfWlAlr8lqKsH96Y_uAbASr5NitfUXH0rcFf5amWPIwy5j_FWXowZ3XamOLod4Ht0HuCjctAoLIjKXhjGaSLEXtkSeONLx0tcFN-iQohs4fteBDPAk56rjLVOuWpZYvc4My9rWFqgwryreM0ACPZXymNCu4phSz6X6jFcYou3EmBaWUFwrgUF4exqjxf7o86kdhXPuGJdq",
      id: "esp32-devkit-v1",
    },
  },
  {
    tag: "FLAGSHIP SINGLE BOARD COMPUTER",
    title: "Raspberry Pi 5 (8GB RAM / 2.4GHz)",
    subtitle: "2-3x CPU Performance with Dual 4K Micro-HDMI & PCIe 2.0 Interface. Ready for Express Dispatch.",
    ctaText: "Order Raspberry Pi 5",
    ctaLink: "/product/raspberry-pi-5-8gb",
    bgGradient: "from-[#1E293B] to-[#0F172A]",
    featuredItem: {
      name: "Raspberry Pi 5 (8GB)",
      price: "₹7,999",
      mrp: "₹9,999",
      badge: "In Stock",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAD_bGlmTjeYkGw_vpgpZ4HtsVPZU61J7Go8oBONZPHwjsbRxlgOHvfuo5QN_NdtJbSS1LHnMBwlnaTSXHVbLUp8DrtrOHZzFHwAei6_RItmKySKqMDZvtNS-MI3i979fhyVFefDlDOL6V03Zd5EFp3qDCHkm1pKhme3O-7PLlqv7wI6wXKYrsTWvs1SU0HlQEMR01_HXqwPt0h72h9DJWnHmWfQRa31XIUCWEWyP6hakKPfduww2jI",
      id: "raspberry-pi-5-8gb",
    },
  },
  {
    tag: "COLLEGE LAB & ENTERPRISE PROCUREMENT",
    title: "GST Tax Invoices for Lab Reimbursement",
    subtitle: "Compliant B2B Tax Invoices with HSN Codes, verified silicon lot traceability, and campus express delivery.",
    ctaText: "Explore Components",
    ctaLink: "/catalog",
    bgGradient: "from-[#0F766E] to-[#115E59]",
    featuredItem: {
      name: "Arduino Uno R3 ATmega328P",
      price: "₹499",
      mrp: "₹750",
      badge: "Lab Essential",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBIg3io-HtqloA_42l1pVdiUwKwkTlDEwpRb8lXeRQQdOumJ-xhVdU5V7_SZnqBJ4tXtWL44xgMqiOmVgQPx3Q3rq33JDhiVvp38-8Yp1o5hXNHihz-Y5BngWaKwZYy8bXFxAnXI_d-qrUtpmZ0lhFitq7sWLLqhRM3aRu50o7MDZ_xeqGUBOdCKHXnf-DKiYJRVw8oNRxo7a-rO-qV2lnypIY4GuZfvi2dFruureonE1AZ4JYrOZ1H",
      id: "arduino-uno-r3",
    },
  },
];

export default function HomePage() {
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();
  const [activeSlide, setActiveSlide] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Flash Deal Countdown Timer (Flipkart / Amazon style)
  const [dealSeconds, setDealSeconds] = useState(13540); // ~3h 45m
  useEffect(() => {
    const timer = setInterval(() => {
      setDealSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${hrs.toString().padStart(2, "0")}h : ${mins.toString().padStart(2, "0")}m : ${secs.toString().padStart(2, "0")}s`;
  };

  // Carousel auto-rotate
  useEffect(() => {
    const slideTimer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % PROMO_SLIDES.length);
    }, 5500);
    return () => clearInterval(slideTimer);
  }, []);

  const handleAddToCart = (product: ComponentItem) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: 1,
    });
    setToastMessage(`Added "${product.name}" to cart!`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Filter products by category for shelves
  const dealProducts = COMPONENTS_CATALOG.filter((p) => [
    "esp32-devkit-v1",
    "arduino-uno-r3",
    "hc-sr04-ultrasonic",
    "dht11-sensor-module",
    "oled-096-i2c-blue",
    "nema17-stepper-motor",
  ].includes(p.id));

  const devBoardProducts = COMPONENTS_CATALOG.filter((p) => p.category === "Development Boards").slice(0, 6);
  const sensorProducts = COMPONENTS_CATALOG.filter((p) => p.category === "Sensors").slice(0, 6);
  const motorProducts = COMPONENTS_CATALOG.filter((p) => p.category === "Motors").slice(0, 6);
  const toolProducts = COMPONENTS_CATALOG.filter((p) => p.category === "Tools & Accessories").slice(0, 6);

  const renderProductCard = (product: ComponentItem) => {
    const discountPercent = product.originalPrice
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

    return (
      <div
        key={product.id}
        className="group bg-white rounded-2xl p-4 border border-[#E5E7EB] hover:border-[#FF6A00]/40 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between relative"
      >
        {/* Wishlist Button */}
        <button
          onClick={() => toggleWishlist(product.id)}
          className={`absolute top-3 right-3 p-1.5 rounded-full transition-colors z-10 ${
            wishlist.includes(product.id)
              ? "text-red-500 bg-red-50"
              : "text-gray-400 hover:text-gray-700 hover:bg-gray-100"
          }`}
          title="Save to Wishlist"
        >
          <span className="material-symbols-outlined text-lg">
            {wishlist.includes(product.id) ? "favorite" : "favorite_border"}
          </span>
        </button>

        {/* Product Image Stage */}
        <Link href={`/product/${product.id}`} className="block">
          <div className="w-full h-40 bg-[#F9FAFB] rounded-xl flex items-center justify-center p-3 mb-3 group-hover:scale-[1.03] transition-transform">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-contain mix-blend-multiply"
              loading="lazy"
            />
          </div>

          {/* Badge & Manufacturer */}
          <div className="flex items-center justify-between text-[11px] font-['Space_Grotesk'] mb-1">
            <span className="text-[#5e5e64] truncate max-w-[120px]">{product.manufacturer}</span>
            {product.badge && (
              <span className="bg-[#FFF2E8] text-[#FF6A00] text-[10px] font-bold px-2 py-0.5 rounded-md">
                {product.badge}
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="font-['Space_Grotesk'] text-sm font-bold text-[#101010] group-hover:text-[#FF6A00] transition-colors line-clamp-2 leading-snug min-h-[2.5rem]">
            {product.name}
          </h3>

          {/* Specs Snippet */}
          <p className="text-[11px] text-[#5e5e64] line-clamp-1 mt-1 font-['Inter']">
            {product.specs}
          </p>

          {/* Rating */}
          <div className="flex items-center gap-1.5 text-xs text-[#5e5e64] mt-2">
            <span className="inline-flex items-center gap-0.5 bg-emerald-700 text-white text-[11px] font-bold px-1.5 py-0.2 rounded">
              <span>{product.rating}</span>
              <span className="material-symbols-outlined text-[10px]">star</span>
            </span>
            <span className="text-[11px]">({product.reviewCount?.toLocaleString("en-IN") || "1.2k"})</span>
          </div>

          {/* Pricing Row */}
          <div className="pt-2 flex items-baseline gap-2">
            <span className="font-['Space_Grotesk'] text-lg font-bold text-[#101010] font-mono">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-gray-400 line-through font-mono">
                ₹{product.originalPrice.toLocaleString("en-IN")}
              </span>
            )}
            {discountPercent && (
              <span className="text-xs font-bold text-emerald-600 font-['Space_Grotesk']">
                {discountPercent}% OFF
              </span>
            )}
          </div>

          <div className="text-[10px] text-emerald-700 font-semibold mt-0.5 flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">bolt</span>
            <span>Free Delivery over ₹499</span>
          </div>
        </Link>

        {/* Working Add to Cart Button */}
        <div className="pt-3">
          <button
            onClick={() => handleAddToCart(product)}
            className="w-full py-2.5 px-3 bg-[#FF6A00] hover:bg-[#E05C00] active:scale-95 text-white rounded-xl font-['Space_Grotesk'] text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">shopping_cart</span>
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#F5F6F8] text-[#101010] antialiased">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#101010] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10 animate-in fade-in slide-in-from-bottom duration-300">
          <span className="material-symbols-outlined text-[#FF6A00]">check_circle</span>
          <span className="text-xs font-['Space_Grotesk'] font-bold">{toastMessage}</span>
          <button
            onClick={() => setIsCartOpen(true)}
            className="text-[11px] text-[#FF6A00] underline font-bold ml-2 cursor-pointer"
          >
            Open Cart &rarr;
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. FLIPKART / AMAZON STYLE CATEGORY ICON STRIP                             */}
      {/* ========================================================================= */}
      <section className="w-full bg-white border-b border-[#E5E7EB] py-3 shadow-2xs">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between gap-2 overflow-x-auto scrollbar-none py-1">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/catalog?category=${encodeURIComponent(cat.id)}`}
                className="flex flex-col items-center flex-shrink-0 group px-3 py-1.5 rounded-xl hover:bg-[#FFF8F3] transition-colors"
              >
                <div className="w-14 h-14 rounded-full bg-[#F5F6F8] group-hover:bg-[#FFF2E8] p-2 flex items-center justify-center transition-colors border border-gray-100">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-contain" />
                </div>
                <span className="font-['Space_Grotesk'] text-xs font-bold text-[#101010] group-hover:text-[#FF6A00] transition-colors mt-1.5 whitespace-nowrap">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. COMMERCIAL HERO PROMO BANNER CAROUSEL                                  */}
      {/* ========================================================================= */}
      <section className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 py-6">
        <div className="relative rounded-3xl overflow-hidden shadow-md">
          {PROMO_SLIDES.map((slide, idx) => (
            <div
              key={idx}
              className={`transition-opacity duration-700 ${
                activeSlide === idx ? "block opacity-100" : "hidden opacity-0"
              }`}
            >
              <div className={`w-full bg-gradient-to-r ${slide.bgGradient} text-white p-6 sm:p-10 lg:p-12 min-h-[360px] flex flex-col md:flex-row items-center justify-between gap-8`}>
                {/* Left Promo Text */}
                <div className="max-w-xl space-y-4 text-left">
                  <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[11px] font-['Space_Grotesk'] font-bold tracking-wider uppercase">
                    {slide.tag}
                  </span>
                  <h1 className="font-['Space_Grotesk'] text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                    {slide.title}
                  </h1>
                  <p className="text-sm sm:text-base text-white/90 font-['Inter'] leading-relaxed">
                    {slide.subtitle}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <Link
                      href={slide.ctaLink}
                      className="px-6 py-3 bg-white text-[#101010] hover:bg-gray-100 rounded-xl font-['Space_Grotesk'] text-sm font-bold shadow-lg transition-all transform active:scale-95 inline-flex items-center gap-2"
                    >
                      <span>{slide.ctaText}</span>
                      <span className="material-symbols-outlined text-base">arrow_forward</span>
                    </Link>
                    <div className="flex items-center gap-2 text-xs font-['Space_Grotesk'] text-white/80">
                      <span className="material-symbols-outlined text-base text-emerald-300">verified</span>
                      <span>100% Genuine Authorized Silicon</span>
                    </div>
                  </div>
                </div>

                {/* Right Product Highlight Card */}
                {slide.featuredItem && (
                  <div className="flex-shrink-0 bg-white text-[#101010] rounded-2xl p-5 shadow-2xl max-w-xs w-full text-center space-y-3">
                    <div className="relative w-full h-44 bg-[#F5F6F8] rounded-xl flex items-center justify-center p-3">
                      <img
                        src={slide.featuredItem.image}
                        alt={slide.featuredItem.name}
                        className="w-full h-full object-contain"
                      />
                      <span className="absolute top-2 right-2 bg-[#FF6A00] text-white text-[10px] font-['Space_Grotesk'] font-bold px-2 py-0.5 rounded-full">
                        {slide.featuredItem.badge}
                      </span>
                    </div>
                    <div className="text-left">
                      <h4 className="font-['Space_Grotesk'] text-sm font-bold text-[#101010] line-clamp-1">
                        {slide.featuredItem.name}
                      </h4>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="font-mono text-lg font-bold text-[#FF6A00]">
                          {slide.featuredItem.price}
                        </span>
                        <span className="text-xs text-gray-400 line-through font-mono">
                          {slide.featuredItem.mrp}
                        </span>
                      </div>
                    </div>
                    <Link
                      href={`/product/${slide.featuredItem.id}`}
                      className="w-full block py-2 bg-[#101010] hover:bg-neutral-800 text-white rounded-xl text-xs font-['Space_Grotesk'] font-bold transition-all"
                    >
                      View Details &rarr;
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Carousel Navigation Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20 bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full">
            {PROMO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSlide(idx)}
                className={`h-2 rounded-full transition-all ${
                  activeSlide === idx ? "w-6 bg-white" : "w-2 bg-white/50"
                }`}
                title={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. ASSURANCE & TRUST STRIP (FLIPKART ASSURED / AMAZON PRIME STYLE)         */}
      {/* ========================================================================= */}
      <section className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 pb-6">
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 sm:p-6 grid grid-cols-2 md:grid-cols-4 gap-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF2E8] text-[#FF6A00] flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-2xl">local_shipping</span>
            </div>
            <div>
              <div className="font-['Space_Grotesk'] text-xs sm:text-sm font-bold text-[#101010]">
                Express Pan-India
              </div>
              <div className="text-[11px] text-[#5e5e64]">Sub-48hr dispatch cutoff</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF2E8] text-[#FF6A00] flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-2xl">verified</span>
            </div>
            <div>
              <div className="font-['Space_Grotesk'] text-xs sm:text-sm font-bold text-[#101010]">
                100% Genuine Silicon
              </div>
              <div className="text-[11px] text-[#5e5e64]">Authorized manufacturer reels</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF2E8] text-[#FF6A00] flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-2xl">receipt_long</span>
            </div>
            <div>
              <div className="font-['Space_Grotesk'] text-xs sm:text-sm font-bold text-[#101010]">
                GST Tax Invoices
              </div>
              <div className="text-[11px] text-[#5e5e64]">For college &amp; lab claims</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF2E8] text-[#FF6A00] flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-2xl">published_with_changes</span>
            </div>
            <div>
              <div className="font-['Space_Grotesk'] text-xs sm:text-sm font-bold text-[#101010]">
                7 Days Replacement
              </div>
              <div className="text-[11px] text-[#5e5e64]">Hassle-free part swap</div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. DEAL OF THE DAY (WITH COUNTDOWN TIMER)                                 */}
      {/* ========================================================================= */}
      <section className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 py-6">
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FF6A00] text-white flex items-center justify-center">
                <span className="material-symbols-outlined text-xl">bolt</span>
              </div>
              <div>
                <h2 className="font-['Space_Grotesk'] text-xl sm:text-2xl font-bold text-[#101010]">
                  Deal of the Day
                </h2>
                <p className="text-xs text-[#5e5e64]">Exclusive flash discounts on high-demand silicon</p>
              </div>
            </div>

            {/* Real Flash Deal Timer */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-[#FFF2E8] text-[#FF6A00] px-3.5 py-1.5 rounded-xl font-['Space_Grotesk'] text-xs font-bold font-mono">
                <span className="material-symbols-outlined text-sm animate-pulse">timer</span>
                <span>Ends in: {formatTimer(dealSeconds)}</span>
              </div>
              <Link
                href="/catalog"
                className="font-['Space_Grotesk'] text-xs font-bold text-[#FF6A00] hover:text-[#CC4E00] flex items-center gap-1"
              >
                <span>View All</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
          </div>

          {/* Deal Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {dealProducts.map(renderProductCard)}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. TOP SELLING DEVELOPMENT BOARDS & COMPUTERS                             */}
      {/* ========================================================================= */}
      <section className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 py-6">
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-2xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div>
              <h2 className="font-['Space_Grotesk'] text-xl sm:text-2xl font-bold text-[#101010]">
                Development Boards &amp; Single-Board Computers
              </h2>
              <p className="text-xs text-[#5e5e64]">ESP32, Raspberry Pi, Arduino &amp; STM32</p>
            </div>
            <Link
              href="/catalog?category=Development%20Boards"
              className="font-['Space_Grotesk'] text-xs font-bold text-[#FF6A00] hover:text-[#CC4E00] flex items-center gap-1"
            >
              <span>See All ({devBoardProducts.length * 4}+)</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {devBoardProducts.map(renderProductCard)}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. ESSENTIAL SENSORS & MEASUREMENT MODULES                                 */}
      {/* ========================================================================= */}
      <section className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 py-6">
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-2xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div>
              <h2 className="font-['Space_Grotesk'] text-xl sm:text-2xl font-bold text-[#101010]">
                Sensors &amp; Environmental Measurement
              </h2>
              <p className="text-xs text-[#5e5e64]">Temperature, Humidity, Motion, Gas &amp; Optical Sensors</p>
            </div>
            <Link
              href="/catalog?category=Sensors"
              className="font-['Space_Grotesk'] text-xs font-bold text-[#FF6A00] hover:text-[#CC4E00] flex items-center gap-1"
            >
              <span>See All ({sensorProducts.length * 4}+)</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {sensorProducts.map(renderProductCard)}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. MOTORS, ROBOTICS & DRIVERS                                             */}
      {/* ========================================================================= */}
      <section className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 py-6">
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-2xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div>
              <h2 className="font-['Space_Grotesk'] text-xl sm:text-2xl font-bold text-[#101010]">
                Motors, Steppers &amp; Actuators
              </h2>
              <p className="text-xs text-[#5e5e64]">Precision NEMA Steppers, Micro Servos &amp; H-Bridge Drivers</p>
            </div>
            <Link
              href="/catalog?category=Motors"
              className="font-['Space_Grotesk'] text-xs font-bold text-[#FF6A00] hover:text-[#CC4E00] flex items-center gap-1"
            >
              <span>See All Motors</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {motorProducts.map(renderProductCard)}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. PROTOTYPING & LAB TOOLS                                                */}
      {/* ========================================================================= */}
      <section className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 py-6 pb-16">
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-2xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div>
              <h2 className="font-['Space_Grotesk'] text-xl sm:text-2xl font-bold text-[#101010]">
                Lab Tools &amp; Prototyping Essentials
              </h2>
              <p className="text-xs text-[#5e5e64]">Soldering Stations, Multimeters, Breadboards &amp; Jumper Packs</p>
            </div>
            <Link
              href="/catalog?category=Tools%20%26%20Accessories"
              className="font-['Space_Grotesk'] text-xs font-bold text-[#FF6A00] hover:text-[#CC4E00] flex items-center gap-1"
            >
              <span>See All Tools</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {toolProducts.map(renderProductCard)}
          </div>
        </div>
      </section>
    </div>
  );
}
