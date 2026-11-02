import { describe, it, expect } from "vitest";
import { searchComponents } from "./search";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

describe("searchComponents algorithm", () => {
  it("returns empty result for empty or whitespace query", () => {
    expect(searchComponents(COMPONENTS_CATALOG, "").results).toHaveLength(0);
    expect(searchComponents(COMPONENTS_CATALOG, "   ").results).toHaveLength(0);
    expect(searchComponents(COMPONENTS_CATALOG, "").totalMatches).toBe(0);
  });

  it("finds ESP32 products with case-insensitivity", () => {
    const resUpper = searchComponents(COMPONENTS_CATALOG, "ESP32");
    const resLower = searchComponents(COMPONENTS_CATALOG, "esp32");

    expect(resUpper.totalMatches).toBeGreaterThan(0);
    expect(resLower.totalMatches).toEqual(resUpper.totalMatches);
    expect(resUpper.results[0].name.toLowerCase()).toContain("esp32");
  });

  it("prioritizes exact SKU matches", () => {
    const res = searchComponents(COMPONENTS_CATALOG, "PRT-ESP32DEV");
    expect(res.results.length).toBeGreaterThan(0);
    expect(res.results[0].sku).toBe("PRT-ESP32DEV");
  });

  it("finds Raspberry Pi boards", () => {
    const res = searchComponents(COMPONENTS_CATALOG, "Raspberry Pi");
    expect(res.totalMatches).toBeGreaterThan(0);
    const hasRpi = res.results.some((r) => r.name.toLowerCase().includes("raspberry"));
    expect(hasRpi).toBe(true);
  });

  it("filters by category when specified", () => {
    const allSensors = searchComponents(COMPONENTS_CATALOG, "sensor", "Sensors");
    allSensors.results.forEach((item) => {
      expect(item.category).toBe("Sensors");
    });
  });

  it("handles multi-token queries like 'esp32 wifi'", () => {
    const res = searchComponents(COMPONENTS_CATALOG, "esp32 wifi");
    expect(res.totalMatches).toBeGreaterThan(0);
    res.results.forEach((item) => {
      const combined = `${item.name} ${item.specs} ${item.description}`.toLowerCase().replace(/[^a-z0-9]/g, "");
      expect(combined).toContain("esp32");
      expect(combined).toContain("wifi");
    });
  });

  it("returns zero matches for random non-existent hardware", () => {
    const res = searchComponents(COMPONENTS_CATALOG, "xyznonexistentpart9999");
    expect(res.results).toHaveLength(0);
    expect(res.totalMatches).toBe(0);
  });

  it("respects the limit argument", () => {
    const res = searchComponents(COMPONENTS_CATALOG, "board", "all", 3);
    expect(res.results.length).toBeLessThanOrEqual(3);
  });
});
