import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import HardwareLoader from "./HardwareLoader";

describe("HardwareLoader Component", () => {
  it("renders with default props and label", () => {
    render(<HardwareLoader />);
    expect(screen.getByText("Routing hardware signals...")).toBeInTheDocument();
  });

  it("renders custom label and sublabel", () => {
    render(
      <HardwareLoader
        label="Loading catalog..."
        sublabel="Querying components"
      />
    );
    expect(screen.getByText("Loading catalog...")).toBeInTheDocument();
    expect(screen.getByText("Querying components")).toBeInTheDocument();
  });

  it("renders different size variants", () => {
    const { container, rerender } = render(<HardwareLoader size="sm" />);
    expect(container.querySelector(".w-10")).toBeInTheDocument();

    rerender(<HardwareLoader size="lg" />);
    expect(container.querySelector(".w-24")).toBeInTheDocument();
  });

  it("renders fullScreen backdrop when requested", () => {
    const { container } = render(<HardwareLoader fullScreen />);
    expect(container.querySelector(".fixed.inset-0")).toBeInTheDocument();
  });
});
