import { describe, it, expect } from "vitest";
import {
  COMPONENTS_CATALOG,
  getProductById,
  calculateTierPrice,
  filterProducts,
  ComponentItem,
} from "./componentsCatalog";

describe("Components Catalog & Pricing Engine", () => {
  describe("Catalog Integrity", () => {
    it("should have all components with valid IDs, SKUs, and positive prices", () => {
      expect(COMPONENTS_CATALOG.length).toBeGreaterThan(0);
      COMPONENTS_CATALOG.forEach((item) => {
        expect(item.id).toBeTruthy();
        expect(item.name).toBeTruthy();
        expect(item.sku).toBeTruthy();
        expect(item.price).toBeGreaterThan(0);
        expect(item.category).toBeTruthy();
        expect(item.rating).toBeGreaterThanOrEqual(0);
        expect(item.rating).toBeLessThanOrEqual(5);
        expect(item.techSpecs).toBeDefined();
      });
    });

    it("should find valid product by ID", () => {
      const esp32 = getProductById("prt-007-esp32-devkit-v1-wroom-32");
      expect(esp32).toBeDefined();
      expect(esp32?.name).toContain("ESP32 DevKit V1");
      expect(esp32?.manufacturer).toBe("Espressif Systems");
    });

    it("should return undefined for non-existent product ID", () => {
      const nonExistent = getProductById("non-existent-chip-999");
      expect(nonExistent).toBeUndefined();
    });
  });

  describe("calculateTierPrice (Volume Discounts)", () => {
    const mockProductWithTiers: ComponentItem = {
      id: "test-part",
      name: "Test Transceiver",
      category: "Microcontrollers",
      manufacturer: "TestCorp",
      sku: "TEST-01",
      price: 100,
      originalPrice: 120,
      stock: "In Stock",
      inStockCount: 500,
      specs: "Test Specs",
      rating: 4.8,
      reviewCount: 10,
      image: "/test.jpg",
      volumeTiers: [
        { minQty: 1, maxQty: 9, pricePerUnit: 100 },
        { minQty: 10, maxQty: 49, pricePerUnit: 85 },
        { minQty: 50, maxQty: null, pricePerUnit: 70 },
      ],
      techSpecs: {},
      whatsIncluded: [],
      compatibleWith: [],
      description: "Test",
    };

    it("should apply tier 1 price for quantity between 1 and 9", () => {
      expect(calculateTierPrice(mockProductWithTiers, 1)).toBe(100);
      expect(calculateTierPrice(mockProductWithTiers, 5)).toBe(100);
      expect(calculateTierPrice(mockProductWithTiers, 9)).toBe(100);
    });

    it("should apply tier 2 discounted price for quantity between 10 and 49", () => {
      expect(calculateTierPrice(mockProductWithTiers, 10)).toBe(85);
      expect(calculateTierPrice(mockProductWithTiers, 25)).toBe(85);
      expect(calculateTierPrice(mockProductWithTiers, 49)).toBe(85);
    });

    it("should apply bulk tier 3 price for quantity 50 and above", () => {
      expect(calculateTierPrice(mockProductWithTiers, 50)).toBe(70);
      expect(calculateTierPrice(mockProductWithTiers, 200)).toBe(70);
    });

    it("should fallback to base price if no volume tiers defined", () => {
      const productNoTiers: ComponentItem = {
        ...mockProductWithTiers,
        volumeTiers: undefined,
      };
      expect(calculateTierPrice(productNoTiers, 100)).toBe(100);
    });
  });

  describe("filterProducts (Multi-Facet Search & Filter)", () => {
    it("should filter by category accurately", () => {
      const devBoardsOnly = filterProducts(
        COMPONENTS_CATALOG,
        "",
        "Development Boards",
        0,
        5000,
        false,
        0,
        "popular"
      );
      expect(devBoardsOnly.length).toBeGreaterThan(0);
      devBoardsOnly.forEach((item) => {
        expect(item.category).toBe("Development Boards");
      });
    });

    it("should filter by search query (case-insensitive across name, SKU, and manufacturer)", () => {
      const queryResults = filterProducts(
        COMPONENTS_CATALOG,
        "espressif",
        "All Categories",
        0,
        5000,
        false,
        0,
        "popular"
      );
      expect(queryResults.length).toBeGreaterThan(0);
      expect(queryResults.some((p) => p.name.includes("ESP32"))).toBe(true);
    });

    it("should filter by price range constraints", () => {
      const budgetItems = filterProducts(
        COMPONENTS_CATALOG,
        "",
        "All Categories",
        50,
        150,
        false,
        0,
        "popular"
      );
      budgetItems.forEach((p) => {
        expect(p.price).toBeGreaterThanOrEqual(50);
        expect(p.price).toBeLessThanOrEqual(150);
      });
    });

    it("should sort correctly by price ascending and descending", () => {
      const asc = filterProducts(COMPONENTS_CATALOG, "", "All Categories", 0, 5000, false, 0, "price-asc");
      for (let i = 0; i < asc.length - 1; i++) {
        expect(asc[i].price).toBeLessThanOrEqual(asc[i + 1].price);
      }

      const desc = filterProducts(COMPONENTS_CATALOG, "", "All Categories", 0, 5000, false, 0, "price-desc");
      for (let i = 0; i < desc.length - 1; i++) {
        expect(desc[i].price).toBeGreaterThanOrEqual(desc[i + 1].price);
      }
    });
  });
});
