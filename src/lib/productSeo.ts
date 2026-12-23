import type { ComponentItem } from "@/lib/catalogTypes";
import { getProductSeoKeywords, getProductUseCaseTags } from "@/lib/seoKeywords";

export const HOMEPAGE_SEO = {
  title: "Buy Electronic Components Online in India | Partsly",
  description:
    "Buy electronic components online in India: 4,300+ Arduino, ESP32, Raspberry Pi, IoT sensors, robotics parts, PCB fabrication & 3D printing services with GST invoices.",
  ogTitle: "Buy Electronic Components Online in India | Partsly",
  ogDescription:
    "Electronic components store in India: 4,300+ IoT & robotics components, Arduino, ESP32, Raspberry Pi, PCB fabrication & 3D printing services.",
} as const;

export function isCatalogProductInStock(product: Pick<ComponentItem, "inStockCount" | "stock">): boolean {
  return (product.inStockCount ?? 0) > 0 || (product.stock || "").toLowerCase().includes("in stock");
}

function formatInr(amount: number): string {
  return Math.round(amount).toLocaleString("en-IN");
}

function cleanText(raw: string): string {
  return raw
    .replace(/\s+/g, " ")
    .replace(/[|•]+/g, " ")
    .trim();
}

function truncateAtWordBoundary(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const sliced = text.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const base = lastSpace > Math.floor(maxLen * 0.6) ? sliced.slice(0, lastSpace) : sliced;
  return `${base.replace(/[,.;:\-–\s]+$/, "")}.`;
}

function getMeaningfulTechSpecs(product: ComponentItem): string[] {
  const skippedKeys = new Set(["category", "sku", "brand", "manufacturer"]);
  const specs: string[] = [];

  if (product.techSpecs) {
    for (const [key, val] of Object.entries(product.techSpecs)) {
      if (skippedKeys.has(key.trim().toLowerCase())) continue;
      const valueStr = cleanText(String(val || ""));
      if (!valueStr || valueStr.toLowerCase() === "n/a") continue;
      specs.push(`${cleanText(key)}: ${valueStr}`);
      if (specs.length >= 2) break;
    }
  }

  if (specs.length === 0 && product.specs) {
    const cleaned = cleanText(product.specs);
    if (cleaned && !/^(other batteries|electronic accessories|miscellaneous)$/i.test(cleaned)) {
      specs.push(cleaned);
    }
  }

  return specs;
}

function getCompatibilitySummary(product: ComponentItem): string {
  const text = `${product.name} ${product.specs || ""} ${product.category || ""}`.toLowerCase();

  if (/\b9v\b/.test(text) && text.includes("battery")) {
    return "robotics, Arduino, sensors, multimeters & DIY electronics";
  }
  if (/\b(aa|aaa|pencil cell)\b/.test(text) && text.includes("battery")) {
    return "electronics kits, remotes, robotics & portable meters";
  }
  if (/(lipo|li-ion|18650|lifepo4|bms)/.test(text)) {
    return "RC drones, robotics, solar & portable IoT builds";
  }
  if (text.includes("bambu") && !text.includes("3d printer")) {
    return "Bambu Lab A1, A1 Mini, X1C & P1S 3D printers";
  }
  if (text.includes("3d printer")) {
    return text.includes("combo") || text.includes("ams") || text.includes("ace")
      ? "multi-color AMS/CFS printing & high-speed CAD prototyping"
      : "high-speed PLA/PETG/ABS prototyping & engineering";
  }
  if (/(esp32|esp8266|nodemcu)/.test(text)) {
    return "Wi-Fi & BLE IoT, Arduino IDE & MicroPython projects";
  }
  if (/(arduino|atmega)/.test(text)) {
    return "Arduino IDE, embedded labs & college robotics";
  }
  if (/(raspberry pi|rp2040|pico)/.test(text)) {
    return "Linux edge compute, Python, AI vision & automation";
  }
  if (/(hmi|dwin|dmg|uart|ips|e-paper|epaper)/.test(text)) {
    return "industrial HMI panels, embedded UIs & MCU displays";
  }
  if (/(agricultural|heavy lift|vtol|carbon fiber|multispectral|drone)/.test(text)) {
    return "commercial UAVs, agricultural spraying & drone engineering";
  }
  if (/(lorawan|energy monitor|ct clamp|home automation|home assistant)/.test(text)) {
    return "smart home servers, energy metering & Industrial IoT";
  }

  const tags = getProductUseCaseTags(product);
  if (tags.length >= 2) {
    return `${tags[0]} & ${tags[1]}`;
  }
  if (tags.length === 1) {
    return tags[0];
  }
  return `${product.category || "electronics"} & hardware prototyping`;
}

function getShortTitleQualifier(product: ComponentItem, inStock: boolean): string | null {
  const nameLower = product.name.toLowerCase();

  if (/\b9v\b/.test(nameLower) && nameLower.includes("battery") && !nameLower.includes("robotics")) {
    return "Robotics & DIY";
  }
  if (/\b(aa|aaa)\b/.test(nameLower) && nameLower.includes("battery") && !nameLower.includes("electronics")) {
    return "Electronics";
  }
  if (inStock) {
    return "In Stock";
  }
  return null;
}

export interface ProductSeoMetadata {
  title: string;
  description: string;
  imageAlt: string;
}

/**
 * Generates high-CTR, search-intent-matched title & meta description for /product/[id]
 * including product name, key specifications/compatibility, price, availability, and GST benefit.
 */
