"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { ESP32ThreeScene } from "@/components/3d/ESP32ThreeScene";
import { RexAssistantModal } from "@/components/RexAssistantModal";

const CATEGORIES = [
  {
    id: "Development Boards",
    name: "Development Boards",
    count: "140+ Items",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAD_bGlmTjeYkGw_vpgpZ4HtsVPZU61J7Go8oBONZPHwjsbRxlgOHvfuo5QN_NdtJbSS1LHnMBwlnaTSXHVbLUp8DrtrOHZzFHwAei6_RItmKySKqMDZvtNS-MI3i979fhyVFefDlDOL6V03Zd5EFp3qDCHkm1pKhme3O-7PLlqv7wI6wXKYrsTWvs1SU0HlQEMR01_HXqwPt0h72h9DJWnHmWfQRa31XIUCWEWyP6hakKPfduww2jI",
    active: true,
  },
  {
    id: "Sensors",
    name: "Sensors",
    count: "260+ Items",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    active: false,
  },
  {
    id: "Modules",
    name: "Modules",
    count: "190+ Items",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    active: false,
  },
  {
    id: "Microcontrollers",
    name: "Microcontrollers",
    count: "85+ Items",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBfCl0fd_eMZXFUvW5nyiDQKck_SOEMhjvp5W-JSLqrUD4dWQll23TA4Aap3sN6VE5f5RAdYOZW3kYk22CXvUUk2vmf0NrVQPXNBOr3cFmCtxJlb3eDtgsUl2GAErW0QKvVp59UAJQzHGBWg-7-XusDpIRfw6JS0fg5cNQ4JtqwzsD4SzD403LtlPZsjJ4x9TR36yKaZrHxDwxprV62A8sqAHzWujHtQCSccZCqlebxHxKGPkVP2bVS",
    active: false,
  },
  {
    id: "Motors",
    name: "Motors & Drivers",
    count: "120+ Items",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuADaBo0Kqr4P5TWijj27Sjq5bbZXpsieqttEmWRtveeO_fAG6Vtr5uthWNId83cxZhRrvKN1Co7Tzial2DIGN0sB-MPpyeWVriMQq6nZTjPkEMn7MYl5ekXcXcDAQgJC_V4KXv6TkhLPlo89YlhUwWpY3g3E-h52eiCN2jm0Fftu4tz33Qh_1Q8F446q80OKvJHc6hcJHdV8ujDeyHajpp7uXVCBetNxmlk1q-rne3wEFC_IgybXThu",
    active: false,
  },
  {
    id: "Displays",
    name: "Displays",
    count: "75+ Items",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBCX3Pd_aohlWrHznV5u9_cBOOQ3hkomk_QPw4OOxFKQaEC66uYHuT9gnkMTPakdrMHanF-CucHasb8PedRG3frb0cziHfPLE2rXgpNrNbzyWd2bbrytZp0tGe4rWoNWDTWlCS2z54gleNKP3hblnfV2o8mwUJWE5mEYkzM3b5FRdgJS9JyURsbo2HvEQd3vOh3JvPzjk8rYkUgqW_btHXCFPQQjxVBLNw3IYXk8B7oZNwVnRvQv6hT",
    active: false,
  },
  {
    id: "Power",
    name: "Power",
    count: "90+ Items",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDiPz5-ZgBTegM6srTzAv-_TpWlhoGT87JePWm1UsP1FARxrCLKQfdiuC4Y-0bOUAmY58rzUVCSrQT6y3qajLhvW5NpYCOTBR_O3x01l361XrX-YoAi0WtuWkQdzDjrQCnMN0_6GHbXCJLX_jsoTD4m79xqIPBXrOzJg3ayaAwl_xVE-dfHP_YbYWMWdrcg9dij6c7_r-gT7GDoNTLLv8CDG0vbnRIBrzZ8fQ75Y_phSVFuoomgXP2-",
    active: false,
  },
  {
    id: "Tools",
    name: "Tools & Accessories",
    count: "210+ Items",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAcCvtTsJ8TYi4drvJmTB2VQPC50IjYQIW3nnyzwjNfIf7ftTSca3hZ7oyT--1IQeM9SV34TWDpAa2C3uNqGWrwLVLKmNFMk8yjvbv-yjVxohN6hO7wjQqwlC3VTLr-IO64Wz4hRUn-ZQF2ew1iyZRaaTFCyVqnfGQ8KlXCHOjpfZ3K5a_x9uAryXOEeNWk0yueD_XXzQ-SXkqud67OdZqRwA4-OVekVctx9TRM4ieGNriLZ3lUmlgO",
    active: false,
  },
];

