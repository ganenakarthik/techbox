-- Migration 0002: Allow non-unique SKUs across catalog variants so all 4,457+ catalog entries can coexist cleanly.
PRAGMA foreign_keys = OFF;

CREATE TABLE IF NOT EXISTS products_new (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  category_name TEXT NOT NULL,
  manufacturer TEXT NOT NULL,
  sku TEXT NOT NULL,
  hsn_code TEXT NOT NULL DEFAULT '85423100',
  price REAL NOT NULL,
  original_price REAL NOT NULL,
  badge TEXT,
  stock_status TEXT NOT NULL DEFAULT 'In Stock',
  stock_quantity INTEGER NOT NULL DEFAULT 100 CHECK (stock_quantity >= 0),
  min_stock_alert INTEGER NOT NULL DEFAULT 10,
  specs TEXT NOT NULL,
  tech_specs TEXT NOT NULL DEFAULT '{}',
  whats_included TEXT NOT NULL DEFAULT '[]',
  compatible_with TEXT NOT NULL DEFAULT '[]',
  description TEXT NOT NULL,
  image TEXT NOT NULL,
  images TEXT NOT NULL DEFAULT '[]',
  datasheet_url TEXT,
  rating REAL NOT NULL DEFAULT 4.9,
  review_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO products_new (
  id, slug, name, category_id, category_name, manufacturer, sku, hsn_code,
  price, original_price, badge, stock_status, stock_quantity, min_stock_alert,
  specs, tech_specs, whats_included, compatible_with, description, image, images,
  datasheet_url, rating, review_count, status, created_at, updated_at
)
SELECT
  id, slug, name, category_id, category_name, manufacturer, sku, hsn_code,
  price, original_price, badge, stock_status, stock_quantity, min_stock_alert,
  specs, tech_specs, whats_included, compatible_with, description, image, images,
  datasheet_url, rating, review_count, status, created_at, updated_at
FROM products;

DROP TABLE products;
ALTER TABLE products_new RENAME TO products;

CREATE INDEX IF NOT EXISTS idx_products_category ON products(lower(category_name));
CREATE INDEX IF NOT EXISTS idx_products_manufacturer ON products(lower(manufacturer));
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
CREATE INDEX IF NOT EXISTS idx_products_rating ON products(rating DESC);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_stock ON products(stock_quantity);
CREATE INDEX IF NOT EXISTS idx_products_name_lower ON products(lower(name));
CREATE INDEX IF NOT EXISTS idx_products_status_cat_rating ON products(status, lower(category_name), rating DESC, id);
CREATE INDEX IF NOT EXISTS idx_products_status_cat_price ON products(status, lower(category_name), price, id);

PRAGMA foreign_keys = ON;
