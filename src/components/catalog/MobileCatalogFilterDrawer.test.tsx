import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  MobileCatalogFilterDrawer,
  MobileCatalogFilterValues,
} from "./MobileCatalogFilterDrawer";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

const defaultFilters: MobileCatalogFilterValues = {
  category: "All Categories",
  minPrice: 0,
  maxPrice: 10000,
  inStockOnly: false,
  selectedBrands: [],
  minRating: 0,
  sortBy: "popular",
};

const CATEGORIES_LIST = [
  "All Categories",
  "Development Boards",
  "Sensors",
  "Modules",
  "Microcontrollers",
  "Motors",
  "Displays",
  "Power",
  "Tools & Accessories",
];

const BRANDS_LIST = [
  "Espressif Systems",
  "Arduino",
  "Raspberry Pi",
  "STMicroelectronics",
];

describe("MobileCatalogFilterDrawer", () => {
  it("does not render when isOpen is false", () => {
    const { container } = render(
      <MobileCatalogFilterDrawer
        isOpen={false}
        onClose={vi.fn()}
        appliedFilters={defaultFilters}
        onApply={vi.fn()}
        allProducts={COMPONENTS_CATALOG}
        categoriesList={CATEGORIES_LIST}
        brandsList={BRANDS_LIST}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders when isOpen is true with all filter sections", () => {
    render(
      <MobileCatalogFilterDrawer
        isOpen={true}
        onClose={vi.fn()}
        appliedFilters={defaultFilters}
        onApply={vi.fn()}
        allProducts={COMPONENTS_CATALOG}
        categoriesList={CATEGORIES_LIST}
        brandsList={BRANDS_LIST}
      />
    );

    expect(screen.getByText("Refine Catalog")).toBeDefined();
    expect(screen.getByText("Sort Components")).toBeDefined();
    expect(screen.getByText("Hardware Department")).toBeDefined();
    expect(screen.getByText("In-Stock Only")).toBeDefined();
    expect(screen.getByText("Price Ceiling")).toBeDefined();
    expect(screen.getByText("Manufacturer / Brand")).toBeDefined();
    expect(screen.getByText("Minimum Customer Rating")).toBeDefined();
  });

  it("updates preview count when a category pill is selected", () => {
    render(
      <MobileCatalogFilterDrawer
        isOpen={true}
        onClose={vi.fn()}
        appliedFilters={defaultFilters}
        onApply={vi.fn()}
        allProducts={COMPONENTS_CATALOG}
        categoriesList={CATEGORIES_LIST}
        brandsList={BRANDS_LIST}
      />
    );

    // Initial count is all items in default price range (<= 10000)
    expect(screen.getByTestId("mobile-filters-apply").textContent).toContain("226 Parts");

    // Click Development Boards
    fireEvent.click(screen.getByTestId("category-pill-development-boards"));

    // Development Boards has 20 items
    expect(screen.getByTestId("mobile-filters-apply").textContent).toContain("19 Parts");
    expect(screen.getByTestId("draft-active-badge").textContent).toBe("1 active");
  });

  it("toggles in-stock only filter and updates preview count", () => {
    render(
      <MobileCatalogFilterDrawer
        isOpen={true}
        onClose={vi.fn()}
        appliedFilters={defaultFilters}
        onApply={vi.fn()}
        allProducts={COMPONENTS_CATALOG}
        categoriesList={CATEGORIES_LIST}
        brandsList={BRANDS_LIST}
      />
    );

    fireEvent.click(screen.getByTestId("mobile-instock-toggle"));
    expect(screen.getByTestId("draft-active-badge").textContent).toBe("1 active");
  });

  it("filters by price bracket", () => {
    render(
      <MobileCatalogFilterDrawer
        isOpen={true}
        onClose={vi.fn()}
        appliedFilters={defaultFilters}
        onApply={vi.fn()}
        allProducts={COMPONENTS_CATALOG}
        categoriesList={CATEGORIES_LIST}
        brandsList={BRANDS_LIST}
      />
    );

    fireEvent.click(screen.getByTestId("bracket-under-₹200"));
    expect(screen.getByTestId("draft-active-badge")).toBeDefined();
  });

  it("selects and deselects brand checkboxes", () => {
    render(
      <MobileCatalogFilterDrawer
        isOpen={true}
        onClose={vi.fn()}
        appliedFilters={defaultFilters}
        onApply={vi.fn()}
        allProducts={COMPONENTS_CATALOG}
        categoriesList={CATEGORIES_LIST}
        brandsList={BRANDS_LIST}
      />
    );

    fireEvent.click(screen.getByTestId("brand-checkbox-espressif-systems"));
    expect(screen.getByTestId("draft-active-badge").textContent).toBe("1 active");

    // Click again to deselect
    fireEvent.click(screen.getByTestId("brand-checkbox-espressif-systems"));
    expect(screen.queryByTestId("draft-active-badge")).toBeNull();
  });

  it("selects sort option", () => {
    render(
      <MobileCatalogFilterDrawer
        isOpen={true}
        onClose={vi.fn()}
        appliedFilters={defaultFilters}
        onApply={vi.fn()}
        allProducts={COMPONENTS_CATALOG}
        categoriesList={CATEGORIES_LIST}
        brandsList={BRANDS_LIST}
      />
    );

    fireEvent.click(screen.getByTestId("sort-option-price-asc"));
    expect(screen.getByTestId("draft-active-badge").textContent).toBe("1 active");
  });

  it("clears all draft filters on Clear All", () => {
    const initialWithFilters: MobileCatalogFilterValues = {
      ...defaultFilters,
      category: "Development Boards",
      inStockOnly: true,
      selectedBrands: ["Espressif Systems"],
    };

    render(
      <MobileCatalogFilterDrawer
        isOpen={true}
        onClose={vi.fn()}
        appliedFilters={initialWithFilters}
        onApply={vi.fn()}
        allProducts={COMPONENTS_CATALOG}
        categoriesList={CATEGORIES_LIST}
        brandsList={BRANDS_LIST}
      />
    );

    expect(screen.getByTestId("draft-active-badge")).toBeDefined();

    fireEvent.click(screen.getByTestId("mobile-filters-clear-all"));
    expect(screen.queryByTestId("draft-active-badge")).toBeNull();
    expect(screen.getByTestId("mobile-filters-apply").textContent).toContain("226 Parts");
  });

  it("calls onApply with updated filters and closes drawer on Apply", () => {
    const onApply = vi.fn();
    const onClose = vi.fn();

    render(
      <MobileCatalogFilterDrawer
        isOpen={true}
        onClose={onClose}
        appliedFilters={defaultFilters}
        onApply={onApply}
        allProducts={COMPONENTS_CATALOG}
        categoriesList={CATEGORIES_LIST}
        brandsList={BRANDS_LIST}
      />
    );

    fireEvent.click(screen.getByTestId("category-pill-sensors"));
    fireEvent.click(screen.getByTestId("mobile-filters-apply"));

    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onApply).toHaveBeenCalledWith(
      expect.objectContaining({
        category: "Sensors",
      })
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when close button is clicked", () => {
    const onClose = vi.fn();
    render(
      <MobileCatalogFilterDrawer
        isOpen={true}
        onClose={onClose}
        appliedFilters={defaultFilters}
        onApply={vi.fn()}
        allProducts={COMPONENTS_CATALOG}
        categoriesList={CATEGORIES_LIST}
        brandsList={BRANDS_LIST}
      />
    );

    fireEvent.click(screen.getByTestId("close-filter-drawer-btn"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when clicking backdrop", () => {
    const onClose = vi.fn();
    render(
      <MobileCatalogFilterDrawer
        isOpen={true}
        onClose={onClose}
        appliedFilters={defaultFilters}
        onApply={vi.fn()}
        allProducts={COMPONENTS_CATALOG}
        categoriesList={CATEGORIES_LIST}
        brandsList={BRANDS_LIST}
      />
    );

    fireEvent.click(screen.getByTestId("mobile-filter-drawer-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when pressing Escape key", () => {
    const onClose = vi.fn();
    render(
      <MobileCatalogFilterDrawer
        isOpen={true}
        onClose={onClose}
        appliedFilters={defaultFilters}
        onApply={vi.fn()}
        allProducts={COMPONENTS_CATALOG}
        categoriesList={CATEGORIES_LIST}
        brandsList={BRANDS_LIST}
      />
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("locks body scroll when open and restores on unmount", () => {
    const { unmount } = render(
      <MobileCatalogFilterDrawer
        isOpen={true}
        onClose={vi.fn()}
        appliedFilters={defaultFilters}
        onApply={vi.fn()}
        allProducts={COMPONENTS_CATALOG}
        categoriesList={CATEGORIES_LIST}
        brandsList={BRANDS_LIST}
      />
    );

    expect(document.body.style.overflow).toBe("hidden");
    unmount();
    expect(document.body.style.overflow).toBe("");
  });
});
