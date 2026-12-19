"use client";

import React from "react";

interface ScrollingComponentItem {
  id: string;
  alt: string;
  src: string;
  width: number;
  height: number;
  sizeClass: string;
}

const SCROLLING_COMPONENTS: ScrollingComponentItem[] = [
  {
    id: "arduino-uno-hd",
    alt: "Arduino Uno SMD Edition",
    src: "/products/hero-stage/arduino-uno-hd.png",
    width: 1200,
    height: 965,
    sizeClass: "h-[132px] sm:h-[166px] lg:h-[196px]",
  },
  {
    id: "drone-mini-4-pro-hd",
    alt: "DJI Mini 4 Pro Drone",
    src: "/products/hero-stage/drone-mini-4-pro-hd.png",
    width: 1200,
    height: 773,
    sizeClass: "h-[124px] sm:h-[156px] lg:h-[186px]",
  },
  {
    id: "esp32e-hd",
    alt: "ESP-32E Wi-Fi & Bluetooth Board",
    src: "/products/hero-stage/esp32e-hd.png",
    width: 1200,
    height: 943,
    sizeClass: "h-[130px] sm:h-[164px] lg:h-[194px]",
  },
  {
    id: "raspberry-pi-4-hd",
    alt: "Raspberry Pi 4 Model B",
    src: "/products/hero-stage/raspberry-pi-4-hd.png",
    width: 1200,
    height: 839,
    sizeClass: "h-[128px] sm:h-[162px] lg:h-[190px]",
  },
  {
    id: "hc-sr04",
    alt: "HC-SR04 Ultrasonic Sensor",
    src: "/products/hero-stage/hc-sr04-transparent.png",
    width: 1152,
    height: 864,
    sizeClass: "h-[118px] sm:h-[146px] lg:h-[172px]",
  },
  {
    id: "bme688",
    alt: "BME688 Environmental Sensor",
    src: "/products/hero-stage/bme688-transparent.png",
    width: 1024,
    height: 1024,
    sizeClass: "h-[116px] sm:h-[144px] lg:h-[168px]",
  },
  {
    id: "pcb",
    alt: "Custom PCB Prototype",
    src: "/products/hero-stage/pcb-transparent.png",
    width: 1200,
    height: 700,
    sizeClass: "h-[120px] sm:h-[148px] lg:h-[174px]",
  },
  {
    id: "enclosure",
    alt: "3D Printed Enclosure",
    src: "/products/hero-stage/enclosure-transparent.png",
    width: 1200,
    height: 900,
    sizeClass: "h-[118px] sm:h-[146px] lg:h-[172px]",
  },
];

