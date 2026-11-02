"use client";

import React, { useEffect, useRef, useState } from "react";

interface RollingNumberProps {
  value: number;
  className?: string;
  prefix?: string;
  suffix?: string;
}

export const RollingNumber: React.FC<RollingNumberProps> = ({
  value,
  className = "",
  prefix = "",
  suffix = "",
}) => {
  const [currentVal, setCurrentVal] = useState(value);
  const [prevVal, setPrevVal] = useState(value);
  const [direction, setDirection] = useState<"up" | "down" | null>(null);
  const prevRef = useRef(value);

  useEffect(() => {
    if (value !== prevRef.current) {
      setPrevVal(prevRef.current);
      setCurrentVal(value);
      setDirection(value > prevRef.current ? "up" : "down");
      prevRef.current = value;

      const timer = setTimeout(() => {
        setDirection(null);
      }, 260);

      return () => clearTimeout(timer);
    }
  }, [value]);

  return (
    <span className={`inline-flex items-center font-mono tabular-nums overflow-hidden select-none ${className}`}>
      {prefix && <span>{prefix}</span>}
      <span className="relative inline-block h-[1.25em] overflow-hidden leading-[1.25em]">
        <span
          key={currentVal}
          className={`inline-block transition-transform duration-200 ease-out ${
            direction === "up"
              ? "animate-in slide-in-from-bottom-2 fade-in-50"
              : direction === "down"
              ? "animate-in slide-in-from-top-2 fade-in-50"
              : ""
          }`}
        >
          {currentVal}
        </span>
      </span>
      {suffix && <span>{suffix}</span>}
    </span>
  );
};
