import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import NotFound from "./not-found";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe("404 Not Found Page Component", () => {
  it("renders the 404 header, visual icon, and open circuit telemetry", () => {
    render(<NotFound />);
    expect(screen.getByText("ERR 404")).toBeDefined();
    expect(screen.getByText("Pin Disconnected • Route Open Circuit")).toBeDefined();
    expect(screen.getByText("Component or Page Not Found")).toBeDefined();
  });

  it("renders the interactive search input and submits query to catalog", () => {
    render(<NotFound />);
    const input = screen.getByPlaceholderText(/Search parts catalog/i);
    expect(input).toBeDefined();

    fireEvent.change(input, { target: { value: "ESP32" } });
    const button = screen.getByRole("button", { name: /Find Part/i });
    fireEvent.click(button);

    expect(mockPush).toHaveBeenCalledWith("/catalog?search=ESP32");
  });

  it("renders core hardware hub shortcuts", () => {
    render(<NotFound />);
    expect(screen.getByText("Silicon & Sensor Catalog")).toBeDefined();
    expect(screen.getByText("Custom PCB Fabrication")).toBeDefined();
    expect(screen.getByText("3D Printing Prototyping")).toBeDefined();
    expect(screen.getByText("BOM Excel Sourcing RFQ")).toBeDefined();
  });

  it("renders popular hardware inquiry badges and utility links", () => {
    render(<NotFound />);
    expect(screen.getByText("ESP32 DevKit")).toBeDefined();
    expect(screen.getByText("Arduino Uno")).toBeDefined();
    expect(screen.getByText("Raspberry Pi")).toBeDefined();
    expect(screen.getByText("Hardware Home")).toBeDefined();
    expect(screen.getByText("Track Order")).toBeDefined();
    expect(screen.getByText("Knowledge Base / FAQ")).toBeDefined();
  });
});
