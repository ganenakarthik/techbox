"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play, Volume2, VolumeX } from "lucide-react";

interface HardwareItem {
  id: string;
  name: string;
  spec: string;
  detail: string;
  badge: string;
  href: string;
  accent: string;
}

const HARDWARE_SPECS: Record<string, HardwareItem> = {
  arduino: {
    id: "arduino",
    name: "Arduino Uno R3",
    spec: "ATmega328P · 16 MHz · 5V",
    detail: "14 Digital I/O · 6 Analog · USB-B",
    badge: "MCU",
    href: "/catalog?search=Arduino+Uno",
    accent: "#FF6B1A",
  },
  breadboard: {
    id: "breadboard",
    name: "830-Pt Breadboard",
    spec: "MB-102 · Dual Power Rails",
    detail: "ABS Body · 2.54mm Pitch · Spring Clips",
    badge: "PROTO",
    href: "/catalog?search=Breadboard",
    accent: "#22D3EE",
  },
  esp32: {
    id: "esp32",
    name: "ESP32-WROOM-32",
    spec: "Dual-Core 240 MHz · Wi-Fi + BLE",
    detail: "4MB Flash · 30/38-Pin DevKit · 3.3V",
    badge: "RF / IOT",
    href: "/catalog?search=ESP32",
    accent: "#22D3EE",
  },
  ultrasonic: {
    id: "ultrasonic",
    name: "HC-SR04 Sensor",
    spec: "Ultrasonic · 2 cm – 400 cm",
    detail: "40 kHz · ±3mm Accuracy · 5V Logic",
    badge: "SENSOR",
    href: "/catalog?search=HC-SR04",
    accent: "#FF6B1A",
  },
  motor: {
    id: "motor",
    name: "12V DC Gear Motor",
    spec: "Brushed Metal · High Torque",
    detail: "12V DC · 300 RPM · 6mm D-Shaft",
    badge: "DRIVE",
    href: "/catalog?category=Motors",
    accent: "#E4E4E7",
  },
};

