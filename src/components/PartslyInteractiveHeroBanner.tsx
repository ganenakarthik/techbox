"use client";

import React from "react";

interface ScrollingComponentItem {
  id: string;
  alt: string;
  src: string;
  width: number;
  height: number;
  sizeClass: string;
  flipX?: boolean;
}

const SCROLLING_COMPONENTS: ScrollingComponentItem[] = [
  {
    id: "arduino-uno-hd",
    alt: "Arduino Uno SMD Edition",
    src: "/products/hero-stage/arduino-uno-hd.png",
    width: 1196,
    height: 965,
    sizeClass: "h-[130px] sm:h-[164px] lg:h-[192px]",
  },
  {
    id: "raspberry-pi-4-hd",
    alt: "Raspberry Pi 4 Model B",
    src: "/products/hero-stage/raspberry-pi-4-hd.png",
    width: 1194,
    height: 787,
    sizeClass: "h-[126px] sm:h-[160px] lg:h-[188px]",
  },
  {
    id: "esp32e-hd",
    alt: "ESP-32E Wi-Fi & Bluetooth Board",
    src: "/products/hero-stage/esp32e-hd.png",
    width: 1159,
    height: 943,
    sizeClass: "h-[128px] sm:h-[162px] lg:h-[190px]",
  },
  {
    id: "drone-mini-4-pro-hd",
    alt: "DJI Mini 4 Pro Drone",
    src: "/products/hero-stage/drone-mini-4-pro-hd.png",
    width: 1161,
    height: 704,
    sizeClass: "h-[122px] sm:h-[154px] lg:h-[182px]",
    flipX: true,
  },
  {
    id: "l298n-hd",
    alt: "L298N Dual H-Bridge Motor Driver",
    src: "/products/hero-stage/l298n-hd.png",
    width: 993,
    height: 947,
    sizeClass: "h-[128px] sm:h-[160px] lg:h-[188px]",
  },
  {
    id: "mg90-hd",
    alt: "TowerPro MG90 Micro Servo",
    src: "/products/hero-stage/mg90-hd.png",
    width: 968,
    height: 768,
    sizeClass: "h-[120px] sm:h-[150px] lg:h-[178px]",
  },
  {
    id: "oled-hd",
    alt: "0.96 Inch I2C OLED Display",
    src: "/products/hero-stage/oled-hd.png",
    width: 997,
    height: 950,
    sizeClass: "h-[118px] sm:h-[146px] lg:h-[172px]",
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
    sizeClass: "h-[114px] sm:h-[142px] lg:h-[166px]",
  },
  {
    id: "pcb",
    alt: "Custom PCB Prototype",
    src: "/products/hero-stage/pcb-transparent.png",
    width: 1200,
    height: 700,
    sizeClass: "h-[118px] sm:h-[146px] lg:h-[172px]",
  },
];

function MarqueeItems({ decorative = false }: { decorative?: boolean }) {
  return (
    <>
      {SCROLLING_COMPONENTS.map((item) => (
        <div
          key={decorative ? `dup-${item.id}` : item.id}
          className="shrink-0 flex items-center justify-center px-6 sm:px-8 lg:px-10"
        >
          <img
            src={item.src}
            alt={decorative ? "" : item.alt}
            width={item.width}
            height={item.height}
            decoding="async"
            draggable={false}
            className={`${item.sizeClass} w-auto object-contain drop-shadow-[0_18px_34px_rgba(0,0,0,0.82)] brightness-[1.03] contrast-[1.04] ${
              item.flipX ? "-scale-x-100" : ""
            }`}
          />
        </div>
      ))}
    </>
  );
}

export function PartslyInteractiveHeroBanner() {
  return (
    <section
      aria-label="Hardware Components Showcase"
      className="relative w-full bg-white py-5 sm:py-7 overflow-hidden"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Sleek panoramic dark studio strip — dual-track seamless infinite loop, zero text, non-navigating */}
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
          <div
            className="absolute inset-0 flex items-center overflow-hidden opacity-[0.13] blur-[4px]"
            aria-hidden="true"
          >
            <div className="partsly-echo-track flex shrink-0 items-center will-change-transform">
              {SCROLLING_COMPONENTS.map((item) => (
                <div key={`echo-a-${item.id}`} className="shrink-0 px-10 sm:px-14">
                  <img
                    src={item.src}
                    alt=""
                    width={item.width}
                    height={item.height}
                    draggable={false}
                    className={`h-[86px] sm:h-[110px] w-auto object-contain opacity-80 ${
                      item.flipX ? "-scale-x-100" : ""
                    }`}
                  />
                </div>
              ))}
            </div>
            <div className="partsly-echo-track flex shrink-0 items-center will-change-transform">
              {SCROLLING_COMPONENTS.map((item) => (
                <div key={`echo-b-${item.id}`} className="shrink-0 px-10 sm:px-14">
                  <img
                    src={item.src}
                    alt=""
                    width={item.width}
                    height={item.height}
                    draggable={false}
                    className={`h-[86px] sm:h-[110px] w-auto object-contain opacity-80 ${
                      item.flipX ? "-scale-x-100" : ""
                    }`}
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

          {/* True Dual-Track Seamless Infinite Marquee (first item immediately follows last item forever) */}
          <div className="relative z-10 flex h-full w-full items-center overflow-hidden">
            <div className="partsly-marquee-track flex shrink-0 items-center will-change-transform">
              <MarqueeItems />
            </div>
            <div
              className="partsly-marquee-track flex shrink-0 items-center will-change-transform"
              aria-hidden="true"
            >
              <MarqueeItems decorative />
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
            @keyframes partslyScrollLeft {
              0% {
                transform: translate3d(0%, 0, 0);
              }
              100% {
                transform: translate3d(-100%, 0, 0);
              }
            }

            .partsly-marquee-track {
              animation: partslyScrollLeft 36s linear infinite;
            }

            .partsly-echo-track {
              animation: partslyScrollLeft 56s linear infinite reverse;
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
