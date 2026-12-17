export const CATALOG_TOTAL_COUNT = 4457;

export interface VolumeTier {
  minQty: number;
  maxQty: number | null;
  pricePerUnit: number;
}

export interface ComponentItem {
  id: string;
  name: string;
  category:
    | "Development Boards"
    | "Sensors"
    | "Modules"
    | "Microcontrollers"
    | "Motors"
    | "Displays"
    | "Power"
    | "Tools & Accessories";
  manufacturer: string;
  sku: string;
  price: number;
  originalPrice: number;
  badge?: string;
  stock: string;
  inStockCount: number;
  specs: string;
  rating: number;
  reviewCount: number;
  image: string;
  datasheetUrl?: string;
  volumeTiers?: VolumeTier[];
  techSpecs: Record<string, string>;
  whatsIncluded: string[];
  compatibleWith?: string[];
  description: string;
}

export function calculateTierPrice(product: ComponentItem, qty: number): number {
  const tiers = (product as any).priceTiers as Array<{ minQty: number; unitPrice: number }> | undefined;
  if (!tiers || tiers.length === 0) {
    return product.price;
  }
  let bestPrice = product.price;
  for (const tier of tiers) {
    if (qty >= tier.minQty && tier.unitPrice < bestPrice) {
      bestPrice = tier.unitPrice;
    }
  }
  return bestPrice;
}

export function filterProducts(
  catalog: ComponentItem[],
  query: string,
  category: string,
  minPrice: number,
  maxPrice: number,
  inStockOnly: boolean,
  minRating: number,
  sortBy: string
): ComponentItem[] {
  const cleanQ = (query || "").trim().toLowerCase();
  const cleanCat = (category || "All Categories").trim().toLowerCase();
  const rawTokens = cleanQ.split(/\s+/).filter(Boolean);

  const result = (catalog || []).filter((item) => {
    if (!item) return false;

    const name = (item.name || "").toLowerCase();
    const mfr = (item.manufacturer || "").toLowerCase();
    const sku = (item.sku || "").toLowerCase();
    const specs = (item.specs || "").toLowerCase();
    const desc = (item.description || "").toLowerCase();
    const combined = `${name} ${mfr} ${sku} ${specs} ${desc}`;

    const matchesQuery =
      rawTokens.length === 0 ||
      rawTokens.every((token) => combined.includes(token));

    const itemCat = (item.category || (item as any).category_name || "").toLowerCase().trim();
    const normCleanCat = cleanCat.replace(/\+/g, " ").replace(/%26/g, "&").trim();
    const matchesCategory =
      normCleanCat === "all categories" ||
      normCleanCat === "all" ||
      normCleanCat === "" ||
      itemCat === normCleanCat ||
      (normCleanCat === "microcontrollers" &&
        (itemCat === "development boards" ||
          itemCat === "modules" ||
          name.includes("atmega") ||
          name.includes("rp2040") ||
          name.includes("stm32") ||
          name.includes("esp32")));

    const price = Number(item.price) || 0;
    const matchesPrice = price >= minPrice && price <= maxPrice;

    const inStockCount = Number(
      item.inStockCount ?? (item.stock?.toLowerCase().includes("in stock") ? 10 : 0)
    );
    const matchesStock = !inStockOnly || inStockCount > 0;

    const rating = Number(item.rating) || 0;
    const matchesRating = rating >= minRating;

    return matchesQuery && matchesCategory && matchesPrice && matchesStock && matchesRating;
  });

  if (sortBy === "price-asc" || sortBy === "price_asc") {
    result.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  } else if (sortBy === "price-desc" || sortBy === "price_desc") {
    result.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  } else if (sortBy === "rating") {
    result.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
  } else if (cleanQ !== "") {
    result.sort((a, b) => {
      const aName = (a.name || "").toLowerCase();
      const bName = (b.name || "").toLowerCase();

      const aExact = aName === cleanQ ? 100 : aName.startsWith(cleanQ) ? 60 : aName.includes(cleanQ) ? 30 : 0;
      const bExact = bName === cleanQ ? 100 : bName.startsWith(cleanQ) ? 60 : bName.includes(cleanQ) ? 30 : 0;

      if (aExact !== bExact) return bExact - aExact;
      return (Number(b.reviewCount) || 0) - (Number(a.reviewCount) || 0);
    });
  } else if (sortBy === "popular") {
    result.sort((a, b) => (Number(b.reviewCount) || 0) - (Number(a.reviewCount) || 0));
  }

  return result;
}