function Breadboard3DSvg() {
  return (
    <svg
      viewBox="0 0 360 220"
      className="w-full h-full drop-shadow-[0_24px_38px_rgba(0,0,0,0.85)] overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bbTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5F5F4" />
          <stop offset="55%" stopColor="#D6D3D1" />
          <stop offset="100%" stopColor="#A8A29E" />
        </linearGradient>
        <linearGradient id="bbSideLeft" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#57534E" />
          <stop offset="100%" stopColor="#292524" />
        </linearGradient>
        <linearGradient id="bbSideRight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#78716C" />
          <stop offset="100%" stopColor="#44403C" />
        </linearGradient>
        <linearGradient id="bbTrench" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#78716C" />
          <stop offset="100%" stopColor="#44403C" />
        </linearGradient>
        <radialGradient id="ledGreenGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4ADE80" stopOpacity="1" />
          <stop offset="40%" stopColor="#22C55E" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ledRedGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FB7185" stopOpacity="1" />
          <stop offset="40%" stopColor="#EF4444" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Isometric 830-Point Breadboard Body */}
      <g transform="translate(18, 22)">
        {/* Left extruded side */}
        <polygon points="10,96 155,172 155,190 10,114" fill="url(#bbSideLeft)" />
        {/* Right extruded side */}
        <polygon points="155,172 316,90 316,108 155,190" fill="url(#bbSideRight)" />
        {/* Top surface */}
        <polygon
          points="171,14 316,90 155,172 10,96"
          fill="url(#bbTopGrad)"
          stroke="#FFFFFF"
          strokeOpacity="0.35"
          strokeWidth="1"
        />

        {/* Subtle warm orange & cyan rim highlights */}
        <polyline
          points="10,96 171,14 316,90"
          fill="none"
          stroke="#22D3EE"
          strokeOpacity="0.5"
          strokeWidth="1.2"
        />
        <polyline
          points="155,172 316,90"
          fill="none"
          stroke="#FF6B1A"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />

        {/* Power rail stripes (Red & Blue) */}
        <line x1="28" y1="88" x2="168" y2="17" stroke="#EF4444" strokeWidth="1.6" strokeOpacity="0.85" />
        <line x1="36" y1="92" x2="176" y2="21" stroke="#3B82F6" strokeWidth="1.6" strokeOpacity="0.85" />
        <line x1="142" y1="158" x2="294" y2="80" stroke="#EF4444" strokeWidth="1.6" strokeOpacity="0.85" />
        <line x1="150" y1="162" x2="302" y2="84" stroke="#3B82F6" strokeWidth="1.6" strokeOpacity="0.85" />

        {/* Center IC trench */}
        <polygon points="88,128 238,52 246,56 96,132" fill="url(#bbTrench)" opacity="0.85" />

        {/* Matrix of tie-point holes */}
        <g fill="#27272A" opacity="0.72">
          {Array.from({ length: 16 }).map((_, col) => {
            const tx = col / 15;
            const bx = 42 + tx * 145;
            const by = 98 - tx * 73;
            return (
              <React.Fragment key={col}>
                {[0, 1, 2, 3].map((row) => (
                  <ellipse
                    key={`u-${col}-${row}`}
                    cx={bx + row * 7.8}
                    cy={by + row * 4.2}
                    rx="1.7"
                    ry="1.05"
                  />
                ))}
                {[0, 1, 2, 3].map((row) => (
                  <ellipse
                    key={`l-${col}-${row}`}
                    cx={bx + 54 + row * 7.8}
                    cy={by + 28 + row * 4.2}
                    rx="1.7"
                    ry="1.05"
                  />
                ))}
              </React.Fragment>
            );
          })}
        </g>

        {/* Axial resistors */}
        <g strokeLinecap="round">
          <line x1="108" y1="110" x2="132" y2="122" stroke="#D4D4D8" strokeWidth="1.6" />
          <rect
            x="114"
            y="112"
            width="14"
            height="6"
            rx="2.5"
            transform="rotate(26 121 115)"
            fill="#E7D3B7"
            stroke="#92400E"
            strokeWidth="0.6"
          />
          <line x1="176" y1="74" x2="202" y2="87" stroke="#D4D4D8" strokeWidth="1.6" />
          <rect
            x="182"
            y="77"
            width="14"
            height="6"
            rx="2.5"
            transform="rotate(26 189 80)"
            fill="#E7D3B7"
            stroke="#92400E"
            strokeWidth="0.6"
          />
        </g>

        {/* Colorful Arched Jumper Wires */}
        <g fill="none" strokeLinecap="round">
          {/* Orange high arch */}
          <path
            d="M 86 92 C 110 18, 178 14, 212 68"
            stroke="#FF6B1A"
            strokeWidth="4.2"
            opacity="0.95"
          />
          <path
            d="M 86 92 C 110 18, 178 14, 212 68"
            stroke="#FDBA74"
            strokeWidth="1.3"
            opacity="0.7"
          />

          {/* Cyan medium arch */}
          <path
            d="M 118 112 C 134 46, 200 42, 232 96"
            stroke="#06B6D4"
            strokeWidth="3.8"
          />
          <path
            d="M 118 112 C 134 46, 200 42, 232 96"
            stroke="#A5F3FC"
            strokeWidth="1.1"
            opacity="0.75"
          />

          {/* Yellow low arch */}
          <path
            d="M 148 122 C 172 68, 224 62, 258 98"
            stroke="#FACC15"
            strokeWidth="3.4"
          />

          {/* Red wire to rail */}
          <path
            d="M 66 100 C 56 54, 108 32, 148 48"
            stroke="#EF4444"
            strokeWidth="3.2"
          />

          {/* Green jumper */}
          <path
            d="M 192 108 C 216 56, 260 54, 274 90"
            stroke="#22C55E"
            strokeWidth="3.2"
          />
        </g>

        {/* Glowing Green LED (blinks softly) */}
        <g transform="translate(154, 96)">
          <circle cx="0" cy="-12" r="24" fill="url(#ledGreenGlow)" className="partsly-led-green" />
          <line x1="-2.5" y1="-2" x2="-2.5" y2="8" stroke="#A1A1AA" strokeWidth="1.5" />
          <line x1="2.5" y1="-2" x2="2.5" y2="8" stroke="#A1A1AA" strokeWidth="1.5" />
          <path d="M -6 -2 L -6 -13 A 6 6 0 0 1 6 -13 L 6 -2 Z" fill="#22C55E" className="partsly-led-green" />
          <circle cx="-2" cy="-14" r="2" fill="#DCFCE7" opacity="0.9" />
        </g>

        {/* Glowing Red LED (blinks out of phase) */}
        <g transform="translate(226, 76)">
          <circle cx="0" cy="-12" r="24" fill="url(#ledRedGlow)" className="partsly-led-red" />
          <line x1="-2.5" y1="-2" x2="-2.5" y2="8" stroke="#A1A1AA" strokeWidth="1.5" />
          <line x1="2.5" y1="-2" x2="2.5" y2="8" stroke="#A1A1AA" strokeWidth="1.5" />
          <path d="M -6 -2 L -6 -13 A 6 6 0 0 1 6 -13 L 6 -2 Z" fill="#EF4444" className="partsly-led-red" />
          <circle cx="-2" cy="-14" r="2" fill="#FFE4E6" opacity="0.9" />
        </g>
      </g>
    </svg>
  );
}

