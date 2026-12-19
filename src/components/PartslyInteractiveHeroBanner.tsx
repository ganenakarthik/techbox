"use client";

import React from "react";

interface ScrollingComponentItem {
  id: string;
  alt: string;
  type: "image" | "breadboard" | "motor";
  src?: string;
  className: string;
}

const SCROLLING_COMPONENTS: ScrollingComponentItem[] = [
  {
    id: "arduino",
    alt: "Arduino Uno R3",
    type: "image",
    src: "/products/hero-stage/arduino-uno-r3.jpg",
    className: "h-[145px] sm:h-[178px] lg:h-[212px] w-auto",
  },
  {
    id: "breadboard",
    alt: "830-Point Solderless Breadboard",
    type: "breadboard",
    className: "h-[132px] sm:h-[164px] lg:h-[192px] w-auto",
  },
  {
    id: "esp32",
    alt: "ESP32-WROOM-32",
    type: "image",
    src: "/products/hero-stage/esp32-wroom-32.jpg",
    className: "h-[140px] sm:h-[172px] lg:h-[206px] w-auto",
  },
  {
    id: "hc-sr04",
    alt: "HC-SR04 Ultrasonic Sensor",
    type: "image",
    src: "/products/hero-stage/hc-sr04.jpg",
    className: "h-[126px] sm:h-[158px] lg:h-[186px] w-auto",
  },
  {
    id: "motor",
    alt: "12V DC Gear Motor",
    type: "motor",
    className: "h-[124px] sm:h-[154px] lg:h-[182px] w-auto",
  },
];

function Breadboard3DSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 220"
      className={`${className} drop-shadow-[0_20px_32px_rgba(0,0,0,0.85)] overflow-visible`}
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

      <g transform="translate(18, 22)">
        <polygon points="10,96 155,172 155,190 10,114" fill="url(#bbSideLeft)" />
        <polygon points="155,172 316,90 316,108 155,190" fill="url(#bbSideRight)" />
        <polygon
          points="171,14 316,90 155,172 10,96"
          fill="url(#bbTopGrad)"
          stroke="#FFFFFF"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <polyline
          points="10,96 171,14 316,90"
          fill="none"
          stroke="#22D3EE"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
        <polyline
          points="155,172 316,90"
          fill="none"
          stroke="#FF6B1A"
          strokeOpacity="0.6"
          strokeWidth="1.2"
        />

        <line x1="28" y1="88" x2="168" y2="17" stroke="#EF4444" strokeWidth="1.6" strokeOpacity="0.85" />
        <line x1="36" y1="92" x2="176" y2="21" stroke="#3B82F6" strokeWidth="1.6" strokeOpacity="0.85" />
        <line x1="142" y1="158" x2="294" y2="80" stroke="#EF4444" strokeWidth="1.6" strokeOpacity="0.85" />
        <line x1="150" y1="162" x2="302" y2="84" stroke="#3B82F6" strokeWidth="1.6" strokeOpacity="0.85" />

        <polygon points="88,128 238,52 246,56 96,132" fill="url(#bbTrench)" opacity="0.85" />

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

        <g fill="none" strokeLinecap="round">
          <path d="M 86 92 C 110 18, 178 14, 212 68" stroke="#FF6B1A" strokeWidth="4.2" opacity="0.95" />
          <path d="M 118 112 C 134 46, 200 42, 232 96" stroke="#06B6D4" strokeWidth="3.8" />
          <path d="M 148 122 C 172 68, 224 62, 258 98" stroke="#FACC15" strokeWidth="3.4" />
          <path d="M 66 100 C 56 54, 108 32, 148 48" stroke="#EF4444" strokeWidth="3.2" />
          <path d="M 192 108 C 216 56, 260 54, 274 90" stroke="#22C55E" strokeWidth="3.2" />
        </g>

        <g transform="translate(154, 96)">
          <circle cx="0" cy="-12" r="24" fill="url(#ledGreenGlow)" className="partsly-led-green" />
          <line x1="-2.5" y1="-2" x2="-2.5" y2="8" stroke="#A1A1AA" strokeWidth="1.5" />
          <line x1="2.5" y1="-2" x2="2.5" y2="8" stroke="#A1A1AA" strokeWidth="1.5" />
          <path d="M -6 -2 L -6 -13 A 6 6 0 0 1 6 -13 L 6 -2 Z" fill="#22C55E" className="partsly-led-green" />
          <circle cx="-2" cy="-14" r="2" fill="#DCFCE7" opacity="0.9" />
        </g>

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

