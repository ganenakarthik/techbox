import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MobileCategoryDrawer } from "./MobileCategoryDrawer";

// Mock RexContext
vi.mock("@/context/RexContext", () => ({
  useRex: () => ({
    openRex: vi.fn(),
  }),
}));

describe("MobileCategoryDrawer", () => {
  it("does not render when isOpen is false", () => {
    const { container } = render(
      <MobileCategoryDrawer isOpen={false} onClose={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders drawer with departments when isOpen is true", () => {
    render(<MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByTestId("mobile-category-drawer-panel")).toBeDefined();
    expect(screen.getByText("Electronic Components")).toBeDefined();
    expect(screen.getByText("Engineering Services")).toBeDefined();
    expect(screen.getByText("228 SKUs")).toBeDefined();
    expect(screen.getByText("4 Services")).toBeDefined();

    // Verify BOM Sourcing is in Quick Access
    expect(screen.getByText("BOM Sourcing & Procurement")).toBeDefined();

    // Verify Business Solutions section is rendered
    expect(screen.getByText("Business Solutions")).toBeDefined();
    expect(screen.getByText("GST Invoiced")).toBeDefined();

    // Verify operational evidence in footer
    expect(screen.getByText("100% Genuine Silicon")).toBeDefined();
    expect(screen.getByText("Same-Day Dispatch by 2 PM IST")).toBeDefined();
  });

  it("navigates into Electronic Components department and displays categories", () => {
    render(<MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />);

    // Click Silicon department trigger
    fireEvent.click(screen.getByTestId("dept-silicon-trigger"));

    expect(screen.getByText("Development Boards")).toBeDefined();
    expect(screen.getByText("Sensors & Telemetry")).toBeDefined();
    expect(screen.getByText("Modules & Wireless")).toBeDefined();
    expect(screen.getByText("Motors & Actuators")).toBeDefined();
    expect(screen.getByText("Tools & Accessories")).toBeDefined();

    // Verify back button is visible
    expect(screen.getByTestId("drawer-back-button")).toBeDefined();
  });

  it("navigates back to departments view when back button is clicked", () => {
    render(<MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />);

    // Drill into Silicon
    fireEvent.click(screen.getByTestId("dept-silicon-trigger"));
    expect(screen.getByText("Development Boards")).toBeDefined();

    // Click back
    fireEvent.click(screen.getByTestId("drawer-back-button"));
    expect(screen.getByText("Electronic Components")).toBeDefined();
    expect(screen.getByText("Engineering Services")).toBeDefined();
  });

  it("navigates into Engineering Services department and displays lab services", () => {
    render(<MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />);

    // Click Labs trigger
    fireEvent.click(screen.getByTestId("dept-labs-trigger"));

    expect(screen.getByText("Custom PCB Fabrication")).toBeDefined();
    expect(screen.getByText("Rapid 3D Printing")).toBeDefined();
    expect(screen.getByText("Enterprise BOM Sourcing")).toBeDefined();
    expect(screen.getByText("Hardware Project Recipes")).toBeDefined();
  });

  it("calls onClose when close button is clicked", () => {
    const onClose = vi.fn();
    render(<MobileCategoryDrawer isOpen={true} onClose={onClose} />);

    fireEvent.click(screen.getByTestId("drawer-close-button"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when clicking the backdrop", () => {
    const onClose = vi.fn();
    render(<MobileCategoryDrawer isOpen={true} onClose={onClose} />);

    fireEvent.click(screen.getByTestId("mobile-category-drawer-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not call onClose when clicking inside the panel", () => {
    const onClose = vi.fn();
    render(<MobileCategoryDrawer isOpen={true} onClose={onClose} />);

    fireEvent.click(screen.getByTestId("mobile-category-drawer-panel"));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("calls onClose when Escape key is pressed", () => {
    const onClose = vi.fn();
    render(<MobileCategoryDrawer isOpen={true} onClose={onClose} />);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("locks body scroll when open and restores when unmounted", () => {
    const { unmount } = render(
      <MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />
    );
    expect(document.body.style.overflow).toBe("hidden");

    unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("calls onClose when a category link is clicked", () => {
    const onClose = vi.fn();
    render(<MobileCategoryDrawer isOpen={true} onClose={onClose} />);

    // Drill into Silicon
    fireEvent.click(screen.getByTestId("dept-silicon-trigger"));

    // Click Development Boards link
    fireEvent.click(screen.getByText("Development Boards"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