function DCMotor3DSvg() {
  return (
    <svg
      viewBox="0 0 240 200"
      className="w-full h-full drop-shadow-[0_24px_34px_rgba(0,0,0,0.85)] overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="motorBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F4F4F5" />
          <stop offset="22%" stopColor="#A1A1AA" />
          <stop offset="48%" stopColor="#52525B" />
          <stop offset="72%" stopColor="#D4D4D8" />
          <stop offset="100%" stopColor="#27272A" />
        </linearGradient>
        <linearGradient id="motorCapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E4E4E7" />
          <stop offset="50%" stopColor="#71717A" />
          <stop offset="100%" stopColor="#3F3F46" />
        </linearGradient>
        <linearGradient id="motorShaftGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id="copperGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="55%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#7C2D12" />
        </linearGradient>
      </defs>

      <g transform="rotate(-18 120 100)">
        {/* Rear copper/brass terminal tabs */}
        <rect x="210" y="76" width="16" height="8" rx="1.5" fill="url(#copperGrad)" />
        <rect x="210" y="106" width="16" height="8" rx="1.5" fill="url(#copperGrad)" />

        {/* Machined D-shaft */}
        <rect x="14" y="92" width="58" height="12" rx="2" fill="url(#motorShaftGrad)" />
        <ellipse cx="14" cy="98" rx="3" ry="6" fill="#E2E8F0" />

        {/* Front bearing boss */}
        <ellipse cx="72" cy="98" rx="8" ry="18" fill="#52525B" stroke="#D4D4D8" strokeWidth="1" />
        <rect x="64" y="80" width="12" height="36" fill="url(#motorBodyGrad)" />

        {/* Main brushed steel motor cylinder */}
        <rect
          x="76"
          y="50"
          width="124"
          height="96"
          rx="6"
          fill="url(#motorBodyGrad)"
          stroke="#FFFFFF"
          strokeOpacity="0.2"
          strokeWidth="1"
        />

        {/* Subtle warm orange rim highlight on bottom */}
        <line x1="80" y1="143" x2="196" y2="143" stroke="#FF6B1A" strokeOpacity="0.55" strokeWidth="1.5" />
        {/* Cool cyan rim highlight on top */}
        <line x1="80" y1="52" x2="196" y2="52" stroke="#22D3EE" strokeOpacity="0.4" strokeWidth="1.2" />

        {/* Gearbox seam ring */}
        <ellipse cx="118" cy="98" rx="6" ry="48" fill="none" stroke="#18181B" strokeOpacity="0.5" strokeWidth="2" />
        <ellipse cx="120" cy="98" rx="6" ry="48" fill="none" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="0.9" />

        {/* Front face cap */}
        <ellipse cx="76" cy="98" rx="18" ry="48" fill="url(#motorCapGrad)" stroke="#E4E4E7" strokeOpacity="0.4" strokeWidth="1" />
        {/* Mounting screw holes */}
        <circle cx="72" cy="70" r="3.4" fill="#18181B" />
        <circle cx="72" cy="126" r="3.4" fill="#18181B" />
        <circle cx="84" cy="98" r="14" fill="none" stroke="#27272A" strokeWidth="1.5" />

        {/* Brushed metal cooling vents */}
        {[78, 86, 94, 102, 110].map((y, i) => (
          <rect
            key={i}
            x="156"
            y={y}
            width="28"
            height="3.2"
            rx="1.5"
            fill="#18181B"
            opacity="0.72"
          />
        ))}

        {/* Rear end cap */}
        <ellipse cx="200" cy="98" rx="15" ry="48" fill="#27272A" stroke="#71717A" strokeWidth="1" />
      </g>
    </svg>
  );
}