export default function HomePage() {
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();
  const [activeTab, setActiveTab] = useState<"Popular" | "New Arrivals" | "Best Sellers">("Popular");
  const [isRexOpen, setIsRexOpen] = useState(false);
  const [addedItemNotice, setAddedItemNotice] = useState<string | null>(null);
  const categoryTrackRef = useRef<HTMLDivElement>(null);

  // Flash deal countdown timer
  const [flashTime, setFlashTime] = useState(16335); // 04:32:15
  useEffect(() => {
    const timer = setInterval(() => {
      setFlashTime((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatFlashTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleAddToCart = (product: any) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: 1,
    });
    setAddedItemNotice(product.name);
    setTimeout(() => setAddedItemNotice(null), 2500);
  };

  // Trending Products strictly mapped from the exact reference design
  const trendingList = [
    {
      id: "esp32-devkit-v1",
      name: "ESP32 Dev Board",
      specs: "Wi-Fi + Bluetooth",
      tag: "BESTSELLER",
      feature: "Dual Core 240MHz",
      price: 399,
      originalPrice: 699,
      discount: "43% OFF",
      rating: 4.8,
      reviews: "2.4k",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBsUrpGYkwglWYMfXJ4IrG1dLRMJeKQE8Z-erH_WXemLnGfWlAlr8lqKsH96Y_uAbASr5NitfUXH0rcFf5amWPIwy5j_FWXowZ3XamOLod4Ht0HuCjctAoLIjKXhjGaSLEXtkSeONLx0tcFN-iQohs4fteBDPAk56rjLVOuWpZYvc4My9rWFqgwryreM0ACPZXymNCu4phSz6X6jFcYou3EmBaWUFwrgUF4exqjxf7o86kdhXPuGJdq",
    },
    {
      id: "arduino-uno-r3",
      name: "Arduino Uno R3",
      specs: "Development Board",
      tag: "ATmega328P",
      feature: "16MHz DIP",
      price: 499,
      originalPrice: 750,
      discount: "33% OFF",
      rating: 4.7,
      reviews: "1.8k",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBIg3io-HtqloA_42l1pVdiUwKwkTlDEwpRb8lXeRQQdOumJ-xhVdU5V7_SZnqBJ4tXtWL44xgMqiOmVgQPx3Q3rq33JDhiVvp38-8Yp1o5hXNHihz-Y5BngWaKwZYy8bXFxAnXI_d-qrUtpmZ0lhFitq7sWLLqhRM3aRu50o7MDZ_xeqGUBOdCKHXnf-DKiYJRVw8oNRxo7a-rO-qV2lnypIY4GuZfvi2dFruureonE1AZ4JYrOZ1H",
    },
    {
      id: "hc-sr04-ultrasonic",
      name: "HC-SR04 Ultrasonic Sensor",
      specs: "Distance Measurement",
      tag: "Sonar Range",
      feature: "2cm - 400cm",
      price: 149,
      originalPrice: 220,
      discount: "32% OFF",
      rating: 4.6,
      reviews: "1.2k",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCWsOLCKmJTeYoSLC3NI1nPvH220K7hrEg77ZXullHMkd0IPBatn7Hglqf9SFjYN7JcSX596c9X6EX_CHummOHIb4Mwn0ovjo83SOm5Uw7MVCW2-xdweZQ0CFfjQtbJzZaue7-8oZ9Jq4vSl5k9e9kw5AeqKDdVIX2TVKhtwhQlcsYudh7JtIZ1_CGj6fUhokiigvm31AGWI0uoExKkZ1twK1oSQMQy8VQo1UVgCUmROhNqxlvQlqUU",
    },
    {
      id: "dht11-sensor-module",
      name: "DHT11 Sensor",
      specs: "Temp & Humidity",
      tag: "Single-Bus",
      feature: "Digital Out",
      price: 79,
      originalPrice: 120,
      discount: "34% OFF",
      rating: 4.5,
      reviews: "980",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDVzcXFoNAoWfgekOhCfWxG4MLZ96UYilVf3-xQTga5oN2dkwYAFMikSgEUTNr73byYLo4cUG-DDoXVP727vr-bTa-CoUTGyLT-Moj5m-MFwCQFjJinLTVYwQuez0wW0xSEAxL9jW6Q_ZegHU2i-7TXSxGKxG8Y88ssgYLu5TO56tWdVEKcHDfWeJCsjWcjygodJMR9P39Gjw0u9Hu28thrPXpayhTIw5I-WSZN6Q_ZaQzAfaZbQ9fs",
    },
    {
      id: "nema17-stepper-motor",
      name: "NEMA17 Stepper Motor",
      specs: "High Torque",
      tag: "1.8° Step",
      feature: "42N.cm Torque",
      price: 389,
      originalPrice: 550,
      discount: "29% OFF",
      rating: 4.7,
      reviews: "550",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAWVF2urW2ijaygiVVeOlx3o__Hty8FKjoQeMgs6BsTyeKtwJZAGyucI6EAwZGP2v8S6Pr-MbWy-hf71-iSVhtqFc-_zDSM86Ssu4D7mNvL9V4eQZhv66V-tfViCZS3a8G3ID9DamC1HA8g1IjhckXIylTLwNZl6jcdxp3YUjSSx5fHOauYeJ_mVPrq30dDkc-CoBk4JVqy_ndqbDnDmDfjM658m8t1IsyAlJXCntBT4Tn-es9-FqkR",
    },
  ];

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#FFFFFF] text-[#101010] antialiased">
      {addedItemNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#101010] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10 animate-in fade-in slide-in-from-bottom duration-300">
          <span className="material-symbols-outlined text-[#ff6a00]">check_circle</span>
          <span className="text-xs font-['Space_Grotesk'] font-bold">Added {addedItemNotice} to Cart</span>
          <button
            onClick={() => setIsCartOpen(true)}
            className="text-[11px] text-[#ff6a00] underline font-bold ml-2"
          >
            View Cart
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 1: CINEMATIC DARK HERO COMMAND SURFACE                            */}
      {/* ========================================================================= */}
      <section className="relative w-full bg-[#08090b] text-white overflow-hidden pt-8 pb-12 lg:pt-12 lg:pb-16 border-b border-white/[0.08]">
        {/* Ambient Neon Energy Blobs & Gradients */}
        <div className="absolute -top-32 -left-20 w-96 h-96 bg-[#ff6a00]/20 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/4 right-1/4 w-[520px] h-[520px] bg-[#a14000]/25 rounded-full blur-[160px] pointer-events-none" />
        <div className="absolute -bottom-24 right-0 w-80 h-80 bg-[#ff6a00]/15 rounded-full blur-[120px] pointer-events-none" />
        {/* Subtle Engineering Grid Background */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />

        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[520px]">
            {/* Left Column: Copy & Command CTAs */}
            <div className="lg:col-span-7 flex flex-col items-start pr-0 lg:pr-6">
              {/* Reference Pill: Build · Create · Innovate */}
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-1 rounded-full mb-6 border border-white/10 shadow-sm">
                <span className="font-['Space_Grotesk'] text-xs uppercase tracking-widest text-[#ff6a00] font-bold">
                  Build · Create · Innovate
                </span>
              </div>

              {/* Exact Main Headline */}
              <h1 className="font-['Space_Grotesk'] text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.08] mb-4">
                Everything you need <br />
                to <span className="text-[#ff6a00] drop-shadow-[0_0_24px_rgba(255,106,0,0.6)]">build your ideas.</span>
              </h1>

              {/* Reference Sub-copy */}
              <p className="text-sm sm:text-base text-[#d5daea] max-w-xl mb-8 leading-relaxed font-['Inter']">
                Premium electronic components, development boards, sensors, modules and more — all in one place with verified silicon lot traceability.
              </p>

              {/* Reference Dual CTAs */}
              <div className="flex flex-wrap items-center gap-4 mb-8">
                <Link
                  href="/catalog"
                  className="inline-flex items-center gap-2 bg-[#ff6a00] hover:bg-[#ff7b1a] text-white px-6 py-3.5 rounded-xl font-['Space_Grotesk'] text-sm font-bold shadow-[0_0_28px_-4px_rgba(255,106,0,0.5)] hover:shadow-[0_0_36px_0px_rgba(255,106,0,0.7)] transition-all transform active:scale-95"
                >
                  <span>Explore Components</span>
                  <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </Link>

                <button
                  onClick={() => setIsRexOpen(true)}
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white px-6 py-3.5 rounded-xl font-['Space_Grotesk'] text-sm font-semibold transition-all backdrop-blur-sm border border-white/10"
                >
                  <span className="material-symbols-outlined text-[#ff6a00] text-lg">play_circle</span>
                  <span>Watch Video</span>
                </button>
              </div>

              {/* Fast Spec Callouts in Hero */}
              <div className="flex items-center gap-4 sm:gap-6 pt-2 text-[#8e95a5] text-xs font-['Space_Grotesk']">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#ff6a00] text-base">bolt</span>
                  <span className="text-white font-semibold">Sub-48hr Dispatch</span>
                </div>
                <div className="h-3 w-px bg-white/20" />
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#ff6a00] text-base">verified</span>
                  <span className="text-white font-semibold">100% Genuine Silicon</span>
                </div>
                <div className="h-3 w-px bg-white/20" />
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#ff6a00] text-base">receipt_long</span>
                  <span className="text-white font-semibold">GST Invoice Included</span>
                </div>
              </div>
            </div>

            {/* Right Column: 3D Hardware Pedestal & Floating HUD */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="relative w-full max-w-[460px] h-[460px] flex items-center justify-center">
                {/* Three.js 3D ESP32 Procedural Assembly */}
                <ESP32ThreeScene />

                {/* Reference Floating Hardware HUD Overlay Badge (Top Right) */}
                <div className="absolute top-4 right-2 z-20 bg-[#121316]/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-2xl border border-white/10 max-w-[190px]">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-['Space_Grotesk'] text-xs text-[#ffdbcc] uppercase tracking-wider font-bold">
                      ESP32
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                  <div className="space-y-1 text-[11px] leading-tight text-[#d5daea]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-[#ff6a00]" />
                      <span>Wi-Fi + Bluetooth</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-[#ff6a00]" />
                      <span>Dual Core 240MHz</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-[#ff6a00]" />
                      <span>Low Power</span>
                    </div>
                  </div>
                </div>

                {/* 360° / 3D Toggle Pill (Bottom Center) */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 bg-[#121316]/95 backdrop-blur-lg px-2 py-1 rounded-full border border-white/10 shadow-xl">
                  <button className="px-3 py-1 rounded-full bg-[#ff6a00] text-white font-['Space_Grotesk'] text-xs font-bold flex items-center gap-1 shadow-sm">
                    <span className="material-symbols-outlined text-sm">view_in_ar</span>
                    <span>3D View</span>
                  </button>
                  <Link
                    href="/product/esp32-devkit-v1"
                    className="px-3 py-1 rounded-full text-white/70 hover:text-white font-['Space_Grotesk'] text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">360</span>
                    <span>360° Spin</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Reference Trust Bar (Horizontal Strip Across Bottom of Hero) */}
          <div className="mt-10 pt-6 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-['Space_Grotesk']">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-2xl text-[#ff6a00]">local_shipping</span>
              <div>
                <div className="text-white font-bold">Pan India Delivery</div>
                <div className="text-[#8e95a5] text-[11px]">Fast &amp; Reliable</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-2xl text-[#ff6a00]">verified</span>
              <div>
                <div className="text-white font-bold">100% Genuine</div>
                <div className="text-[#8e95a5] text-[11px]">Authorized Sellers</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-2xl text-[#ff6a00]">support_agent</span>
              <div>
                <div className="text-white font-bold">Expert Support</div>
                <div className="text-[#8e95a5] text-[11px]">Build with Confidence</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-2xl text-[#ff6a00]">lock</span>
              <div>
                <div className="text-white font-bold">Secure Payments</div>
                <div className="text-[#8e95a5] text-[11px]">Multiple Options</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: SHOP BY CATEGORY (CRISP WHITE SHOPPING SURFACE)                 */}
      {/* ========================================================================= */}
      <section className="w-full bg-[#FFFFFF] py-12 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-['Space_Grotesk'] text-2xl sm:text-3xl font-bold text-[#101010]">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/catalog"
              className="font-['Space_Grotesk'] text-xs sm:text-sm font-bold text-[#ff6a00] hover:text-[#a14000] flex items-center gap-1 group"
            >
              <span>View All</span>
              <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </Link>
          </div>

          {/* Reference 8-Category Cards Grid */}
          <div
            ref={categoryTrackRef}
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4 overflow-x-auto pb-2 scrollbar-none"
          >
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/catalog?category=${encodeURIComponent(cat.id)}`}
                className={`group flex flex-col items-center p-3.5 rounded-2xl text-center transition-all hover:-translate-y-1 ${
                  cat.active
                    ? "bg-white shadow-md ring-2 ring-[#ff6a00] border-transparent"
                    : "bg-white border border-[#e7e9ed] shadow-sm hover:shadow-md"
                }`}
              >
                <div className="w-16 h-16 rounded-xl bg-[#f5f6f8] flex items-center justify-center mb-3 group-hover:bg-[#ff6a00]/10 transition-colors p-2">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-contain" />
                </div>
                <span className={`font-['Space_Grotesk'] text-xs text-[#101010] leading-tight ${cat.active ? "font-bold text-[#ff6a00]" : "font-medium"}`}>
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: TRENDING NOW (5 PRODUCT CARDS + 1 DARK BENTO ROVER CARD)       */}
      {/* ========================================================================= */}
      <section className="w-full bg-[#FFFFFF] pb-16 sm:pb-20 border-t border-[#f0f2f5] pt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-6">
              <h2 className="font-['Space_Grotesk'] text-2xl sm:text-3xl font-bold text-[#101010]">
                Trending Now
              </h2>
              {/* Reference Tabs: Popular (active orange underline), New Arrivals, Best Sellers */}
              <div className="flex items-center gap-4 text-xs font-['Space_Grotesk'] font-bold">
                {(["Popular", "New Arrivals", "Best Sellers"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`py-1 transition-all ${
                      activeTab === tab
                        ? "text-[#ff6a00] border-b-2 border-[#ff6a00]"
                        : "text-[#5e5e64] hover:text-[#101010]"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
            <Link
              href="/catalog"
              className="font-['Space_Grotesk'] text-xs sm:text-sm font-bold text-[#ff6a00] hover:text-[#a14000] flex items-center gap-1 group"
            >
              <span>View All</span>
              <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </Link>
          </div>

          {/* Reference Layout: 5 White Product Cards + 1 Dark Bento Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {trendingList.map((product) => (
              <div
                key={product.id}
                className="group bg-white rounded-2xl p-4 border border-[#e7e9ed] shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative"
              >
                {/* Wishlist Heart Button */}
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`absolute top-3 right-3 p-1.5 rounded-full transition-colors z-10 ${
                    wishlist.includes(product.id)
                      ? "text-red-500 bg-red-50"
                      : "text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100"
                  }`}
                  title="Save to Wishlist"
                >
                  <span className="material-symbols-outlined text-lg">
                    {wishlist.includes(product.id) ? "favorite" : "favorite_border"}
                  </span>
                </button>

                {/* Product Image */}
                <Link
                  href={`/product/${product.id}`}
                  className="w-full h-36 flex items-center justify-center p-2 mb-3 overflow-hidden bg-white rounded-xl"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </Link>

                {/* Meta details */}
                <div className="space-y-1 mb-3">
                  <Link href={`/product/${product.id}`}>
                    <h3 className="font-['Space_Grotesk'] text-xs sm:text-sm font-bold text-[#101010] line-clamp-1 group-hover:text-[#ff6a00] transition-colors">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-[11px] text-[#5e5e64] line-clamp-1">{product.specs}</p>

                  {/* Price & Rating Block */}
                  <div className="pt-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-['Space_Grotesk'] text-base font-bold text-[#101010] font-mono">
                        ₹{product.price}
                      </span>
                      {product.originalPrice && (
                        <span className="text-[11px] text-neutral-400 line-through font-mono">
                          ₹{product.originalPrice}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-[#5e5e64] mt-0.5">
                      <span className="text-amber-500">★</span>
                      <span className="font-semibold text-[#101010]">{product.rating}</span>
                      <span>({product.reviews})</span>
                    </div>
                  </div>
                </div>

                {/* Reference Orange Add to Cart Button */}
                <button
                  onClick={() => handleAddToCart(product)}
                  className="w-full py-2 px-3 bg-[#ff6a00] hover:bg-[#ff7b1a] text-white rounded-xl font-['Space_Grotesk'] text-xs font-bold transition-all active:scale-95 shadow-sm flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-sm">shopping_cart</span>
                  <span>Add to Cart</span>
                </button>
              </div>
            ))}

            {/* Reference Bento Card: Build Smarter with Partsly (Robotics Rover Card) */}
            <div className="bg-[#090A0D] text-white rounded-2xl p-5 border border-white/10 shadow-lg flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#ff6a00]/30 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 space-y-2">
                <span className="text-[10px] font-['Space_Grotesk'] uppercase tracking-wider text-[#ff6a00] font-bold">
                  PROJECT PLATFORM
                </span>
                <h3 className="font-['Space_Grotesk'] text-lg font-bold text-white leading-tight">
                  Build Smarter with Partsly
                </h3>
                <p className="text-xs text-[#d5daea] leading-relaxed">
                  Thousands of components. Endless possibilities.
                </p>
                <div className="pt-2">
                  <Link
                    href="/projects"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ff6a00] hover:bg-[#ff7b1a] text-white text-xs font-['Space_Grotesk'] font-bold shadow transition-all active:scale-95"
                  >
                    <span>Explore Projects</span>
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </Link>
                </div>
              </div>

              {/* Rover 3D Render Image */}
              <div className="relative mt-4 h-28 w-full flex items-center justify-center overflow-hidden">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDflOYrBPkrutao3vw_xU1YPl9r9NIsQXA-SwXmb17wqz_LPSd5Ft--z-AZJ9FMe1Cuan16HaMsYAhJchxQzEihgO3ZOxZrO8fRGd-ouXSiH63G-fdy8QPqFKHF2fKe8SDnUojG5UO7xvHBiXRMBESj_Wk6xbe3nVGPt03YRxEtobFJCNivDIWMMgDJKtOIAB1JL6eC9BfczpZlJnMwGtpoQhIahbf_0emeWUZ8zN3-_3Za-UlBaRKc"
                  alt="Robotics Rover Platform"
                  className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 4: FLASH LAB DEALS COUNTDOWN RIBBON (FLIPKART / AMAZON STYLE)     */}
      {/* ========================================================================= */}
      <section className="w-full bg-[#f8f9fb] py-12 border-t border-[#e7e9ed]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-xl bg-[#ff6a00]/10 text-[#ff6a00]">
                <span className="material-symbols-outlined text-2xl">local_fire_department</span>
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-['Space_Grotesk'] text-xl sm:text-2xl font-bold text-[#101010]">
                    Maker Flash Deals
                  </h3>
                  <span className="bg-red-500 text-white font-['Space_Grotesk'] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    Ends In: {formatFlashTime(flashTime)}
                  </span>
                </div>
                <p className="text-xs text-[#5e5e64]">Limited quantity laboratory overstock with instant express dispatch</p>
              </div>
            </div>
            <Link
              href="/catalog?filter=deals"
              className="text-xs font-['Space_Grotesk'] font-bold text-[#ff6a00] hover:underline"
            >
              See all 34 flash deals &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              {
                id: "oled-096-flash",
                name: "0.96\" I2C OLED Display",
                specs: "128x64 Blue Monochrome",
                dealPrice: 199,
                regularPrice: 280,
                discount: "29% OFF",
                stock: "Only 4 left",
                image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDVbqkSTM1Ly5Vxq4g7G1uXHhWRVnxG9WYppeeFoz7tCA-JtPzVXYGNISEM_QEPxRR2mQyFnswN950Z22gG1GBlryExr6Zgnn8PZdnc5On_33zEmL4hVZ8cUGqfA1BWjBmys5oMS7t2nnZ3Qm5uxh7O8ELK8OoEWh1Y8Yh6yCtZfORmjOsUOUNdtWDrsKwaQ2o6kl_U3ZTFEklVZKRMHUcrnaDo4hMbGGwtvddjpqIXKbNyPp2RF516",
              },
              {
                id: "nodemcu-esp8266-flash",
                name: "NodeMCU ESP8266 V3",
                specs: "Wi-Fi IoT Microcontroller",
                dealPrice: 249,
                regularPrice: 350,
                discount: "28% OFF",
                stock: "Only 7 left",
                image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAlAtGIpFs6NW4NRNaEiCOnSCURfJnXkI_SreFed10oMbjMqTVkNUzJBGyfxHwKqvajnbe2wBDtbvfN_gGms-wES_33QrT_vx5TADo_9afDNxyeV-XdbCPCUDB6hV4rcYSrDbSdn5OUV40f3k-hIsaT3fJ8X3skb3PqJnZnY2TG1vSw9WQ1shCkmkb2ogE-ODSoZpIgEIi_U_wyoebvtCqPzRCpJcK6I9KPXM1t-ym6P8OUAImuuz_A",
              },
              {
                id: "breadboard-jumper-kit",
                name: "Breadboard + 40x Wires Kit",
                specs: "830 Tie Points + M-to-F Dupont",
                dealPrice: 179,
                regularPrice: 249,
                discount: "28% OFF",
                stock: "High Demand",
                image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBrXTtEVA9YVl9neh9k6y3wH5Ij19QuRB1FnUX341vhih4fvbc_VmS3j0wEVrdJANoprVvw44f-w2oYFevVHLFdV-QcguwuKKAOyCnk28k3xDi7gZXoPC7AYBv8_MZ7Upqz2aBvWmjxL3gkTFFhbHEL04M0LOd0bAbYkdjt7TCeNo8NUNatWUDi7t8MPUN1tCUPAfGsjADF2aSiI1TSH3dCb-gO5_5dCPEj4ANWNofkzK2w0KAPzm_8",
              },
              {
                id: "sg90-micro-servo",
                name: "SG90 9g Micro Servo 3x Pack",
                specs: "180° Robotics Actuator",
                dealPrice: 299,
                regularPrice: 420,
                discount: "29% OFF",
                stock: "In Stock",
                image: "https://lh3.googleusercontent.com/aida-public/AB6AXuADaBo0Kqr4P5TWijj27Sjq5bbZXpsieqttEmWRtveeO_fAG6Vtr5uthWNId83cxZhRrvKN1Co7Tzial2DIGN0sB-MPpyeWVriMQq6nZTjPkEMn7MYl5ekXcXcDAQgJC_V4KXv6TkhLPlo89YlhUwWpY3g3E-h52eiCN2jm0Fftu4tz33Qh_1Q8F446q80OKvJHc6hcJHdV8ujDeyHajpp7uXVCBetNxmlk1q-rne3wEFC_IgybXThu",
              },
            ].map((deal) => (
              <div
                key={deal.id}
                className="bg-white rounded-2xl p-4 border border-[#e7e9ed] shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="bg-red-50 text-red-600 text-[10px] font-['Space_Grotesk'] font-bold px-2 py-0.5 rounded">
                      {deal.discount}
                    </span>
                    <span className="text-[10px] text-amber-700 font-semibold">{deal.stock}</span>
                  </div>
                  <div className="h-28 w-full flex items-center justify-center p-2 mb-2 bg-[#f8f9fb] rounded-xl overflow-hidden">
                    <img src={deal.image} alt={deal.name} className="max-h-full max-w-full object-contain" />
                  </div>
                  <h4 className="font-['Space_Grotesk'] text-xs font-bold text-[#101010] truncate">{deal.name}</h4>
                  <p className="text-[10px] text-[#5e5e64] truncate">{deal.specs}</p>
                </div>

                <div className="flex items-center justify-between mt-3 pt-2 border-t border-[#f0f2f5]">
                  <div>
                    <span className="font-['Space_Grotesk'] text-sm font-bold text-[#101010] font-mono">
                      ₹{deal.dealPrice}
                    </span>
                    <span className="text-[10px] text-neutral-400 line-through font-mono ml-1">
                      ₹{deal.regularPrice}
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      handleAddToCart({
                        id: deal.id,
                        name: deal.name,
                        price: deal.dealPrice,
                        specs: deal.specs,
                        image: deal.image,
                      })
                    }
                    className="p-1.5 rounded-lg bg-[#ff6a00] hover:bg-[#ff7b1a] text-white transition-colors"
                    title="Quick Add to Cart"
                  >
                    <span className="material-symbols-outlined text-sm">add_shopping_cart</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 5: CAMPUS & COLLEGE LAB REIMBURSEMENT PROMISE                     */}
      {/* ========================================================================= */}
      <section className="w-full bg-[#FFFFFF] py-12 border-t border-[#e7e9ed]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
          <div className="bg-[#101216] text-white rounded-3xl p-6 sm:p-10 border border-white/10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="bg-[#ff6a00]/15 text-[#ff6a00] text-[10px] font-['Space_Grotesk'] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                UNIVERSITY &amp; STARTUP ESSENTIAL
              </span>
              <h3 className="font-['Space_Grotesk'] text-xl sm:text-2xl font-bold text-white">
                100% Tax Compliant GST Invoices for Lab Reimbursements
              </h3>
              <p className="text-xs text-[#8e95a5] leading-relaxed font-['Inter']">
                Need components for your academic project, research grant, or hackathon? Every order comes with an instant downloadable GST tax invoice with official HSN codes (HSN 8542 for ICs) pre-formatted for college accounts approval.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <Link
                href="/catalog"
                className="px-6 py-3 rounded-xl bg-[#ff6a00] hover:bg-[#ff7b1a] text-white font-['Space_Grotesk'] text-xs font-bold text-center shadow-[0_0_20px_rgba(255,106,0,0.4)] transition-all"
              >
                Shop Verified Hardware &rarr;
              </Link>
              <Link
                href="/sourcing"
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-['Space_Grotesk'] text-xs font-semibold text-center border border-white/10 transition-all"
              >
                Submit Bulk Lab BOM
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Rex AI Floating Assistant Modal */}
      <RexAssistantModal isOpen={isRexOpen} onClose={() => setIsRexOpen(false)} />
    </div>
  );
}
