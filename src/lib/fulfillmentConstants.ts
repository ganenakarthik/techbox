/**
 * PARTSLY SERVICE-LEVEL AGREEMENT & FULFILLMENT CONSTANTS (SINGLE SOURCE OF TRUTH)
 *
 * Clearly distinguishes between:
 * 1. Order Processing Time (Verification & picking / CAM audit / slicing)
 * 2. Manufacturing Time (Machine run time / chemical etching / post-curing)
 * 3. Dispatch Time (Handover to courier partner from Hyderabad fulfillment center)
 * 4. Courier Transit Time (Express doorstep courier travel duration)
 * 5. Estimated Delivery Time (Total customer wait time from order to doorstep)
 */

export interface ServiceLevelSpec {
  serviceName: string;
  category: "CATALOG_COMPONENTS" | "PCB_FABRICATION" | "PRINT_3D";
  orderProcessingTime: string;
  manufacturingTime: string;
  dispatchTime: string;
  courierTransitMetro: string;
  courierTransitPanIndia: string;
  totalEstimatedDeliveryMetro: string;
  totalEstimatedDeliveryPanIndia: string;
  notes: string;
}

export const DAILY_DISPATCH_CUTOFF_IST = "4:00 PM IST";
export const DAILY_DISPATCH_CUTOFF_HOUR_24 = 16; // 16:00 IST

export const FULFILLMENT_SERVICE_LEVELS: Record<"CATALOG_COMPONENTS" | "PCB_FABRICATION" | "PRINT_3D", ServiceLevelSpec> = {
  CATALOG_COMPONENTS: {
    serviceName: "In-Stock Catalog Components (ICs, Dev Boards, Sensors)",
    category: "CATALOG_COMPONENTS",
    orderProcessingTime: "1–2 business hours (immediate picking & ESD packaging)",
    manufacturingTime: "None (100% verified off-the-shelf inventory)",
    dispatchTime: "Same-Day Dispatch for orders placed before 4:00 PM IST (Mon–Sat); next business morning if placed after 4:00 PM or on Sunday",
    courierTransitMetro: "24–48 hours (1–2 business days)",
    courierTransitPanIndia: "2–4 business days",
    totalEstimatedDeliveryMetro: "1–3 business days",
    totalEstimatedDeliveryPanIndia: "2–5 business days",
    notes: "Shipped in anti-static ESD-shielded enclosures via Blue Dart, Delhivery, DTDC, or India Post Speed Post.",
  },
  PCB_FABRICATION: {
    serviceName: "Custom PCB Fabrication (1 to 6 Layers FR-4)",
    category: "PCB_FABRICATION",
    orderProcessingTime: "2–4 hours (Automated instant DRC check + CAM engineer file verification)",
    manufacturingTime: "48–72 hours (precision imaging, chemical etching, multilayer lamination, solder mask, silkscreen & 100% flying-probe electrical test)",
    dispatchTime: "Dispatched immediately upon QC pass (within 48–72 hours of DRC approval)",
    courierTransitMetro: "24–48 hours (1–2 business days)",
    courierTransitPanIndia: "2–4 business days",
    totalEstimatedDeliveryMetro: "3–5 business days total",
    totalEstimatedDeliveryPanIndia: "4–7 business days total",
    notes: "Never promised as '48hr delivery'. 48–72 hours is the manufacturing & dispatch turnaround; courier transit time applies subsequently.",
  },
  PRINT_3D: {
    serviceName: "On-Demand 3D Printing (PLA+, PETG, Tough Resin)",
    category: "PRINT_3D",
    orderProcessingTime: "2–4 hours (Automated browser slicing, geometry verification & print farm queue scheduling)",
    manufacturingTime: "24–48 hours (FDM/SLA machine print run, ultrasonic washing, support removal, UV post-curing & dimensional QC inspection)",
    dispatchTime: "Dispatched immediately upon post-curing sign-off (within 24–48 hours of order confirmation)",
    courierTransitMetro: "24–48 hours (1–2 business days)",
    courierTransitPanIndia: "2–4 business days",
    totalEstimatedDeliveryMetro: "2–4 business days total",
    totalEstimatedDeliveryPanIndia: "3–6 business days total",
    notes: "Never promised as '24hr delivery'. 24–48 hours is print farm fabrication and post-curing turnaround; courier transit time applies subsequently.",
  },
};
