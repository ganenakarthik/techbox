"use client";

import React, { useState, useEffect } from "react";

interface RotatingGearLoaderProps {
  size?: "sm" | "md" | "lg";
  label?: string;
  sublabel?: string;
  fullScreen?: boolean;
  className?: string;
}

const TELEMETRY_MESSAGES = [
  "ENGAGING ROBOTICS GEARBOX...",
  "CALIBRATING STEPPER MOTOR DRIVE...",
  "SYNCHRONIZING EXTRUDER FEED...",
  "INITIALIZING CNC SPINDLE BUS...",
  "ROUTING HIGH-TORQUE ACTUATORS...",
  "100% MECHANICAL DRIVE VERIFIED",
];

export const RotatingGearLoader: React.FC<RotatingGearLoaderProps> = ({
  size = "md",
  label = "Engaging mechanics...",
  sublabel,
  fullScreen = false,
  className = "",
}) => {
  const [telemetryIndex, setTelemetryIndex] = useState(0);

  useEffect(() => {
    if (size !== "lg" && !fullScreen) return;
    const interval = setInterval(() => {
      setTelemetryIndex((prev) => (prev + 1) % TELEMETRY_MESSAGES.length);
    }, 2400);
    return () => clearInterval(interval);
  }, [size, fullScreen]);

  const activeLabel = (size === "lg" || fullScreen) && !sublabel
    ? TELEMETRY_MESSAGES[telemetryIndex]
    : label;

  // Sizing definitions
  const dimensions = {
    sm: {
      svgSize: "w-10 h-10",
      fontSize: "text-[10px]",
    },
    md: {
      svgSize: "w-16 h-16",
      fontSize: "text-xs",
    },
    lg: {
      svgSize: "w-24 h-24 sm:w-28 sm:h-28",
      fontSize: "text-sm",
    },
  }[size];

  // Helper to render gear teeth
  const renderTeeth = (
    toothCount: number,
    toothWidth: number,
    toothHeight: number,
    pitchRadius: number,
    color: string
  ) => {
    const teeth = [];
    for (let i = 0; i < toothCount; i++) {
      const angle = (360 / toothCount) * i;
      teeth.push(
        <rect
          key={i}
          x={-toothWidth / 2}
          y={-(pitchRadius + toothHeight)}
          width={toothWidth}
          height={toothHeight}
          rx={toothWidth * 0.25}
          fill={color}
          transform={`rotate(${angle})`}
        />
      );
    }
    return teeth;
  };

  // Helper to render CNC lightening spoke cutouts
  const renderCutouts = (spokeCount: number, radius: number, cutoutRadius: number) => {
    const cutouts = [];
    for (let i = 0; i < spokeCount; i++) {
      const angle = (360 / spokeCount) * i * (Math.PI / 180);
      const cx = radius * Math.cos(angle);
      const cy = radius * Math.sin(angle);
      cutouts.push(
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={cutoutRadius}
          fill="#FAF8F5"
          className="stroke-[#171717]/10"
          strokeWidth="0.75"
        />
      );
    }
    return cutouts;
  };

  const gearContent = (
    <div className={`flex flex-col items-center justify-center gap-3.5 select-none ${className}`}>
      {/* Precision Mechanical Gear Train Container */}
      <div className={`relative flex items-center justify-center ${dimensions.svgSize}`}>
        {/* Soft Ambient Radial Core Glow */}
        <div className="absolute inset-0 bg-[#FF6A00]/20 rounded-full blur-xl animate-pulse pointer-events-none" />

        {/* =================================================================== */}
        {/* SMALL MODE: High-Torque Single CNC Drive Gear                        */}
        {/* =================================================================== */}
        {size === "sm" ? (
          <svg
            viewBox="0 0 60 60"
            className="w-full h-full drop-shadow-[0_2px_8px_rgba(255,106,0,0.3)]"
          >
            <g
              transform="translate(30, 30)"
              className="animate-[spin_2.8s_linear_infinite]"
              style={{ transformOrigin: "30px 30px" }}
            >
              {renderTeeth(8, 4.5, 4, 18, "#FF6A00")}
              <circle r="18" fill="#FF6A00" />
              {renderCutouts(4, 10, 2.5)}
              <circle r="6" fill="#171717" stroke="#FF8A24" strokeWidth="1.5" />
              <circle r="2.5" fill="#FFF0E4" />
            </g>
          </svg>
        ) : size === "md" ? (
          /* =================================================================== */
          /* MEDIUM MODE: Dual Meshing Interlocking Gears (Z1=12, Z2=8)          */
          /* =================================================================== */
          <svg
            viewBox="0 0 110 85"
            className="w-full h-full drop-shadow-[0_4px_16px_rgba(255,106,0,0.25)]"
          >
            {/* Gear 1: Primary Drive Gear (Z=12, Partsly Orange, Rotates Clockwise 3.6s) */}
            <g transform="translate(40, 48)">
              <g
                className="animate-[spin_3.6s_linear_infinite]"
                style={{ transformOrigin: "0px 0px" }}
              >
                {renderTeeth(12, 5, 5, 23, "#FF6A00")}
                <circle r="23" fill="#FF6A00" />
                <circle r="19" fill="none" stroke="#FF8A24" strokeWidth="0.75" strokeDasharray="3 2" />
                {renderCutouts(6, 13, 2.8)}
                {/* Axle Bushing & Bearing */}
                <circle r="7" fill="#171717" stroke="#FF8A24" strokeWidth="1.5" />
                <circle r="3" fill="#FAF8F5" />
              </g>
            </g>

            {/* Gear 2: Meshing Secondary Pinion (Z=8, Titanium Slate, Rotates Counter-Clockwise 2.4s) */}
            {/* Exactly 1.5x speed ratio for perfect mathematical tooth engagement */}
            <g transform="translate(80, 30)">
              <g
                className="animate-[spin_2.4s_linear_infinite_reverse]"
                style={{ transformOrigin: "0px 0px" }}
              >
                {renderTeeth(8, 4.5, 4, 15, "#1E293B")}
                <circle r="15" fill="#1E293B" />
                {renderCutouts(4, 8.5, 2)}
                {/* Axle Bushing */}
                <circle r="5" fill="#0F172A" stroke="#64748B" strokeWidth="1.2" />
                <circle r="2" fill="#E2E8F0" />
              </g>
            </g>
          </svg>
        ) : (
          /* =================================================================== */
          /* LARGE MODE: Full 3-Gear Planetary Train (Z1=12, Z2=8, Z3=6)         */
          /* =================================================================== */
          <svg
            viewBox="0 0 130 115"
            className="w-full h-full drop-shadow-[0_8px_24px_rgba(255,106,0,0.28)]"
          >
            {/* Subtle Pitch Interlocking Guides */}
            <circle cx="48" cy="70" r="28" fill="none" stroke="#FF6A00" strokeWidth="0.5" strokeOpacity="0.2" strokeDasharray="2 2" />
            <circle cx="90.4" cy="43.5" r="19" fill="none" stroke="#334155" strokeWidth="0.5" strokeOpacity="0.2" strokeDasharray="2 2" />
            <circle cx="65.7" cy="18.8" r="14" fill="none" stroke="#F59E0B" strokeWidth="0.5" strokeOpacity="0.2" strokeDasharray="2 2" />

            {/* Gear 1: Main High-Torque Drive Gear (Z=12, CW 3.6s) */}
            <g transform="translate(48, 70)">
              <g
                className="animate-[spin_3.6s_linear_infinite]"
                style={{ transformOrigin: "0px 0px" }}
              >
                {renderTeeth(12, 6, 6, 25, "#FF6A00")}
                <circle r="25" fill="#FF6A00" />
                <circle r="20" fill="none" stroke="#FFA756" strokeWidth="1" strokeDasharray="4 2.5" />
                {renderCutouts(6, 14, 3.2)}
                <circle r="8" fill="#171717" stroke="#FF8A24" strokeWidth="2" />
                <circle r="3.5" fill="#FFF0E4" />
              </g>
            </g>

            {/* Gear 2: Interlocking Pinion Gear (Z=8, CCW 2.4s) */}
            <g transform="translate(90.4, 43.5)">
              <g
                className="animate-[spin_2.4s_linear_infinite_reverse]"
                style={{ transformOrigin: "0px 0px" }}
              >
                {renderTeeth(8, 5, 5, 16.5, "#1E293B")}
                <circle r="16.5" fill="#1E293B" />
                <circle r="13" fill="none" stroke="#475569" strokeWidth="0.75" strokeDasharray="3 2" />
                {renderCutouts(4, 9, 2.4)}
                <circle r="5.5" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.5" />
                <circle r="2.2" fill="#F1F5F9" />
              </g>
            </g>

            {/* Gear 3: Satellite Micro-Gear (Z=6, CW 1.8s, Anodized Gold/Brass) */}
            <g transform="translate(65.7, 18.8)">
              <g
                className="animate-[spin_1.8s_linear_infinite]"
                style={{ transformOrigin: "0px 0px" }}
              >
                {renderTeeth(6, 4.5, 4, 12, "#F59E0B")}
                <circle r="12" fill="#F59E0B" />
                {renderCutouts(3, 6.5, 1.8)}
                <circle r="4" fill="#78350F" stroke="#FDE68A" strokeWidth="1" />
                <circle r="1.5" fill="#FFFBEB" />
              </g>
            </g>
          </svg>
        )}
      </div>

      {/* Telemetry Monospace & Maker Status */}
      {activeLabel && (
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] animate-ping" />
            <span
              className={`font-['Space_Grotesk'] font-bold tracking-tight text-[#171717] ${dimensions.fontSize}`}
            >
              {activeLabel}
            </span>
          </div>
          {sublabel && (
            <p className="text-[11px] font-mono text-[#737373] tracking-wide">
              {sublabel}
            </p>
          )}
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-[#FAF7F2]/95 backdrop-blur-md flex items-center justify-center p-6">
        {gearContent}
      </div>
    );
  }

  return gearContent;
};

export default RotatingGearLoader;