export function buildProductSeoMetadata(product: ComponentItem): ProductSeoMetadata {
  const name = cleanText(product.name);
  const priceStr = formatInr(product.price);
  const inStock = isCatalogProductInStock(product);
  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  // Title target: ~50-68 chars with clear purchase intent, price signal, and brand.
  const qualifier = getShortTitleQualifier(product, inStock);
  const buyWithQualifier = qualifier
    ? `Buy ${name} (${qualifier}) - ₹${priceStr} | Partsly`
    : "";
  const buyBase = `Buy ${name} - ₹${priceStr} | Partsly`;
  const plainBase = `${name} - ₹${priceStr} | Partsly`;

  let title = plainBase;
  if (buyWithQualifier && buyWithQualifier.length <= 66) {
    title = buyWithQualifier;
  } else if (buyBase.length <= 68) {
    title = buyBase;
  }

  // Meta description target: 130-158 chars with name, specs/compatibility, price/savings, stock, and GST.
  const keySpecs = getMeaningfulTechSpecs(product);
  const compatibility = getCompatibilitySummary(product);
  const priceClause =
    discountPct >= 5 && product.originalPrice
      ? `₹${priceStr} (${discountPct}% off MRP ₹${formatInr(product.originalPrice)})`
      : `₹${priceStr}`;
  const specSegment =
    keySpecs.length > 0
      ? `${keySpecs.join(", ")} for ${compatibility}`
      : `Ideal for ${compatibility}`;
  const fulfillmentClause = inStock
    ? "In stock for fast India shipping with GST invoice."
    : "Genuine component with GST invoice across India.";

  const fullDescription = `Buy ${name} at ${priceClause}. ${specSegment}. ${fulfillmentClause}`;
  const compactDescription = `Buy ${name} at ${priceClause}. ${specSegment}. ${
    inStock ? "In stock, GST invoice & India delivery." : "Genuine part, GST invoice."
  }`;

  const description =
    fullDescription.length <= 160
      ? fullDescription
      : truncateAtWordBoundary(compactDescription, 160);

  return {
    title,
    description,
    imageAlt: `${name} (${product.sku}) — ${product.manufacturer || "Partsly"} ${product.category}`,
  };
}

export function buildProductJsonLd(product: ComponentItem) {
  const isInStock = isCatalogProductInStock(product);
  const imageUrl = product.image
    ? product.image.startsWith("http")
      ? product.image
      : `https://partsly.in${product.image.startsWith("/") ? product.image : `/${product.image}`}`
    : "https://partsly.in/og-image.png";

  const { description: seoSummary } = buildProductSeoMetadata(product);
  const rawDesc = product.description ? cleanText(product.description).slice(0, 260) : "";
  const fullDescription =
    rawDesc && !seoSummary.includes(rawDesc.slice(0, 30))
      ? `${seoSummary} ${rawDesc}`
      : seoSummary;

  const additionalProperty = Object.entries(product.techSpecs || {})
    .filter(([, val]) => val !== undefined && val !== null && String(val).trim() !== "")
    .slice(0, 12)
    .map(([name, val]) => ({
      "@type": "PropertyValue",
      name: cleanText(name),
      value: cleanText(String(val)),
    }));

  if (product.specs && !additionalProperty.some((p) => p.name.toLowerCase() === "specifications")) {
    additionalProperty.unshift({
      "@type": "PropertyValue",
      name: "Specifications",
      value: cleanText(product.specs),
    });
  }

  const productNode: Record<string, unknown> = {
    "@type": "Product",
    "@id": `https://partsly.in/product/${product.id}#product`,
    name: product.name,
    url: `https://partsly.in/product/${product.id}`,
    image: [imageUrl],
    description: fullDescription,
    keywords: getProductSeoKeywords(product).slice(0, 8).join(", "),
    sku: product.sku,
    mpn: product.sku,
    category: product.category,
    brand: {
      "@type": "Brand",
      name: product.manufacturer || "Partsly",
    },
    ...(additionalProperty.length > 0 ? { additionalProperty } : {}),
    ...(product.rating > 0 && product.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      url: `https://partsly.in/product/${product.id}`,
      priceCurrency: "INR",
      price: product.price,
      priceValidUntil: "2027-12-31",
      itemCondition: "https://schema.org/NewCondition",
      availability: isInStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "Partsly Technologies",
        url: "https://partsly.in",
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IN",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/FreeReturn",
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "IN",
        },
        shippingRate: {
          "@type": "MonetaryAmount",
          value: "0",
          currency: "INR",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 0,
            maxValue: 1,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 1,
            maxValue: 3,
            unitCode: "DAY",
          },
        },
      },
    },
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      productNode,
      {
        "@type": "BreadcrumbList",
        "@id": `https://partsly.in/product/${product.id}#breadcrumbs`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://partsly.in",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: product.category || "Catalog",
            item: `https://partsly.in/catalog?category=${encodeURIComponent(
              product.category || "All Categories"
            )}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: product.name,
            item: `https://partsly.in/product/${product.id}`,
          },
        ],
      },
    ],
  };
}

/**
 * Resolves known discontinued/pruned catalog slugs (e.g. removed 3D printers from earlier
 * sitemap crawls) to their closest active storefront search page so indexed URLs preserve
 * link equity instead of serving dead 404 errors.
 */
export function getDiscontinuedProductRedirect(id: string): string | null {
  const normalized = id.trim().toLowerCase();
  if (!normalized.startsWith("rc-")) return null;

  if (normalized.includes("bambu-lab")) {
    return "/catalog?search=Bambu+Lab";
  }
  if (normalized.includes("anycubic")) {
    return "/catalog?search=Anycubic";
  }
  if (normalized.includes("creality")) {
    return "/catalog?search=Creality";
  }
  if (normalized.includes("3d-printer")) {
    return "/catalog?search=3D+Printer";
  }
  return null;
}
