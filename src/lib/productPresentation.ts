import type { ComponentItem } from "@/lib/catalogTypes";

export interface ParsedProductOverview {
  paragraphs: string[];
  features: string[];
  precautions: string[];
}

export interface ProductSpecRow {
  label: string;
  value: string;
}

const SECTION_HEADER_RE =
  /^(key\s+)?(features|specifications?|applications?|package\s+includes?|what'?s\s+included|safety\s+precautions?|pinout\s+diagram)\s*:?$/i;

function normalizeForComparison(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function cleanBulletLine(line: string): string {
  return line
    .replace(/^[\s•●▪◦\-–—*✓✔]+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Parses a catalog product's description into clean overview paragraphs,
 * component-specific bulleted features, and optional safety notes.
 */
export function parseProductOverview(product: ComponentItem): ParsedProductOverview {
  const rawDesc = (product.description || "").replace(/\r\n/g, "\n").trim();
  const rawLines = rawDesc
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const normName = normalizeForComparison(product.name || "");
  if (rawLines.length > 0) {
    const firstNorm = normalizeForComparison(rawLines[0]);
    if (
      firstNorm === normName ||
      (normName.length > 12 && (firstNorm.startsWith(normName) || normName.startsWith(firstNorm)))
    ) {
      rawLines.shift();
    }
  }

  const paragraphs: string[] = [];
  const features: string[] = [];
  const precautions: string[] = [];

  let mode: "overview" | "features" | "precautions" | "skip" = "overview";

  for (const line of rawLines) {
    const headerMatch = line.match(SECTION_HEADER_RE);
    if (headerMatch) {
      const section = headerMatch[2].toLowerCase();
      if (section.startsWith("feature") || section.startsWith("application") || section.startsWith("specification")) {
        mode = "features";
      } else if (section.startsWith("safety")) {
        mode = "precautions";
      } else if (section.startsWith("pinout")) {
        mode = "skip";
      } else {
        mode = "features";
      }
      continue;
    }

    if (mode === "skip") {
      continue;
    }

    if (mode === "features") {
      const cleaned = cleanBulletLine(line);
      if (cleaned.length > 2) {
        features.push(cleaned);
      }
    } else if (mode === "precautions") {
      const cleaned = cleanBulletLine(line);
      if (cleaned.length > 2) {
        precautions.push(cleaned);
      }
    } else {
      if (line.length > 2) {
        paragraphs.push(line);
      }
    }
  }

  if (paragraphs.length === 0) {
    const fallbackType = product.techSpecs?.Category || product.specs || product.category;
    paragraphs.push(
      `${product.name} is an OEM-verified ${fallbackType} component supplied by ${product.manufacturer || "Partsly"} for prototyping, embedded engineering, and production hardware builds.`
    );
  }

  if (features.length === 0) {
    if (product.whatsIncluded && product.whatsIncluded.length > 0) {
      features.push(`Includes ${product.whatsIncluded.join(", ")}`);
    }
    if (product.specs && normalizeForComparison(product.specs) !== normalizeForComparison(product.category)) {
      features.push(`Component Classification: ${product.specs}`);
    }
    features.push(`Manufacturer: ${product.manufacturer || "Partsly Verified"}`);
    features.push(`Catalog Part SKU: ${product.sku || product.id.toUpperCase()}`);
    features.push("Inspected inventory with 7-Day DOA replacement assurance and GST tax invoice");
  }

  return {
    paragraphs,
    features,
    precautions,
  };
}

function collectUniqueMatches(text: string, regex: RegExp, maxItems = 3): string[] {
  const seen = new Set<string>();
  const results: string[] = [];
  const globalRegex = new RegExp(regex.source, regex.flags.includes("g") ? regex.flags : `${regex.flags}g`);
  let match: RegExpExecArray | null;
  while ((match = globalRegex.exec(text)) !== null) {
    const val = (match[1] || match[0]).replace(/\s+/g, " ").trim();
    const key = val.toLowerCase();
    if (val && !seen.has(key)) {
      seen.add(key);
      results.push(val);
      if (results.length >= maxItems) break;
    }
  }
  return results;
}

/**
 * Builds component-specific technical specification rows from verified catalog fields
 * and explicit parameters found in the component's own name/description.
 */
export function extractProductTechnicalSpecs(product: ComponentItem): ProductSpecRow[] {
  const rows: ProductSpecRow[] = [];
  const seenLabels = new Set<string>();

  const addRow = (label: string, value: string | undefined | null) => {
    const cleanVal = (value || "").replace(/\s+/g, " ").trim();
    const key = label.toLowerCase();
    if (!cleanVal || seenLabels.has(key)) return;
    seenLabels.add(key);
    rows.push({ label, value: cleanVal });
  };

  const isInStock =
    (product.inStockCount ?? 1) > 0 &&
    !product.stock?.toLowerCase().includes("out of stock");

  addRow("Manufacturer", product.manufacturer || "Partsly Verified");
  addRow("Manufacturer Part No", product.sku || product.id.toUpperCase());
  addRow("Category", product.category);

  const subCategory = product.techSpecs?.Category || product.specs;
  if (subCategory && normalizeForComparison(subCategory) !== normalizeForComparison(product.category)) {
    addRow("Component Type", subCategory);
  }

  if (product.techSpecs) {
    for (const [k, v] of Object.entries(product.techSpecs)) {
      if (k === "Category" || k === "SKU") continue;
      addRow(k, String(v));
    }
  }

  const corpus = `${product.name} ${product.specs || ""} ${product.description || ""}`;

  // Extract explicit voltages (ignoring version tokens like V1.3)
  const voltages = collectUniqueMatches(
    corpus,
    /(?<![A-Za-z0-9.])(\d+(?:\.\d+)?(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*V(?:DC|AC)?)\b/g,
    3
  );
  if (voltages.length > 0) {
    addRow("Rated Voltage", voltages.join(", "));
  }

  // Extract explicit current / capacity / power ratings
  const currents = collectUniqueMatches(
    corpus,
    /\b(\d+(?:\.\d+)?\s*(?:mAh|Wh|mA|A|W|kW))\b/g,
    3
  );
  if (currents.length > 0) {
    addRow("Current / Capacity", currents.join(", "));
  }

  // Extract battery configuration if applicable
  const cellConfigs = collectUniqueMatches(corpus, /\b([1-6]S[1-4]P|[1-6]S\s+LiPo|[1-6]S\s+Li-Ion)\b/gi, 2);
  if (cellConfigs.length > 0) {
    addRow("Cell Configuration", cellConfigs.join(", "));
  }

  // Extract silicon / controller / sensor ICs mentioned explicitly
  const chips = collectUniqueMatches(
    corpus,
    /\b(BCM\d+|ARM Cortex-[A-Z0-9]+|Xtensa\s+[A-Za-z0-9-]+|ESP32(?:-[A-Z0-9]+)?|ESP8266|ATmega\d+[A-Z]*|STM32[A-Z0-9]+|RP2040|PIC\d+[A-Z0-9]+|CP2102|CH340[A-Z]?|FT232[A-Z]*|SP485EEN|74HC\d+[A-Z]*|ULN\d+[A-Z]*|MPU\d+[A-Z0-9]*|HMC\d+[A-Z0-9]*|BMP\d+[A-Z0-9]*|BME\d+[A-Z0-9]*|SGP\d+[A-Z0-9]*|AS5600|A3144|TCRT5000L?|IRLZ44N|BK3231S)\b/gi,
    3
  );
  if (chips.length > 0) {
    addRow("Controller / Silicon IC", chips.join(", "));
  }

  // Extract package / mounting format if explicitly stated
  const packages = collectUniqueMatches(
    corpus,
    /\b(SOIC-\d+|DIP-\d+|QFN\d+|TQFP\d+|QFP\d+|SOT-\d+|16-Pin\s+SMD|30[- ]Pin|38[- ]Pin|40[- ]Pin|Through[- ]Hole|PCB\s+Mount|Surface[- ]Mount|SMD|FFC\s+Ribbon)\b/gi,
    2
  );
  if (packages.length > 0) {
    addRow("Package / Mounting", packages.join(", "));
  }

  // Extract supported interfaces / protocols
  const interfaces = collectUniqueMatches(
    corpus,
    /\b(Wi-?Fi(?:\s*\d+(?:\.\d+)?GHz)?|Bluetooth(?:\s*\d+(?:\.\d+)?)?|BLE|I2C|I²C|SPI|UART|RS485|RS422|RS232|Modbus\s+RTU|USB-?C|Type-C|Micro\s+USB|Mini\s+HDMI|HDMI|Gigabit\s+Ethernet|Ethernet|PoE\+?)\b/gi,
    4
  );
  if (interfaces.length > 0) {
    addRow("Interfaces / Connectivity", interfaces.join(", "));
  }

  // Extract connectors if mentioned
  const connectors = collectUniqueMatches(
    corpus,
    /\b(XT60|JST-XH|JST|ZIF|RJ45|DC\s+(?:Barrel|Jack)|Nylon-T|GPIO)\b/gi,
    3
  );
  if (connectors.length > 0) {
    addRow("Connector Interface", connectors.join(", "));
  }

  // Extract dimensions, cable lengths, or pitch
  const dimensions = collectUniqueMatches(
    corpus,
    /\b(\d+(?:\.\d+)?\s*[×x]\s*\d+(?:\.\d+)?(?:\s*[×x]\s*\d+(?:\.\d+)?)?\s*mm|\d+(?:\.\d+)?\s*mm\s+pitch|\d+(?:\.\d+)?\s*(?:cm|m|metre|meter))\b/gi,
    2
  );
  if (dimensions.length > 0) {
    addRow("Dimensions / Length", dimensions.join(", "));
  }

  if (product.whatsIncluded && product.whatsIncluded.length > 0) {
    addRow("Package Contents", product.whatsIncluded[0]);
  }

  addRow(
    "Availability",
    isInStock
      ? `In Stock (${product.inStockCount ?? "Ready"} units)`
      : "Out of Stock"
  );
  addRow("Warranty & Tax", "7-Day DOA Replacement • GST Invoice");

  return rows;
}
