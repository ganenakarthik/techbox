import { describe, it, expect } from "vitest";
import {
  DAILY_DISPATCH_CUTOFF_IST,
  DAILY_DISPATCH_CUTOFF_HOUR_24,
  FULFILLMENT_SERVICE_LEVELS,
} from "./fulfillmentConstants";

describe("Fulfillment & Service Levels Source of Truth", () => {
  it("enforces a single authoritative dispatch cutoff at 4:00 PM IST (16:00)", () => {
    expect(DAILY_DISPATCH_CUTOFF_IST).toBe("4:00 PM IST");
    expect(DAILY_DISPATCH_CUTOFF_HOUR_24).toBe(16);
  });

  it("clearly distinguishes processing, manufacturing, dispatch, transit, and delivery for catalog items", () => {
    const catalog = FULFILLMENT_SERVICE_LEVELS.CATALOG_COMPONENTS;
    expect(catalog.manufacturingTime).toContain("None");
    expect(catalog.dispatchTime).toContain("4:00 PM IST");
    expect(catalog.courierTransitMetro).toContain("24–48 hours");
    expect(catalog.totalEstimatedDeliveryMetro).toBe("1–3 business days");
    expect(catalog.totalEstimatedDeliveryPanIndia).toBe("2–5 business days");
  });

  it("clearly distinguishes PCB manufacturing (48–72h) from courier transit and delivery", () => {
    const pcb = FULFILLMENT_SERVICE_LEVELS.PCB_FABRICATION;
    expect(pcb.manufacturingTime).toContain("48–72 hours");
    expect(pcb.dispatchTime).toContain("48–72 hours");
    expect(pcb.totalEstimatedDeliveryMetro).toBe("3–5 business days total");
    expect(pcb.totalEstimatedDeliveryPanIndia).toBe("4–7 business days total");
    // Ensure notes explicitly guard against confusing fabrication with delivery
    expect(pcb.notes).toContain("Never promised as '48hr delivery'");
  });

  it("clearly distinguishes 3D printing manufacturing (24–48h) from courier transit and delivery", () => {
    const print3d = FULFILLMENT_SERVICE_LEVELS.PRINT_3D;
    expect(print3d.manufacturingTime).toContain("24–48 hours");
    expect(print3d.dispatchTime).toContain("24–48 hours");
    expect(print3d.totalEstimatedDeliveryMetro).toBe("2–4 business days total");
    expect(print3d.totalEstimatedDeliveryPanIndia).toBe("3–6 business days total");
    // Ensure notes explicitly guard against confusing fabrication with delivery
    expect(print3d.notes).toContain("Never promised as '24hr delivery'");
  });
});
