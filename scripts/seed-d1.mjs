import fs from "fs";
import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const esbuild = require(path.resolve(process.cwd(), "node_modules/esbuild"));

const outDir = path.resolve(process.cwd(), ".wrangler/seed");
fs.mkdirSync(outDir, { recursive: true });

const catalogBundlePath = path.join(outDir, "catalog_bundle.cjs");
esbuild.buildSync({
  entryPoints: [path.resolve(process.cwd(), "src/data/componentsCatalog.ts")],
  bundle: true,
  platform: "node",
  format: "cjs",
  outfile: catalogBundlePath,
});

const { COMPONENTS_CATALOG } = require(catalogBundlePath);
console.log("Loaded COMPONENTS_CATALOG:", COMPONENTS_CATALOG.length);

function sqlVal(v) {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "0";
  return `'${String(v).replace(/'/g, "''")}'`;
}

const CHUNK_SIZE = 150;
const categories = new Set();
const chunkFiles = [];

for (let i = 0; i < COMPONENTS_CATALOG.length; i += CHUNK_SIZE) {
  const slice = COMPONENTS_CATALOG.slice(i, i + CHUNK_SIZE);
  const stmts = slice.map((prod) => {
    const stockQty = prod.inStockCount ?? 100;
    const stockStatus = prod.stock || (stockQty > 0 ? "In Stock" : "Out of Stock");
    if (prod.category) categories.add(prod.category);

    const cols = [
      "id",
      "slug",
      "name",
      "category_name",
      "manufacturer",
      "sku",
      "hsn_code",
      "price",
      "original_price",
      "badge",
      "stock_status",
      "stock_quantity",
      "min_stock_alert",
      "specs",
      "tech_specs",
      "whats_included",
      "compatible_with",
      "description",
      "image",
      "images",
      "datasheet_url",
      "rating",
      "review_count",
      "status",
    ];
    const vals = [
      sqlVal(prod.id),
      sqlVal(prod.id),
      sqlVal(prod.name),
      sqlVal(prod.category),
      sqlVal(prod.manufacturer || "Generic"),
      sqlVal(prod.sku),
      sqlVal("85423100"),
      sqlVal(prod.price),
      sqlVal(prod.originalPrice || prod.price),
      sqlVal(prod.badge || null),
      sqlVal(stockStatus),
      sqlVal(stockQty),
      sqlVal(10),
      sqlVal(prod.specs || ""),
      sqlVal(JSON.stringify(prod.techSpecs || {})),
      sqlVal(JSON.stringify(prod.whatsIncluded || [])),
      sqlVal(JSON.stringify(prod.compatibleWith || [])),
      sqlVal(prod.description || ""),
      sqlVal(prod.image || ""),
      sqlVal(JSON.stringify([prod.image || ""])),
      sqlVal(prod.datasheetUrl || null),
      sqlVal(prod.rating || 4.9),
      sqlVal(prod.reviewCount || 0),
      sqlVal("ACTIVE"),
    ];

    return `INSERT INTO products (${cols.join(", ")}) VALUES (${vals.join(", ")}) ON CONFLICT (id) DO UPDATE SET name=excluded.name, category_name=excluded.category_name, manufacturer=excluded.manufacturer, sku=excluded.sku, price=excluded.price, original_price=excluded.original_price, badge=excluded.badge, stock_status=excluded.stock_status, stock_quantity=excluded.stock_quantity, specs=excluded.specs, tech_specs=excluded.tech_specs, whats_included=excluded.whats_included, compatible_with=excluded.compatible_with, description=excluded.description, image=excluded.image, images=excluded.images, datasheet_url=excluded.datasheet_url, rating=excluded.rating, review_count=excluded.review_count, status='ACTIVE', updated_at=CURRENT_TIMESTAMP;`;
  });

  const chunkIndex = Math.floor(i / CHUNK_SIZE);
  const filePath = path.join(outDir, `seed_chunk_${chunkIndex}.sql`);
  fs.writeFileSync(filePath, stmts.join("\n"), "utf8");
  chunkFiles.push(filePath);
}

const catStmts = Array.from(categories).map((cat) => {
  const id = cat.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return `INSERT OR IGNORE INTO categories (id, name, slug) VALUES (${sqlVal(id)}, ${sqlVal(cat)}, ${sqlVal(id)});`;
});
fs.writeFileSync(path.join(outDir, "seed_categories.sql"), catStmts.join("\n"), "utf8");

console.log(`Generated ${chunkFiles.length} chunk files and ${categories.size} categories in .wrangler/seed/`);
