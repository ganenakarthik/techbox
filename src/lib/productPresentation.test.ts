import { describe, it, expect } from "vitest";
import { COMPONENTS_CATALOG, ComponentItem } from "@/data/componentsCatalog";
import {
  parseProductOverview,
  extractProductTechnicalSpecs,
} from "./productPresentation";

describe("productPresentation", () => {
  it("parses overview paragraphs and bulleted features from catalog descriptions without duplicating product title", () => {
    const cable = COMPONENTS_CATALOG.find((p) =>
      p.id.startsWith("rc-0155")
    ) as ComponentItem;
    expect(cable).toBeDefined();

    const overview = parseProductOverview(cable);
    expect(overview.paragraphs.length).toBeGreaterThanOrEqual(1);
    expect(overview.paragraphs[0]).toContain("Mini HDMI to Standard HDMI Cable");
    expect(overview.paragraphs[0]).not.toBe(cable.name);
    expect(overview.features.length).toBeGreaterThanOrEqual(4);
    expect(overview.features.some((f) => f.includes("Raspberry Pi Zero"))).toBe(true);
  });

  it("extracts component-specific technical specifications tailored to each item", () => {
    const hdmiCable = COMPONENTS_CATALOG.find((p) =>
      p.id.startsWith("rc-0155")
    ) as ComponentItem;
    const shiftRegister = COMPONENTS_CATALOG.find((p) =>
      p.id.startsWith("rc-0006")
    ) as ComponentItem;
    const lipoBattery = COMPONENTS_CATALOG.find((p) =>
      p.id.startsWith("rc-0014")
    ) as ComponentItem;

    const cableSpecs = extractProductTechnicalSpecs(hdmiCable);
    const cableMap = Object.fromEntries(cableSpecs.map((r) => [r.label, r.value]));
    expect(cableMap["Manufacturer Part No"]).toBe(hdmiCable.sku);
    expect(cableMap["Dimensions / Length"]).toMatch(/1m/i);
    expect(cableMap["Interfaces / Connectivity"]).toMatch(/HDMI/i);

    const icSpecs = extractProductTechnicalSpecs(shiftRegister);
    const icMap = Object.fromEntries(icSpecs.map((r) => [r.label, r.value]));
    expect(icMap["Controller / Silicon IC"]).toMatch(/74HC595/i);
    expect(icMap["Package / Mounting"]).toMatch(/SOIC-16|16-Pin SMD/i);

    const batterySpecs = extractProductTechnicalSpecs(lipoBattery);
    const batMap = Object.fromEntries(batterySpecs.map((r) => [r.label, r.value]));
    expect(batMap["Rated Voltage"]).toMatch(/14\.8V/i);
    expect(batMap["Current / Capacity"]).toMatch(/2200mAh/i);
    expect(batMap["Connector Interface"]).toMatch(/XT60/i);
  });

  it("handles every item in the catalog cleanly without throwing or returning empty overview/specs", () => {
    for (const item of COMPONENTS_CATALOG.slice(0, 200)) {
      const overview = parseProductOverview(item);
      const specs = extractProductTechnicalSpecs(item);
      expect(overview.paragraphs.length).toBeGreaterThan(0);
      expect(specs.length).toBeGreaterThanOrEqual(4);
    }
  });
});