export function PartslyInteractiveHeroBanner() {
  // Duplicate sequence twice for a seamless infinite horizontal marquee
  const marqueeTrack = [...SCROLLING_COMPONENTS, ...SCROLLING_COMPONENTS];

  return (
    <section
      aria-label="Hardware Components Showcase"
      className="relative w-full bg-white py-5 sm:py-7 overflow-hidden"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Sleek panoramic dark studio strip — high-res transparent PNGs scrolling continuously, zero text */}
        <div className="relative w-full h-[185px] sm:h-[225px] lg:h-[268px] rounded-[20px] overflow-hidden bg-[#0B0B0D] border border-[#171717]/10 shadow-[0_12px_40px_rgba(0,0,0,0.16)] select-none pointer-events-none">
          {/* Subtle Radial Ambient Studio Lighting */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 20% 45%, rgba(255,107,26,0.20) 0%, transparent 45%), radial-gradient(circle at 52% 55%, rgba(34,211,238,0.14) 0%, transparent 46%), radial-gradient(circle at 84% 44%, rgba(255,107,26,0.16) 0%, transparent 44%), linear-gradient(180deg, #101014 0%, #09090B 100%)",
            }}
          />

          {/* Subtle Blurred Depth Echoes drifting slowly in reverse */}
          <div className="absolute inset-0 overflow-hidden opacity-[0.14] blur-[4px]" aria-hidden="true">
            <div className="partsly-echo-track flex items-center gap-24 pr-24 h-full">
              {marqueeTrack.map((item, idx) => (
                <div key={`echo-${item.id}-${idx}`} className="shrink-0">
                  <img
                    src={item.src}
                    alt=""
                    width={item.width}
                    height={item.height}
                    draggable={false}
                    className="h-[88px] sm:h-[112px] w-auto object-contain opacity-80"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Animated PCB Circuit Traces with Traveling Orange & Cyan Signal Pulses */}
          <svg
            className="absolute inset-0 h-full w-full opacity-55"
            viewBox="0 0 1360 268"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <g stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1" fill="none">
              <path d="M 0 44 H 260 L 300 84 H 680 L 720 44 H 1360" />
              <path d="M 0 224 H 380 L 420 184 H 920 L 960 224 H 1360" />
              <path d="M 0 134 H 460 L 500 94 H 880 L 920 134 H 1360" />
            </g>
            <path
              d="M 0 44 H 260 L 300 84 H 680 L 720 44 H 1360"
              fill="none"
              stroke="#FF6B1A"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="partsly-trace-orange"
            />
            <path
              d="M 0 224 H 380 L 420 184 H 920 L 960 224 H 1360"
              fill="none"
              stroke="#22D3EE"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="partsly-trace-cyan"
            />
            <path
              d="M 0 134 H 460 L 500 94 H 880 L 920 134 H 1360"
              fill="none"
              stroke="#FF6B1A"
              strokeWidth="1.2"
              strokeLinecap="round"
              className="partsly-trace-orange-slow"
            />
          </svg>

          {/* Continuous Infinite Scrolling High-Resolution Transparent PNG Components */}
          <div className="relative z-10 flex h-full w-full items-center overflow-hidden">
            <div className="partsly-marquee-track flex items-center gap-12 sm:gap-16 lg:gap-20 pr-12 sm:pr-16 lg:pr-20 will-change-transform">
              {marqueeTrack.map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className="shrink-0 flex items-center justify-center px-1"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    decoding="async"
                    draggable={false}
                    className={`${item.sizeClass} w-auto object-contain drop-shadow-[0_18px_34px_rgba(0,0,0,0.82)] brightness-[1.03] contrast-[1.04]`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Left & Right Smooth Edge Vignettes */}
          <div
            className="absolute inset-y-0 left-0 w-16 sm:w-28 z-20"
            style={{
              background: "linear-gradient(90deg, #0B0B0D 0%, rgba(11,11,13,0) 100%)",
            }}
          />
          <div
            className="absolute inset-y-0 right-0 w-16 sm:w-28 z-20"
            style={{
              background: "linear-gradient(270deg, #0B0B0D 0%, rgba(11,11,13,0) 100%)",
            }}
          />

          <style jsx>{`
            @keyframes partslyMarquee {
              0% {
                transform: translate3d(0, 0, 0);
              }
              100% {
                transform: translate3d(-50%, 0, 0);
              }
            }

            .partsly-marquee-track {
              width: max-content;
              animation: partslyMarquee 32s linear infinite;
            }

            .partsly-echo-track {
              width: max-content;
              animation: partslyMarquee 50s linear infinite reverse;
            }

            @keyframes tracePulse {
              0% { stroke-dashoffset: 1200; opacity: 0; }
              15% { opacity: 0.9; }
              85% { opacity: 0.9; }
              100% { stroke-dashoffset: -1200; opacity: 0; }
            }
            .partsly-trace-orange {
              stroke-dasharray: 120 1200;
              animation: tracePulse 7s linear infinite;
            }
            .partsly-trace-cyan {
              stroke-dasharray: 130 1200;
              animation: tracePulse 8.5s linear infinite 2.2s;
            }
            .partsly-trace-orange-slow {
              stroke-dasharray: 90 1200;
              animation: tracePulse 10s linear infinite 4s;
            }

            @media (prefers-reduced-motion: reduce) {
              .partsly-marquee-track,
              .partsly-echo-track {
                animation: none;
              }
            }
          `}</style>
        </div>
      </div>
    </section>
  );
}