export function PartslyInteractiveHeroBanner() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const bgLayerRef = useRef<HTMLDivElement>(null);
  const echoLayerRef = useRef<HTMLDivElement>(null);
  const arduinoLayerRef = useRef<HTMLDivElement>(null);
  const breadboardLayerRef = useRef<HTMLDivElement>(null);
  const esp32LayerRef = useRef<HTMLDivElement>(null);
  const ultrasonicLayerRef = useRef<HTMLDivElement>(null);
  const motorLayerRef = useRef<HTMLDivElement>(null);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [lockedId, setLockedId] = useState<string | null>(null);
  const [showStockPill, setShowStockPill] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const currentFocusId = lockedId || activeId;

  // Smooth 60fps mouse-reactive parallax across depth layers (no React re-render per frame)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const applyTransform = (node: HTMLDivElement | null, mx: number, my: number, depth: number) => {
      if (!node) return;
      node.style.transform = `translate3d(${(mx * depth).toFixed(2)}px, ${(my * depth).toFixed(2)}px, 0)`;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.085;
      currentY += (targetY - currentY) * 0.085;

      applyTransform(bgLayerRef.current, currentX, currentY, -10);
      applyTransform(echoLayerRef.current, currentX, currentY, -18);
      applyTransform(ultrasonicLayerRef.current, currentX, currentY, 18);
      applyTransform(arduinoLayerRef.current, currentX, currentY, 26);
      applyTransform(breadboardLayerRef.current, currentX, currentY, 34);
      applyTransform(esp32LayerRef.current, currentX, currentY, 42);
      applyTransform(motorLayerRef.current, currentX, currentY, 28);

      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setIsVideoPlaying(true);
    } else {
      v.pause();
      setIsVideoPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
  };

  const handleCtaClick = () => {
    setShowStockPill(true);
  };

  const toggleComponentSelect = (id: string) => {
    setLockedId((prev) => (prev === id ? null : id));
  };

  const renderTooltip = (item: HardwareItem, alignClass = "left-1/2 -translate-x-1/2") => {
    const visible = currentFocusId === item.id;
    return (
      <div
        className={`pointer-events-none absolute -top-14 ${alignClass} z-40 transition-all duration-200 ${
          visible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-2 scale-95"
        }`}
      >
        <div className="whitespace-nowrap rounded-lg border border-white/15 bg-[#0B0B0D]/95 px-3 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.65)] backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: item.accent, boxShadow: `0 0 8px ${item.accent}` }}
            />
            <span className="font-jetbrains text-[11px] font-semibold tracking-wide text-white">
              {item.name}
            </span>
            <span className="rounded bg-white/10 px-1 py-0.5 font-jetbrains text-[9px] font-medium tracking-wider text-zinc-300">
              {item.badge}
            </span>
          </div>
          <div className="mt-0.5 font-jetbrains text-[10px] text-zinc-400">
            {item.spec}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      aria-label="Partsly Interactive Hardware Hero"
      className="relative w-full bg-[#0B0B0D] py-4 sm:py-6 overflow-hidden border-y border-white/10"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex justify-center">
        <div
          ref={containerRef}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLockedId(null);
          }}
          className="partsly-hero-stage relative w-full max-w-[1280px] min-h-[540px] lg:h-[500px] lg:min-h-[500px] rounded-[24px] overflow-hidden bg-[#0B0B0D] border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.55)] select-none"
        >
          {/* Layer 0: High-Quality Background Video + Ambient Glow */}
          <div
            ref={bgLayerRef}
            className="pointer-events-none absolute -inset-4 will-change-transform"
          >
            <video
              ref={videoRef}
              src="/videos/partsly-hero.mp4"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              className="w-full h-full object-cover opacity-[0.42] contrast-[1.08] saturate-[1.05]"
            />

            {/* Subtle radial ambient lighting */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 68% 42%, rgba(255, 107, 26, 0.20) 0%, rgba(255, 107, 26, 0.04) 36%, transparent 64%), radial-gradient(circle at 88% 72%, rgba(34, 211, 238, 0.14) 0%, transparent 48%), radial-gradient(circle at 18% 18%, rgba(255, 107, 26, 0.09) 0%, transparent 44%)",
              }}
            />
          </div>

          {/* Layer 1: Animated PCB Circuit Traces with Traveling Orange & Cyan Pulses */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
            viewBox="0 0 1280 500"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <g stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1" fill="none">
              <path d="M 480 60 H 640 L 690 110 H 920 L 960 70 H 1280" />
              <path d="M 520 430 H 710 L 760 380 H 1040 L 1090 430 H 1280" />
              <path d="M 420 260 H 590 L 640 210 H 860 L 910 260 H 1280" />
              <path d="M 740 0 V 90 L 790 140 V 330 L 840 380 V 500" />
              <path d="M 1030 0 V 130 L 980 180 V 300 L 1040 360 V 500" />
              <circle cx="640" cy="60" r="3" fill="#0B0B0D" />
              <circle cx="920" cy="110" r="3" fill="#0B0B0D" />
              <circle cx="760" cy="380" r="3" fill="#0B0B0D" />
              <circle cx="860" cy="210" r="3" fill="#0B0B0D" />
              <circle cx="980" cy="180" r="3" fill="#0B0B0D" />
            </g>

            {/* Traveling Signal Pulses */}
            <path
              d="M 480 60 H 640 L 690 110 H 920 L 960 70 H 1280"
              fill="none"
              stroke="#FF6B1A"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="partsly-trace-pulse-orange"
            />
            <path
              d="M 520 430 H 710 L 760 380 H 1040 L 1090 430 H 1280"
              fill="none"
              stroke="#22D3EE"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="partsly-trace-pulse-cyan"
            />
            <path
              d="M 420 260 H 590 L 640 210 H 860 L 910 260 H 1280"
              fill="none"
              stroke="#FF6B1A"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="partsly-trace-pulse-orange-slow"
            />
          </svg>

          {/* Layer 2: Blurred Depth Echoes in Upper & Lower Periphery */}
          <div
            ref={echoLayerRef}
            className="pointer-events-none hidden lg:block absolute inset-0 will-change-transform"
            aria-hidden="true"
          >
            <img
              src="/products/hero-stage/esp32-wroom-32.jpg"
              alt=""
              className="absolute top-[-34px] right-[16%] w-[150px] opacity-[0.26] blur-[3.5px] mix-blend-screen rotate-[-22deg] partsly-float-echo-a"
            />
            <img
              src="/products/hero-stage/arduino-uno-r3.jpg"
              alt=""
              className="absolute bottom-[-44px] left-[40%] w-[165px] opacity-[0.22] blur-[4px] mix-blend-screen rotate-[18deg] partsly-float-echo-b"
            />
            <img
              src="/products/hero-stage/hc-sr04.jpg"
              alt=""
              className="absolute bottom-[-22px] right-[11%] w-[140px] opacity-[0.22] blur-[4px] mix-blend-screen rotate-[12deg] partsly-float-echo-a"
            />
          </div>

          {/* Left-to-Right Dark Readability Gradient */}
          <div
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                "linear-gradient(90deg, #0B0B0D 0%, rgba(11,11,13,0.93) 34%, rgba(11,11,13,0.58) 54%, rgba(11,11,13,0.16) 80%, rgba(11,11,13,0.34) 100%)",
            }}
          />

          {/* Layer 3: Foreground 3D Hardware Stage (Right & Center) */}
          <div className="relative lg:absolute inset-0 z-20 hidden lg:block pointer-events-none">
            {/* HC-SR04 Ultrasonic Sensor (Top-Center) */}
            <div
              ref={ultrasonicLayerRef}
              className="absolute top-[16px] left-[48%] w-[180px] will-change-transform pointer-events-auto"
            >
              <button
                type="button"
                onMouseEnter={() => setActiveId("ultrasonic")}
                onMouseLeave={() => setActiveId(null)}
                onClick={() => toggleComponentSelect("ultrasonic")}
                aria-label="Inspect HC-SR04 Ultrasonic Sensor"
                className={`group relative w-full transition-all duration-300 partsly-float-4 cursor-pointer focus:outline-none ${
                  currentFocusId === "ultrasonic"
                    ? "scale-[1.08] brightness-125 drop-shadow-[0_0_24px_rgba(255,107,26,0.5)] z-30"
                    : "hover:scale-[1.04]"
                }`}
              >
                {renderTooltip(HARDWARE_SPECS.ultrasonic)}
                <img
                  src="/products/hero-stage/hc-sr04.jpg"
                  alt="HC-SR04 Ultrasonic Distance Sensor"
                  className="w-full h-auto mix-blend-lighten rounded-2xl partsly-img-feather"
                  draggable={false}
                />
              </button>
            </div>

            {/* Arduino Uno R3 (Center-Left) */}
            <div
              ref={arduinoLayerRef}
              className="absolute bottom-[18px] left-[40%] w-[265px] will-change-transform pointer-events-auto"
            >
              <button
                type="button"
                onMouseEnter={() => setActiveId("arduino")}
                onMouseLeave={() => setActiveId(null)}
                onClick={() => toggleComponentSelect("arduino")}
                aria-label="Inspect Arduino Uno R3"
                className={`group relative w-full transition-all duration-300 partsly-float-1 cursor-pointer focus:outline-none ${
                  currentFocusId === "arduino"
                    ? "scale-[1.06] brightness-125 drop-shadow-[0_0_28px_rgba(255,107,26,0.5)] z-30"
                    : "hover:scale-[1.03]"
                }`}
              >
                {renderTooltip(HARDWARE_SPECS.arduino)}
                <div className="relative">
                  <img
                    src="/products/hero-stage/arduino-uno-r3.jpg"
                    alt="Arduino Uno R3 Microcontroller Board"
                    className="w-full h-auto mix-blend-lighten rounded-2xl partsly-img-feather"
                    draggable={false}
                  />
                  {/* Amber TX Blink Micro-Animation on the Arduino */}
                  <span
                    className="pointer-events-none absolute top-[43%] left-[38.5%] h-2.5 w-2.5 rounded-full bg-[#F59E0B] partsly-tx-blink"
                    style={{
                      boxShadow: "0 0 12px 3px rgba(245, 158, 11, 0.85)",
                    }}
                  />
                </div>
              </button>
            </div>

            {/* 830-Point Solderless Breadboard (Center-Right) */}
            <div
              ref={breadboardLayerRef}
              className="absolute bottom-[28px] left-[58%] w-[285px] will-change-transform pointer-events-auto"
            >
              <button
                type="button"
                onMouseEnter={() => setActiveId("breadboard")}
                onMouseLeave={() => setActiveId(null)}
                onClick={() => toggleComponentSelect("breadboard")}
                aria-label="Inspect 830-Point Solderless Breadboard"
                className={`group relative w-full transition-all duration-300 partsly-float-2 cursor-pointer focus:outline-none ${
                  currentFocusId === "breadboard"
                    ? "scale-[1.06] brightness-115 drop-shadow-[0_0_28px_rgba(34,211,238,0.45)] z-30"
                    : "hover:scale-[1.03]"
                }`}
              >
                {renderTooltip(HARDWARE_SPECS.breadboard)}
                <Breadboard3DSvg />
              </button>
            </div>

            {/* ESP32-WROOM-32 Board (Right) */}
            <div
              ref={esp32LayerRef}
              className="absolute top-[52px] right-[10%] w-[228px] will-change-transform pointer-events-auto"
            >
              <button
                type="button"
                onMouseEnter={() => setActiveId("esp32")}
                onMouseLeave={() => setActiveId(null)}
                onClick={() => toggleComponentSelect("esp32")}
                aria-label="Inspect ESP32-WROOM-32 Board"
                className={`group relative w-full transition-all duration-300 partsly-float-3 cursor-pointer focus:outline-none ${
                  currentFocusId === "esp32"
                    ? "scale-[1.07] brightness-125 drop-shadow-[0_0_28px_rgba(34,211,238,0.5)] z-30"
                    : "hover:scale-[1.03]"
                }`}
              >
                {renderTooltip(HARDWARE_SPECS.esp32)}
                <div className="relative">
                  {/* Expanding Wi-Fi Signal Rings radiating from the ESP32 antenna */}
                  <span className="pointer-events-none absolute top-[22%] right-[22%] h-12 w-12 -translate-y-1/2 translate-x-1/2 rounded-full border border-[#22D3EE]/70 partsly-wifi-ring" />
                  <span className="pointer-events-none absolute top-[22%] right-[22%] h-12 w-12 -translate-y-1/2 translate-x-1/2 rounded-full border border-[#22D3EE]/50 partsly-wifi-ring-delay" />
                  <img
                    src="/products/hero-stage/esp32-wroom-32.jpg"
                    alt="ESP32-WROOM-32 Wi-Fi and Bluetooth Development Board"
                    className="w-full h-auto mix-blend-lighten rounded-2xl partsly-img-feather"
                    draggable={false}
                  />
                </div>
              </button>
            </div>

            {/* Brushed Silver 12V DC Motor (Far-Right Edge) */}
            <div
              ref={motorLayerRef}
              className="absolute bottom-[36px] right-[-36px] w-[196px] will-change-transform pointer-events-auto"
            >
              <button
                type="button"
                onMouseEnter={() => setActiveId("motor")}
                onMouseLeave={() => setActiveId(null)}
                onClick={() => toggleComponentSelect("motor")}
                aria-label="Inspect 12V DC Gear Motor"
                className={`group relative w-full transition-all duration-300 partsly-float-5 cursor-pointer focus:outline-none ${
                  currentFocusId === "motor"
                    ? "scale-[1.07] brightness-120 drop-shadow-[0_0_26px_rgba(255,255,255,0.35)] z-30"
                    : "hover:scale-[1.03]"
                }`}
              >
                {renderTooltip(HARDWARE_SPECS.motor, "right-10")}
                <DCMotor3DSvg />
              </button>
            </div>
          </div>

          {/* Left Column: Editorial Stack */}
          <div className="relative z-30 flex flex-col justify-center h-full max-w-[540px] px-6 py-10 sm:px-10 lg:px-12 lg:py-0">
            {/* Brand Lockup */}
            <div
              className="partsly-reveal flex items-center gap-3 mb-4"
              style={{ animationDelay: "60ms" }}
            >
              <div
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF6B1A] text-[#0B0B0D] font-space text-sm font-black shadow-[0_0_20px_rgba(255,107,26,0.55)]"
                aria-hidden="true"
              >
                P
              </div>
              <span className="font-space text-base font-bold uppercase tracking-[0.26em] text-white">
                PARTSLY
              </span>
            </div>

            {/* Eyebrow */}
            <p
              className="partsly-reveal font-jetbrains text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-[#9CA3AF] mb-3.5"
              style={{ animationDelay: "140ms" }}
            >
              THE WORLD OF HARDWARE, ALL IN ONE PLACE.
            </p>

            {/* Headline: Two stacked uppercase lines, 52px Space Grotesk on desktop */}
            <h2
              className="partsly-reveal font-space text-[36px] sm:text-[46px] lg:text-[52px] font-extrabold uppercase leading-[0.96] tracking-[-0.025em] text-white mb-4"
              style={{ animationDelay: "220ms" }}
            >
              <span className="block">EVERYTHING YOU</span>
              <span className="block">NEED TO BUILD.</span>
            </h2>

            {/* Subheadline */}
            <p
              className="partsly-reveal font-sans text-sm sm:text-[15.5px] leading-relaxed text-[#A1A1AA] max-w-[440px] mb-7"
              style={{ animationDelay: "300ms" }}
            >
              Components. Development Boards. Prototyping.
              <br />
              Possibilities.
            </p>

            {/* Primary CTA + Click-Triggered Live Stock Pill */}
            <div
              className="partsly-reveal flex flex-wrap items-center gap-3.5"
              style={{ animationDelay: "380ms" }}
            >
              <Link
                href="/catalog"
                onClick={handleCtaClick}
                className="partsly-cta-btn group relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl bg-[#FF6B1A] px-6 py-3.5 font-space text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.1em] text-[#0B0B0D] shadow-[0_10px_28px_rgba(255,107,26,0.38)] transition-all duration-200 hover:bg-[#FF7B33] active:scale-[0.98]"
              >
                <span className="partsly-cta-sheen pointer-events-none absolute inset-y-0 -left-full w-1/2 skew-x-[-22deg] bg-gradient-to-r from-transparent via-white/45 to-transparent" />
                <span className="relative z-10">EXPLORE PARTSLY</span>
                <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>

              {showStockPill && (
                <div
                  role="status"
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-[#0B0B0D]/80 px-3.5 py-2 backdrop-blur-md animate-in fade-in slide-in-from-left-2 duration-300"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  <span className="font-jetbrains text-[11px] font-medium text-emerald-300">
                    14,200+ parts in stock
                  </span>
                </div>
              )}
            </div>

            {/* Mobile Hardware Preview Strip */}
            <div className="mt-8 grid grid-cols-3 gap-2.5 lg:hidden">
              {[
                { key: "arduino", img: "/products/hero-stage/arduino-uno-r3.jpg", label: "Arduino Uno R3" },
                { key: "esp32", img: "/products/hero-stage/esp32-wroom-32.jpg", label: "ESP32-WROOM-32" },
                { key: "ultrasonic", img: "/products/hero-stage/hc-sr04.jpg", label: "HC-SR04" },
              ].map((m) => (
                <div
                  key={m.key}
                  className="rounded-xl border border-white/10 bg-[#0B0B0D]/80 p-2 text-center backdrop-blur-sm"
                >
                  <img
                    src={m.img}
                    alt={m.label}
                    className="mx-auto h-14 w-auto object-contain mix-blend-lighten"
                  />
                  <span className="mt-1 block font-jetbrains text-[9px] text-zinc-400 truncate">
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Subtle Video Controls (Bottom-Right) */}
          <div className="absolute bottom-3.5 right-4 z-40 flex items-center gap-1.5">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isVideoPlaying ? "Pause background video" : "Play background video"}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#0B0B0D]/70 text-zinc-300 hover:text-white hover:border-[#FF6B1A]/60 backdrop-blur-md transition-colors"
            >
              {isVideoPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute background video" : "Mute background video"}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#0B0B0D]/70 text-zinc-300 hover:text-white hover:border-[#FF6B1A]/60 backdrop-blur-md transition-colors"
            >
              {isMuted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
            </button>
          </div>

          {/* Scoped Keyframes for Smooth 60fps Hardware Animations */}
          <style jsx>{`
            @keyframes partslyRevealUp {
              from {
                opacity: 0;
                transform: translateY(18px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            .partsly-reveal {
              opacity: 0;
              animation: partslyRevealUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            }

            .partsly-img-feather {
              -webkit-mask-image: radial-gradient(ellipse 76% 74% at 50% 50%, #000 58%, transparent 100%);
              mask-image: radial-gradient(ellipse 76% 74% at 50% 50%, #000 58%, transparent 100%);
            }

            @keyframes float1 {
              0%, 100% { transform: translateY(0px) rotate(-1.5deg); }
              50% { transform: translateY(-10px) rotate(1.2deg); }
            }
            @keyframes float2 {
              0%, 100% { transform: translateY(0px) rotate(1deg); }
              50% { transform: translateY(-12px) rotate(-1.4deg); }
            }
            @keyframes float3 {
              0%, 100% { transform: translateY(0px) rotate(2deg); }
              50% { transform: translateY(-9px) rotate(-1deg); }
            }
            @keyframes float4 {
              0%, 100% { transform: translateY(0px) rotate(-2deg); }
              50% { transform: translateY(-8px) rotate(1.5deg); }
            }
            @keyframes float5 {
              0%, 100% { transform: translateY(0px) rotate(0.5deg); }
              50% { transform: translateY(-11px) rotate(-1.8deg); }
            }

            .partsly-float-1 { animation: float1 7.2s ease-in-out infinite; }
            .partsly-float-2 { animation: float2 8.4s ease-in-out infinite; }
            .partsly-float-3 { animation: float3 6.5s ease-in-out infinite; }
            .partsly-float-4 { animation: float4 9.4s ease-in-out infinite; }
            .partsly-float-5 { animation: float5 7.9s ease-in-out infinite; }
            .partsly-float-echo-a { animation: float4 11.5s ease-in-out infinite; }
            .partsly-float-echo-b { animation: float2 13s ease-in-out infinite; }

            @keyframes tracePulse {
              0% { stroke-dashoffset: 1000; opacity: 0; }
              15% { opacity: 0.9; }
              85% { opacity: 0.9; }
              100% { stroke-dashoffset: -1000; opacity: 0; }
            }
            .partsly-trace-pulse-orange {
              stroke-dasharray: 110 1000;
              animation: tracePulse 6.5s linear infinite;
            }
            .partsly-trace-pulse-cyan {
              stroke-dasharray: 120 1000;
              animation: tracePulse 7.8s linear infinite 1.8s;
            }
            .partsly-trace-pulse-orange-slow {
              stroke-dasharray: 85 1000;
              animation: tracePulse 9.2s linear infinite 3.1s;
            }

            @keyframes txBlink {
              0%, 42%, 100% { opacity: 0.15; transform: scale(0.8); }
              48%, 56% { opacity: 1; transform: scale(1.25); }
              64%, 72% { opacity: 0.95; transform: scale(1.15); }
            }
            .partsly-tx-blink {
              animation: txBlink 2.4s ease-in-out infinite;
            }

            @keyframes ledBlinkGreen {
              0%, 100% { opacity: 0.95; }
              50% { opacity: 0.45; }
            }
            @keyframes ledBlinkRed {
              0%, 100% { opacity: 0.45; }
              50% { opacity: 1; }
            }
            .partsly-led-green {
              animation: ledBlinkGreen 2.1s ease-in-out infinite;
            }
            .partsly-led-red {
              animation: ledBlinkRed 1.7s ease-in-out infinite;
            }

            @keyframes wifiRing {
              0% { transform: translate(50%, -50%) scale(0.45); opacity: 0.85; }
              100% { transform: translate(50%, -50%) scale(2.4); opacity: 0; }
            }
            .partsly-wifi-ring {
              animation: wifiRing 2.8s cubic-bezier(0.16, 1, 0.3, 1) infinite;
            }
            .partsly-wifi-ring-delay {
              animation: wifiRing 2.8s cubic-bezier(0.16, 1, 0.3, 1) infinite 1.4s;
            }

            @keyframes sheenSweep {
              0% { transform: translateX(0) skewX(-22deg); }
              100% { transform: translateX(420%) skewX(-22deg); }
            }
            .partsly-cta-btn:hover .partsly-cta-sheen {
              animation: sheenSweep 0.75s ease-out forwards;
            }
          `}</style>
        </div>
      </div>
    </section>
  );
}
