"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { ESP32ThreeScene } from "@/components/3d/ESP32ThreeScene";
import { RexAssistantModal } from "@/components/RexAssistantModal";

const CATEGORIES = [
  {
    id: "Development Boards",
    name: "Dev Boards",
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
    name: "Tools & Accs",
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

  const scrollCategory = (offset: number) => {
    if (categoryTrackRef.current) {
      categoryTrackRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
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
    setTimeout(() => setAddedItemNotice(null), 2200);
  };

  // Trending Products mapped from components catalog
  const trendingList = [
    {
      id: "esp32-devkit-v1",
      name: "ESP32 Dev Board",
      specs: "Dual Core 240MHz • 38 GPIOs",
      tag: "BESTSELLER",
      feature: "Wi-Fi + BLE",
      price: 399,
      originalPrice: 699,
      discount: "43% OFF",
      rating: 4.8,
      reviews: "2.4k",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDgs0PD2QsqNNaBq42-M2MevWSQXC8q2JLjPF1bO600kBDo_l8zJtSCONNiGDWgOWgkY3lWYFLeZXrywdWForOdkE72e4bWtFzANRicXXiEaSH98cb1HEbwIXlvIcJvgU_GFbT-XN-HTxv1iBa2EY20cgifLto44YbbSmUk2T0_kCzdsTUimyJd4uNtV4tWsPz7rR8qx1lq2m0iNuB_6dJaJx0glD7rFl_i6BxSS_6WMAS-80vZb3Pg",
    },
    {
      id: "arduino-uno-r3",
      name: "Arduino Uno R3",
      specs: "Standard DIP Microcontroller",
      tag: "ATmega328P",
      feature: "16MHz",
      price: 499,
      originalPrice: 750,
      discount: "33% OFF",
      rating: 4.7,
      reviews: "1.8k",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBIg3io-HtqloA_42l1pVdiUwKwkTlDEwpRb8lXeRQQdOumJ-xhVdU5V7_SZnqBJ4tXtWL44xgMqiOmVgQPx3Q3rq33JDhiVvp38-8Yp1o5hXNHihz-Y5BngWaKwZYy8bXFxAnXI_d-qrUtpmZ0lhFitq7sWLLqhRM3aRu50o7MDZ_xeqGUBOdCKHXnf-DKiYJRVw8oNRxo7a-rO-qV2lnypIY4GuZfvi2dFruureonE1AZ4JYrOZ1H",
    },
    {
      id: "hc-sr04-ultrasonic",
      name: "HC-SR04 Ultrasonic",
      specs: "Distance Measuring Module",
      tag: "Sonar Range",
      feature: "2cm - 400cm",
      price: 149,
      originalPrice: 220,
      discount: "32% OFF",
      rating: 4.6,
      reviews: "1.2k",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuC_qKGZ1tD5tpS1o3LfA9t74BGaepND-v993uFx4F4hW4pD-DNQdYD7VOiTKBJUw-ICkWOqYHiNLZq4Uje3buxnFMqznEU4_YNK0xBzc4d0TFPcN5QLNkoP-TB3qgzvmzW7ytD9loUxBy90zf0tlULo5GG9QQkfImSXqYbHhWCj4Zp0KmcIoL1yv_wC37qBItQM3ErEHbmejVmu9QKKr0hfSCvZg-FXvIid8Ha7rOcTLo-KVu7KgLXA",
    },
    {
      id: "dht11-sensor-module",
      name: "DHT11 Sensor",
      specs: "Climate Calibration Ready",
      tag: "Temp & RH",
      feature: "Digital Out",
      price: 79,
      originalPrice: 120,
      discount: "34% OFF",
      rating: 4.5,
      reviews: "890",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCFymYwdnRARIOQx-0IEu07P7sWev1H-0Ib_kf-66xMn9dHyPOi9D2NzRZWRlgwNplebniuGh99Gq7joOa7-E9EHdnZ1_7U2S4TOQVsaggXDSwqfg39gzfn5aFsPpMR9Sj-Cm3SFQMdwO8z1n2P4vMG6RpwKh_xe64WTDNIFXEFGssm6q0R_VzEwrwQvToSeAwEL2dTFHwVGJf7mt1lWaRKHKx92__jZGSmXlC-XhjXUDj9BAzyNRGn",
    },
    {
      id: "nema17-stepper-motor",
      name: "NEMA17 Stepper",
      specs: "High Torque 3D & CNC",
      tag: "1.8° Step",
      feature: "42N.cm Torque",
      price: 899,
      originalPrice: 1299,
      discount: "30% OFF",
      rating: 4.7,
      reviews: "650",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAWVF2urW2ijaygiVVeOlx3o__Hty8FKjoQeMgs6BsTyeKtwJZAGyucI6EAwZGP2v8S6Pr-MbWy-hf71-iSVhtqFc-_zDSM86Ssu4D7mNvL9V4eQZhv66V-tfViCZS3a8G3ID9DamC1HA8g1IjhckXIylTLwNZl6jcdxp3YUjSSx5fHOauYeJ_mVPrq30dDkc-CoBk4JVqy_ndqbDnDmDfjM658m8t1IsyAlJXCntBT4Tn-es9-FqkR",
    },
  ];

  return (
    <div className="flex flex-col w-full min-h-screen bg-background">
      {/* ========================================================================= */}
      {/* SECTION 1: CINEMATIC DARK HERO COMMAND SURFACE                            */}
      {/* ========================================================================= */}
      <section className="relative w-full bg-[#08090b] text-on-primary overflow-hidden pt-28 pb-16 lg:pt-32 lg:pb-20">
        {/* Ambient Neon Flares & Energy Gradients */}
        <div className="absolute -top-32 -left-20 w-96 h-96 bg-primary-container/20 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/4 right-1/4 w-[520px] h-[520px] bg-primary/25 rounded-full blur-[160px] pointer-events-none" />
        <div className="absolute -bottom-24 right-0 w-80 h-80 bg-primary-container/15 rounded-full blur-[120px] pointer-events-none" />
        {/* Background Blueprint Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />

        <div className="max-w-[1360px] mx-auto px-margin relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center min-h-[560px]">
            {/* Left Column: Copy & Command CTAs */}
            <div className="lg:col-span-7 flex flex-col items-start pr-0 lg:pr-8">
              {/* Status Tag */}
              <div className="inline-flex items-center gap-space-xs bg-surface-container-lowest/10 backdrop-blur-md px-space-md py-1.5 rounded-full mb-space-lg shadow-sm">
                <span className="w-2 h-2 rounded-full bg-primary-container animate-ping" />
                <span className="w-1.5 h-1.5 -ml-2.5 rounded-full bg-primary-container" />
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed font-bold">
                  BUILD • CREATE • INNOVATE
                </span>
              </div>

              {/* Main Hero Heading */}
              <h1 className="font-headline-xl text-headline-xl text-surface-container-lowest tracking-tight leading-[1.1] mb-space-md">
                Everything you need <br className="hidden sm:inline" />
                to{" "}
                <span className="text-primary-container drop-shadow-[0_0_24px_rgba(255,106,0,0.55)]">
                  build your ideas.
                </span>
              </h1>

              {/* Precision Sub-copy */}
              <p className="font-body-lg text-body-lg text-surface-container max-w-xl mb-space-xl leading-relaxed">
                Premium electronic components, development boards, sensors, modules, and micro-controllers — all in one place with ultra-fast express fulfillment.
              </p>

              {/* Dual CTAs */}
              <div className="flex flex-wrap items-center gap-space-md mb-space-xl">
                <Link
                  href="/catalog"
                  className="inline-flex items-center gap-space-xs bg-primary-container text-on-primary-fixed px-space-lg py-3 rounded-lg font-label-lg text-label-lg shadow-[0_0_28px_-4px_rgba(255,106,0,0.45)] hover:shadow-[0_0_36px_0px_rgba(255,106,0,0.65)] hover:bg-[#ff7b1a] transition-all transform active:scale-95"
                >
                  <span>Explore Components</span>
                  <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </Link>

                <button
                  onClick={() => setIsRexOpen(true)}
                  className="inline-flex items-center gap-space-xs bg-surface-container-lowest/10 hover:bg-surface-container-lowest/15 text-surface-container-lowest px-space-lg py-3 rounded-lg font-label-lg text-label-lg transition-all backdrop-blur-sm"
                >
                  <span className="material-symbols-outlined text-primary-fixed-dim text-lg">
                    play_circle
                  </span>
                  <span>Watch Video</span>
                </button>
              </div>

              {/* Quick Spec Callouts in Hero */}
              <div className="flex items-center gap-space-lg pt-space-xs text-secondary-fixed">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-primary-container text-base">bolt</span>
                  <span className="font-label-sm text-label-sm tracking-wide uppercase font-bold">Sub-48hr Dispatch</span>
                </div>
                <div className="h-3 w-px bg-surface-container-lowest/20" />
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-primary-container text-base">memory</span>
                  <span className="font-label-sm text-label-sm tracking-wide uppercase font-bold">Silicon Grade Q/C</span>
                </div>
                <div className="h-3 w-px bg-surface-container-lowest/20" />
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-primary-container text-base">terminal</span>
                  <span className="font-label-sm text-label-sm tracking-wide uppercase font-bold">Eagle &amp; KiCAD Ready</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive 3D Showcase & Floating Hardware HUD */}
            <div className="lg:col-span-5 relative flex items-center justify-center mt-space-lg lg:mt-0">
              <div className="absolute w-[440px] h-[440px] rounded-full bg-primary-container/10 filter blur-3xl pointer-events-none" />
              <div className="absolute w-[360px] h-[360px] rounded-full border border-primary-container/20 pointer-events-none animate-[spin_40s_linear_infinite]" />
              <div className="absolute w-[280px] h-[280px] rounded-full border border-surface-container-lowest/10 pointer-events-none" />

              {/* 3D Scene Viewport Container */}
              <div className="relative w-full max-w-[460px] h-[460px] flex items-center justify-center">
                {/* Procedural Three.js 3D ESP32 Assembly */}
                <ESP32ThreeScene />

                {/* Floating Hardware HUD Overlay Badge (Top Right) */}
                <div className="absolute top-4 right-2 z-20 bg-[#121316]/90 backdrop-blur-md px-4 py-3 rounded-xl shadow-2xl pointer-events-none max-w-[190px]">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-label-sm text-label-sm text-primary-fixed uppercase tracking-wider font-bold">
                      ESP32 Dev
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="space-y-1 font-body-sm text-[11px] leading-tight text-secondary-fixed">
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs text-primary-container">wifi</span>
                      <span>Wi-Fi + BLE 4.2</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs text-primary-container">speed</span>
                      <span>Dual Core 240MHz</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs text-primary-container">battery_saver</span>
                      <span>Ultra-Low Power</span>
                    </div>
                  </div>
                </div>

                {/* View Mode Switcher Pills (Bottom Center) */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 bg-[#121316]/95 backdrop-blur-lg px-2 py-1 rounded-full shadow-xl">
                  <button className="px-3 py-1 rounded-full bg-primary-container text-on-primary-fixed font-label-sm text-label-sm flex items-center gap-1 transition-transform active:scale-95">
                    <span className="material-symbols-outlined text-xs">view_in_ar</span>
                    <span>3D View</span>
                  </button>
                  <Link
                    href="/product/esp32-devkit-v1"
                    className="px-3 py-1 rounded-full text-secondary-fixed hover:text-surface-container-lowest font-label-sm text-label-sm flex items-center gap-1 transition-colors"
                  >
                    <span className="material-symbols-outlined text-xs">360</span>
                    <span>360° Spin</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Highlights Ribbon (Below Hero Grid) */}
          <div className="mt-14 pt-8 grid grid-cols-2 lg:grid-cols-4 gap-gutter bg-surface-container-lowest/[0.04] backdrop-blur-md rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-space-md">
              <div className="w-11 h-11 rounded-xl bg-primary-container/15 flex items-center justify-center flex-shrink-0 text-primary-container">
                <span className="material-symbols-outlined text-2xl">bolt</span>
              </div>
              <div>
                <div className="font-label-lg text-label-lg text-surface-container-lowest">Pan-India Express</div>
                <div className="font-body-sm text-body-sm text-secondary-fixed">Sub-48hr door dispatch</div>
              </div>
            </div>

            <div className="flex items-center gap-space-md">
              <div className="w-11 h-11 rounded-xl bg-primary-container/15 flex items-center justify-center flex-shrink-0 text-primary-container">
                <span className="material-symbols-outlined text-2xl">verified</span>
              </div>
              <div>
                <div className="font-label-lg text-label-lg text-surface-container-lowest">100% Genuine Silicon</div>
                <div className="font-body-sm text-body-sm text-secondary-fixed">Factory reel guaranteed</div>
              </div>
            </div>

            <div className="flex items-center gap-space-md">
              <div className="w-11 h-11 rounded-xl bg-primary-container/15 flex items-center justify-center flex-shrink-0 text-primary-container">
                <span className="material-symbols-outlined text-2xl">support_agent</span>
              </div>
              <div>
                <div className="font-label-lg text-label-lg text-surface-container-lowest">Expert Maker Support</div>
                <div className="font-body-sm text-body-sm text-secondary-fixed">Hardware engineers on-call</div>
              </div>
            </div>

            <div className="flex items-center gap-space-md">
              <div className="w-11 h-11 rounded-xl bg-primary-container/15 flex items-center justify-center flex-shrink-0 text-primary-container">
                <span className="material-symbols-outlined text-2xl">lock</span>
              </div>
              <div>
                <div className="font-label-lg text-label-lg text-surface-container-lowest">Escrow Protection</div>
                <div className="font-body-sm text-body-sm text-secondary-fixed">Safe silicon checkout</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: SHOP BY CATEGORY                                               */}
      {/* ========================================================================= */}
      <section className="w-full bg-surface-container-lowest py-space-xl">
        <div className="max-w-[1360px] mx-auto px-margin">
          <div className="flex items-end justify-between mb-space-lg">
            <div>
              <div className="font-label-sm text-label-sm text-primary uppercase tracking-wider mb-1 font-bold">
                Catalog Hierarchy
              </div>
              <h2 className="font-headline-md text-headline-md text-on-surface">Shop by Category</h2>
            </div>
            <div className="flex items-center gap-space-md">
              <Link
                href="/catalog"
                className="font-label-lg text-label-lg text-primary hover:text-on-primary-container flex items-center gap-1 group"
              >
                <span>View All</span>
                <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </Link>
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={() => scrollCategory(-260)}
                  aria-label="Previous Category"
                  className="w-9 h-9 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-base">arrow_back</span>
                </button>
                <button
                  onClick={() => scrollCategory(260)}
                  aria-label="Next Category"
                  className="w-9 h-9 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-base">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>

          <div
            ref={categoryTrackRef}
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-gutter overflow-x-auto pb-4 scroll-smooth"
          >
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/catalog?category=${encodeURIComponent(cat.id)}`}
                className={`group flex flex-col items-center p-space-md rounded-xl text-center transition-all hover:-translate-y-1 ${
                  cat.active
                    ? "bg-surface-container-lowest shadow-md ring-2 ring-primary-container"
                    : "bg-surface-container-low shadow-sm hover:shadow-md"
                }`}
              >
                <div className="w-16 h-16 rounded-lg bg-surface-container flex items-center justify-center mb-space-sm group-hover:bg-primary-fixed/30 transition-colors p-2">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-contain" />
                </div>
                <span className={`font-label-md text-label-md text-on-surface ${cat.active ? "font-bold" : ""}`}>
                  {cat.name}
                </span>
                <span className="font-body-sm text-[11px] text-secondary mt-0.5">{cat.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: TRENDING HARDWARE & LABORATORY CATALOG GRID                    */}
      {/* ========================================================================= */}
      <section className="w-full bg-background py-space-xl">
        <div className="max-w-[1360px] mx-auto px-margin">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md mb-space-xl">
            <div className="flex items-center gap-space-lg">
              <h2 className="font-headline-md text-headline-md text-on-surface">Trending Now</h2>
              <div className="flex items-center gap-space-sm">
                {(["Popular", "New Arrivals", "Best Sellers"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`font-label-lg text-label-lg pb-1 border-b-2 transition-colors ${
                      activeTab === tab
                        ? "text-primary border-primary font-bold"
                        : "text-secondary hover:text-on-surface border-transparent"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <Link
              href="/catalog"
              className="font-label-lg text-label-lg text-primary hover:text-on-primary-container flex items-center gap-1 group"
            >
              <span>Explore Entire Catalog</span>
              <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-gutter">
            {trendingList.map((product) => {
              const isWishlisted = wishlist.includes(product.id);
              return (
                <div
                  key={product.id}
                  className="group bg-surface-container-lowest rounded-2xl p-space-md shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative"
                >
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    aria-label="Add to Wishlist"
                    className={`absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center transition-colors ${
                      isWishlisted ? "text-error" : "text-secondary hover:text-error"
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">favorite</span>
                  </button>

                  <div>
                    <Link
                      href={`/product/${product.id}`}
                      className="w-full aspect-square rounded-xl bg-surface-container-low/60 flex items-center justify-center p-4 mb-space-md group-hover:scale-[1.02] transition-transform block"
                    >
                      <img src={product.image} alt={product.name} className="max-h-full max-w-full object-contain" />
                    </Link>

                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span className="px-2 py-0.5 bg-primary-fixed/50 text-on-primary-fixed-variant rounded font-label-sm text-[10px] font-bold">
                        {product.tag}
                      </span>
                      <span className="px-2 py-0.5 bg-surface-container text-secondary rounded font-label-sm text-[10px]">
                        {product.feature}
                      </span>
                    </div>

                    <Link href={`/product/${product.id}`}>
                      <h3 className="font-headline-sm text-sm text-on-surface font-bold leading-tight mb-1 truncate hover:text-primary transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="font-body-sm text-xs text-secondary truncate mb-2">{product.specs}</p>

                    <div className="flex items-center gap-1 text-amber-500 mb-3">
                      <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>
                        star
                      </span>
                      <span className="font-label-sm text-xs text-on-surface font-bold">{product.rating}</span>
                      <span className="font-body-sm text-[11px] text-secondary">({product.reviews})</span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <div className="flex items-baseline gap-1.5 mb-2.5">
                      <span className="font-headline-sm text-lg font-bold text-on-surface">₹{product.price}</span>
                      <span className="font-body-sm text-xs line-through text-secondary">₹{product.originalPrice}</span>
                      <span className="font-label-sm text-[11px] text-emerald-600 font-bold">{product.discount}</span>
                    </div>

                    <button
                      onClick={() => handleAddToCart(product)}
                      className="w-full bg-primary-container hover:bg-[#ff7b1a] text-on-primary-fixed py-2 rounded-lg font-label-md text-label-md flex items-center justify-center gap-1.5 transition-all shadow-[0_2px_12px_rgba(255,106,0,0.25)] active:scale-95"
                    >
                      <span className="material-symbols-outlined text-sm">shopping_cart</span>
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {/* BENTO CARD 6: Build Smarter Promotional Showcase Card */}
            <div className="bg-gradient-to-br from-[#121316] via-[#1a1c23] to-[#08090b] rounded-2xl p-space-md text-surface-container-lowest shadow-xl flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute -top-12 -right-12 w-36 h-36 bg-primary-container/30 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-1 bg-surface-container-lowest/10 backdrop-blur-md px-2.5 py-0.5 rounded-full mb-space-sm text-[10px] font-label-sm text-primary-fixed uppercase tracking-wider">
                  <span>Robotics &amp; AI</span>
                </div>
                <h3 className="font-headline-sm text-lg font-bold leading-tight text-surface-container-lowest mb-1">
                  Build Smarter with Partsly
                </h3>
                <p className="font-body-sm text-xs text-secondary-fixed mb-space-md">
                  Over 10,000 components with verified pinout diagrams, KiCad libraries, and firmware boilerplate.
                </p>
              </div>

              <div className="relative z-10 w-full h-28 my-auto rounded-xl overflow-hidden shadow-inner flex items-center justify-center bg-[#08090b]/60 p-2">
                <img
                  className="max-h-full max-w-full object-contain"
                  alt="Autonomous Rover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCyOZZAt_tIVCXXE5B2o3yy89HSfh96i9avs68ETgplQJZ3ZMqA1xTTRetQm-Xad8lh-db101qyiUjZ9-hlwo8wgBjMEkGmsTHtOgwKQXTex7Dc7ntGaxl8DDknrqSnyL0LvCYAcTDF7E8tOSnOtUItMjV5n2Da-la9-xc3jaaWnanE_YzV_yKnVCD20B1C13orQ0G0ADvJxUkyCNgjZQDfkI2ySOAflaKy3kfRJKmHzq_cH6ismtWm"
                />
              </div>

              <div className="relative z-10 pt-space-sm">
                <Link
                  href="/projects"
                  className="w-full bg-primary-container hover:bg-[#ff7b1a] text-on-primary-fixed py-2 rounded-lg font-label-md text-label-md flex items-center justify-center gap-1.5 transition-all shadow-[0_0_20px_rgba(255,106,0,0.35)] active:scale-95"
                >
                  <span>Explore Projects</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 4: REX AI COPILOT TEASER (Cinematic Command Hub)                  */}
      {/* ========================================================================= */}
      <section className="w-full bg-surface-container-lowest py-space-xl">
        <div className="max-w-[1360px] mx-auto px-margin">
          <div className="relative rounded-3xl bg-gradient-to-r from-[#0c0d10] via-[#14151b] to-[#08090b] text-surface-container-lowest p-8 lg:p-12 overflow-hidden shadow-2xl">
            <div className="absolute -right-20 -bottom-20 w-[420px] h-[420px] bg-primary-container/20 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute left-1/3 top-0 w-80 h-80 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center">
              <div className="lg:col-span-4 flex flex-col items-center sm:items-start">
                <div className="flex items-center gap-space-md mb-space-md">
                  <div className="relative w-16 h-16 rounded-2xl bg-[#1e2029] flex items-center justify-center shadow-lg border-2 border-primary-container/40">
                    <span className="material-symbols-outlined text-3xl text-primary-container animate-pulse">neurology</span>
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full ring-2 ring-[#0c0d10]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-headline-sm text-xl text-surface-container-lowest font-bold">Partsly Rex</span>
                      <span className="px-2 py-0.5 bg-primary-container text-on-primary-fixed rounded-full text-[10px] font-label-sm font-bold uppercase">
                        v2.4 AI
                      </span>
                    </div>
                    <div className="font-body-sm text-xs text-secondary-fixed">Hardware Copilot &amp; Circuit Architect</div>
                  </div>
                </div>

                <div className="space-y-2 mt-2 w-full text-secondary-fixed font-body-sm text-xs">
                  <div className="flex items-center gap-2 bg-[#181921] px-3 py-2 rounded-lg">
                    <span className="material-symbols-outlined text-primary-container text-sm">memory</span>
                    <span>Automated Pinout &amp; Voltage Compatibility</span>
                  </div>
                  <div className="flex items-center gap-2 bg-[#181921] px-3 py-2 rounded-lg">
                    <span className="material-symbols-outlined text-primary-container text-sm">account_tree</span>
                    <span>BOM Optimization &amp; Alternative Sourcing</span>
                  </div>
                  <div className="flex items-center gap-2 bg-[#181921] px-3 py-2 rounded-lg">
                    <span className="material-symbols-outlined text-primary-container text-sm">code</span>
                    <span>Instant C++ / MicroPython Driver Stubs</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 flex flex-col justify-center mt-6 lg:mt-0 pl-0 lg:pl-6">
                <div className="inline-flex items-center gap-1.5 text-primary-fixed font-label-sm text-xs tracking-wider uppercase mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-container" />
                  <span>Intelligent Hardware Engineering</span>
                </div>
                <h3 className="font-headline-md text-2xl lg:text-3xl text-surface-container-lowest font-bold mb-space-sm leading-tight">
                  Design, validate, and wire your next PCB with Rex AI.
                </h3>
                <p className="font-body-md text-sm text-secondary-fixed mb-space-lg leading-relaxed max-w-2xl">
                  Rex analyzes your schematic requirements in real-time, calculates buck regulator power envelopes, detects logic level mismatches (3.3V vs 5V), and bundles exact components directly into your cart.
                </p>

                <div className="bg-[#101116] rounded-xl p-3 shadow-inner flex flex-col sm:flex-row items-center gap-3">
                  <div className="flex items-center gap-2 w-full pl-2">
                    <span className="material-symbols-outlined text-primary-container text-base">terminal</span>
                    <input
                      onClick={() => setIsRexOpen(true)}
                      className="w-full bg-transparent text-secondary-fixed font-body-sm text-xs focus:outline-none cursor-pointer"
                      readOnly
                      type="text"
                      value="Rex, build me an IoT Smart Energy Monitor with ESP32 and OLED display..."
                    />
                  </div>
                  <button
                    onClick={() => setIsRexOpen(true)}
                    className="w-full sm:w-auto flex-shrink-0 inline-flex items-center justify-center gap-2 bg-primary-container hover:bg-[#ff7b1a] text-on-primary-fixed px-space-lg py-2.5 rounded-lg font-label-md text-label-md shadow-[0_0_20px_rgba(255,106,0,0.35)] transition-all cursor-pointer"
                  >
                    <span>Chat with Rex</span>
                    <span className="material-symbols-outlined text-sm">auto_awesome</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-space-md">
                  <span className="text-[11px] font-label-sm text-secondary-fixed">Try asking:</span>
                  <button
                    onClick={() => setIsRexOpen(true)}
                    className="bg-[#181921] hover:bg-[#20222d] text-surface-container-lowest px-2.5 py-1 rounded-full text-[11px] font-label-sm transition-colors cursor-pointer"
                  >
                    &ldquo;ESP32 deep sleep battery circuit&rdquo;
                  </button>
                  <button
                    onClick={() => setIsRexOpen(true)}
                    className="bg-[#181921] hover:bg-[#20222d] text-surface-container-lowest px-2.5 py-1 rounded-full text-[11px] font-label-sm transition-colors cursor-pointer"
                  >
                    &ldquo;Replace L298N with low-loss MOSFET driver&rdquo;
                  </button>
                  <button
                    onClick={() => setIsRexOpen(true)}
                    className="bg-[#181921] hover:bg-[#20222d] text-surface-container-lowest px-2.5 py-1 rounded-full text-[11px] font-label-sm transition-colors cursor-pointer"
                  >
                    &ldquo;I2C pull-up resistor calculation&rdquo;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Notification Toast */}
      {addedItemNotice && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-space-md bg-inverse-surface text-inverse-on-surface px-space-md py-space-sm rounded-xl shadow-xl animate-in slide-in-from-bottom duration-300">
          <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container">
            <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
              check
            </span>
          </div>
          <div>
            <p className="font-label-md text-label-md">Added to Cart!</p>
            <p className="font-body-sm text-body-sm text-surface-variant truncate max-w-xs">{addedItemNotice}</p>
          </div>
        </div>
      )}

      <RexAssistantModal isOpen={isRexOpen} onClose={() => setIsRexOpen(false)} />
    </div>
  );
}
