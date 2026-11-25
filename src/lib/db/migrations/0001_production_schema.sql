-- Partsly Enterprise PostgreSQL Schema Migration
-- Migration 001: Core Production Schema

-- 1. Users Table Extensions
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(32),
  role VARCHAR(32) NOT NULL DEFAULT 'customer',
  password_hash VARCHAR(255) NOT NULL,
  password_salt VARCHAR(64) DEFAULT '',
  is_verified BOOLEAN DEFAULT false,
  gstin VARCHAR(32),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);

-- 2. Revocable Sessions Table
CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(128) UNIQUE NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

-- 3. Categories Hierarchy Table
CREATE TABLE IF NOT EXISTS categories (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  slug VARCHAR(128) UNIQUE NOT NULL,
  parent_id VARCHAR(64) REFERENCES categories(id) ON DELETE SET NULL,
  display_order INT NOT NULL DEFAULT 0,
  icon VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);

-- 4. Hardware Products & Components Catalog Table
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(64) PRIMARY KEY,
  slug VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  category_id VARCHAR(64) REFERENCES categories(id) ON DELETE SET NULL,
  category_name VARCHAR(128) NOT NULL,
  manufacturer VARCHAR(128) NOT NULL,
  sku VARCHAR(64) UNIQUE NOT NULL,
  hsn_code VARCHAR(16) NOT NULL DEFAULT '85423100',
  price NUMERIC(10, 2) NOT NULL,
  original_price NUMERIC(10, 2) NOT NULL,
  badge VARCHAR(64),
  stock_status VARCHAR(32) NOT NULL DEFAULT 'In Stock',
  stock_quantity INT NOT NULL DEFAULT 100,
  min_stock_alert INT NOT NULL DEFAULT 10,
  specs TEXT NOT NULL,
  tech_specs JSONB NOT NULL DEFAULT '{}',
  whats_included JSONB NOT NULL DEFAULT '[]',
  compatible_with JSONB NOT NULL DEFAULT '[]',
  description TEXT NOT NULL,
  image TEXT NOT NULL,
  images JSONB NOT NULL DEFAULT '[]',
  datasheet_url TEXT,
  rating NUMERIC(3, 2) NOT NULL DEFAULT 4.9,
  review_count INT NOT NULL DEFAULT 0,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_name);
CREATE INDEX IF NOT EXISTS idx_products_manufacturer ON products(manufacturer);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
CREATE INDEX IF NOT EXISTS idx_products_rating ON products(rating DESC);

-- 5. Inventory Ledger (Audit Trail for Stock In/Out & Reservation Locks)
CREATE TABLE IF NOT EXISTS inventory_ledger (
  id VARCHAR(64) PRIMARY KEY,
  product_id VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  change_qty INT NOT NULL,
  reference_type VARCHAR(32) NOT NULL,
  reference_id VARCHAR(64),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory_ledger(product_id);

-- 6. User Saved Addresses
CREATE TABLE IF NOT EXISTS user_addresses (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  street TEXT NOT NULL,
  city VARCHAR(128) NOT NULL,
  state VARCHAR(128) NOT NULL,
  pincode VARCHAR(16) NOT NULL,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON user_addresses(user_id);

-- 7. Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
  customer_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(32),
  address TEXT NOT NULL,
  shipping_address JSONB NOT NULL DEFAULT '{}',
  billing_address JSONB NOT NULL DEFAULT '{}',
  items JSONB NOT NULL,
  subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  coupon_code VARCHAR(32),
  gst_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  cgst_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  sgst_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  igst_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  grand_total NUMERIC(10, 2) NOT NULL,
  utr_number VARCHAR(64) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'UTR_PENDING',
  payment_method VARCHAR(32) NOT NULL DEFAULT 'UPI_MANUAL',
  tracking_number VARCHAR(64),
  courier_partner VARCHAR(64),
  invoice_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(LOWER(email));
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

-- 8. Order Line Items Table (Relational Itemization)
CREATE TABLE IF NOT EXISTS order_items (
  id VARCHAR(64) PRIMARY KEY,
  order_id VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id VARCHAR(64) REFERENCES products(id) ON DELETE SET NULL,
  sku VARCHAR(64) NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL,
  quantity INT NOT NULL,
  total_price NUMERIC(10, 2) NOT NULL,
  hsn_code VARCHAR(16) NOT NULL DEFAULT '85423100'
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- 9. Payments Ledger Table
CREATE TABLE IF NOT EXISTS payments (
  id VARCHAR(64) PRIMARY KEY,
  order_id VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  gateway VARCHAR(32) NOT NULL,
  gateway_order_id VARCHAR(128),
  gateway_payment_id VARCHAR(128),
  utr_number VARCHAR(64),
  amount NUMERIC(10, 2) NOT NULL,
  currency VARCHAR(8) NOT NULL DEFAULT 'INR',
  status VARCHAR(32) NOT NULL DEFAULT 'INITIATED',
  raw_response JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_gateway_payment ON payments(gateway_payment_id);

-- 10. Discount Coupons & Promotions Table
CREATE TABLE IF NOT EXISTS coupons (
  code VARCHAR(32) PRIMARY KEY,
  discount_type VARCHAR(16) NOT NULL,
  discount_value NUMERIC(10, 2) NOT NULL,
  min_order_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  max_discount_amount NUMERIC(10, 2),
  usage_limit INT,
  used_count INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Seed Default Production Coupon: PARTSLY10
INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, is_active)
VALUES ('PARTSLY10', 'PERCENTAGE', 10.00, 499.00, true)
ON CONFLICT (code) DO NOTHING;

-- 11. Security Audit Logs Table
CREATE TABLE IF NOT EXISTS security_audit_logs (
  id BIGSERIAL PRIMARY KEY,
  event_type VARCHAR(64) NOT NULL,
  user_id VARCHAR(64),
  ip_address VARCHAR(45) NOT NULL,
  user_agent TEXT,
  severity VARCHAR(16) NOT NULL DEFAULT 'LOW',
  payload JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_security_logs_type ON security_audit_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_security_logs_created_at ON security_audit_logs(created_at DESC);