function DCMotor3DSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 200"
      className={`${className} drop-shadow-[0_20px_30px_rgba(0,0,0,0.85)] overflow-visible`}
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
        <rect x="210" y="76" width="16" height="8" rx="1.5" fill="url(#copperGrad)" />
        <rect x="210" y="106" width="16" height="8" rx="1.5" fill="url(#copperGrad)" />
        <rect x="14" y="92" width="58" height="12" rx="2" fill="url(#motorShaftGrad)" />
        <ellipse cx="14" cy="98" rx="3" ry="6" fill="#E2E8F0" />
        <ellipse cx="72" cy="98" rx="8" ry="18" fill="#52525B" stroke="#D4D4D8" strokeWidth="1" />
        <rect x="64" y="80" width="12" height="36" fill="url(#motorBodyGrad)" />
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
        <line x1="80" y1="143" x2="196" y2="143" stroke="#FF6B1A" strokeOpacity="0.55" strokeWidth="1.5" />
        <line x1="80" y1="52" x2="196" y2="52" stroke="#22D3EE" strokeOpacity="0.4" strokeWidth="1.2" />
        <ellipse cx="118" cy="98" rx="6" ry="48" fill="none" stroke="#18181B" strokeOpacity="0.5" strokeWidth="2" />
        <ellipse cx="120" cy="98" rx="6" ry="48" fill="none" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="0.9" />
        <ellipse cx="76" cy="98" rx="18" ry="48" fill="url(#motorCapGrad)" stroke="#E4E4E7" strokeOpacity="0.4" strokeWidth="1" />
        <circle cx="72" cy="70" r="3.4" fill="#18181B" />
        <circle cx="72" cy="126" r="3.4" fill="#18181B" />
        <circle cx="84" cy="98" r="14" fill="none" stroke="#27272A" strokeWidth="1.5" />
        {[78, 86, 94, 102, 110].map((y, i) => (
          <rect key={i} x="156" y={y} width="28" height="3.2" rx="1.5" fill="#18181B" opacity="0.72" />
        ))}
        <ellipse cx="200" cy="98" rx="15" ry="48" fill="#27272A" stroke="#71717A" strokeWidth="1" />
      </g>
    </svg>
  );
}

export function PartslyInteractiveHeroBanner() {
  // Duplicate sequence twice for a seamless infinite scrolling marquee
  const marqueeTrack = [...SCROLLING_COMPONENTS, ...SCROLLING_COMPONENTS];

  return (
    <section
      aria-label="Hardware Components Showcase"
      className="relative w-full bg-white py-5 sm:py-7 overflow-hidden"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean deep matte charcoal strip — NO baked-in text video, pure scrolling components */}
        <div className="relative w-full h-[185px] sm:h-[225px] lg:h-[268px] rounded-[20px] overflow-hidden bg-[#0B0B0D] border border-[#171717]/10 shadow-[0_12px_40px_rgba(0,0,0,0.16)] select-none pointer-events-none">
          {/* Subtle Radial Ambient Studio Lighting */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 22% 45%, rgba(255,107,26,0.18) 0%, transparent 46%), radial-gradient(circle at 52% 55%, rgba(34,211,238,0.12) 0%, transparent 48%), radial-gradient(circle at 82% 42%, rgba(255,107,26,0.15) 0%, transparent 44%), linear-gradient(180deg, #0E0E11 0%, #09090B 100%)",
            }}
          />

          {/* Subtle Blurred Depth Echoes drifting slowly in background */}
          <div className="absolute inset-0 overflow-hidden opacity-[0.18] blur-[4px]" aria-hidden="true">
            <div className="partsly-echo-track flex items-center gap-24 h-full">
              {marqueeTrack.map((item, idx) => (
                <div key={`echo-${item.id}-${idx}`} className="shrink-0">
                  {item.type === "image" ? (
                    <img
                      src={item.src}
                      alt=""
                      className="h-[96px] sm:h-[118px] w-auto object-contain mix-blend-screen opacity-75"
                    />
                  ) : null}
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

          {/* Continuous Infinite Scrolling Hardware Components Strip (Zero Text, Non-Navigating) */}
          <div className="relative z-10 flex h-full w-full items-center overflow-hidden">
            <div className="partsly-marquee-track flex items-center gap-12 sm:gap-16 lg:gap-24 pr-12 sm:pr-16 lg:pr-24 will-change-transform">
              {marqueeTrack.map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className="shrink-0 flex items-center justify-center"
                >
                  {item.type === "breadboard" ? (
                    <Breadboard3DSvg className={item.className} />
                  ) : item.type === "motor" ? (
                    <DCMotor3DSvg className={item.className} />
                  ) : (
                    <img
                      src={item.src}
                      alt={item.alt}
                      draggable={false}
                      className={`${item.className} object-contain mix-blend-screen contrast-[1.16] brightness-[1.06] partsly-img-feather`}
                    />
                  )}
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
              animation: partslyMarquee 22s linear infinite;
            }

            .partsly-echo-track {
              width: max-content;
              animation: partslyMarquee 38s linear infinite reverse;
            }

            .partsly-img-feather {
              -webkit-mask-image: radial-gradient(ellipse 68% 66% at 50% 50%, #000 54%, transparent 96%);
              mask-image: radial-gradient(ellipse 68% 66% at 50% 50%, #000 54%, transparent 96%);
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

            @keyframes ledBlinkGreen {
              0%, 100% { opacity: 1; }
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
