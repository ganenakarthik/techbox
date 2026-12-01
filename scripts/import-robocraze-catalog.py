import json
import math
import re
from pathlib import Path
import pandas as pd

PRODUCTS_CSV = Path(r"C:\Users\ganen\OneDrive\Desktop\products.csv")
VARIANTS_CSV = Path(r"C:\Users\ganen\OneDrive\Desktop\variants.csv")
OUTPUT_TS = Path(r"c:\Users\ganen\OneDrive\Desktop\techbox\src\data\componentsCatalog.ts")

VALID_CATEGORIES = [
    "Development Boards",
    "Sensors",
    "Modules",
    "Microcontrollers",
    "Motors",
    "Displays",
    "Power",
    "Tools & Accessories",
]

def map_category(cat_raw: str, tags_raw: str, name_raw: str) -> str:
    text = f"{cat_raw} {tags_raw} {name_raw}".lower()
    if any(k in text for k in ["sensor", "ultrasonic", "lidar", "imu", "gyro", "accel", "dht", "bme", "bmp", "mq-", "pir", "ir ", "infrared", "thermistor", "load cell"]):
        return "Sensors"
    if any(k in text for k in ["motor", "servo", "stepper", "esc", "bldc", "propeller", "drone", "actuator", "pump", "wheel", "chassis", "gear"]):
        return "Motors"
    if any(k in text for k in ["display", "oled", "lcd", "tft", "e-ink", "epaper", "matrix", "7-segment", "nextion"]):
        return "Displays"
    if any(k in text for k in ["battery", "charger", "power", "bms", "buck", "boost", "converter", "adapter", "smps", "solar", "lipo", "18650", "regulator", "ups"]):
        return "Power"
    if any(k in text for k in ["arduino", "raspberry pi", "jetson", "beaglebone", "teensy", "esp32", "esp8266", "nodemcu", "devkit", "development board"]):
        return "Development Boards"
    if any(k in text for k in ["atmega", "attiny", "stm32", "pic16", "rp2040", "microcontroller", "mcu", "ic "]):
        return "Microcontrollers"
    if any(k in text for k in ["solder", "multimeter", "oscilloscope", "wire", "jumper", "cable", "breadboard", "tool", "screw", "kit", "connector", "header", "enclosure", "case"]):
        return "Tools & Accessories"
    return "Modules"

def clean_str(val, default="") -> str:
    if val is None or (isinstance(val, float) and math.isnan(val)):
        return default
    s = str(val).strip()
    return default if s.lower() == "nan" else s

def main():
    print("Reading CSV files...")
    products_df = pd.read_csv(PRODUCTS_CSV, encoding="cp1252", encoding_errors="replace")
    variants_df = pd.read_csv(VARIANTS_CSV, encoding="cp1252", encoding_errors="replace")

    # Group variants by Product Name (first variant as primary)
    variants_by_name = {}
    for _, row in variants_df.iterrows():
        pname = clean_str(row.get("Product Name"))
        if pname and pname not in variants_by_name:
            variants_by_name[pname] = row

    items = []
    seen_ids = set()

    for idx, row in products_df.iterrows():
        name = clean_str(row.get("Product Name"))
        if not name:
            continue

        handle = clean_str(row.get("Handle"))
        slug = re.sub(r"[^a-z0-9-]+", "-", handle.lower() or name.lower()).strip("-")[:60]
        prod_id = f"rc-{idx+1:04d}-{slug}" if slug else f"rc-{idx+1:04d}"
        if prod_id in seen_ids:
            prod_id = f"{prod_id}-{idx+1}"
        seen_ids.add(prod_id)

        var = variants_by_name.get(name)
        sku = clean_str(var.get("SKU") if var is not None else None, f"RC-{idx+1:04d}")
        if not sku:
            sku = f"RC-{idx+1:04d}"

        raw_price = var.get("Price") if var is not None else 0
        try:
            price = float(raw_price) if raw_price is not None and not pd.isna(raw_price) else 0.0
        except Exception:
            price = 0.0
        if price <= 0:
            price = 99.0

        raw_compare = var.get("Compare-at Price") if var is not None else None
        try:
            orig_price = float(raw_compare) if raw_compare is not None and not pd.isna(raw_compare) else price
        except Exception:
            orig_price = price
        if orig_price < price:
            orig_price = price

        available = bool(var.get("Available")) if var is not None and not pd.isna(var.get("Available")) else True
        inv_qty = var.get("Inventory Quantity") if var is not None else None
        if inv_qty is not None and not pd.isna(inv_qty):
            in_stock_count = max(0, int(float(inv_qty)))
        else:
            in_stock_count = 25 if available else 0

        stock_label = "In Stock" if in_stock_count > 0 else "Out of Stock"

        cat_raw = clean_str(row.get("Category / Product Type"))
        tags_raw = clean_str(row.get("Tags"))
        category = map_category(cat_raw, tags_raw, name)
        manufacturer = clean_str(row.get("Vendor"), "Robocraze")
        description = clean_str(row.get("Description"), name)
        specs = cat_raw if cat_raw else category

        image = clean_str(row.get("Main Image URL"), "/products/placeholder.png")

        items.append({
            "id": prod_id,
            "name": name,
            "category": category,
            "manufacturer": manufacturer,
            "sku": sku,
            "price": round(price, 2),
            "originalPrice": round(orig_price, 2),
            "stock": stock_label,
            "inStockCount": in_stock_count,
            "specs": specs,
            "rating": 0,
            "reviewCount": 0,
            "image": image,
            "techSpecs": {"Category": cat_raw or category, "SKU": sku},
            "whatsIncluded": [f"1x {name}"],
            "description": description[:1500],
        })

    print(f"Processed {len(items)} products. Writing {OUTPUT_TS}...")

    header = '''export interface VolumeTier {
  minQty: number;
  maxQty: number | null;
  pricePerUnit: number;
}

export interface ComponentItem {
  id: string;
  name: string;
  category: "Development Boards" | "Sensors" | "Modules" | "Microcontrollers" | "Motors" | "Displays" | "Power" | "Tools & Accessories";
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

export const COMPONENTS_CATALOG: ComponentItem[] = '''

    footer = ''';

export function getProductById(id: string): ComponentItem | undefined {
  return COMPONENTS_CATALOG.find((item) => item.id === id);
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
  const rawTokens = cleanQ.split(/\\s+/).filter(Boolean);

  let result = (catalog || []).filter((item) => {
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
    const normCleanCat = cleanCat.replace(/\\+/g, " ").replace(/%26/g, "&").trim();
    const matchesCategory =
      normCleanCat === "all categories" ||
      normCleanCat === "all" ||
      normCleanCat === "" ||
      itemCat === normCleanCat ||
      (normCleanCat === "microcontrollers" && (itemCat === "development boards" || itemCat === "modules" || name.includes("atmega") || name.includes("rp2040") || name.includes("stm32") || name.includes("esp32")));

    const price = Number(item.price) || 0;
    const matchesPrice = price >= minPrice && price <= maxPrice;

    const inStockCount = Number(item.inStockCount ?? (item.stock?.toLowerCase().includes("in stock") ? 10 : 0));
    const matchesStock = !inStockOnly || inStockCount > 0;

    const rating = Number(item.rating) || 0;
    const matchesRating = rating >= minRating;

    return (
      matchesQuery &&
      matchesCategory &&
      matchesPrice &&
      matchesStock &&
      matchesRating
    );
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
'''

    OUTPUT_TS.write_text(header + json.dumps(items, ensure_ascii=False) + footer, encoding="utf-8")
    print("Done!")

if __name__ == "__main__":
    main()
