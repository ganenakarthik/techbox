import { describe, it, expect } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { InteractivePinoutVisualizer } from "./InteractivePinoutVisualizer";

describe("InteractivePinoutVisualizer", () => {
  it("renders board header and pin lists", () => {
    render(<InteractivePinoutVisualizer boardName="ESP32-WROOM-32D (38-Pin DevKit)" />);
    expect(screen.getByText("ESP32-WROOM-32D (38-Pin DevKit)")).toBeInTheDocument();
    expect(screen.getByText("LEFT HEADER (PINS 1-19)")).toBeInTheDocument();
    expect(screen.getByText("RIGHT HEADER (PINS 20-38)")).toBeInTheDocument();
  });

  it("updates telemetry details when another pin is clicked", () => {
    render(<InteractivePinoutVisualizer />);
    const pinBtn = screen.getByText("3V3");
    fireEvent.click(pinBtn);
    expect(screen.getByText("3.3V Power Out (Max 500mA)")).toBeInTheDocument();
  });
});