const PLACEHOLDER_MANUFACTURERS = new Set([
  "partsly",
  "partsly verified",
  "generic",
  "generic / oem",
  "oem",
  "unknown",
  "n/a",
  "none",
]);

const KNOWN_BRAND_RULES: Array<{ pattern: RegExp; brand: string }> = [
  { pattern: /^tyfy\b|\btyfy\b/i, brand: "TYFY" },
  { pattern: /^7semi\b|\b7semi\b/i, brand: "7Semi" },
  { pattern: /^smartelex\b|\bsmartelex\b/i, brand: "SmartElex" },
  { pattern: /\b(stm32|stm8|stmicroelectronics)\b/i, brand: "STMicroelectronics" },
  { pattern: /^raspberry pi\b/i, brand: "Raspberry Pi" },
  { pattern: /^waveshare\b|\bwaveshare\b/i, brand: "Waveshare" },
  { pattern: /^seeed studio\b|\bseeed studio\b/i, brand: "Seeed Studio" },
  { pattern: /^df\s?robot\b/i, brand: "DFRobot" },
  { pattern: /^mornsun\b|\bmornsun\b/i, brand: "Mornsun" },
  { pattern: /^witty fox\b|\bwitty fox\b/i, brand: "Witty Fox" },
  { pattern: /^pro-range\b/i, brand: "Pro-Range" },
  { pattern: /^neurofly\b/i, brand: "NeuroFLY" },
  { pattern: /^acebott\b|\bacebott\b/i, brand: "ACEBOTT" },
  { pattern: /^creality\b/i, brand: "Creality" },
  { pattern: /^elecrow\b/i, brand: "Elecrow" },
  { pattern: /^cytron\b/i, brand: "Cytron" },
  { pattern: /^espressif\b/i, brand: "Espressif" },
  { pattern: /^texas instruments\b/i, brand: "Texas Instruments" },
];

/**
 * Resolves the customer-facing manufacturer/brand label for a product card or detail view.
 * Avoids defaulting unknown items to "Partsly"; infers explicit OEM names or falls back to "Generic / OEM".
 */
export function getDisplayManufacturer(
  product: Pick<ComponentItem, "manufacturer" | "name"> & { specs?: string }
): string {
  const raw = (product.manufacturer || "").trim();
  if (raw && !PLACEHOLDER_MANUFACTURERS.has(raw.toLowerCase())) {
    return raw;
  }

  const name = (product.name || "").trim();
  const specs = (product.specs || "").trim();

  if (/^stm boards$/i.test(specs)) {
    return "STMicroelectronics";
  }
  if (/^boards raspberry pi$/i.test(specs)) {
    return "Raspberry Pi";
  }

  for (const rule of KNOWN_BRAND_RULES) {
    if (rule.pattern.test(name)) {
      return rule.brand;
    }
  }

  if (/^arduino\b/i.test(name) && !/\bcompatible\b/i.test(name)) {
    return "Arduino";
  }

  return "Generic / OEM";
}

/**
 * Filters out standalone cables, cases, reference cards, and boardless starter kits
 * so only actual development boards, expansion boards, HATs, and shields appear on the homepage.
 */
export function isHomepageDevBoardOrShield(item: ComponentItem): boolean {
  if (item.category !== "Development Boards") return false;
  const specs = (item.specs || "").toLowerCase();
  const name = (item.name || "").toLowerCase();

  if (/cable|kit|case|heat sink|sd card|keyboard|mouse/.test(specs)) {
    return false;
  }
  if (
    /\b(cable|adapter cable|without .* board|starter kit|reference card|enclosure|case for|heatsink|heat sink)\b/.test(
      name
    )
  ) {
    return false;
  }

  return true;
}

/**
 * Ensures only genuine sensing components appear in the homepage Sensors showcase.
 */
export function isHomepageSensor(item: ComponentItem): boolean {
  if (item.category !== "Sensors") return false;
  const specs = (item.specs || "").toLowerCase();
  const name = (item.name || "").toLowerCase();

  if (
    /stm boards|xiao boards|drone|propeller|kit|wheel|switch|transformer|battery charger|soldering|7 segment|buzzer/.test(
      specs
    )
  ) {
    return false;
  }
  if (/\b(development board|humidifier|mist maker|atomizer)\b/.test(name)) {
    return false;
  }

  return true;
}
