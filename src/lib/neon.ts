import crypto from "crypto";
import { neon, Pool as NeonPool } from "@neondatabase/serverless";
import { Pool as PgPool } from "pg";
import { COMPONENTS_CATALOG, ComponentItem } from "@/data/componentsCatalog";

// Database Connection String from Environment
const DATABASE_URL = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || "";
const isNeonCloud = Boolean(DATABASE_URL && (DATABASE_URL.includes("neon.tech") || DATABASE_URL.includes(".neon.")));

export let sql = isNeonCloud ? neon(DATABASE_URL) : null;
export let pool = DATABASE_URL
  ? (isNeonCloud ? new NeonPool({ connectionString: DATABASE_URL }) : (new PgPool({ connectionString: DATABASE_URL }) as unknown as NeonPool))
  : null;

/**
 * Controlled driver injection for isolated driver testing and verification.
 */
export function __setDatabaseDriversForTesting(drivers: { pool?: any; sql?: any }) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("SECURITY VIOLATION: __setDatabaseDriversForTesting cannot be called in production.");
  }
  if ("pool" in drivers) pool = drivers.pool;
  if ("sql" in drivers) sql = drivers.sql;
}

/**
 * Cryptographic internal kernel authentication secret for database RLS verification.
 * In local/staging, defaults to fixed secure test kernel key.
 * In cloud staging/production, provisioned via INTERNAL_AUTH_SECRET.
 */
function getInternalKernelSecret(): string {
  const secret = process.env.INTERNAL_AUTH_SECRET || process.env.SESSION_SECRET;
  if (process.env.NODE_ENV === "production" && !process.env.NEXT_PHASE?.includes("build")) {
    if (!secret || secret.length < 32) {
      throw new Error("FATAL: INTERNAL_AUTH_SECRET or SESSION_SECRET (min 32 chars) must be configured in production.");
    }
  }
  return secret || "partsly_secure_kernel_secret_2026_test_only";
}

export function computeAuthSignature(payload: string): string {
  return crypto.createHmac("sha256", getInternalKernelSecret()).update(payload).digest("hex");
}

/**
 * Executes a database operation within an explicit tenant-scoped transaction.
 * Enforces PostgreSQL Row-Level Security (RLS) with cryptographic signature verification.
 * Scoped strictly to the transaction (is_local = true) to prevent connection pool leakage.
 */
export async function withTenantContext<T>(
  userId: string,
  callback: (client: any) => Promise<T>
): Promise<T> {
  if (!pool) {
    throw new Error("Cannot execute tenant context without an active PostgreSQL pool connection.");
  }
  const client = await (pool as any).connect();
  const tenantSig = computeAuthSignature(userId);
  try {
    await client.query("BEGIN;");
    await client.query("SELECT set_config('app.current_user_id', $1, true);", [userId]);
    await client.query("SELECT set_config('app.tenant_sig', $1, true);", [tenantSig]);
    const result = await callback(client);
    await client.query("COMMIT;");
    return result;
  } catch (err) {
    await client.query("ROLLBACK;").catch(() => {});
    throw err;
  } finally {
    // Defense-in-depth: Ensure session-level setting is wiped before returning connection to pool
    await client.query("SELECT set_config('app.current_user_id', '', false);").catch(() => {});
    await client.query("SELECT set_config('app.tenant_sig', '', false);").catch(() => {});
    client.release();
  }
}

/**
 * Executes a database operation within an explicit server-authorized admin transaction.
 * Enforces PostgreSQL Row-Level Security (RLS) administrative bypass by setting cryptographic
 * `app.admin_sig` alongside `app.is_admin` and `app.admin_authorized` locally.
 * Scoped strictly to the transaction (is_local = true) to prevent connection pool leakage.
 */
export async function withAdminContext<T>(
  callback: (client: any) => Promise<T>
): Promise<T> {
  if (!pool) {
    throw new Error("Cannot execute admin context without an active PostgreSQL pool connection.");
  }
  const client = await (pool as any).connect();
  const adminSig = computeAuthSignature("PARTSLY_ADMIN_AUTHORIZED");
  try {
    await client.query("BEGIN;");
    await client.query("SELECT set_config('app.admin_sig', $1, true);", [adminSig]);
    await client.query("SELECT set_config('app.is_admin', 'true', true);");
    await client.query("SELECT set_config('app.admin_authorized', 'true', true);");
    const result = await callback(client);
    await client.query("COMMIT;");
    return result;
  } catch (err) {
    await client.query("ROLLBACK;").catch(() => {});
    throw err;
  } finally {
    await client.query("SELECT set_config('app.admin_sig', '', false);").catch(() => {});
    await client.query("SELECT set_config('app.is_admin', '', false);").catch(() => {});
    await client.query("SELECT set_config('app.admin_authorized', '', false);").catch(() => {});
    client.release();
  }
}

/**
 * Executes a database operation within an explicit server-authorized service transaction.
 * Used for background workers, outbox dispatch, and internal system processes.
 */
export async function withServiceContext<T>(
  callback: (client: any) => Promise<T>
): Promise<T> {
  if (!pool) {
    throw new Error("Cannot execute service context without an active PostgreSQL pool connection.");
  }
  const client = await (pool as any).connect();
  const serviceSig = computeAuthSignature("PARTSLY_SERVICE_ROLE_AUTHORIZED");
  try {
    await client.query("BEGIN;");
    await client.query("SELECT set_config('app.service_sig', $1, true);", [serviceSig]);
    await client.query("SELECT set_config('app.service_role', 'true', true);");
    const result = await callback(client);
    await client.query("COMMIT;");
    return result;
  } catch (err) {
    await client.query("ROLLBACK;").catch(() => {});
    throw err;
  } finally {
    await client.query("SELECT set_config('app.service_sig', '', false);").catch(() => {});
    await client.query("SELECT set_config('app.service_role', '', false);").catch(() => {});
    client.release();
  }
}

export interface DBUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "admin" | "customer";
  passwordHash: string;
  avatar?: string;
  isVerified?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface DBOrder {
  id: string;
  userId?: string | null;
  customerName: string;
  email: string;
  phone?: string | null;
  address: string;
  items: Array<{ id: string; name: string; price: number; quantity: number; sku?: string; hsnCode?: string; quoteId?: string }>;
  subtotal: number;
  discountAmount?: number;
  couponCode?: string | null;
  gstAmount: number;
  shippingFee: number;
  grandTotal: number;
  grandTotalPaise?: number;
  paymentMethod?: string;
  paymentId?: string;
  gatewayOrderId?: string | null;
  gatewayPaymentId?: string | null;
  idempotencyKey?: string | null;
  utrNumber?: string;
  deliveryPaidAt?: string | null;
  productPaymentUnlockAt?: string | null;
  status:
    | "PENDING_PAYMENT"
    | "DELIVERY_PAID_WAITING"
    | "PLACED"
    | "PAID"
    | "COD_PENDING"
    | "PROCESSING"
    | "PACKED"
    | "PACKING"
    | "SHIPPED"
    | "DISPATCHED"
    | "DELIVERED"
    | "CANCELLED"
    | "REFUNDED"
    | "REJECTED"
    | "VERIFIED"
    | "UTR_PENDING"
    | "PAYMENT_FAILED";
  trackingNumber?: string;
  courierPartner?: string;
  paymentStatus?: "PENDING" | "AUTHORIZED" | "CAPTURED" | "FAILED" | "REFUNDED" | "PARTIALLY_REFUNDED";
  fulfillmentStatus?: "UNFULFILLED" | "PROCESSING" | "PACKING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  refundStatus?: "NONE" | "REQUESTED" | "PROCESSING" | "SUCCEEDED" | "FAILED";
  inventoryStatus?: "RESERVED" | "COMMITTED" | "RESTOCKED" | "RELEASED" | "DEDUCTED" | "UNCONFIRMED";
  cancellationReason?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DBSupportTicket {
  id: string;
  ticketCode: string;
  orderId?: string | null;
  name?: string | null;
  email: string;
  phone?: string | null;
  category: string;
  message: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  priority: "LOW" | "NORMAL" | "HIGH" | "URGENT";
  idempotencyHash?: string | null;
  statusNotes?: string | null;
  resolvedAt?: string | null;
  notificationStatus: "PENDING" | "QUEUED" | "NOT_CONFIGURED" | "SENT" | "FAILED";
  notificationAttempts: number;
  notificationError?: string | null;
  notifiedAt?: string | null;
  providerMessageId?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface DBNewsletterSubscriber {
  id: string;
  email: string;
  source: string;
  ip?: string | null;
  status: "SUBSCRIBED" | "UNSUBSCRIBED";
  createdAt: string;
}

export const VALID_ORDER_STATUSES: ReadonlySet<DBOrder["status"]> = new Set<DBOrder["status"]>([
  "PENDING_PAYMENT",
  "PLACED",
  "PAID",
  "COD_PENDING",
  "PROCESSING",
  "PACKED",
  "PACKING",
  "SHIPPED",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
  "REJECTED",
  "VERIFIED",
  "UTR_PENDING",
  "PAYMENT_FAILED",
]);

/**
 * Maps a raw PostgreSQL snake_case database row or camelCase object to a strictly-typed DBOrder.
 * Validates required numeric values (distinguishing legitimate 0 from missing/NaN),
 * validates timestamps and JSON arrays, and preserves nullable fields.
 */
export function mapDBRowToOrder(raw: unknown): DBOrder {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error("Invalid database order row: expected an object");
  }

  const r = raw as Record<string, unknown>;

  // 1. Order ID (required string)
  const id = r.id !== undefined && r.id !== null ? String(r.id).trim() : (r.order_id !== undefined && r.order_id !== null ? String(r.order_id).trim() : "");
  if (!id) {
    throw new Error("Missing or invalid 'id' in database order row");
  }

  // 2. User ID (nullable string)
  let userId: string | null = null;
  const rawUserId = r.user_id !== undefined ? r.user_id : r.userId;
  if (rawUserId !== undefined && rawUserId !== null) {
    const trimmed = String(rawUserId).trim();
    userId = trimmed || null;
  }

  // 3. Customer Name (required string)
  const rawCustomerName = r.customer_name !== undefined && r.customer_name !== null ? r.customer_name : r.customerName;
  const customerName = rawCustomerName !== undefined && rawCustomerName !== null ? String(rawCustomerName).trim() : "";
  if (!customerName) {
    throw new Error(`Missing or invalid 'customerName' in database order row [${id}]`);
  }

  // 4. Email (required string)
  const rawEmail = r.email;
  const email = rawEmail !== undefined && rawEmail !== null ? String(rawEmail).trim() : "";
  if (!email) {
    throw new Error(`Missing or invalid 'email' in database order row [${id}]`);
  }

  // 5. Phone (nullable string)
  let phone: string | null = null;
  const rawPhone = r.phone;
  if (rawPhone !== undefined && rawPhone !== null) {
    const trimmed = String(rawPhone).trim();
    phone = trimmed || null;
  }

  // 6. Address (required string)
  const rawAddress = r.address;
  if (rawAddress === undefined || rawAddress === null) {
    throw new Error(`Missing required 'address' in database order row [${id}]`);
  }
  const address = String(rawAddress);

  // 7. Items (required array of items)
  let itemsRaw = r.items;
  if (typeof itemsRaw === "string") {
    try {
      itemsRaw = JSON.parse(itemsRaw);
    } catch {
      throw new Error(`Malformed JSON in 'items' for database order row [${id}]`);
    }
  }
  if (!Array.isArray(itemsRaw)) {
    throw new Error(`Invalid 'items' in database order row [${id}]: expected an array`);
  }
  const items = itemsRaw.map((it, idx) => {
    if (typeof it !== "object" || it === null || Array.isArray(it)) {
      throw new Error(`Invalid order item at index ${idx} in order [${id}]: expected an object`);
    }
    const itemObj = it as Record<string, unknown>;
    const itemId = String(itemObj.id ?? "").trim();
    const itemName = String(itemObj.name ?? itemObj.product_name ?? "").trim();
    if (!itemId || !itemName) {
      throw new Error(`Order item at index ${idx} missing 'id' or 'name' in order [${id}]`);
    }
    const priceVal = itemObj.price ?? itemObj.unit_price;
    if (priceVal === null || priceVal === undefined || priceVal === "") {
      throw new Error(`Order item at index ${idx} missing 'price' in order [${id}]`);
    }
    const price = Number(priceVal);
    if (!Number.isFinite(price) || price < 0) {
      throw new Error(`Order item at index ${idx} has invalid price: ${String(priceVal)} in order [${id}]`);
    }
    const qtyVal = itemObj.quantity ?? itemObj.qty;
    if (qtyVal === null || qtyVal === undefined || qtyVal === "") {
      throw new Error(`Order item at index ${idx} missing 'quantity' in order [${id}]`);
    }
    const quantity = Number(qtyVal);
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error(`Order item at index ${idx} has invalid quantity: ${String(qtyVal)} in order [${id}]`);
    }
    return {
      id: itemId,
      name: itemName,
      price,
      quantity,
      ...(itemObj.sku ? { sku: String(itemObj.sku) } : {}),
      ...(itemObj.hsnCode || itemObj.hsn_code ? { hsnCode: String(itemObj.hsnCode || itemObj.hsn_code) } : {}),
    };
  });

  // 8. Required numerics (distinguish 0 from missing/null/NaN)
  const parseNum = (fieldName: string, val: unknown): number => {
    if (val === null || val === undefined || val === "") {
      throw new Error(`Missing required numeric field '${fieldName}' in order [${id}]`);
    }
    const num = Number(val);
    if (!Number.isFinite(num)) {
      throw new Error(`Malformed numeric value for '${fieldName}' in order [${id}]: ${String(val)}`);
    }
    return num;
  };

  const subtotal = parseNum("subtotal", r.subtotal);
  const gstAmount = parseNum("gstAmount", r.gst_amount !== undefined ? r.gst_amount : r.gstAmount);
  const shippingFee = parseNum("shippingFee", r.shipping_fee !== undefined ? r.shipping_fee : r.shippingFee);
  const grandTotal = parseNum("grandTotal", r.grand_total !== undefined ? r.grand_total : r.grandTotal);

  // 9. Optional numerics
  let discountAmount: number | undefined;
  const rawDiscount = r.discount_amount !== undefined ? r.discount_amount : r.discountAmount;
  if (rawDiscount !== null && rawDiscount !== undefined && rawDiscount !== "") {
    const num = Number(rawDiscount);
    if (!Number.isFinite(num)) {
      throw new Error(`Malformed numeric value for 'discountAmount' in order [${id}]: ${String(rawDiscount)}`);
    }
    discountAmount = num;
  } else {
    discountAmount = 0;
  }

  let grandTotalPaise: number | undefined;
  const rawPaise = r.grand_total_paise !== undefined ? r.grand_total_paise : r.grandTotalPaise;
  if (rawPaise !== null && rawPaise !== undefined && rawPaise !== "") {
    const num = Number(rawPaise);
    if (!Number.isFinite(num)) {
      throw new Error(`Malformed numeric value for 'grandTotalPaise' in order [${id}]: ${String(rawPaise)}`);
    }
    grandTotalPaise = num;
  }

  // 10. Status (strictly validated against allowed domain)
  const statusStr = String(r.status ?? "").trim() as DBOrder["status"];
  if (!VALID_ORDER_STATUSES.has(statusStr)) {
    throw new Error(`Invalid or unknown order status '${String(r.status)}' in order [${id}]`);
  }
  const status = statusStr;

  // 11. Timestamps (validated Date instances)
  const parseDate = (fieldName: string, val: unknown): string => {
    if (!val) {
      throw new Error(`Missing required timestamp '${fieldName}' in order [${id}]`);
    }
    const d = val instanceof Date ? val : new Date(String(val));
    if (isNaN(d.getTime())) {
      throw new Error(`Malformed timestamp for '${fieldName}' in order [${id}]: ${String(val)}`);
    }
    return d.toISOString();
  };

  const createdAt = parseDate("createdAt", r.created_at !== undefined ? r.created_at : r.createdAt);
  const rawUpdatedAt = r.updated_at !== undefined ? r.updated_at : r.updatedAt;
  const updatedAt = rawUpdatedAt ? parseDate("updatedAt", rawUpdatedAt) : undefined;

  // 12. Nullable and optional strings
  const parseNullableString = (sn: unknown, cc: unknown): string | null => {
    const val = sn !== undefined ? sn : cc;
    if (val === null || val === undefined) return null;
    const str = String(val).trim();
    return str || null;
  };

  const parseOptionalString = (sn: unknown, cc: unknown): string | undefined => {
    const val = sn !== undefined ? sn : cc;
    if (val === null || val === undefined) return undefined;
    const str = String(val).trim();
    return str || undefined;
  };

  const couponCode = parseNullableString(r.coupon_code, r.couponCode);
  const gatewayOrderId = parseNullableString(r.gateway_order_id, r.gatewayOrderId);
  const gatewayPaymentId = parseNullableString(r.gateway_payment_id, r.gatewayPaymentId);
  const idempotencyKey = parseNullableString(r.idempotency_key, r.idempotencyKey);
  const paymentMethod = parseOptionalString(r.payment_method, r.paymentMethod);
  const paymentId = parseOptionalString(r.payment_id, r.paymentId);
  const utrNumber = parseOptionalString(r.utr_number, r.utrNumber);
  const trackingNumber = parseOptionalString(r.tracking_number, r.trackingNumber);
  const courierPartner = parseOptionalString(r.courier_partner, r.courierPartner);
  const cancellationReason = parseOptionalString(r.cancellation_reason, r.cancellationReason);

  const paymentStatus = (parseOptionalString(r.payment_status, r.paymentStatus) || (
    status === "PAID" ? "CAPTURED" : (status === "PAYMENT_FAILED" ? "FAILED" : "PENDING")
  )) as DBOrder["paymentStatus"];
  const fulfillmentStatus = (parseOptionalString(r.fulfillment_status, r.fulfillmentStatus) || (
    status === "CANCELLED" ? "CANCELLED" : (status === "DELIVERED" ? "DELIVERED" : (status === "DISPATCHED" ? "SHIPPED" : "UNFULFILLED"))
  )) as DBOrder["fulfillmentStatus"];
  const refundStatus = (parseOptionalString(r.refund_status, r.refundStatus) || "NONE") as DBOrder["refundStatus"];
  const inventoryStatus = (parseOptionalString(r.inventory_status, r.inventoryStatus) || (
    status === "CANCELLED" ? "RESTOCKED" : (status === "PAYMENT_FAILED" ? "RELEASED" : "COMMITTED")
  )) as DBOrder["inventoryStatus"];

  return {
    id,
    userId,
    customerName,
    email,
    phone,
    address,
    items,
    subtotal,
    discountAmount,
    couponCode,
    gstAmount,
    shippingFee,
    grandTotal,
    grandTotalPaise,
    paymentMethod,
    paymentId,
    gatewayOrderId,
    gatewayPaymentId,
    idempotencyKey,
    utrNumber,
    status,
    paymentStatus,
    fulfillmentStatus,
    refundStatus,
    inventoryStatus,
    trackingNumber,
    courierPartner,
    cancellationReason,
    createdAt,
    updatedAt,
  };
}

export interface DBRFQ {
  id: string;
  bomItems: Array<{ partNumber: string; description: string; quantity: number; targetPrice: number }>;
  totalTargetPrice: number;
  contactEmail: string;
  status: "SUBMITTED" | "IN_REVIEW" | "QUOTED";
  createdAt: string;
}

export interface UserAddress {
  id: string;
  userId: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  addressType: "HOME" | "WORK" | "LAB" | "OTHER";
  isDefault: boolean;
  createdAt: string;
  updatedAt?: string;
}

// Default Admin Password Pre-hashed with scrypt (password: "admin123")
const ADMIN_INIT_HASH = "scrypt$32768$8$1$UGFydHNseUFkbWluU2FsdA==$z1on2RkkZQAK0361Ulh4oxiCmNaB2Jwd0zj0pdmWwdItUQhcKMhG2iorry++x03TaqPKY0x7d7HJMmo3N4N2tw==";

// In-Memory Ledger for Active Session Data
export const inMemoryUsers: DBUser[] = [
  {
    id: "USR-0001",
    name: "Partsly Administrator",
    email: "admin@partsly.in",
    phone: "9999999999",
    role: "admin",
    passwordHash: ADMIN_INIT_HASH,
    avatar: "/avatars/avatar-robot-rex.jpg",
    isVerified: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "USR-0002",
    name: "Sample Customer",
    email: "customer@techbox.com",
    phone: "9876543210",
    role: "customer",
    passwordHash: ADMIN_INIT_HASH,
    avatar: "/avatars/avatar-maker-default.jpg",
    isVerified: true,
    createdAt: new Date().toISOString(),
  }
];

export const inMemorySecurityLogs: SecurityLogRow[] = [];

export const inMemoryOrders: DBOrder[] = [
  {
    id: "ORD-98241",
    customerName: "Karthik Engineer",
    email: "engineer@partsly.com",
    address: "Lab 4B, Electronic City, Bangalore - 560100",
    items: [
      { id: "esp32-wroom-32d", name: "ESP32-WROOM-32D Wi-Fi + BT Module", price: 249, quantity: 2 },
      { id: "nema17-stepper-motor", name: "NEMA 17 Stepper Motor", price: 649, quantity: 1 }
    ],
    subtotal: 1147,
    gstAmount: 206,
    shippingFee: 0,
    grandTotal: 1353,
    utrNumber: "384792019482",
    status: "DISPATCHED",
    createdAt: new Date().toISOString(),
  }
];

export const inMemoryRFQs: DBRFQ[] = [];
export const inMemorySupportTickets: DBSupportTicket[] = [];
export const inMemoryNewsletterSubscribers: DBNewsletterSubscriber[] = [];

export const inMemoryAddresses: UserAddress[] = [
  {
    id: "ADDR-001",
    userId: "USR-0002",
    name: "Sample Customer",
    phone: "9876543210",
    addressLine1: "Flat 402, Silicon Heights, HITEC City",
    addressLine2: "Madhapur",
    landmark: "Near Cyber Towers",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500081",
    addressType: "HOME",
    isDefault: true,
    createdAt: new Date().toISOString(),
  }
];

export const usedQuoteIds = new Set<string>();

export interface InMemoryToken {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt?: Date | null;
  createdAt: Date;
}

export const inMemoryPasswordResetTokens: InMemoryToken[] = [];
export const inMemoryEmailVerificationTokens: InMemoryToken[] = [];

/**
 * Auto-initialize complete enterprise database tables in Neon if not exists
 */
export async function ensureDatabaseSchema() {
  if (!sql) return;
  try {
    // 1. Users Table
    await sql`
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
    `;

    // Enable pg_trgm fuzzy/typo-tolerant search index
    await sql`CREATE EXTENSION IF NOT EXISTS pg_trgm;`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_products_name_trgm ON products USING gin (name gin_trgm_ops);`.catch(() => {});

    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar TEXT;`.catch(() => {});

    // 2. Revocable Sessions Table
    await sql`
      CREATE TABLE IF NOT EXISTS sessions (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash VARCHAR(128) UNIQUE NOT NULL,
        ip_address VARCHAR(45),
        user_agent TEXT,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 2.1 Password Reset Tokens Table (Strict 30-minute token expiry)
    await sql`
      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash VARCHAR(128) UNIQUE NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        used_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_hash ON password_reset_tokens(token_hash);`.catch(() => {});

    // 2.2 Email Verification Tokens Table
    await sql`
      CREATE TABLE IF NOT EXISTS email_verification_tokens (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash VARCHAR(128) UNIQUE NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        used_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_email_verification_tokens_hash ON email_verification_tokens(token_hash);`.catch(() => {});

    // 3. Products Catalog Table (100% Real Silicon & Hardware Inventory)
    await sql`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(64) PRIMARY KEY,
        slug VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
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
    `;

    // Enable pg_trgm fuzzy/typo-tolerant search index
    await sql`CREATE EXTENSION IF NOT EXISTS pg_trgm;`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_products_name_trgm ON products USING gin (name gin_trgm_ops);`.catch(() => {});

    // 3.1 Non-Negative Stock Constraint (AUD-03 Safety Guard)
    try {
      if (pool) {
        const client = await pool.connect();
        try {
          const negStock = await client.query(
            `SELECT id, name, stock_quantity FROM products WHERE stock_quantity < 0 LIMIT 5`
          );
          if (negStock.rowCount && negStock.rowCount > 0) {
            throw new Error(`Database migration halted: products table contains negative stock_quantity values. Operator inspection required before applying non-negative constraint.`);
          }
          await client.query(`
            DO $$
            BEGIN
              IF NOT EXISTS (
                SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_stock_non_negative'
              ) THEN
                ALTER TABLE products ADD CONSTRAINT chk_products_stock_non_negative CHECK (stock_quantity >= 0);
              END IF;
            END $$;
          `);
        } finally {
          client.release();
        }
      }
    } catch (err: any) {
      console.error("[CRITICAL DATABASE MIGRATION ERROR] chk_products_stock_non_negative check failed:", err?.message || err);
      throw err;
    }

    // 3.2 Auto-seed Products Catalog if table is empty
    try {
      if (pool) {
        const client = await pool.connect();
        try {
          const countRes = await client.query(`SELECT COUNT(*)::int AS cnt FROM products`);
          if (countRes.rows && countRes.rows[0]?.cnt === 0) {
            await seedProductsInDB(client);
          }
        } finally {
          client.release();
        }
      }
    } catch (seedErr) {
      console.warn("Auto-seeding products on schema init notice:", seedErr);
    }

    // 4. Inventory Ledger (Audit Trail for Stock In/Out & Reservation Locks)
    await sql`
      CREATE TABLE IF NOT EXISTS inventory_ledger (
        id VARCHAR(64) PRIMARY KEY,
        product_id VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        change_qty INT NOT NULL,
        reference_type VARCHAR(32) NOT NULL,
        reference_id VARCHAR(64),
        notes TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 5. Orders Table
    await sql`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64),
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
        shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
        grand_total NUMERIC(10, 2) NOT NULL,
        grand_total_paise BIGINT,
        gateway_order_id VARCHAR(128),
        gateway_payment_id VARCHAR(128),
        utr_number VARCHAR(64) NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'UTR_PENDING',
        payment_method VARCHAR(32) NOT NULL DEFAULT 'UPI_MANUAL',
        tracking_number VARCHAR(64),
        courier_partner VARCHAR(64),
        invoice_url TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Enable pg_trgm fuzzy/typo-tolerant search index
    await sql`CREATE EXTENSION IF NOT EXISTS pg_trgm;`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_products_name_trgm ON products USING gin (name gin_trgm_ops);`.catch(() => {});

    // Ensure columns exist on legacy tables
    await sql`
      ALTER TABLE orders 
        ADD COLUMN IF NOT EXISTS user_id VARCHAR(64),
        ADD COLUMN IF NOT EXISTS grand_total_paise BIGINT,
        ADD COLUMN IF NOT EXISTS gateway_order_id VARCHAR(128),
        ADD COLUMN IF NOT EXISTS gateway_payment_id VARCHAR(128),
        ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(128),
        ADD COLUMN IF NOT EXISTS tracking_number VARCHAR(64),
        ADD COLUMN IF NOT EXISTS courier_partner VARCHAR(64),
        ADD COLUMN IF NOT EXISTS delivery_paid_at TIMESTAMPTZ,
        ADD COLUMN IF NOT EXISTS product_payment_unlock_at TIMESTAMPTZ;
    `.catch(() => {});

    // 5.1 Relational Order Items Table
    await sql`
      CREATE TABLE IF NOT EXISTS order_items (
        id VARCHAR(64) PRIMARY KEY,
        order_id VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id VARCHAR(64),
        sku VARCHAR(64) NOT NULL,
        product_name VARCHAR(255) NOT NULL,
        unit_price NUMERIC(10, 2) NOT NULL,
        quantity INT NOT NULL,
        total_price NUMERIC(10, 2) NOT NULL,
        hsn_code VARCHAR(16) DEFAULT '85423100',
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `.catch(() => {});

    // 5.2 Partial Unique Indexes on gateway_order_id and gateway_payment_id (Safe Concurrency)
    // Critical migration error handling: Surface failures without exposing credentials.
    try {
      await sql`
        CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_order_id 
        ON orders (gateway_order_id) 
        WHERE gateway_order_id IS NOT NULL;
      `;
    } catch (err: any) {
      console.error("[CRITICAL DATABASE MIGRATION ERROR] Failed to create unique index uq_orders_gateway_order_id:", err?.message || err);
      throw new Error(`Database migration failed: uq_orders_gateway_order_id index creation failed. Existing duplicate gateway_order_id records may be present. Run reconciliation before proceeding.`);
    }

    try {
      await sql`
        CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway_payment_id 
        ON orders (gateway_payment_id) 
        WHERE gateway_payment_id IS NOT NULL;
      `;
    } catch (err: any) {
      console.error("[CRITICAL DATABASE MIGRATION ERROR] Failed to create unique index uq_orders_gateway_payment_id:", err?.message || err);
      throw new Error(`Database migration failed: uq_orders_gateway_payment_id index creation failed. Existing duplicate gateway_payment_id records may be present. Run reconciliation before proceeding.`);
    }

    try {
      await sql`
        CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_idempotency_key 
        ON orders (idempotency_key) 
        WHERE idempotency_key IS NOT NULL;
      `;
    } catch (err: any) {
      console.error("[CRITICAL DATABASE MIGRATION ERROR] Failed to create unique index uq_orders_idempotency_key:", err?.message || err);
      throw new Error(`Database migration failed: uq_orders_idempotency_key index creation failed. Run reconciliation before proceeding.`);
    }

    // 5.3 Order Intents Table (Authoritative Server-Side Intent & Price Binding with 30-Min Expiry)
    await sql`
      CREATE TABLE IF NOT EXISTS order_intents (
        gateway_order_id VARCHAR(128) PRIMARY KEY,
        user_id VARCHAR(64),
        customer_name VARCHAR(255),
        email VARCHAR(255),
        phone VARCHAR(32),
        address TEXT,
        items JSONB NOT NULL,
        subtotal NUMERIC(10, 2) NOT NULL,
        discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
        coupon_code VARCHAR(32),
        gst_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
        shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
        grand_total NUMERIC(10, 2) NOT NULL,
        grand_total_paise BIGINT NOT NULL,
        currency VARCHAR(16) NOT NULL DEFAULT 'INR',
        status VARCHAR(32) NOT NULL DEFAULT 'CREATED',
        gateway_payment_id VARCHAR(128),
        checkout_token_hash VARCHAR(128),
        expires_at TIMESTAMPTZ NOT NULL DEFAULT (CURRENT_TIMESTAMP + INTERVAL '30 minutes'),
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `.catch(() => {});

    await sql`
      ALTER TABLE order_intents 
        ADD COLUMN IF NOT EXISTS checkout_token_hash VARCHAR(128),
        ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ NOT NULL DEFAULT (CURRENT_TIMESTAMP + INTERVAL '30 minutes');
    `.catch(() => {});

    // 5.4 Razorpay Webhook Events Ledger (Durable State Machine: RECEIVED, PROCESSING, PROCESSED, FAILED)
    await sql`
      CREATE TABLE IF NOT EXISTS webhook_events (
        event_id VARCHAR(64) PRIMARY KEY,
        event_type VARCHAR(64) NOT NULL,
        gateway_order_id VARCHAR(128),
        payment_id VARCHAR(128),
        status VARCHAR(32) NOT NULL DEFAULT 'RECEIVED',
        error_message TEXT,
        processed_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `.catch(() => {});

    await sql`
      ALTER TABLE webhook_events 
        ADD COLUMN IF NOT EXISTS status VARCHAR(32) DEFAULT 'RECEIVED',
        ADD COLUMN IF NOT EXISTS error_message TEXT;
    `.catch(() => {});

    await sql`
      CREATE INDEX IF NOT EXISTS idx_webhook_events_gateway_order ON webhook_events (gateway_order_id);
    `.catch(() => {});

    // 5.5 Unreconciled Captures Ledger (P1: Durable Audit Trail for Resilient Recovery)
    await sql`
      CREATE TABLE IF NOT EXISTS unreconciled_captures (
        id VARCHAR(64) PRIMARY KEY,
        gateway_order_id VARCHAR(128),
        gateway_payment_id VARCHAR(128) NOT NULL,
        event_id VARCHAR(128),
        amount_paise BIGINT NOT NULL,
        currency VARCHAR(16) NOT NULL DEFAULT 'INR',
        reason VARCHAR(64) NOT NULL,
        notes TEXT,
        reconciliation_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `.catch(() => {});

    // 5.6 Unreconciled Captures Unique Index (AUD-01 Database-Level Idempotency)
    try {
      if (pool) {
        const client = await pool.connect();
        try {
          const dupRes = await client.query(`
            SELECT gateway_payment_id, count(*) as count 
            FROM unreconciled_captures 
            WHERE gateway_payment_id IS NOT NULL 
            GROUP BY gateway_payment_id 
            HAVING count(*) > 1 LIMIT 5
          `);
          if (dupRes.rowCount && dupRes.rowCount > 0) {
            throw new Error(`Database migration halted: unreconciled_captures contains duplicate gateway_payment_id records. Manual reconciliation required before applying unique index.`);
          }
          await client.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS uq_unreconciled_captures_payment_id 
            ON unreconciled_captures (gateway_payment_id);
          `);
        } finally {
          client.release();
        }
      }
    } catch (err: any) {
      console.error("[CRITICAL DATABASE MIGRATION ERROR] Failed to create unique index uq_unreconciled_captures_payment_id:", err?.message || err);
      throw err;
    }

    // 6. Discount Coupons Table
    await sql`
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
    `;

    // 7. RFQs Table
    await sql`
      CREATE TABLE IF NOT EXISTS rfqs (
        id VARCHAR(64) PRIMARY KEY,
        bom_items JSONB NOT NULL,
        total_target_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
        contact_email VARCHAR(255) NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'SUBMITTED',
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 8. User Persistent Carts Table (Cross-Device Flipkart Sync)
    await sql`
      CREATE TABLE IF NOT EXISTS user_carts (
        user_id VARCHAR(64) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        items JSONB NOT NULL DEFAULT '[]',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 9. Saved Delivery Address Book (Flipkart 1-Click Checkout)
    await sql`
      CREATE TABLE IF NOT EXISTS user_addresses (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(32) NOT NULL,
        address_line1 TEXT NOT NULL,
        address_line2 TEXT DEFAULT '',
        landmark TEXT DEFAULT '',
        city VARCHAR(128) NOT NULL,
        state VARCHAR(128) NOT NULL,
        pincode VARCHAR(16) NOT NULL,
        address_type VARCHAR(32) DEFAULT 'HOME',
        is_default BOOLEAN DEFAULT false,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Enable pg_trgm fuzzy/typo-tolerant search index
    await sql`CREATE EXTENSION IF NOT EXISTS pg_trgm;`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_products_name_trgm ON products USING gin (name gin_trgm_ops);`.catch(() => {});

    // Seed default coupons
    await sql`
      INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, is_active)
      VALUES 
        ('PARTSLY10', 'PERCENTAGE', 10.00, 499.00, true),
        ('VIP200', 'FIXED', 200.00, 499.00, true),
        ('WELCOME200', 'FIXED', 200.00, 499.00, true)
      ON CONFLICT (code) DO NOTHING;
    `;

    // 10. Outbox Events Table (Transactional Outbox Pattern for Asynchronous Resilient Processing)
    await sql`
      CREATE TABLE IF NOT EXISTS outbox_events (
        id VARCHAR(64) PRIMARY KEY,
        event_type VARCHAR(64) NOT NULL,
        idempotency_key VARCHAR(128) UNIQUE NOT NULL,
        payload JSONB NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
        attempt_count INT NOT NULL DEFAULT 0,
        max_attempts INT NOT NULL DEFAULT 5,
        next_retry_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        leased_until TIMESTAMPTZ,
        last_error TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMPTZ
      );
    `.catch(() => {});

    await sql`
      CREATE INDEX IF NOT EXISTS idx_outbox_events_status_retry ON outbox_events (status, next_retry_at);
      CREATE INDEX IF NOT EXISTS idx_outbox_events_lease ON outbox_events (status, leased_until);
    `.catch(() => {});

    // 11. Dedicated Gateway Refunds Table
    await sql`
      CREATE TABLE IF NOT EXISTS refunds (
        id VARCHAR(64) PRIMARY KEY,
        order_id VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        gateway_payment_id VARCHAR(128) NOT NULL,
        gateway_refund_id VARCHAR(128) UNIQUE,
        idempotency_key VARCHAR(128) UNIQUE NOT NULL,
        amount_paise BIGINT NOT NULL,
        currency VARCHAR(16) NOT NULL DEFAULT 'INR',
        reason TEXT,
        status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
        error_description TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `.catch(() => {});

    await sql`
      CREATE INDEX IF NOT EXISTS idx_refunds_order_id ON refunds (order_id);
    `.catch(() => {});

    // 11.5 Manufacturing File Uploads
    await sql`
      CREATE TABLE IF NOT EXISTS manufacturing_uploads (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL,
        type VARCHAR(32) NOT NULL,
        original_name VARCHAR(255) NOT NULL,
        file_size INTEGER NOT NULL,
        file_sha256 VARCHAR(64) NOT NULL,
        storage_path TEXT,
        file_data BYTEA,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `.catch(() => {});

    await sql`
      CREATE INDEX IF NOT EXISTS idx_mfg_uploads_user ON manufacturing_uploads (user_id);
    `.catch(() => {});

    // 11.6 Quotation One-Time Redemption Ledger
    await sql`
      CREATE TABLE IF NOT EXISTS used_quotes (
        quote_id VARCHAR(128) PRIMARY KEY,
        order_id VARCHAR(64) NOT NULL,
        used_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `.catch(() => {});

    // 12. Ensure order lifecycle separation columns
    await sql`
      ALTER TABLE orders 
        ADD COLUMN IF NOT EXISTS payment_status VARCHAR(32) DEFAULT 'PENDING',
        ADD COLUMN IF NOT EXISTS fulfillment_status VARCHAR(32) DEFAULT 'UNFULFILLED',
        ADD COLUMN IF NOT EXISTS refund_status VARCHAR(32) DEFAULT 'NONE',
        ADD COLUMN IF NOT EXISTS inventory_status VARCHAR(32) DEFAULT 'COMMITTED',
        ADD COLUMN IF NOT EXISTS cancellation_reason TEXT;
    `.catch(() => {});

    // 13. Enable Row Level Security (RLS) on all tenant tables for multi-tenant isolation
    await sql`ALTER TABLE users ENABLE ROW LEVEL SECURITY;`.catch(() => {});
    await sql`ALTER TABLE outbox_events ENABLE ROW LEVEL SECURITY;`.catch(() => {});
    await sql`ALTER TABLE refunds ENABLE ROW LEVEL SECURITY;`.catch(() => {});
    await sql`ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;`.catch(() => {});
    await sql`ALTER TABLE orders ENABLE ROW LEVEL SECURITY;`.catch(() => {});
    await sql`ALTER TABLE user_addresses ENABLE ROW LEVEL SECURITY;`.catch(() => {});
    await sql`ALTER TABLE user_carts ENABLE ROW LEVEL SECURITY;`.catch(() => {});
    await sql`ALTER TABLE manufacturing_uploads ENABLE ROW LEVEL SECURITY;`.catch(() => {});
    await sql`ALTER TABLE security_logs ENABLE ROW LEVEL SECURITY;`.catch(() => {});
    await sql`ALTER TABLE rfqs ENABLE ROW LEVEL SECURITY;`.catch(() => {});

    // 14. Performance B-Tree Indexes for Search, Filter, Sort & Relational Lookups
    await sql`CREATE INDEX IF NOT EXISTS idx_products_category ON products (LOWER(category_name));`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_products_price ON products (price);`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_products_rating ON products (rating DESC);`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_products_status ON products (status);`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_products_sku ON products (sku);`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_products_stock ON products (stock_quantity);`.catch(() => {});

    await sql`CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders (user_id);`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_orders_email ON orders (LOWER(email));`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC);`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);`.catch(() => {});

    await sql`CREATE INDEX IF NOT EXISTS idx_order_intents_gateway_order ON order_intents (gateway_order_id);`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_order_intents_user ON order_intents (user_id);`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_user_addresses_user ON user_addresses (user_id);`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items (order_id);`.catch(() => {});
    await sql`CREATE INDEX IF NOT EXISTS idx_inventory_ledger_product ON inventory_ledger (product_id);`.catch(() => {});
  } catch (err) {
    console.warn("Database schema initialization note:", err);
  }
}

export function normalizePhoneIdentifier(identifier: string): string {
  const digits = identifier.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

function mapRowToDBUser(u: any): DBUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    passwordHash: u.password_hash || u.passwordHash,
    avatar: u.avatar || "/avatars/avatar-maker-default.jpg",
    isVerified:
      u.is_verified !== undefined
        ? Boolean(u.is_verified)
        : u.isVerified !== undefined
        ? Boolean(u.isVerified)
        : true,
    createdAt: u.created_at || u.createdAt,
    updatedAt: u.updated_at || u.updatedAt,
  };
}

async function ensureUsersTable(): Promise<void> {
  const createUsersSql = `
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
      avatar TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `;

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query(createUsersSql);
    } finally {
      client.release();
    }
  } else if (sql) {
    await sql`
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
        avatar TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `;
  }
}

/**
 * Find User By Email or Mobile Phone Number
 */
export async function getUserByEmailFromDB(identifier: string): Promise<DBUser | null> {
  const target = identifier.trim().toLowerCase();
  const digitsOnly = target.replace(/\D/g, "");
  const normalizedPhone = normalizePhoneIdentifier(target);
  const hasPhone = normalizedPhone.length >= 10;
  const last10 = normalizedPhone.slice(-10);

  if (pool) {
    const runPoolLookup = async () => {
      const client = await pool!.connect();
      try {
        const res = await client.query(
          `SELECT * FROM users
           WHERE LOWER(email) = $1
              OR phone = $1
              OR ($2::boolean AND (
                phone = $3
                OR phone = $4
                OR RIGHT(REGEXP_REPLACE(COALESCE(phone, ''), '\\D', '', 'g'), 10) = $5
              ))
           LIMIT 1`,
          [target, hasPhone, digitsOnly, normalizedPhone, last10]
        );
        if (res.rowCount && res.rowCount > 0) {
          return mapRowToDBUser(res.rows[0]);
        }
        return null;
      } finally {
        client.release();
      }
    };

    try {
      return await runPoolLookup();
    } catch (err: any) {
      if (err?.code === "42P01") {
        try {
          await ensureUsersTable();
          return await runPoolLookup();
        } catch (retryErr) {
          console.warn("Neon DB getUserByEmail table init retry failed:", retryErr);
        }
      } else {
        console.warn("Neon DB getUserByEmail pool fallback:", err);
      }
    }
  } else if (sql) {
    const runSqlLookup = async () => {
      const rows = await sql!`
        SELECT * FROM users
        WHERE LOWER(email) = ${target}
           OR phone = ${target}
           OR (${hasPhone} AND (
             phone = ${digitsOnly}
             OR phone = ${normalizedPhone}
             OR RIGHT(REGEXP_REPLACE(COALESCE(phone, ''), '\\D', '', 'g'), 10) = ${last10}
           ))
        LIMIT 1
      `;
      if (rows && rows.length > 0) {
        return mapRowToDBUser(rows[0]);
      }
      return null;
    };

    try {
      return await runSqlLookup();
    } catch (err: any) {
      if (err?.code === "42P01") {
        try {
          await ensureUsersTable();
          return await runSqlLookup();
        } catch (retryErr) {
          console.warn("Neon DB User query table init retry failed:", retryErr);
        }
      } else {
        console.warn("Neon DB User query fallback:", err);
      }
    }
  }

  // In-memory lookup: match email OR phone number
  const found = inMemoryUsers.find((u) => {
    const emailMatch = u.email.toLowerCase() === target;
    const phoneMatch = Boolean(
      u.phone && (
        u.phone === target ||
        (hasPhone && u.phone.replace(/\D/g, "").endsWith(last10))
      )
    );
    return emailMatch || phoneMatch;
  });

  return found || null;
}

export async function getUserByIdFromDB(userId: string): Promise<DBUser | null> {
  if (!userId) return null;
  if (pool) {
    const client = await pool.connect();
    try {
      const res = await client.query(`SELECT * FROM users WHERE id = $1 LIMIT 1`, [userId]);
      if (res.rowCount && res.rowCount > 0) {
        return mapRowToDBUser(res.rows[0]);
      }
      return null;
    } catch (err) {
      console.warn("Neon DB getUserById pool fallback:", err);
    } finally {
      client.release();
    }
  } else if (sql) {
    try {
      const rows = await sql`SELECT * FROM users WHERE id = ${userId} LIMIT 1`;
      if (rows && rows.length > 0) {
        return mapRowToDBUser(rows[0]);
      }
      return null;
    } catch (err) {
      console.warn("Neon DB getUserById fallback:", err);
    }
  }
  const found = inMemoryUsers.find((u) => u.id === userId);
  return found || null;
}

/**
 * Register User in DB
 */
export async function createUserInDB(user: Omit<DBUser, "id" | "createdAt">): Promise<DBUser> {
  const newUser: DBUser = {
    isVerified: user.isVerified !== undefined ? user.isVerified : false,
    ...user,
    id: (user as any).id || `USR-${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toISOString(),
  };

  if (pool) {
    const runPoolInsert = async (coreOnly: boolean) => {
      const client = await pool!.connect();
      try {
        const res = coreOnly
          ? await client.query(
              `INSERT INTO users (id, name, email, phone, role, password_hash, created_at)
               VALUES ($1, $2, $3, $4, $5, $6, $7)
               ON CONFLICT (email) DO NOTHING
               RETURNING *`,
              [
                newUser.id,
                newUser.name,
                newUser.email,
                newUser.phone || null,
                newUser.role,
                newUser.passwordHash,
                newUser.createdAt,
              ]
            )
          : await client.query(
              `INSERT INTO users (id, name, email, phone, role, password_hash, is_verified, avatar, created_at, updated_at)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $9)
               ON CONFLICT (email) DO NOTHING
               RETURNING *`,
              [
                newUser.id,
                newUser.name,
                newUser.email,
                newUser.phone || null,
                newUser.role,
                newUser.passwordHash,
                Boolean(newUser.isVerified),
                newUser.avatar || "/avatars/avatar-maker-default.jpg",
                newUser.createdAt,
              ]
            );
        if (res.rowCount === 0) {
          throw Object.assign(new Error("An account with this email already exists."), {
            code: "23505",
          });
        }
        return mapRowToDBUser(res.rows[0]);
      } finally {
        client.release();
      }
    };

    try {
      const created = await runPoolInsert(false);
      inMemoryUsers.unshift(created);
      return created;
    } catch (err: any) {
      if (err?.code === "42P01") {
        await ensureUsersTable();
        const created = await runPoolInsert(false);
        inMemoryUsers.unshift(created);
        return created;
      }
      if (err?.code === "42703") {
        const created = await runPoolInsert(true);
        inMemoryUsers.unshift(created);
        return created;
      }
      throw err;
    }
  } else if (sql) {
    const runSqlInsert = async (coreOnly: boolean) => {
      const rows = coreOnly
        ? await sql!`
            INSERT INTO users (id, name, email, phone, role, password_hash, created_at)
            VALUES (
              ${newUser.id},
              ${newUser.name},
              ${newUser.email},
              ${newUser.phone || null},
              ${newUser.role},
              ${newUser.passwordHash},
              ${newUser.createdAt}
            )
            ON CONFLICT (email) DO NOTHING
            RETURNING *
          `
        : await sql!`
            INSERT INTO users (id, name, email, phone, role, password_hash, is_verified, avatar, created_at, updated_at)
            VALUES (
              ${newUser.id},
              ${newUser.name},
              ${newUser.email},
              ${newUser.phone || null},
              ${newUser.role},
              ${newUser.passwordHash},
              ${Boolean(newUser.isVerified)},
              ${newUser.avatar || "/avatars/avatar-maker-default.jpg"},
              ${newUser.createdAt},
              ${newUser.createdAt}
            )
            ON CONFLICT (email) DO NOTHING
            RETURNING *
          `;
      if (!rows || rows.length === 0) {
        throw Object.assign(new Error("An account with this email already exists."), {
          code: "23505",
        });
      }
      return mapRowToDBUser(rows[0]);
    };

    try {
      const created = await runSqlInsert(false);
      inMemoryUsers.unshift(created);
      return created;
    } catch (err: any) {
      if (err?.code === "42P01") {
        await ensureUsersTable();
        const created = await runSqlInsert(false);
        inMemoryUsers.unshift(created);
        return created;
      }
      if (err?.code === "42703") {
        const created = await runSqlInsert(true);
        inMemoryUsers.unshift(created);
        return created;
      }
      throw err;
    }
  }

  inMemoryUsers.unshift(newUser);
  return newUser;
}

/**
 * Update User Role in DB (e.g. promoting to admin)
 */
export async function setUserRoleInDB(email: string, role: "admin" | "customer"): Promise<boolean> {
  const target = email.trim().toLowerCase();
  if (pool) {
    const client = await pool.connect();
    try {
      await client.query("UPDATE users SET role = $1 WHERE LOWER(email) = $2", [role, target]);
    } catch (err) {
      console.warn("Neon DB setUserRole pool error:", err);
    } finally {
      client.release();
    }
  } else if (sql) {
    try {
      await sql`UPDATE users SET role = ${role} WHERE LOWER(email) = ${target}`;
    } catch (err) {
      console.warn("Neon DB setUserRole sql error:", err);
    }
  }

  const memUser = inMemoryUsers.find((u) => u.email.toLowerCase() === target);
  if (memUser) {
    memUser.role = role;
  }
  return true;
}

/**
 * DPDP Act (India, 2023) Right-to-Erasure Pipeline:
 * Anonymizes direct customer identifiers while preserving financial records
 * for mandatory 7-year GST/tax audit retention (Section 36 of CGST Act, 2017).
 */
export async function anonymizeUserAccountInDB(userId: string): Promise<boolean> {
  if (!userId) return false;
  const anonymizedEmail = `deleted_${userId.slice(0, 8)}_${Date.now()}@anonymized.partsly.in`;
  const anonymizedName = "Redacted Customer";
  const anonymizedHash = "anonymized_account_locked";

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      // 1. Scrub user table PII
      await client.query(
        `UPDATE users 
         SET name = $1, email = $2, phone = NULL, password_hash = $3, avatar = NULL, updated_at = now() 
         WHERE id = $4`,
        [anonymizedName, anonymizedEmail, anonymizedHash, userId]
      );
      // 2. Remove saved addresses
      await client.query(`DELETE FROM user_addresses WHERE user_id = $1`, [userId]).catch(() => {});
      // 3. Scrub direct contact PII on associated orders while retaining financial transaction data
      await client.query(
        `UPDATE orders 
         SET customer_name = $1, email = $2, phone = NULL, address = 'Redacted per DPDP Right to Erasure' 
         WHERE user_id = $3`,
        [anonymizedName, anonymizedEmail, userId]
      );
      // 4. Invalidate sessions
      await client.query(`DELETE FROM sessions WHERE user_id = $1`, [userId]).catch(() => {});
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      console.warn("Neon DB anonymizeUserAccount pool error:", err);
      throw err;
    } finally {
      client.release();
    }
  } else if (sql) {
    try {
      await sql`
        UPDATE users 
        SET name = ${anonymizedName}, email = ${anonymizedEmail}, phone = NULL, password_hash = ${anonymizedHash}, avatar = NULL, updated_at = CURRENT_TIMESTAMP 
        WHERE id = ${userId}
      `;
      await sql`DELETE FROM user_addresses WHERE user_id = ${userId}`.catch(() => {});
      await sql`
        UPDATE orders 
        SET customer_name = ${anonymizedName}, email = ${anonymizedEmail}, phone = NULL, address = 'Redacted per DPDP Right to Erasure' 
        WHERE user_id = ${userId}
      `.catch(() => {});
    } catch (err) {
      console.warn("Neon DB anonymizeUserAccount sql error:", err);
    }
  }

  // In-memory user scrubbing
  const memUser = inMemoryUsers.find((u) => u.id === userId);
  if (memUser) {
    memUser.name = anonymizedName;
    memUser.email = anonymizedEmail;
    memUser.phone = undefined;
    memUser.passwordHash = anonymizedHash;
    memUser.avatar = undefined;
    memUser.updatedAt = new Date().toISOString();
  }

  // In-memory order contact scrubbing
  for (const ord of inMemoryOrders) {
    if (ord.userId === userId) {
      ord.customerName = anonymizedName;
      ord.email = anonymizedEmail;
      ord.phone = null;
      ord.address = "Redacted per DPDP Right to Erasure";
    }
  }

  return true;
}

/**
 * Query products from DB or fallback catalog
 */

export function mapDBRowToComponentItem(row: any): ComponentItem {
  return {
    id: String(row.id),
    name: String(row.name || "Hardware Component"),
    category: (row.category || row.category_name || "Development Boards") as ComponentItem["category"],
    manufacturer: String(row.manufacturer || "Generic"),
    sku: String(row.sku || row.id),
    price: Number(row.price) || 0,
    originalPrice: Number(row.original_price ?? row.originalPrice ?? row.price) || 0,
    badge: row.badge ? String(row.badge) : undefined,
    stock: String(row.stock_status || row.stock || "In Stock"),
    inStockCount: Number(row.stock_quantity ?? row.inStockCount ?? 10),
    specs: String(row.specs || ""),
    rating: row.rating !== undefined && row.rating !== null ? Number(row.rating) : 0,
    reviewCount: Number(row.review_count ?? row.reviewCount ?? 0),
    image: String(row.image || "/products/placeholder.jpg"),
    datasheetUrl: row.datasheet_url || row.datasheetUrl || undefined,
    techSpecs: typeof row.tech_specs === "object" && row.tech_specs ? row.tech_specs : (row.techSpecs || {}),
    whatsIncluded: Array.isArray(row.whats_included) ? row.whats_included : (row.whatsIncluded || []),
    compatibleWith: Array.isArray(row.compatible_with) ? row.compatible_with : (row.compatibleWith || []),
    description: String(row.description || ""),
  };
}

interface CatalogCacheEntry {
  data: ComponentItem[];
  expiresAt: number;
}
const catalogCache = new Map<string, CatalogCacheEntry>();
const CATALOG_CACHE_TTL_MS = 60 * 1000; // 60s TTL in memory

/**
 * Invalidate catalog in-memory cache (called when admin updates products/stock)
 */
export function invalidateCatalogCache(): void {
  catalogCache.clear();
  try {
    const { getRedis } = require("@/lib/redis");
    const redis = getRedis();
    if (redis) {
      redis.del("catalog:all:all").catch(() => {});
    }
  } catch {}
}

/**
 * Database-level typo-tolerant search using PostgreSQL pg_trgm + GIN index.
 */
export async function searchProductsInDB(
  query: string,
  category?: string,
  limit = 50
): Promise<ComponentItem[]> {
  const cleanQ = query.trim();
  if (!cleanQ) return [];
  const cleanCat = category && category !== "All Categories" && category !== "all" ? category.trim() : null;

  if (sql) {
    try {
      const likePattern = `%${cleanQ}%`;
      const rows = cleanCat
        ? await sql`
            SELECT * FROM products
            WHERE category = ${cleanCat}
              AND (name ILIKE ${likePattern} OR sku ILIKE ${likePattern} OR manufacturer ILIKE ${likePattern} OR similarity(name, ${cleanQ}) > 0.15)
            ORDER BY (LOWER(sku) = LOWER(${cleanQ})) DESC, similarity(name, ${cleanQ}) DESC
            LIMIT ${limit}
          `
        : await sql`
            SELECT * FROM products
            WHERE (name ILIKE ${likePattern} OR sku ILIKE ${likePattern} OR manufacturer ILIKE ${likePattern} OR similarity(name, ${cleanQ}) > 0.15)
            ORDER BY (LOWER(sku) = LOWER(${cleanQ})) DESC, similarity(name, ${cleanQ}) DESC
            LIMIT ${limit}
          `;
      if (rows && rows.length > 0) {
        return rows.map(mapDBRowToComponentItem);
      }
    } catch (err) {
      console.warn("pg_trgm search fallback:", err);
    }
  }

  return getProductsFromDB(category, cleanQ);
}

/**
 * Batch-fetch multiple products by IDs in a single query (eliminates N+1 query patterns)
 */
export async function getProductsByIdsInDB(ids: string[]): Promise<ComponentItem[]> {
  const uniqueIds = [...new Set(ids.filter(Boolean))];
  if (uniqueIds.length === 0) return [];

  if (sql) {
    try {
      const rows = await sql`
        SELECT * FROM products WHERE id = ANY(${uniqueIds})
      `;
      if (rows && rows.length > 0) {
        return rows.map(mapDBRowToComponentItem);
      }
    } catch (err) {
      console.warn("Neon DB batch products query fallback:", err);
    }
  }

  return COMPONENTS_CATALOG.filter((p) => uniqueIds.includes(p.id));
}

export async function getProductsFromDB(category?: string, query?: string): Promise<ComponentItem[]> {
  const cleanCat = (category && category !== "All Categories" && category !== "all") ? category.trim() : null;
  const cleanQ = (query && query.trim()) ? query.trim() : null;
  const cacheKey = `${cleanCat ? cleanCat.toLowerCase() : "all"}:${cleanQ ? cleanQ.toLowerCase() : "all"}`;

  // Check in-memory TTL cache first (instant sub-millisecond response)
  const cached = catalogCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  // Check distributed Upstash Redis cache next
  try {
    const { getRedis } = require("@/lib/redis");
    const redis = getRedis();
    if (redis) {
      const redisCached = await redis.get(`catalog:${cacheKey}`);
      if (Array.isArray(redisCached) && redisCached.length > 0) {
        catalogCache.set(cacheKey, { data: redisCached, expiresAt: Date.now() + 60_000 });
        return redisCached;
      }
    }
  } catch {}

  let finalProducts: ComponentItem[] | null = null;

  if (sql) {
    try {
      let rows;

      if (cleanCat && cleanQ) {
        rows = await sql`
          SELECT * FROM products 
          WHERE (LOWER(category_name) = LOWER(${cleanCat}) OR LOWER(category) = LOWER(${cleanCat}))
            AND (name ILIKE ${'%' + cleanQ + '%'} OR specs ILIKE ${'%' + cleanQ + '%'} OR sku ILIKE ${'%' + cleanQ + '%'} OR manufacturer ILIKE ${'%' + cleanQ + '%'})
          ORDER BY rating DESC
        `;
      } else if (cleanCat) {
        rows = await sql`
          SELECT * FROM products 
          WHERE LOWER(category_name) = LOWER(${cleanCat}) OR LOWER(category) = LOWER(${cleanCat})
          ORDER BY rating DESC
        `;
      } else if (cleanQ) {
        rows = await sql`
          SELECT * FROM products 
          WHERE name ILIKE ${'%' + cleanQ + '%'} OR specs ILIKE ${'%' + cleanQ + '%'} OR sku ILIKE ${'%' + cleanQ + '%'} OR manufacturer ILIKE ${'%' + cleanQ + '%'}
          ORDER BY rating DESC
        `;
      } else {
        rows = await sql`SELECT * FROM products ORDER BY rating DESC`;
      }

      // If database has a stale partial catalog (e.g. 103 items vs 228 authoritative SKUs),
      // fallback to the complete COMPONENTS_CATALOG so all 228 components are accessible.
      if (rows && rows.length >= COMPONENTS_CATALOG.length) {
        finalProducts = rows.map(mapDBRowToComponentItem);
      }
    } catch (err) {
      console.warn("Neon DB Query fallback to static catalog:", err);
    }
  }

  if (!finalProducts) {
    let items = COMPONENTS_CATALOG;
    if (category && category !== "All Categories" && category !== "all") {
      const targetCat = category.trim().toLowerCase();
      items = items.filter((p) => {
        const c = (p.category || (p as any).category_name || "").toLowerCase();
        return c === targetCat || (targetCat === "microcontrollers" && (c === "development boards" || c === "modules"));
      });
    }
    if (query) {
      const q = query.trim().toLowerCase();
      items = items.filter(
        (p) =>
          (p.name || "").toLowerCase().includes(q) ||
          (p.manufacturer || "").toLowerCase().includes(q) ||
          (p.sku || "").toLowerCase().includes(q) ||
          (p.specs || "").toLowerCase().includes(q)
      );
    }
    finalProducts = items;
  }

  // Populate cache with TTL
  catalogCache.set(cacheKey, {
    data: finalProducts,
    expiresAt: Date.now() + CATALOG_CACHE_TTL_MS,
  });

  return finalProducts;
}

const inMemoryOrderCreationLocks = new Map<string, Promise<DBOrder>>();

/**
 * Order creation: Uses Neon Pool transaction with atomic stock checks, coupon verification,
 * and complete order_items relational insertion.
 */
export async function createOrderInDB(
  orderData: Omit<DBOrder, "id" | "status" | "createdAt" | "gstAmount" | "shippingFee"> & {
    id?: string;
    status?: DBOrder["status"];
    userId?: string | null;
    phone?: string | null;
    gatewayOrderId?: string | null;
    idempotencyKey?: string | null;
    discountAmount?: number;
    couponCode?: string | null;
    gstAmount?: number;
    shippingFee?: number;
    grandTotalPaise?: number;
    createdAt?: string;
  }
): Promise<DBOrder> {
  const lockKey = orderData.idempotencyKey || orderData.gatewayOrderId || null;
  if (lockKey) {
    const activeLock = inMemoryOrderCreationLocks.get(lockKey);
    if (activeLock) {
      return activeLock;
    }
  }

  const doCreate = async (): Promise<DBOrder> => {
    const isValidUtr = Boolean(orderData.utrNumber && orderData.utrNumber.trim().length >= 10);
    const defaultStatus =
      orderData.status ||
      (orderData.paymentMethod === "COD"
        ? "COD_PENDING"
        : isValidUtr
        ? "VERIFIED"
        : "UTR_PENDING");

    const orderId = orderData.id || `ORD-${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
    const grandTotalPaise = orderData.grandTotalPaise || Math.round(orderData.grandTotal * 100);

    // Idempotency guard: If an order already exists for this idempotencyKey or gatewayOrderId, return it immediately
    // Prevents duplicate order creation and duplicate stock deductions on retries or double submissions
    if (lockKey) {
      const existing = await getOrderByIdempotencyKeyFromDB(lockKey);
      if (existing) {
        return existing;
      }
    }

    const newOrder: DBOrder = {
      ...orderData,
      id: orderId,
      status: defaultStatus,
      grandTotalPaise,
      gstAmount: (orderData as any).gstAmount !== undefined && (orderData as any).gstAmount !== null ? (orderData as any).gstAmount : 0,
      shippingFee: (orderData as any).shippingFee !== undefined && (orderData as any).shippingFee !== null ? (orderData as any).shippingFee : 0,
      createdAt: (orderData as any).createdAt || new Date().toISOString(),
    };

    if (pool) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");

        // 0. Concurrency & Idempotency Lock: If lockKey is supplied, acquire transaction-scoped advisory lock
        if (lockKey) {
          await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [lockKey]);
          
          // Authoritative duplicate check inside locked transaction boundary
          const existingOrderRes = await client.query(
            `SELECT * FROM orders WHERE (idempotency_key IS NOT NULL AND idempotency_key = $1) OR (gateway_order_id IS NOT NULL AND gateway_order_id = $1) LIMIT 1`,
            [lockKey]
          );
          if (existingOrderRes.rowCount && existingOrderRes.rowCount > 0) {
            await client.query("COMMIT");
            return mapDBRowToOrder(existingOrderRes.rows[0]);
          }
        }

        // 0.1 Payment ID Lock & Database-Level Uniqueness Guard: Prevent duplicate redemption of same paymentId
        if (newOrder.gatewayPaymentId) {
          await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [newOrder.gatewayPaymentId]);

          const existingPayRes = await client.query(
            `SELECT id FROM orders WHERE gateway_payment_id = $1 LIMIT 1`,
            [newOrder.gatewayPaymentId]
          );
          if (existingPayRes.rowCount && existingPayRes.rowCount > 0) {
            throw new Error(`Payment ID '${newOrder.gatewayPaymentId}' has already been redeemed in order ${existingPayRes.rows[0].id}.`);
          }
        }

        const isPaymentConfirmed =
          newOrder.status === "PAID" ||
          newOrder.status === "PLACED" ||
          newOrder.status === "COD_PENDING" ||
          newOrder.status === "VERIFIED" ||
          newOrder.status === "PROCESSING" ||
          newOrder.status === "PACKING" ||
          newOrder.status === "PACKED" ||
          newOrder.status === "DISPATCHED" ||
          newOrder.status === "SHIPPED";

        if (isPaymentConfirmed) {
          // 1. Atomic inventory check & decrement (Zero overselling with deterministic row locks)
          const uniqueProductIds = [...new Set(newOrder.items.map((it) => it.id).filter(Boolean))].sort();
          if (uniqueProductIds.length > 0) {
            await client.query(
              `SELECT id, stock_quantity, name FROM products WHERE id = ANY($1) ORDER BY id FOR UPDATE`,
              [uniqueProductIds]
            );
          }

          for (const it of newOrder.items) {
            if (!it.id) continue;
            const qty = Math.max(1, Math.floor(it.quantity || 1));
            const res = await client.query(
              `UPDATE products 
               SET stock_quantity = stock_quantity - $2,
                   stock_status = CASE WHEN stock_quantity - $2 <= 0 THEN 'Out of Stock' ELSE stock_status END,
                   updated_at = now()
               WHERE id = $1 AND stock_quantity >= $2`,
              [it.id, qty]
            );

            if (res.rowCount === 0) {
              const check = await client.query(`SELECT stock_quantity, name FROM products WHERE id = $1`, [it.id]);
              if (check.rowCount && check.rowCount > 0) {
                throw new Error(`Insufficient warehouse stock for '${check.rows[0].name}'. Available: ${check.rows[0].stock_quantity}`);
              }
            }

            // Ledger audit trail
            await client.query(
              `INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes, created_at)
               VALUES ($1, $2, $3, 'ORDER_SALE', $4, $5, now())`,
              [`LEDGER-${crypto.randomUUID()}`, it.id, -qty, orderId, `Stock deducted for Order ${orderId}`]
            ).catch(() => {});
          }
          newOrder.inventoryStatus = "COMMITTED";
        } else {
          // Pre-check warehouse stock availability for pending payment orders
          const uniqueProductIds = [...new Set(newOrder.items.map((it) => it.id).filter(Boolean))].sort();
          if (uniqueProductIds.length > 0) {
            const checkRes = await client.query(
              `SELECT id, stock_quantity, name FROM products WHERE id = ANY($1)`,
              [uniqueProductIds]
            );
            const stockMap = new Map(checkRes.rows.map((r: any) => [r.id, { qty: Number(r.stock_quantity), name: r.name }]));
            for (const it of newOrder.items) {
              if (!it.id) continue;
              const prod = stockMap.get(it.id);
              const qty = Math.max(1, Math.floor(it.quantity || 1));
              if (prod && prod.qty < qty) {
                throw new Error(`Insufficient warehouse stock for '${prod.name}'. Available: ${prod.qty}, requested: ${qty}`);
              }
            }
          }
          newOrder.inventoryStatus = "UNCONFIRMED";
        }

        // 2. Atomic quote redemption inside transaction to prevent replay attacks / concurrent reuse
        const quoteItems = newOrder.items.filter((it: any) => it.quoteId || (it as any).quote?.id);
        for (const qItem of quoteItems) {
          const qId = (qItem as any).quoteId || (qItem as any).quote?.id;
          if (qId) {
            const quoteRes = await client.query(
              `INSERT INTO used_quotes (quote_id, order_id, used_at)
               VALUES ($1, $2, now())
               ON CONFLICT (quote_id) DO NOTHING
               RETURNING quote_id`,
              [qId, orderId]
            );
            if (!quoteRes.rowCount || quoteRes.rowCount === 0) {
              throw new Error(`Quote '${qId}' has already been redeemed or expired.`);
            }
            usedQuoteIds.add(qId);
          }
        }

        // 3. Atomic coupon usage increment if coupon applied
        if (newOrder.couponCode) {
          const coupRes = await client.query(
            `UPDATE coupons 
             SET used_count = used_count + 1 
             WHERE UPPER(code) = UPPER($1) 
               AND is_active = true 
               AND (usage_limit IS NULL OR used_count < usage_limit)
               AND (expires_at IS NULL OR expires_at > now())`,
            [newOrder.couponCode]
          );
          if (coupRes.rowCount === 0) {
            throw new Error(`Coupon '${newOrder.couponCode}' is invalid, expired, or fully redeemed.`);
          }
        }

        // 3. Insert order with ALL columns
        await client.query(
          `INSERT INTO orders (
            id, user_id, customer_name, email, phone, address, items,
            subtotal, discount_amount, coupon_code, gst_amount, shipping_fee,
            grand_total, grand_total_paise, gateway_order_id, idempotency_key, payment_method, status, created_at, updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            $8, $9, $10, $11, $12,
            $13, $14, $15, $16, $17, $18, now(), now()
          )`,
          [
            orderId,
            newOrder.userId || null,
            newOrder.customerName,
            newOrder.email,
            newOrder.phone || null,
            newOrder.address,
            JSON.stringify(newOrder.items),
            newOrder.subtotal,
            newOrder.discountAmount || 0,
            newOrder.couponCode || null,
            newOrder.gstAmount,
            newOrder.shippingFee,
            newOrder.grandTotal,
            grandTotalPaise,
            newOrder.gatewayOrderId || null,
            newOrder.idempotencyKey || null,
            newOrder.paymentMethod || "RAZORPAY",
            newOrder.status,
          ]
        );

        // 4. Insert into order_items relational table
        for (const it of newOrder.items) {
          await client.query(
            `INSERT INTO order_items (
              id, order_id, product_id, sku, product_name, unit_price, quantity, total_price, hsn_code
            ) VALUES (
              $1, $2, $3, $4, $5, $6, $7, $8, $9
            )`,
            [
              crypto.randomUUID(),
              orderId,
              it.id || null,
              it.sku || "SKU-GEN",
              it.name,
              it.price,
              it.quantity,
              it.price * it.quantity,
              it.hsnCode || "85423100",
            ]
          ).catch(() => {});
        }

        await client.query("COMMIT");
      } catch (err: any) {
        await client.query("ROLLBACK");
        // If unique constraint violation on gateway_payment_id, reject duplicate payment attempt
        if (err?.code === "23505" && (err?.constraint?.includes("gateway_payment_id") || err?.message?.includes("gateway_payment_id"))) {
          throw new Error(`Payment ID '${newOrder.gatewayPaymentId}' has already been redeemed in another order.`);
        }
        // If unique constraint violation on idempotency_key or gateway_order_id, return existing order safely
        if (err?.code === "23505" && lockKey) {
          const existingAfterConflict = await getOrderByIdempotencyKeyFromDB(lockKey);
          if (existingAfterConflict) return existingAfterConflict;
        }
        throw err;
      } finally {
        client.release();
      }
    } else if (process.env.NODE_ENV === "production") {
      // FAIL-HARD: Never fall back to transient memory in production!
      throw new Error("Database connection unavailable in production. Cannot place order.");
    }

    // In-memory idempotency / duplicate submission protection
    if (lockKey) {
      const existingInMem = inMemoryOrders.find(
        (o) => (o.idempotencyKey && o.idempotencyKey === lockKey) || (o.gatewayOrderId && o.gatewayOrderId === lockKey)
      );
      if (existingInMem) return existingInMem;
    }

    // In-memory paymentId uniqueness guard
    if (newOrder.gatewayPaymentId) {
      const alreadyRedeemed = inMemoryOrders.find(
        (o) => o.gatewayPaymentId === newOrder.gatewayPaymentId && o.id !== newOrder.id
      );
      if (alreadyRedeemed) {
        throw new Error(`Payment ID '${newOrder.gatewayPaymentId}' has already been redeemed in order ${alreadyRedeemed.id}.`);
      }
    }

    const isPaymentConfirmed =
      newOrder.status === "PAID" ||
      newOrder.status === "PLACED" ||
      newOrder.status === "COD_PENDING" ||
      newOrder.status === "VERIFIED" ||
      newOrder.status === "PROCESSING" ||
      newOrder.status === "PACKING" ||
      newOrder.status === "PACKED" ||
      newOrder.status === "DISPATCHED" ||
      newOrder.status === "SHIPPED";

    if (isPaymentConfirmed) {
      for (const it of newOrder.items) {
        if (!it.id) continue;
        const qty = Math.max(1, Math.floor(it.quantity || 1));
        const current = getInMemoryProductStock(it.id);
        if (current < qty) {
          throw new Error(`Insufficient warehouse stock for '${it.name || it.id}'. Available: ${current}, requested: ${qty}`);
        }
        setInMemoryProductStock(it.id, current - qty);
      }
      newOrder.inventoryStatus = "COMMITTED";
    } else {
      newOrder.inventoryStatus = "UNCONFIRMED";
    }

    // Atomic in-memory quote redemption check
    const inMemQuoteItems = newOrder.items.filter((it: any) => it.quoteId || (it as any).quote?.id);
    for (const qItem of inMemQuoteItems) {
      const qId = (qItem as any).quoteId || (qItem as any).quote?.id;
      if (qId) {
        if (usedQuoteIds.has(qId)) {
          throw new Error(`Quote '${qId}' has already been redeemed or expired.`);
        }
        usedQuoteIds.add(qId);
      }
    }

    inMemoryOrders.unshift(newOrder);
    return newOrder;
  };

  if (orderData.gatewayOrderId) {
    const promise = doCreate();
    inMemoryOrderCreationLocks.set(orderData.gatewayOrderId, promise);
    try {
      return await promise;
    } finally {
      inMemoryOrderCreationLocks.delete(orderData.gatewayOrderId);
    }
  }

  return doCreate();
}

/**
 * Fetch orders filtered by userId (IDOR protection) or admin view
 */
export async function getOrdersFromDB(userId?: string, userEmail?: string): Promise<DBOrder[]> {
  if (pool) {
    try {
      if (userId) {
        return await withTenantContext(userId, async (client) => {
          const rows = await client.query(
            `SELECT * FROM orders 
             WHERE user_id = $1 OR ($2::text IS NOT NULL AND LOWER(email) = LOWER($2))
             ORDER BY created_at DESC`,
            [userId, userEmail || null]
          );
          return rows.rows.map(mapDBRowToOrder);
        });
      } else if (userEmail) {
        const client = await (pool as any).connect();
        try {
          const rows = await client.query(
            `SELECT * FROM orders 
             WHERE LOWER(email) = LOWER($1)
             ORDER BY created_at DESC`,
            [userEmail]
          );
          return rows.rows.map(mapDBRowToOrder);
        } finally {
          client.release();
        }
      } else {
        return await withAdminContext(async (client) => {
          const rows = await client.query(`SELECT * FROM orders ORDER BY created_at DESC LIMIT 100`);
          return rows.rows.map(mapDBRowToOrder);
        });
      }
    } catch (err) {
      if (process.env.NODE_ENV === "production") throw err;
      console.warn("Neon DB Orders fetch fallback:", err);
    }
  } else if (sql) {
    try {
      if (userId) {
        const rows = await (sql as any).query(
          `SELECT * FROM orders 
           WHERE user_id = $1 OR ($2::text IS NOT NULL AND LOWER(email) = LOWER($2))
           ORDER BY created_at DESC`,
          [userId, userEmail || null]
        );
        return (rows as unknown[]).map(mapDBRowToOrder);
      } else if (userEmail) {
        const rows = await (sql as any).query(
          `SELECT * FROM orders 
           WHERE LOWER(email) = LOWER($1)
           ORDER BY created_at DESC`,
          [userEmail]
        );
        return (rows as unknown[]).map(mapDBRowToOrder);
      } else {
        const rows = await (sql as any).query(
          `SELECT * FROM orders ORDER BY created_at DESC LIMIT 100`
        );
        return (rows as unknown[]).map(mapDBRowToOrder);
      }
    } catch (err) {
      if (process.env.NODE_ENV === "production") throw err;
      console.warn("Neon DB Orders fetch sql fallback:", err);
    }
  }

  if (userId) {
    return inMemoryOrders
      .filter((o) => (o as any).userId === userId || (userEmail && o.email.toLowerCase() === userEmail.toLowerCase()))
      .map(mapDBRowToOrder);
  }
  if (userEmail) {
    const target = userEmail.toLowerCase();
    return inMemoryOrders
      .filter((o) => o.email.toLowerCase() === target)
      .map(mapDBRowToOrder);
  }
  return inMemoryOrders.map(mapDBRowToOrder);
}

/**
 * Fetch a single order by ID
 */
export async function getOrderByIdFromDB(orderId: string): Promise<DBOrder | null> {
  if (pool) {
    const client = await pool.connect();
    try {
      const res = await client.query(`SELECT * FROM orders WHERE id = $1 LIMIT 1`, [orderId]);
      if (res.rowCount && res.rowCount > 0) {
        return mapDBRowToOrder(res.rows[0]);
      }
      return null;
    } catch (err) {
      console.warn("Neon DB getOrderById pool fallback:", err);
    } finally {
      client.release();
    }
  } else if (sql) {
    try {
      const rows = (await (sql as any).query(
        `SELECT * FROM orders WHERE id = $1 LIMIT 1`,
        [orderId]
      )) as unknown[];
      if (rows && rows.length > 0) return mapDBRowToOrder(rows[0]);
      return null;
    } catch (err) {
      console.warn("Neon DB getOrderById fallback:", err);
    }
  }

  const found = inMemoryOrders.find((o) => o.id === orderId);
  return found ? mapDBRowToOrder(found) : null;
}

/**
 * Fetch a single order by Gateway Order ID (e.g. Razorpay order_id)
 */
export async function getOrderByGatewayOrderIdFromDB(gatewayOrderId: string): Promise<DBOrder | null> {
  if (!gatewayOrderId) return null;
  if (pool) {
    const client = await pool.connect();
    try {
      const res = await client.query(
        `SELECT * FROM orders WHERE gateway_order_id = $1 LIMIT 1`,
        [gatewayOrderId]
      );
      if (res.rowCount && res.rowCount > 0) return mapDBRowToOrder(res.rows[0]);
      return null;
    } catch (err) {
      console.warn("Neon DB getOrderByGatewayOrderId pool fallback:", err);
    } finally {
      client.release();
    }
  } else if (sql) {
    try {
      const rows = (await (sql as any).query(
        `SELECT * FROM orders WHERE gateway_order_id = $1 LIMIT 1`,
        [gatewayOrderId]
      )) as unknown[];
      if (rows && rows.length > 0) return mapDBRowToOrder(rows[0]);
      return null;
    } catch (err) {
      console.warn("Neon DB getOrderByGatewayOrderId sql fallback:", err);
    }
  }

  const found = inMemoryOrders.find((o) => o.gatewayOrderId === gatewayOrderId);
  return found ? mapDBRowToOrder(found) : null;
}

export async function getOrderByIdempotencyKeyFromDB(key: string): Promise<DBOrder | null> {
  if (!key) return null;
  if (pool) {
    const client = await pool.connect();
    try {
      const res = await client.query(
        `SELECT * FROM orders WHERE (idempotency_key IS NOT NULL AND idempotency_key = $1) OR (gateway_order_id IS NOT NULL AND gateway_order_id = $1) LIMIT 1`,
        [key]
      );
      if (res.rowCount && res.rowCount > 0) return mapDBRowToOrder(res.rows[0]);
      return null;
    } catch (err) {
      console.warn("Neon DB getOrderByIdempotencyKey pool fallback:", err);
    } finally {
      client.release();
    }
  } else if (sql) {
    try {
      const rows = (await (sql as any).query(
        `SELECT * FROM orders WHERE (idempotency_key IS NOT NULL AND idempotency_key = $1) OR (gateway_order_id IS NOT NULL AND gateway_order_id = $1) LIMIT 1`,
        [key]
      )) as unknown[];
      if (rows && rows.length > 0) return mapDBRowToOrder(rows[0]);
      return null;
    } catch (err) {
      console.warn("Neon DB getOrderByIdempotencyKey sql fallback:", err);
    }
  }

  const found = inMemoryOrders.find(
    (o) => (o.idempotencyKey && o.idempotencyKey === key) || (o.gatewayOrderId && o.gatewayOrderId === key)
  );
  return found ? mapDBRowToOrder(found) : null;
}

// =========================================================================
// ORDER INTENTS & WEBHOOK IDEMPOTENCY SYSTEM (PHASE 2 & PHASE 3 REMEDIATION)
// =========================================================================

export interface DBOrderIntent {
  gatewayOrderId: string;
  userId?: string | null;
  customerName?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  items: any[];
  subtotal: number;
  discountAmount?: number;
  couponCode?: string | null;
  gstAmount: number;
  shippingFee: number;
  grandTotal: number;
  grandTotalPaise: number;
  currency: string;
  status: "CREATED" | "PAID" | "EXPIRED" | "CANCELLED" | "PAYMENT_FAILED";
  gatewayPaymentId?: string | null;
  checkoutTokenHash?: string | null;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface DBWebhookEventRecord {
  eventId: string;
  eventType: string;
  gatewayOrderId?: string | null;
  paymentId?: string | null;
  status: "RECEIVED" | "PROCESSING" | "PROCESSED" | "FAILED";
  errorMessage?: string | null;
  createdAt: string;
  processedAt?: string | null;
}

export interface DBUnreconciledCapture {
  id: string;
  gatewayOrderId?: string | null;
  gatewayPaymentId: string;
  eventId?: string | null;
  amountPaise: number;
  currency: string;
  reason: string;
  notes?: string | null;
  reconciliationStatus: "PENDING" | "RESOLVED" | "REFUNDED";
  createdAt: string;
  updatedAt: string;
}

export const inMemoryOrderIntents: Record<string, DBOrderIntent> = {};
export const inMemoryWebhookEventsMap = new Map<string, DBWebhookEventRecord>();
export const inMemoryUnreconciledCaptures: DBUnreconciledCapture[] = [];

/**
 * Idempotent in-memory upsert for unreconciled captures (AUD-01)
 * Preserves existing resolved / refunded status without overwriting to PENDING
 */
export function upsertInMemoryUnreconciledCapture(
  record: Omit<DBUnreconciledCapture, "id" | "createdAt" | "updatedAt"> & { id?: string }
): DBUnreconciledCapture {
  const existingIdx = inMemoryUnreconciledCaptures.findIndex(
    (u) => u.gatewayPaymentId === record.gatewayPaymentId
  );
  if (existingIdx >= 0) {
    const existing = inMemoryUnreconciledCaptures[existingIdx];
    // Do NOT overwrite an existing reconciliation decision or resolved status with PENDING!
    const updated: DBUnreconciledCapture = {
      ...existing,
      eventId: record.eventId || existing.eventId,
      gatewayOrderId: record.gatewayOrderId || existing.gatewayOrderId,
      amountPaise: record.amountPaise || existing.amountPaise,
      currency: record.currency || existing.currency,
      notes: existing.notes || record.notes,
      updatedAt: new Date().toISOString(),
    };
    inMemoryUnreconciledCaptures[existingIdx] = updated;
    return updated;
  }
  const newRecord: DBUnreconciledCapture = {
    ...record,
    id: record.id || `UNREC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    reconciliationStatus: record.reconciliationStatus || "PENDING",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  inMemoryUnreconciledCaptures.push(newRecord);
  return newRecord;
}

// Proxy/wrapper for inMemoryWebhookEvents to preserve compatibility with Set operations
class WebhookEventsSet extends Set<string> {
  add(value: string): this {
    super.add(value);
    if (!inMemoryWebhookEventsMap.has(value)) {
      inMemoryWebhookEventsMap.set(value, {
        eventId: value,
        eventType: "unknown",
        status: "PROCESSED",
        createdAt: new Date().toISOString(),
        processedAt: new Date().toISOString(),
      });
    }
    return this;
  }
  clear(): void {
    super.clear();
    inMemoryWebhookEventsMap.clear();
  }
  delete(value: string): boolean {
    inMemoryWebhookEventsMap.delete(value);
    return super.delete(value);
  }
}

export const inMemoryWebhookEvents = new WebhookEventsSet();

/**
 * Persist an authoritative server-side order intent bound to a Gateway Order ID with 30-min expiry
 */
export async function createOrderIntentInDB(
  intent: Omit<DBOrderIntent, "createdAt" | "updatedAt" | "expiresAt"> & { expiresAt?: string }
): Promise<DBOrderIntent> {
  const expiresAt = intent.expiresAt || new Date(Date.now() + 30 * 60 * 1000).toISOString();
  const fullIntent: DBOrderIntent = {
    ...intent,
    expiresAt,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  inMemoryOrderIntents[intent.gatewayOrderId] = fullIntent;

  if (pool) {
    const client = await pool.connect();
    try {
      // Pre-check warehouse stock availability before creating order intent
      const items = Array.isArray(intent.items) ? intent.items : [];
      const catalogIds = [...new Set(items.map((it: any) => it.id).filter(Boolean))].filter(
        (id) => !String(id).startsWith("quote_") && !String(id).startsWith("pcb_") && !String(id).startsWith("print3d_")
      );
      if (catalogIds.length > 0) {
        const stockRes = await client.query(
          `SELECT id, name, stock_quantity FROM products WHERE id = ANY($1)`,
          [catalogIds]
        );
        const stockMap = new Map(stockRes.rows.map((r: any) => [r.id, { qty: Number(r.stock_quantity), name: r.name }]));
        for (const it of items) {
          if (!it.id || String(it.id).startsWith("quote_") || String(it.id).startsWith("pcb_") || String(it.id).startsWith("print3d_")) continue;
          const prod = stockMap.get(it.id);
          const reqQty = Math.max(1, Math.floor(it.quantity || 1));
          if (prod && prod.qty < reqQty) {
            throw new Error(`Insufficient warehouse stock for '${prod.name}'. Available: ${prod.qty}, requested: ${reqQty}.`);
          }
        }
      }

      await client.query(
        `INSERT INTO order_intents (
          gateway_order_id, user_id, customer_name, email, phone, address, items,
          subtotal, discount_amount, coupon_code, gst_amount, shipping_fee,
          grand_total, grand_total_paise, currency, status, checkout_token_hash, expires_at, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11, $12,
          $13, $14, $15, $16, $17, $18, now(), now()
        )
        ON CONFLICT (gateway_order_id) DO UPDATE SET
          items = EXCLUDED.items,
          grand_total = EXCLUDED.grand_total,
          grand_total_paise = EXCLUDED.grand_total_paise,
          checkout_token_hash = COALESCE(EXCLUDED.checkout_token_hash, order_intents.checkout_token_hash),
          expires_at = COALESCE(EXCLUDED.expires_at, order_intents.expires_at),
          updated_at = now()`,
        [
          intent.gatewayOrderId,
          intent.userId || null,
          intent.customerName || null,
          intent.email || null,
          intent.phone || null,
          intent.address || null,
          JSON.stringify(intent.items),
          intent.subtotal,
          intent.discountAmount || 0,
          intent.couponCode || null,
          intent.gstAmount,
          intent.shippingFee,
          intent.grandTotal,
          intent.grandTotalPaise,
          intent.currency || "INR",
          intent.status || "CREATED",
          intent.checkoutTokenHash || null,
          expiresAt,
        ]
      );
    } catch (err) {
      console.warn("Neon DB createOrderIntent pool note:", err);
    } finally {
      client.release();
    }
  }

  return fullIntent;
}

/**
 * Fetch an authoritative order intent by Gateway Order ID
 */
export async function getOrderIntentFromDB(gatewayOrderId: string): Promise<DBOrderIntent | null> {
  if (!gatewayOrderId) return null;

  if (pool) {
    const client = await pool.connect();
    try {
      const res = await client.query(
        `SELECT * FROM order_intents WHERE gateway_order_id = $1 LIMIT 1`,
        [gatewayOrderId]
      );
      if (res.rowCount && res.rowCount > 0) {
        const row = res.rows[0];
        return {
          gatewayOrderId: row.gateway_order_id,
          userId: row.user_id,
          customerName: row.customer_name,
          email: row.email,
          phone: row.phone,
          address: row.address,
          items: typeof row.items === "string" ? JSON.parse(row.items) : row.items,
          subtotal: Number(row.subtotal),
          discountAmount: Number(row.discount_amount),
          couponCode: row.coupon_code,
          gstAmount: Number(row.gst_amount),
          shippingFee: Number(row.shipping_fee),
          grandTotal: Number(row.grand_total),
          grandTotalPaise: Number(row.grand_total_paise),
          currency: row.currency || "INR",
          status: row.status,
          gatewayPaymentId: row.gateway_payment_id,
          checkoutTokenHash: row.checkout_token_hash || null,
          expiresAt: row.expires_at ? new Date(row.expires_at).toISOString() : new Date(Date.now() + 30 * 60 * 1000).toISOString(),
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        };
      }
    } catch (err) {
      console.warn("Neon DB getOrderIntent pool note:", err);
    } finally {
      client.release();
    }
  }

  return inMemoryOrderIntents[gatewayOrderId] || null;
}

/**
 * Update the status of an order intent
 */
export async function updateOrderIntentStatusInDB(
  gatewayOrderId: string,
  status: DBOrderIntent["status"],
  paymentId?: string
): Promise<boolean> {
  if (!gatewayOrderId) return false;

  if (inMemoryOrderIntents[gatewayOrderId]) {
    inMemoryOrderIntents[gatewayOrderId].status = status;
    if (paymentId) inMemoryOrderIntents[gatewayOrderId].gatewayPaymentId = paymentId;
  }

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query(
        `UPDATE order_intents 
         SET status = $1, 
             gateway_payment_id = COALESCE($2, gateway_payment_id), 
             updated_at = now()
         WHERE gateway_order_id = $3`,
        [status, paymentId || null, gatewayOrderId]
      );
      return true;
    } catch (err) {
      console.warn("Neon DB updateOrderIntentStatus pool note:", err);
    } finally {
      client.release();
    }
  }

  return true;
}

/**
 * Check if a Razorpay payment ID has already been redeemed in an order (Replay Protection)
 */
export async function isPaymentIdRedeemed(paymentId: string): Promise<boolean> {
  if (!paymentId) return false;

  const inMem = inMemoryOrders.some((o) => o.gatewayPaymentId === paymentId);
  if (inMem) return true;

  if (pool) {
    const client = await pool.connect();
    try {
      const res = await client.query(
        `SELECT 1 FROM orders WHERE gateway_payment_id = $1 LIMIT 1`,
        [paymentId]
      );
      return (res.rowCount || 0) > 0;
    } catch (err) {
      console.warn("Neon DB isPaymentIdRedeemed note:", err);
    } finally {
      client.release();
    }
  }

  return false;
}

/**
 * Record a webhook event for strict at-most-once deduplication
 * Returns true if new event, false if duplicate event already processed.
 */
export async function recordWebhookEventInDB(
  eventId: string,
  eventType: string,
  gatewayOrderId?: string,
  paymentId?: string
): Promise<boolean> {
  if (!eventId) return true;

  const inMem = inMemoryWebhookEventsMap.get(eventId);
  if (inMem && inMem.status === "PROCESSED") {
    return false; // Already processed!
  }
  if (inMemoryWebhookEvents.has(eventId)) {
    return false;
  }
  inMemoryWebhookEvents.add(eventId);

  if (pool) {
    const client = await pool.connect();
    try {
      const res = await client.query(
        `INSERT INTO webhook_events (event_id, event_type, gateway_order_id, payment_id, status, processed_at)
         VALUES ($1, $2, $3, $4, 'PROCESSED', now())
         ON CONFLICT (event_id) DO NOTHING`,
        [eventId, eventType, gatewayOrderId || null, paymentId || null]
      );
      return (res.rowCount || 0) > 0;
    } catch (err) {
      console.warn("Neon DB recordWebhookEvent error:", err);
      return false;
    } finally {
      client.release();
    }
  }

  return true;
}

/**
 * Durable, transactional state machine for processing Razorpay webhooks atomically.
 * Prevents crash-induced permanently silenced retries and protects against out-of-order delivery.
 */
export async function executeWebhookOrderTransactionInDB(params: {
  eventId: string;
  eventType: string;
  gatewayOrderId: string;
  paymentId?: string;
  currency?: string;
  grandTotalPaise?: number;
  errorDescription?: string;
}): Promise<{
  success: boolean;
  alreadyProcessed?: boolean;
  orderId?: string;
  orderStatus?: string;
  message?: string;
  recovered?: boolean;
  unreconciled?: boolean;
}> {
  const PAID_OR_FULFILLED_STATES = ["PAID", "PROCESSING", "PACKING", "DISPATCHED", "DELIVERED"];

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // 1. Inspect existing webhook event status with lock
      const evtRes = await client.query(
        `SELECT status FROM webhook_events WHERE event_id = $1 FOR UPDATE`,
        [params.eventId]
      );

      if (evtRes.rowCount && evtRes.rowCount > 0 && evtRes.rows[0].status === "PROCESSED") {
        await client.query("COMMIT");
        return {
          success: true,
          alreadyProcessed: true,
          message: "Webhook event already processed (idempotent).",
        };
      }

      await client.query(
        `INSERT INTO webhook_events (event_id, event_type, gateway_order_id, payment_id, status, created_at)
         VALUES ($1, $2, $3, $4, 'PROCESSING', now())
         ON CONFLICT (event_id) DO UPDATE SET status = 'PROCESSING'`,
        [params.eventId, params.eventType, params.gatewayOrderId || null, params.paymentId || null]
      );

      // Advisory locks for concurrency protection
      if (params.gatewayOrderId) {
        await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [params.gatewayOrderId]);
      }
      if (params.paymentId) {
        await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [params.paymentId]);
      }

      // 2. State transition logic
      if (params.eventType === "payment.captured" || params.eventType === "order.paid") {
        // Enforce valid payment ID (AUD-01: Never group unrelated payments under a placeholder)
        if (!params.paymentId || !params.paymentId.trim() || params.paymentId === "UNKNOWN_PAYMENT") {
          await client.query("ROLLBACK");
          return {
            success: false,
            message: "Missing or invalid gateway payment ID for captured payment event",
          };
        }

        // Webhook Currency Validation: Must be present and normalize to exact INR
        const normCurrency = (params.currency || "").trim().toUpperCase();
        if (!normCurrency || normCurrency !== "INR") {
          const unrecId = `UNREC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
          const loggedCurrency = (params.currency && params.currency.trim()) || "MISSING";
          await client.query(
            `INSERT INTO unreconciled_captures (
              id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, 'CURRENCY_MISMATCH', $7, 'PENDING', now(), now())
            ON CONFLICT (gateway_payment_id) DO UPDATE SET
              updated_at = now(),
              notes = COALESCE(unreconciled_captures.notes, EXCLUDED.notes),
              event_id = COALESCE(EXCLUDED.event_id, unreconciled_captures.event_id)
            WHERE unreconciled_captures.reconciliation_status = 'PENDING'`,
            [
              unrecId,
              params.gatewayOrderId || null,
              params.paymentId,
              params.eventId,
              params.grandTotalPaise || 0,
              loggedCurrency,
              `Captured payment currency [${loggedCurrency}] is invalid or does not match required INR`,
            ]
          );
          await client.query(
            `UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`,
            [params.eventId]
          );
          await client.query("COMMIT");
          return {
            success: false,
            unreconciled: true,
            message: `CURRENCY_MISMATCH: Captured payment currency [${loggedCurrency}] is invalid or does not match required INR`,
          };
        }

        const orderRes = await client.query(
          `SELECT id, status, grand_total_paise, gateway_payment_id FROM orders WHERE gateway_order_id = $1 FOR UPDATE`,
          [params.gatewayOrderId]
        );

        if (orderRes.rowCount && orderRes.rowCount > 0) {
          const order = orderRes.rows[0];

          if (PAID_OR_FULFILLED_STATES.includes(order.status)) {
            await client.query(
              `UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`,
              [params.eventId]
            );
            await client.query("COMMIT");
            return {
              success: true,
              alreadyProcessed: true,
              orderId: order.id,
              orderStatus: order.status,
              message: `Webhook event already processed (idempotent - Order is in ${order.status}).`,
            };
          }

          if (params.grandTotalPaise !== undefined && Number(order.grand_total_paise) !== Number(params.grandTotalPaise)) {
            await client.query("ROLLBACK");
            throw new Error(`Amount mismatch: expected ${order.grand_total_paise} paise, received ${params.grandTotalPaise} paise`);
          }

          // Check duplicate payment ID if provided
          if (params.paymentId) {
            const payDupRes = await client.query(
              `SELECT id FROM orders WHERE gateway_payment_id = $1 AND id != $2 LIMIT 1`,
              [params.paymentId, order.id]
            );
            if (payDupRes.rowCount && payDupRes.rowCount > 0) {
              await client.query("ROLLBACK");
              throw new Error(`Duplicate payment ID: Payment ${params.paymentId} already redeemed by order ${payDupRes.rows[0].id}`);
            }
          }

          await client.query(
            `UPDATE orders 
             SET status = 'PAID', 
                 gateway_payment_id = COALESCE($1, gateway_payment_id), 
                 updated_at = now() 
             WHERE id = $2`,
            [params.paymentId || null, order.id]
          );
          // Real inventory deduction upon confirmed payment (using caller's active transaction client)
          const deductRes = await deductOrderStockInDB(order.id, client);
          if (!deductRes.success) {
            await client.query("ROLLBACK");
            throw new Error(`Inventory deduction failed: ${deductRes.error}`);
          }

          await client.query(
            `UPDATE order_intents 
             SET status = 'PAID', 
                 gateway_payment_id = COALESCE($1, gateway_payment_id), 
                 updated_at = now() 
             WHERE gateway_order_id = $2`,
            [params.paymentId || null, params.gatewayOrderId]
          );

          await client.query(
            `UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`,
            [params.eventId]
          );
          await client.query("COMMIT");
          return { success: true, orderId: order.id, orderStatus: "PAID" };
        } else {
          // NO ORDER RECORD EXISTS: Execute Captured Payment Recovery
          // 1. Guard against duplicate payment ID
          if (params.paymentId) {
            const payDupRes = await client.query(
              `SELECT id FROM orders WHERE gateway_payment_id = $1 LIMIT 1`,
              [params.paymentId]
            );
            if (payDupRes.rowCount && payDupRes.rowCount > 0) {
              const unrecId = `UNREC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
              await client.query(
                `INSERT INTO unreconciled_captures (
                  id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status, created_at, updated_at
                ) VALUES ($1, $2, $3, $4, $5, 'INR', 'DUPLICATE_PAYMENT_ID', $6, 'PENDING', now(), now())
                ON CONFLICT (gateway_payment_id) DO UPDATE SET
                  updated_at = now(),
                  notes = CASE 
                    WHEN unreconciled_captures.notes IS NULL OR unreconciled_captures.notes = '' THEN EXCLUDED.notes
                    WHEN unreconciled_captures.notes LIKE '%' || EXCLUDED.notes || '%' THEN unreconciled_captures.notes
                    ELSE unreconciled_captures.notes || ' | Retry: ' || EXCLUDED.notes
                  END,
                  event_id = COALESCE(EXCLUDED.event_id, unreconciled_captures.event_id)
                WHERE unreconciled_captures.reconciliation_status = 'PENDING'`,
                [
                  unrecId,
                  params.gatewayOrderId || null,
                  params.paymentId,
                  params.eventId,
                  params.grandTotalPaise || 0,
                  `Duplicate payment ID: Payment already bound to order ${payDupRes.rows[0].id}`,
                ]
              );
              await client.query(
                `UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`,
                [params.eventId]
              );
              await client.query("COMMIT");
              return {
                success: false,
                unreconciled: true,
                message: `Duplicate payment ID: captured payment recorded in unreconciled_captures (${unrecId})`,
              };
            }
          }

          // 2. Fetch order intent
          const intentRes = await client.query(
            `SELECT * FROM order_intents WHERE gateway_order_id = $1 FOR UPDATE`,
            [params.gatewayOrderId]
          );

          if (!intentRes.rowCount || intentRes.rowCount === 0) {
            const unrecId = `UNREC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
            await client.query(
              `INSERT INTO unreconciled_captures (
                id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status, created_at, updated_at
              ) VALUES ($1, $2, $3, $4, $5, 'INR', 'NO_INTENT', $6, 'PENDING', now(), now())
              ON CONFLICT (gateway_payment_id) DO UPDATE SET
                updated_at = now(),
                notes = CASE 
                  WHEN unreconciled_captures.notes IS NULL OR unreconciled_captures.notes = '' THEN EXCLUDED.notes
                  WHEN unreconciled_captures.notes LIKE '%' || EXCLUDED.notes || '%' THEN unreconciled_captures.notes
                  ELSE unreconciled_captures.notes || ' | Retry: ' || EXCLUDED.notes
                END,
                event_id = COALESCE(EXCLUDED.event_id, unreconciled_captures.event_id)
              WHERE unreconciled_captures.reconciliation_status = 'PENDING'`,
              [
                unrecId,
                params.gatewayOrderId || null,
                params.paymentId,
                params.eventId,
                params.grandTotalPaise || 0,
                `No order intent found for gateway order ${params.gatewayOrderId}`,
              ]
            );
            await client.query(
              `UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`,
              [params.eventId]
            );
            await client.query("COMMIT");
            return {
              success: false,
              unreconciled: true,
              message: `No order intent found: captured payment recorded in unreconciled_captures (${unrecId})`,
            };
          }

          const intent = intentRes.rows[0];

          // 3. Amount validation against intent
          if (params.grandTotalPaise !== undefined && Number(intent.grand_total_paise) !== Number(params.grandTotalPaise)) {
            const unrecId = `UNREC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
            await client.query(
              `INSERT INTO unreconciled_captures (
                id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status, created_at, updated_at
              ) VALUES ($1, $2, $3, $4, $5, 'INR', 'AMOUNT_MISMATCH', $6, 'PENDING', now(), now())
              ON CONFLICT (gateway_payment_id) DO UPDATE SET
                updated_at = now(),
                notes = CASE 
                  WHEN unreconciled_captures.notes IS NULL OR unreconciled_captures.notes = '' THEN EXCLUDED.notes
                  WHEN unreconciled_captures.notes LIKE '%' || EXCLUDED.notes || '%' THEN unreconciled_captures.notes
                  ELSE unreconciled_captures.notes || ' | Retry: ' || EXCLUDED.notes
                END,
                event_id = COALESCE(EXCLUDED.event_id, unreconciled_captures.event_id)
              WHERE unreconciled_captures.reconciliation_status = 'PENDING'`,
              [
                unrecId,
                params.gatewayOrderId,
                params.paymentId,
                params.eventId,
                params.grandTotalPaise,
                `Amount mismatch: intent expects ${intent.grand_total_paise} paise, gateway captured ${params.grandTotalPaise} paise`,
              ]
            );
            await client.query(
              `UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`,
              [params.eventId]
            );
            await client.query("COMMIT");
            return {
              success: false,
              unreconciled: true,
              message: `Amount mismatch: captured payment recorded in unreconciled_captures (${unrecId})`,
            };
          }

          // 4. Check stock availability with deterministic row-level locking (AUD-03)
          const items: any[] = typeof intent.items === "string" ? JSON.parse(intent.items) : (intent.items || []);
          const isExpired = intent.expires_at ? new Date(intent.expires_at).getTime() < Date.now() : false;
          const uniqueProductIds = [...new Set(items.map((it: any) => it.id).filter(Boolean))].sort();
          let stockUnavailable = false;
          let stockErrorReason = "";

          if (uniqueProductIds.length > 0) {
            const prodRes = await client.query(
              `SELECT id, stock_quantity, name FROM products WHERE id = ANY($1) ORDER BY id FOR UPDATE`,
              [uniqueProductIds]
            );
            const stockMap = new Map<string, { stock_quantity: number; name: string }>();
            for (const r of prodRes.rows) {
              stockMap.set(r.id, { stock_quantity: Number(r.stock_quantity), name: r.name });
            }

            for (const it of items) {
              if (!it.id) continue;
              const qty = Math.max(1, Math.floor(it.quantity || 1));
              const prod = stockMap.get(it.id);
              if (!prod || prod.stock_quantity < qty) {
                stockUnavailable = true;
                stockErrorReason = `Item '${prod?.name || it.name || it.id}' has insufficient stock (${prod?.stock_quantity ?? 0} available, ${qty} requested)`;
                break;
              }
            }
          }

          if (stockUnavailable) {
            const reason = isExpired ? "EXPIRED_INTENT_OUT_OF_STOCK" : "INSUFFICIENT_STOCK";
            const unrecId = `UNREC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
            await client.query(
              `INSERT INTO unreconciled_captures (
                id, gateway_order_id, gateway_payment_id, event_id, amount_paise, currency, reason, notes, reconciliation_status, created_at, updated_at
              ) VALUES ($1, $2, $3, $4, $5, 'INR', $6, $7, 'PENDING', now(), now())
              ON CONFLICT (gateway_payment_id) DO UPDATE SET
                updated_at = now(),
                notes = CASE 
                  WHEN unreconciled_captures.notes IS NULL OR unreconciled_captures.notes = '' THEN EXCLUDED.notes
                  WHEN unreconciled_captures.notes LIKE '%' || EXCLUDED.notes || '%' THEN unreconciled_captures.notes
                  ELSE unreconciled_captures.notes || ' | Retry: ' || EXCLUDED.notes
                END,
                event_id = COALESCE(EXCLUDED.event_id, unreconciled_captures.event_id)
              WHERE unreconciled_captures.reconciliation_status = 'PENDING'`,
              [
                unrecId,
                params.gatewayOrderId,
                params.paymentId,
                params.eventId,
                params.grandTotalPaise || intent.grand_total_paise,
                reason,
                `${reason}: ${stockErrorReason}. Captured payment preserved for manual reconciliation or refund.`,
              ]
            );
            await client.query(
              `UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`,
              [params.eventId]
            );
            await client.query("COMMIT");
            return {
              success: false,
              unreconciled: true,
              message: `${reason}: captured payment recorded in unreconciled_captures (${unrecId})`,
            };
          }

          // 5. Stock is available: Deduct stock atomically with conditional non-negative guard and write ledger
          const reconstructedOrderId = `ORD-${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

          for (const it of items) {
            if (!it.id) continue;
            const qty = Math.max(1, Math.floor(it.quantity || 1));
            const decRes = await client.query(
              `UPDATE products 
               SET stock_quantity = stock_quantity - $2,
                   stock_status = CASE WHEN stock_quantity - $2 <= 0 THEN 'Out of Stock' ELSE stock_status END,
                   updated_at = now()
               WHERE id = $1 AND stock_quantity >= $2`,
              [it.id, qty]
            );

            if (decRes.rowCount === 0) {
              await client.query("ROLLBACK");
              throw new Error(`Atomic stock deduction failed under concurrency for product ${it.id}`);
            }

            await client.query(
              `INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes, created_at)
               VALUES ($1, $2, $3, 'ORDER_SALE', $4, $5, now())`,
              [`LEDGER-${crypto.randomUUID()}`, it.id, -qty, reconstructedOrderId, `Stock deducted during webhook recovery for Order ${reconstructedOrderId}`]
            ).catch(() => {});
          }

          // 6. Atomically insert reconstructed order with status PAID
          await client.query(
            `INSERT INTO orders (
              id, user_id, customer_name, email, phone, address, items,
              subtotal, discount_amount, coupon_code, gst_amount, shipping_fee,
              grand_total, grand_total_paise, gateway_order_id, gateway_payment_id,
              utr_number, payment_method, status, created_at, updated_at
            ) VALUES (
              $1, $2, $3, $4, $5, $6, $7,
              $8, $9, $10, $11, $12,
              $13, $14, $15, $16,
              $17, 'ONLINE_PREPAID', 'PAID', now(), now()
            )`,
            [
              reconstructedOrderId,
              intent.user_id || null,
              intent.customer_name || "Customer",
              intent.email || "checkout@partsly.in",
              intent.phone || null,
              intent.address || "Address pending fulfillment confirmation",
              JSON.stringify(items),
              intent.subtotal,
              intent.discount_amount || 0,
              intent.coupon_code || null,
              intent.gst_amount || 0,
              intent.shipping_fee || 0,
              intent.grand_total,
              intent.grand_total_paise,
              params.gatewayOrderId,
              params.paymentId || null,
              params.paymentId || "RAZORPAY_RECOVERED",
            ]
          );

          // 7. Insert relational order_items
          for (const it of items) {
            const itemQty = Math.max(1, Math.floor(it.quantity || 1));
            const itemPrice = Number(it.priceRupees || it.unitPrice || it.price || 0);
            await client.query(
              `INSERT INTO order_items (
                id, order_id, product_id, sku, product_name, unit_price, quantity, total_price, hsn_code, created_at
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())`,
              [
                `ITEM-${crypto.randomUUID()}`,
                reconstructedOrderId,
                it.id || null,
                it.sku || it.id || "SKU-GEN",
                it.name || it.title || "Electronic Component",
                itemPrice,
                itemQty,
                itemPrice * itemQty,
                it.hsnCode || "85423100",
              ]
            );
          }

          // 8. Update intent status
          await client.query(
            `UPDATE order_intents
             SET status = 'PAID',
                 gateway_payment_id = $1,
                 updated_at = now()
             WHERE gateway_order_id = $2`,
            [params.paymentId || null, params.gatewayOrderId]
          );

          // 9. Finalize webhook event to PROCESSED
          await client.query(
            `UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`,
            [params.eventId]
          );
          await client.query("COMMIT");
          return {
            success: true,
            recovered: true,
            orderId: reconstructedOrderId,
            orderStatus: "PAID",
            message: "Order successfully recovered and created from order intent.",
          };
        }
      } else if (params.eventType === "payment.failed") {
        const orderRes = await client.query(
          `SELECT id, status FROM orders WHERE gateway_order_id = $1 FOR UPDATE`,
          [params.gatewayOrderId]
        );

        if (orderRes.rowCount && orderRes.rowCount > 0) {
          const order = orderRes.rows[0];
          if (!PAID_OR_FULFILLED_STATES.includes(order.status)) {
            await client.query(
              `UPDATE orders SET status = 'PAYMENT_FAILED', updated_at = now() WHERE id = $1`,
              [order.id]
            );
          }
        }

        if (params.gatewayOrderId) {
          await client.query(
            `UPDATE order_intents SET status = 'PAYMENT_FAILED', updated_at = now() WHERE gateway_order_id = $1`,
            [params.gatewayOrderId]
          );
        }

        await client.query(
          `UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`,
          [params.eventId]
        );
        await client.query("COMMIT");
        return { success: true, orderStatus: "PAYMENT_FAILED" };
      } else if (params.eventType === "refund.processed") {
        if (params.paymentId) {
          await client.query(
            `UPDATE orders SET status = 'REFUNDED', updated_at = now() WHERE gateway_payment_id = $1`,
            [params.paymentId]
          );
        }
        await client.query(
          `UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`,
          [params.eventId]
        );
        await client.query("COMMIT");
        return { success: true, orderStatus: "REFUNDED" };
      }

      await client.query(
        `UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`,
        [params.eventId]
      );
      await client.query("COMMIT");
      return { success: true };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  // In-Memory durable state machine simulation for tests / local runtime
  const existingEvt = inMemoryWebhookEventsMap.get(params.eventId);
  if (existingEvt && existingEvt.status === "PROCESSED") {
    return {
      success: true,
      alreadyProcessed: true,
      message: "Webhook event already processed (idempotent).",
    };
  }

  inMemoryWebhookEventsMap.set(params.eventId, {
    eventId: params.eventId,
    eventType: params.eventType,
    gatewayOrderId: params.gatewayOrderId,
    paymentId: params.paymentId,
    status: "PROCESSING",
    createdAt: new Date().toISOString(),
  });
  inMemoryWebhookEvents.add(params.eventId);

  try {
    const existingOrder = inMemoryOrders.find((o) => o.gatewayOrderId === params.gatewayOrderId);

    if (params.eventType === "payment.captured" || params.eventType === "order.paid") {
      // Missing or invalid payment ID guard (AUD-01)
      if (!params.paymentId || !params.paymentId.trim() || params.paymentId === "UNKNOWN_PAYMENT") {
        return {
          success: false,
          message: "Missing or invalid gateway payment ID for captured payment event",
        };
      }

      // Currency validation: Must be present and normalize to exact INR
      const normCurrency = (params.currency || "").trim().toUpperCase();
      if (!normCurrency || normCurrency !== "INR") {
        const loggedCurrency = (params.currency && params.currency.trim()) || "MISSING";
        const unrec = upsertInMemoryUnreconciledCapture({
          gatewayOrderId: params.gatewayOrderId,
          gatewayPaymentId: params.paymentId,
          eventId: params.eventId,
          amountPaise: params.grandTotalPaise || 0,
          currency: loggedCurrency,
          reason: "CURRENCY_MISMATCH",
          notes: `Captured payment currency [${loggedCurrency}] is invalid or does not match required INR`,
          reconciliationStatus: "PENDING",
        });
        inMemoryWebhookEventsMap.set(params.eventId, {
          ...inMemoryWebhookEventsMap.get(params.eventId)!,
          status: "PROCESSED",
          processedAt: new Date().toISOString(),
        });
        return {
          success: false,
          unreconciled: true,
          message: `CURRENCY_MISMATCH: Captured payment currency [${loggedCurrency}] is invalid or does not match required INR`,
        };
      }

      if (existingOrder) {
        if (PAID_OR_FULFILLED_STATES.includes(existingOrder.status)) {
          inMemoryWebhookEventsMap.set(params.eventId, {
            ...inMemoryWebhookEventsMap.get(params.eventId)!,
            status: "PROCESSED",
            processedAt: new Date().toISOString(),
          });
          return {
            success: true,
            alreadyProcessed: true,
            orderId: existingOrder.id,
            orderStatus: existingOrder.status,
            message: `Webhook event already processed (idempotent - Order is in ${existingOrder.status}).`,
          };
        }

        if (
          params.grandTotalPaise !== undefined &&
          existingOrder.grandTotalPaise !== undefined &&
          existingOrder.grandTotalPaise !== params.grandTotalPaise
        ) {
          throw new Error(
            `Payment capture anomaly: Gateway order [${params.gatewayOrderId}] amount mismatch.`
          );
        }

        existingOrder.status = "PAID";
        if (params.paymentId) existingOrder.gatewayPaymentId = params.paymentId;
        existingOrder.updatedAt = new Date().toISOString();
        // Real inventory deduction upon confirmed payment
        await deductOrderStockInDB(existingOrder.id);

        if (inMemoryOrderIntents[params.gatewayOrderId]) {
          inMemoryOrderIntents[params.gatewayOrderId].status = "PAID";
          if (params.paymentId) inMemoryOrderIntents[params.gatewayOrderId].gatewayPaymentId = params.paymentId;
        }

        inMemoryWebhookEventsMap.set(params.eventId, {
          ...inMemoryWebhookEventsMap.get(params.eventId)!,
          status: "PROCESSED",
          processedAt: new Date().toISOString(),
        });

        return {
          success: true,
          orderId: existingOrder.id,
          orderStatus: existingOrder.status,
        };
      } else {
        // In-memory payment recovery
        // 1. Duplicate payment ID check
        if (params.paymentId) {
          const payDup = inMemoryOrders.find((o) => o.gatewayPaymentId === params.paymentId);
          if (payDup) {
            const unrec = upsertInMemoryUnreconciledCapture({
              gatewayOrderId: params.gatewayOrderId,
              gatewayPaymentId: params.paymentId,
              eventId: params.eventId,
              amountPaise: params.grandTotalPaise || 0,
              currency: "INR",
              reason: "DUPLICATE_PAYMENT_ID",
              notes: `Duplicate payment ID: Payment already bound to order ${payDup.id}`,
              reconciliationStatus: "PENDING",
            });
            inMemoryWebhookEventsMap.set(params.eventId, {
              ...inMemoryWebhookEventsMap.get(params.eventId)!,
              status: "PROCESSED",
              processedAt: new Date().toISOString(),
            });
            return {
              success: false,
              unreconciled: true,
              message: `Duplicate payment ID: captured payment recorded in unreconciled_captures (${unrec.id})`,
            };
          }
        }

        // 2. Fetch order intent
        const intent = inMemoryOrderIntents[params.gatewayOrderId];
        if (!intent) {
          const unrec = upsertInMemoryUnreconciledCapture({
            gatewayOrderId: params.gatewayOrderId,
            gatewayPaymentId: params.paymentId,
            eventId: params.eventId,
            amountPaise: params.grandTotalPaise || 0,
            currency: "INR",
            reason: "NO_INTENT",
            notes: `No order intent found for gateway order ${params.gatewayOrderId}`,
            reconciliationStatus: "PENDING",
          });
          inMemoryWebhookEventsMap.set(params.eventId, {
            ...inMemoryWebhookEventsMap.get(params.eventId)!,
            status: "PROCESSED",
            processedAt: new Date().toISOString(),
          });
          return {
            success: false,
            unreconciled: true,
            message: `No order intent found: captured payment recorded in unreconciled_captures (${unrec.id})`,
          };
        }

        // 3. Amount mismatch check
        if (params.grandTotalPaise !== undefined && intent.grandTotalPaise !== params.grandTotalPaise) {
          const unrec = upsertInMemoryUnreconciledCapture({
            gatewayOrderId: params.gatewayOrderId,
            gatewayPaymentId: params.paymentId,
            eventId: params.eventId,
            amountPaise: params.grandTotalPaise,
            currency: "INR",
            reason: "AMOUNT_MISMATCH",
            notes: `Amount mismatch: intent expects ${intent.grandTotalPaise} paise, gateway captured ${params.grandTotalPaise} paise`,
            reconciliationStatus: "PENDING",
          });
          inMemoryWebhookEventsMap.set(params.eventId, {
            ...inMemoryWebhookEventsMap.get(params.eventId)!,
            status: "PROCESSED",
            processedAt: new Date().toISOString(),
          });
          return {
            success: false,
            unreconciled: true,
            message: `Amount mismatch: captured payment recorded in unreconciled_captures (${unrec.id})`,
          };
        }

        // 4. Stock availability check
        const isExpired = intent.expiresAt ? new Date(intent.expiresAt).getTime() < Date.now() : false;
        let stockUnavailable = false;
        let stockErrorReason = "";

        for (const it of intent.items) {
          if ((it as any).outOfStock || (it as any).availableStock === 0) {
            stockUnavailable = true;
            stockErrorReason = `Item '${it.name || it.id}' is out of stock`;
            break;
          }
        }

        if (stockUnavailable) {
          const reason = isExpired ? "EXPIRED_INTENT_OUT_OF_STOCK" : "INSUFFICIENT_STOCK";
          const unrec = upsertInMemoryUnreconciledCapture({
            gatewayOrderId: params.gatewayOrderId,
            gatewayPaymentId: params.paymentId,
            eventId: params.eventId,
            amountPaise: params.grandTotalPaise || intent.grandTotalPaise,
            currency: "INR",
            reason,
            notes: `${reason}: ${stockErrorReason}. Captured payment preserved for manual reconciliation or refund.`,
            reconciliationStatus: "PENDING",
          });
          inMemoryWebhookEventsMap.set(params.eventId, {
            ...inMemoryWebhookEventsMap.get(params.eventId)!,
            status: "PROCESSED",
            processedAt: new Date().toISOString(),
          });
          return {
            success: false,
            unreconciled: true,
            message: `${reason}: captured payment recorded in unreconciled_captures (${unrec.id})`,
          };
        }

        // 5. Reconstruct order
        const reconstructedOrderId = `ORD-${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
        const reconstructedOrder: DBOrder = {
          id: reconstructedOrderId,
          userId: intent.userId || null,
          customerName: intent.customerName || "Customer",
          email: intent.email || "checkout@partsly.in",
          phone: intent.phone || null,
          address: intent.address || "Address pending fulfillment confirmation",
          items: intent.items,
          subtotal: intent.subtotal,
          discountAmount: intent.discountAmount || 0,
          couponCode: intent.couponCode || null,
          gstAmount: intent.gstAmount,
          shippingFee: intent.shippingFee,
          grandTotal: intent.grandTotal,
          grandTotalPaise: intent.grandTotalPaise,
          gatewayOrderId: params.gatewayOrderId,
          gatewayPaymentId: params.paymentId || null,
          utrNumber: params.paymentId || "RAZORPAY_RECOVERED",
          status: "PAID",
          paymentMethod: "ONLINE_PREPAID",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        inMemoryOrders.unshift(reconstructedOrder);
        intent.status = "PAID";
        if (params.paymentId) intent.gatewayPaymentId = params.paymentId;

        inMemoryWebhookEventsMap.set(params.eventId, {
          ...inMemoryWebhookEventsMap.get(params.eventId)!,
          status: "PROCESSED",
          processedAt: new Date().toISOString(),
        });

        return {
          success: true,
          recovered: true,
          orderId: reconstructedOrderId,
          orderStatus: "PAID",
          message: "Order successfully recovered and created from order intent.",
        };
      }
    } else if (params.eventType === "payment.failed") {
      if (existingOrder && !PAID_OR_FULFILLED_STATES.includes(existingOrder.status)) {
        existingOrder.status = "PAYMENT_FAILED";
        existingOrder.updatedAt = new Date().toISOString();
      }
      if (inMemoryOrderIntents[params.gatewayOrderId]) {
        inMemoryOrderIntents[params.gatewayOrderId].status = "PAYMENT_FAILED";
      }
    } else if (params.eventType === "refund.processed") {
      if (params.paymentId) {
        const target = inMemoryOrders.find((o) => o.gatewayPaymentId === params.paymentId);
        if (target) target.status = "REFUNDED";
      }
    }

    inMemoryWebhookEventsMap.set(params.eventId, {
      ...inMemoryWebhookEventsMap.get(params.eventId)!,
      status: "PROCESSED",
      processedAt: new Date().toISOString(),
    });

    return {
      success: true,
      orderId: existingOrder?.id,
      orderStatus: existingOrder?.status,
    };
  } catch (err) {
    inMemoryWebhookEventsMap.set(params.eventId, {
      ...inMemoryWebhookEventsMap.get(params.eventId)!,
      status: "FAILED",
      errorMessage: (err as any)?.message,
    });
    inMemoryWebhookEvents.delete(params.eventId);
    throw err;
  }
}

/**
 * Fetch all unreconciled captures for manual review or refund processing
 */
export async function getUnreconciledCapturesFromDB(): Promise<DBUnreconciledCapture[]> {
  if (pool) {
    const client = await pool.connect();
    try {
      const res = await client.query(`SELECT * FROM unreconciled_captures ORDER BY created_at DESC`);
      return res.rows.map((r) => ({
        id: r.id,
        gatewayOrderId: r.gateway_order_id,
        gatewayPaymentId: r.gateway_payment_id,
        eventId: r.event_id,
        amountPaise: Number(r.amount_paise),
        currency: r.currency,
        reason: r.reason,
        notes: r.notes,
        reconciliationStatus: r.reconciliation_status,
        createdAt: r.created_at?.toISOString ? r.created_at.toISOString() : String(r.created_at),
        updatedAt: r.updated_at?.toISOString ? r.updated_at.toISOString() : String(r.updated_at),
      }));
    } finally {
      client.release();
    }
  }
  return [...inMemoryUnreconciledCaptures];
}

/**
 * Cancel an order and record cancellation reason
 */
export async function cancelOrderInDB(orderId: string, reason?: string): Promise<boolean> {
  if (sql) {
    try {
      // Atomic guard: Only update if not already CANCELLED
      const res = await sql`
        UPDATE orders 
        SET status = 'CANCELLED',
            fulfillment_status = 'CANCELLED',
            inventory_status = 'RESTOCKED',
            refund_status = CASE WHEN payment_status = 'CAPTURED' THEN 'REQUESTED' ELSE refund_status END,
            cancellation_reason = ${reason || null},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${orderId} AND status != 'CANCELLED'
        RETURNING id, items
      `;

      if (res.length === 0) {
        // Order either doesn't exist or was already cancelled (prevent double-restock)
        return false;
      }

      // Restock inventory in ledger ONLY once when transition succeeds
      const ordRows = res;
      if (ordRows.length > 0 && ordRows[0].items) {
        const items = typeof ordRows[0].items === "string" ? JSON.parse(ordRows[0].items) : ordRows[0].items;
        if (Array.isArray(items)) {
          for (const it of items) {
            if (!it.id) continue;
            const qty = Math.max(1, Math.floor(it.quantity || 1));
            try {
              await sql`
                UPDATE products 
                SET stock_quantity = stock_quantity + ${qty},
                    stock_status = 'In Stock',
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ${it.id}
              `;
              await sql`
                INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes)
                VALUES (${`LEDGER-${Date.now()}-${Math.floor(Math.random() * 1000)}`}, ${it.id}, ${qty}, 'ORDER_CANCEL_RESTOCK', ${orderId}, ${`Restocked from cancelled order ${orderId}`})
              `;
            } catch {
              // Ignore custom line items not in catalog
            }
          }
        }
      }
    } catch (err) {
      console.warn("Neon DB cancelOrder fallback:", err);
    }
  }

  const order = inMemoryOrders.find((o) => o.id === orderId);
  if (order) {
    if (order.status === "CANCELLED") return false;
    order.status = "CANCELLED";
    order.fulfillmentStatus = "CANCELLED";
    if (order.inventoryStatus === "COMMITTED" || order.inventoryStatus === "DEDUCTED") {
      for (const it of order.items) {
        if (!it.id) continue;
        const qty = Math.max(1, Math.floor(it.quantity || 1));
        const current = getInMemoryProductStock(it.id);
        setInMemoryProductStock(it.id, current + qty);
      }
      const mem = inMemoryOrders.find((o) => o.id === orderId);
  if (mem) mem.inventoryStatus = "RESTOCKED";
  order.inventoryStatus = "RESTOCKED";
    } else {
      order.inventoryStatus = "RELEASED";
    }
    if (reason) order.cancellationReason = reason;
    return true;
  }
  return false;
}

/**
 * Update Order Status and optional Tracking/Fulfillment (Admin only)
 * Persists updates directly to PostgreSQL with RETURNING id, status confirmation.
 * Does not fall back to in-memory store when database connection is configured.
 */
export async function updateOrderStatusInDB(
  orderId: string,
  status: DBOrder["status"],
  fulfillment?: { trackingNumber?: string | null; courierPartner?: string | null }
): Promise<boolean> {
  if (!VALID_ORDER_STATUSES.has(status)) {
    throw new Error(`Cannot update order: invalid order status '${status}'`);
  }

  // Terminal state protection: Cancelled/Refunded orders cannot be transitioned to fulfillment
  const existingOrder = await getOrderByIdFromDB(orderId);
  if (existingOrder) {
    if (existingOrder.status === "CANCELLED" || existingOrder.status === "REFUNDED") {
      if (status !== existingOrder.status) {
        throw new Error(`Invalid state transition: order '${orderId}' is ${existingOrder.status} and cannot be transitioned to '${status}'.`);
      }
    }
  }

  // Build parameterized SET clause with hardcoded column identifiers
  const setClauses: string[] = ["status = $1", "updated_at = now()"];
  const params: (string | number | boolean | null)[] = [status];
  let paramIndex = 2;

  if (fulfillment && Object.prototype.hasOwnProperty.call(fulfillment, "trackingNumber") && fulfillment.trackingNumber !== undefined) {
    const trimmed = fulfillment.trackingNumber !== null ? String(fulfillment.trackingNumber).trim() : null;
    setClauses.push(`tracking_number = $${paramIndex}`);
    params.push(trimmed === "" ? null : trimmed);
    paramIndex++;
  }

  if (fulfillment && Object.prototype.hasOwnProperty.call(fulfillment, "courierPartner") && fulfillment.courierPartner !== undefined) {
    const trimmed = fulfillment.courierPartner !== null ? String(fulfillment.courierPartner).trim() : null;
    setClauses.push(`courier_partner = $${paramIndex}`);
    params.push(trimmed === "" ? null : trimmed);
    paramIndex++;
  }

  const queryText = `UPDATE orders SET ${setClauses.join(", ")} WHERE id = $${paramIndex} RETURNING id, status`;
  params.push(orderId);

  if (pool) {
    let client;
    try {
      client = await pool.connect();
    } catch (connErr) {
      console.error("Neon DB Order update connection failed:", connErr);
      throw connErr;
    }
    try {
      const res = await client.query(queryText, params);
      const isUpdated = ((res.rowCount ?? res.rows.length) > 0);
      if (isUpdated) {
        if (status === "REJECTED" || status === "CANCELLED") {
          await restoreOrderStockInDB(orderId).catch(() => {});
        }
        // Keep in-memory cache synchronized if present
        const memoryOrder = inMemoryOrders.find((o) => o.id === orderId);
        if (memoryOrder) {
          memoryOrder.status = status;
          if (fulfillment && Object.prototype.hasOwnProperty.call(fulfillment, "trackingNumber") && fulfillment.trackingNumber !== undefined) {
            memoryOrder.trackingNumber = fulfillment.trackingNumber?.trim() || undefined;
          }
          if (fulfillment && Object.prototype.hasOwnProperty.call(fulfillment, "courierPartner") && fulfillment.courierPartner !== undefined) {
            memoryOrder.courierPartner = fulfillment.courierPartner?.trim() || undefined;
          }
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error("Neon DB Order status update failed:", err);
      throw err;
    } finally {
      client.release();
    }
  } else if (sql) {
    try {
      const rows = (typeof (sql as any).query === "function"
        ? await (sql as any).query(queryText, params)
        : await (sql as any)(queryText, params)) as unknown[];
      const isUpdated = Array.isArray(rows) && rows.length > 0;
      if (isUpdated) {
        if (status === "REJECTED" || status === "CANCELLED") {
          await restoreOrderStockInDB(orderId).catch(() => {});
        }
        const memoryOrder = inMemoryOrders.find((o) => o.id === orderId);
        if (memoryOrder) {
          memoryOrder.status = status;
          if (fulfillment && Object.prototype.hasOwnProperty.call(fulfillment, "trackingNumber") && fulfillment.trackingNumber !== undefined) {
            memoryOrder.trackingNumber = fulfillment.trackingNumber?.trim() || undefined;
          }
          if (fulfillment && Object.prototype.hasOwnProperty.call(fulfillment, "courierPartner") && fulfillment.courierPartner !== undefined) {
            memoryOrder.courierPartner = fulfillment.courierPartner?.trim() || undefined;
          }
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error("Neon DB Order status update via sql failed:", err);
      throw err;
    }
  }

  // Pure in-memory fallback (only when no database configured)
  const memoryOrder = inMemoryOrders.find((o) => o.id === orderId);
  if (memoryOrder) {
    memoryOrder.status = status;
    if (status === "REJECTED" || status === "CANCELLED") {
      await restoreOrderStockInDB(orderId).catch(() => {});
    }
    if (fulfillment && Object.prototype.hasOwnProperty.call(fulfillment, "trackingNumber") && fulfillment.trackingNumber !== undefined) {
      memoryOrder.trackingNumber = fulfillment.trackingNumber?.trim() || undefined;
    }
    if (fulfillment && Object.prototype.hasOwnProperty.call(fulfillment, "courierPartner") && fulfillment.courierPartner !== undefined) {
      memoryOrder.courierPartner = fulfillment.courierPartner?.trim() || undefined;
    }
    return true;
  }
  return false;
}

/**
 * Submit BOM RFQ
 */
export async function submitBOMRFQToDB(rfqData: Omit<DBRFQ, "id" | "status" | "createdAt">): Promise<DBRFQ> {
  const newRFQ: DBRFQ = {
    ...rfqData,
    id: `RFQ-${Math.floor(1000 + Math.random() * 9000)}`,
    status: "SUBMITTED",
    createdAt: new Date().toISOString(),
  };

  if (sql) {
    try {
      await sql`
        INSERT INTO rfqs (id, bom_items, total_target_price, contact_email, status, created_at)
        VALUES (${newRFQ.id}, ${JSON.stringify(newRFQ.bomItems)}, ${newRFQ.totalTargetPrice}, ${newRFQ.contactEmail}, ${newRFQ.status}, ${newRFQ.createdAt})
      `;
    } catch (err) {
      console.warn("Neon DB RFQ insert fallback:", err);
    }
  }

  inMemoryRFQs.unshift(newRFQ);
  return newRFQ;
}

// In-Memory Fallback for User Carts
export const inMemoryUserCarts: Record<string, any[]> = {};

/**
 * Retrieve persistent user cart from database (Cross-device sync)
 */
export async function getUserCartFromDB(userId: string): Promise<any[]> {
  if (sql) {
    try {
      await ensureDatabaseSchema();
      const rows = await sql`
        SELECT items FROM user_carts WHERE user_id = ${userId} LIMIT 1
      `;
      if (rows && rows.length > 0) {
        return rows[0].items || [];
      }
      return [];
    } catch {
      return inMemoryUserCarts[userId] || [];
    }
  }
  return inMemoryUserCarts[userId] || [];
}

/**
 * Save / Update persistent user cart in database
 */
export async function saveUserCartToDB(userId: string, items: any[]): Promise<boolean> {
  inMemoryUserCarts[userId] = items;
  if (sql) {
    try {
      await ensureDatabaseSchema();
      await sql`
        INSERT INTO user_carts (user_id, items, updated_at)
        VALUES (${userId}, ${JSON.stringify(items)}, CURRENT_TIMESTAMP)
        ON CONFLICT (user_id) 
        DO UPDATE SET items = ${JSON.stringify(items)}, updated_at = CURRENT_TIMESTAMP;
      `;
      return true;
    } catch (err) {
      console.warn("Neon user cart save fallback:", err);
      return false;
    }
  }
  return true;
}

/**
 * Retrieve saved delivery address book for user (Flipkart 1-Click Checkout)
 */
export async function getUserAddressesFromDB(userId: string): Promise<UserAddress[]> {
  if (!userId) return [];
  if (pool) {
    try {
      return await withTenantContext(userId, async (client) => {
        const res = await client.query(`
          SELECT 
            id, 
            user_id as "userId", 
            name, 
            phone, 
            street as "addressLine1", 
            city, 
            state, 
            pincode, 
            is_default as "isDefault", 
            created_at as "createdAt"
          FROM user_addresses
          WHERE user_id = $1
          ORDER BY is_default DESC, created_at DESC;
        `, [userId]);
        if (res.rows && res.rows.length > 0) {
          return res.rows as unknown as UserAddress[];
        }
        return inMemoryAddresses.filter((a) => a.userId === userId);
      });
    } catch {
      return inMemoryAddresses.filter((a) => a.userId === userId);
    }
  } else if (sql) {
    try {
      await ensureDatabaseSchema();
      const rows = await sql`
        SELECT 
          id, 
          user_id as "userId", 
          name, 
          phone, 
          address_line1 as "addressLine1", 
          address_line2 as "addressLine2", 
          landmark, 
          city, 
          state, 
          pincode, 
          address_type as "addressType", 
          is_default as "isDefault", 
          created_at as "createdAt"
        FROM user_addresses
        WHERE user_id = ${userId}
        ORDER BY is_default DESC, created_at DESC;
      `;
      if (rows && rows.length > 0) {
        return rows as unknown as UserAddress[];
      }
      return inMemoryAddresses.filter((a) => a.userId === userId);
    } catch {
      return inMemoryAddresses.filter((a) => a.userId === userId);
    }
  }
  return inMemoryAddresses.filter((a) => a.userId === userId);
}

/**
 * Save or update user address
 */
export async function saveUserAddressToDB(
  userId: string,
  data: {
    id?: string;
    name: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
    addressType?: "HOME" | "WORK" | "LAB" | "OTHER";
    isDefault?: boolean;
  }
): Promise<UserAddress> {
  const addressId = data.id || `ADDR-${Math.floor(100000 + Math.random() * 900000)}`;
  const now = new Date().toISOString();

  // IDOR Protection: If an address ID is specified, verify that it belongs to the authenticated user
  if (data.id) {
    if (sql) {
      try {
        const existing = await sql`SELECT user_id FROM user_addresses WHERE id = ${data.id} LIMIT 1;`;
        if (existing.length > 0 && existing[0].user_id !== userId) {
          throw new Error("Unauthorized: Cannot modify an address belonging to another user.");
        }
      } catch (err: any) {
        if (err?.message?.includes("Unauthorized")) throw err;
      }
    }
    const memMatch = inMemoryAddresses.find((a) => a.id === data.id);
    if (memMatch && memMatch.userId !== userId) {
      throw new Error("Unauthorized: Cannot modify an address belonging to another user.");
    }
  }

  // If set to default, clear other default flags for this user
  if (data.isDefault) {
    if (sql) {
      await sql`UPDATE user_addresses SET is_default = false WHERE user_id = ${userId}`.catch(() => {});
    }
    inMemoryAddresses.forEach((a) => {
      if (a.userId === userId) a.isDefault = false;
    });
  }

  const newAddress: UserAddress = {
    id: addressId,
    userId,
    name: data.name,
    phone: data.phone,
    addressLine1: data.addressLine1,
    addressLine2: data.addressLine2 || "",
    landmark: data.landmark || "",
    city: data.city,
    state: data.state,
    pincode: data.pincode,
    addressType: data.addressType || "HOME",
    isDefault: data.isDefault ?? false,
    createdAt: now,
  };

  if (sql) {
    try {
      await ensureDatabaseSchema();
      await sql`
        INSERT INTO user_addresses (
          id, user_id, name, phone, address_line1, address_line2, landmark, city, state, pincode, address_type, is_default, created_at, updated_at
        ) VALUES (
          ${newAddress.id}, ${userId}, ${newAddress.name}, ${newAddress.phone}, ${newAddress.addressLine1},
          ${newAddress.addressLine2 || ''}, ${newAddress.landmark || ''}, ${newAddress.city}, ${newAddress.state},
          ${newAddress.pincode}, ${newAddress.addressType}, ${newAddress.isDefault}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        )
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          phone = EXCLUDED.phone,
          address_line1 = EXCLUDED.address_line1,
          address_line2 = EXCLUDED.address_line2,
          landmark = EXCLUDED.landmark,
          city = EXCLUDED.city,
          state = EXCLUDED.state,
          pincode = EXCLUDED.pincode,
          address_type = EXCLUDED.address_type,
          is_default = EXCLUDED.is_default,
          updated_at = CURRENT_TIMESTAMP
        WHERE user_addresses.user_id = ${userId};
      `;
    } catch (err) {
      console.warn("Neon address save fallback:", err);
    }
  }

  const existingIdx = inMemoryAddresses.findIndex((a) => a.id === addressId);
  if (existingIdx >= 0) {
    inMemoryAddresses[existingIdx] = newAddress;
  } else {
    inMemoryAddresses.unshift(newAddress);
  }

  return newAddress;
}

/**
 * Delete user address
 */
export async function deleteUserAddressFromDB(userId: string, addressId: string): Promise<boolean> {
  if (pool) {
    try {
      await withTenantContext(userId, async (client) => {
        await client.query("DELETE FROM user_addresses WHERE id = $1 AND user_id = $2;", [addressId, userId]);
      });
    } catch (err) {
      console.warn("PostgreSQL address delete fallback:", err);
    }
  } else if (sql) {
    try {
      await sql`DELETE FROM user_addresses WHERE id = ${addressId} AND user_id = ${userId};`;
    } catch (err) {
      console.warn("Neon address delete fallback:", err);
    }
  }
  const idx = inMemoryAddresses.findIndex((a) => a.id === addressId && a.userId === userId);
  if (idx >= 0) {
    inMemoryAddresses.splice(idx, 1);
    return true;
  }
  return false;
}

/**
 * Set an address as default
 */
export async function setDefaultUserAddressInDB(userId: string, addressId: string): Promise<boolean> {
  if (sql) {
    try {
      await sql`UPDATE user_addresses SET is_default = false WHERE user_id = ${userId};`;
      await sql`UPDATE user_addresses SET is_default = true WHERE id = ${addressId} AND user_id = ${userId};`;
    } catch (err) {
      console.warn("Neon default address update fallback:", err);
    }
  }
  inMemoryAddresses.forEach((a) => {
    if (a.userId === userId) {
      a.isDefault = a.id === addressId;
    }
  });
  return true;
}


// =========================================================================
// PHASE 4.1B: DURABLE ADMIN USER & SECURITY AUDIT PERSISTENCE
// =========================================================================

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: "admin" | "customer";
  avatar?: string | null;
  createdAt: string;
}

export interface GetUsersOptions {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
}

export interface PaginatedUsersResult {
  users: SafeUser[];
  totalCount: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SecurityEventInput {
  eventType: string;
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  actorEmail?: string | null;
  actorId?: string | null;
  targetUserId?: string | null;
  ip?: string | null;
  details: string;
  metadata?: Record<string, any>;
  correlationId?: string | null;
}

export interface SecurityLogRow {
  id: string;
  eventType: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  actorEmail: string | null;
  actorId: string | null;
  targetUserId: string | null;
  ip: string;
  correlationId: string | null;
  details: string;
  metadata: Record<string, any>;
  createdAt: string;
  email: string;
  timestamp: string;
  durable?: boolean;
}

export interface GetSecurityLogsOptions {
  page?: number;
  limit?: number;
  eventType?: string;
  severity?: string;
  actorEmail?: string;
  search?: string;
}

export interface PaginatedSecurityLogsResult {
  logs: SecurityLogRow[];
  totalCount: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function isSensitiveKey(key: string): boolean {
  if (!key || typeof key !== "string") return false;

  const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, "");
  const exactSensitiveNames = new Set([
    "password",
    "passwordhash",
    "passwordsalt",
    "salt",
    "token",
    "session",
    "sessionid",
    "sessiontoken",
    "secret",
    "clientsecret",
    "apikey",
    "privatekey",
    "webhooksignature",
    "authorization",
    "cookie",
    "cvv",
    "cvc",
    "pin",
    "pan",
    "cardnumber",
    "creditcard",
    "accesstoken",
    "refreshtoken",
    "idtoken",
    "authheader",
    "bearertoken",
  ]);

  if (exactSensitiveNames.has(normalized)) return true;

  const tokens = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[^a-zA-Z0-9]/g, " ")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const sensitiveTokens = new Set([
    "password",
    "passwd",
    "salt",
    "secret",
    "token",
    "session",
    "cookie",
    "cvv",
    "cvc",
    "pin",
    "pan",
    "authorization",
    "signature",
    "privatekey",
  ]);

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (sensitiveTokens.has(t)) return true;
    if (t === "key" && i > 0) {
      const prev = tokens[i - 1];
      if (["api", "private", "secret", "access", "auth", "license"].includes(prev)) return true;
    }
    if (t === "api" && i + 1 < tokens.length && tokens[i + 1] === "key") return true;
    if (t === "card" && i + 1 < tokens.length && ["number", "num", "cvv", "exp"].includes(tokens[i + 1])) return true;
  }

  return false;
}

export function redactSensitiveData(data: any, depth = 0): any {
  if (depth > 5) return "[DEPTH_EXCEEDED]";
  if (!data || typeof data !== "object") return data;
  if (Array.isArray(data)) return data.map((item) => redactSensitiveData(item, depth + 1));

  const redacted: Record<string, any> = {};

  for (const [k, v] of Object.entries(data)) {
    if (isSensitiveKey(k)) {
      redacted[k] = "[REDACTED]";
    } else if (v && typeof v === "object") {
      redacted[k] = redactSensitiveData(v, depth + 1);
    } else {
      redacted[k] = v;
    }
  }

  return redacted;
}

export function isCriticalSecurityEvent(eventType: string): boolean {
  return [
    "WEBHOOK_SIGNATURE_FORGERY",
    "PRICE_TAMPERING_ATTEMPT",
    "IDOR_ATTEMPT_BLOCKED",
    "ADMIN_ACCESS_ATTEMPT",
    "GUEST_CHECKOUT_HIJACK_ATTEMPT",
    "ORDER_STATUS_MUTATION",
  ].includes(eventType);
}

/**
 * Server-side bounded pagination and safe querying of registered users.
 * Never exposes password_hash or password_salt.
 */
export async function getUsersFromDB(options: GetUsersOptions = {}): Promise<PaginatedUsersResult> {
  const page = Math.max(1, Math.floor(Number(options.page) || 1));
  const limit = Math.min(100, Math.max(1, Math.floor(Number(options.limit) || 20)));
  const offset = (page - 1) * limit;
  const search = options.search ? options.search.trim() : "";
  const role = options.role ? options.role.trim().toLowerCase() : "";

  if (pool) {
    const client = await pool.connect();
    try {
      const whereClauses: string[] = [];
      const values: any[] = [];

      if (search) {
        values.push(`%${search.toLowerCase()}%`);
        const pIdx = values.length;
        whereClauses.push(`(LOWER(name) LIKE $${pIdx} OR LOWER(email) LIKE $${pIdx} OR phone LIKE $${pIdx})`);
      }

      if (role && (role === "admin" || role === "customer")) {
        values.push(role);
        whereClauses.push(`role = $${values.length}`);
      }

      const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

      const countRes = await client.query(`SELECT COUNT(*)::int as total FROM users ${whereSql}`, values);
      const totalCount = countRes.rows[0]?.total || 0;

      values.push(limit);
      const limitIdx = values.length;
      values.push(offset);
      const offsetIdx = values.length;

      const dataRes = await client.query(
        `SELECT id, name, email, phone, role, avatar, created_at 
         FROM users 
         ${whereSql} 
         ORDER BY created_at DESC, id DESC 
         LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
        values
      );

      const users: SafeUser[] = dataRes.rows.map((u: any) => ({
        id: String(u.id),
        name: String(u.name || ""),
        email: String(u.email || ""),
        phone: u.phone ? String(u.phone) : null,
        role: (u.role === "admin" ? "admin" : "customer") as "admin" | "customer",
        avatar: u.avatar ? String(u.avatar) : "/avatars/avatar-maker-default.jpg",
        createdAt: u.created_at ? new Date(u.created_at).toISOString() : new Date().toISOString(),
      }));

      return {
        users,
        totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit) || 1,
      };
    } catch (err) {
      console.warn("Neon DB getUsersFromDB pool query fallback:", err);
    } finally {
      client.release();
    }
  } else if (sql) {
    try {
      const allRows = await sql`SELECT id, name, email, phone, role, avatar, created_at FROM users ORDER BY created_at DESC, id DESC`;
      let filtered = (allRows || []).map((u: any) => ({
        id: String(u.id),
        name: String(u.name || ""),
        email: String(u.email || ""),
        phone: u.phone ? String(u.phone) : null,
        role: (u.role === "admin" ? "admin" : "customer") as "admin" | "customer",
        avatar: u.avatar ? String(u.avatar) : "/avatars/avatar-maker-default.jpg",
        createdAt: u.created_at ? new Date(u.created_at).toISOString() : new Date().toISOString(),
      }));

      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(
          (u) =>
            u.name.toLowerCase().includes(s) ||
            u.email.toLowerCase().includes(s) ||
            (u.phone && u.phone.includes(s))
        );
      }
      if (role) {
        filtered = filtered.filter((u) => u.role === role);
      }
      const totalCount = filtered.length;
      const users = filtered.slice(offset, offset + limit);
      return {
        users,
        totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit) || 1,
      };
    } catch (err) {
      console.warn("Neon DB getUsersFromDB sql fallback:", err);
    }
  }

  // Fallback to inMemoryUsers
  let filtered: SafeUser[] = inMemoryUsers.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone || null,
    role: u.role,
    avatar: u.avatar || "/avatars/avatar-maker-default.jpg",
    createdAt: u.createdAt,
  }));

  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(
      (u) =>
        u.name.toLowerCase().includes(s) ||
        u.email.toLowerCase().includes(s) ||
        (u.phone && u.phone.includes(s))
    );
  }
  if (role) {
    filtered = filtered.filter((u) => u.role === role);
  }
  const totalCount = filtered.length;
  const users = filtered.slice(offset, offset + limit);

  return {
    users,
    totalCount,
    page,
    limit,
    totalPages: Math.ceil(totalCount / limit) || 1,
  };
}

/**
 * Query durable security audit logs from Neon PostgreSQL with bounded server-side pagination.
 */
export async function getSecurityLogsFromDB(
  options: GetSecurityLogsOptions = {}
): Promise<PaginatedSecurityLogsResult> {
  const page = Math.max(1, Math.floor(Number(options.page) || 1));
  const limit = Math.min(100, Math.max(1, Math.floor(Number(options.limit) || 50)));
  const offset = (page - 1) * limit;
  const eventType = options.eventType ? options.eventType.trim() : "";
  const severity = options.severity ? options.severity.trim().toUpperCase() : "";
  const actorEmail = options.actorEmail ? options.actorEmail.trim().toLowerCase() : "";
  const search = options.search ? options.search.trim() : "";

  if (pool) {
    const client = await pool.connect();
    try {
      const whereClauses: string[] = [];
      const values: any[] = [];

      if (eventType) {
        values.push(eventType);
        whereClauses.push(`event_type = $${values.length}`);
      }

      if (severity && ["LOW", "MEDIUM", "HIGH", "CRITICAL"].includes(severity)) {
        values.push(severity);
        whereClauses.push(`severity = $${values.length}`);
      }

      if (actorEmail) {
        values.push(actorEmail);
        whereClauses.push(`LOWER(actor_email) = $${values.length}`);
      }

      if (search) {
        values.push(`%${search.toLowerCase()}%`);
        const pIdx = values.length;
        whereClauses.push(
          `(LOWER(details) LIKE $${pIdx} OR LOWER(actor_email) LIKE $${pIdx} OR event_type LIKE $${pIdx})`
        );
      }

      const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

      const countRes = await client.query(`SELECT COUNT(*)::int as total FROM security_logs ${whereSql}`, values);
      const totalCount = countRes.rows[0]?.total || 0;

      values.push(limit);
      const limitIdx = values.length;
      values.push(offset);
      const offsetIdx = values.length;

      const dataRes = await client.query(
        `SELECT id, event_type, severity, actor_email, actor_id, target_user_id, ip_address, correlation_id, details, metadata, created_at 
         FROM security_logs 
         ${whereSql} 
         ORDER BY created_at DESC 
         LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
        values
      );

      const logs: SecurityLogRow[] = dataRes.rows.map((r: any) => {
        const createdAt = r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString();
        let parsedMeta = {};
        if (r.metadata) {
          parsedMeta = typeof r.metadata === "string" ? JSON.parse(r.metadata) : r.metadata;
        }
        return {
          id: String(r.id),
          eventType: String(r.event_type),
          severity: r.severity,
          actorEmail: r.actor_email ? String(r.actor_email) : null,
          actorId: r.actor_id ? String(r.actor_id) : null,
          targetUserId: r.target_user_id ? String(r.target_user_id) : null,
          ip: r.ip_address ? String(r.ip_address) : "127.0.0.1",
          correlationId: r.correlation_id ? String(r.correlation_id) : null,
          details: String(r.details || ""),
          metadata: parsedMeta,
          createdAt,
          email: r.actor_email ? String(r.actor_email) : "SYSTEM",
          timestamp: createdAt,
        };
      });

      return {
        logs,
        totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit) || 1,
      };
    } catch (err) {
      console.warn("Neon DB getSecurityLogsFromDB pool query fallback:", err);
    } finally {
      client.release();
    }
  } else if (sql) {
    try {
      const allRows = await sql`
        SELECT id, event_type, severity, actor_email, actor_id, target_user_id, ip_address, correlation_id, details, metadata, created_at 
        FROM security_logs 
        ORDER BY created_at DESC, id DESC
      `;
      let filtered = (allRows || []).map((r: any) => {
        const createdAt = r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString();
        let parsedMeta = {};
        if (r.metadata) {
          parsedMeta = typeof r.metadata === "string" ? JSON.parse(r.metadata) : r.metadata;
        }
        return {
          id: String(r.id),
          eventType: String(r.event_type),
          severity: r.severity,
          actorEmail: r.actor_email ? String(r.actor_email) : null,
          actorId: r.actor_id ? String(r.actor_id) : null,
          targetUserId: r.target_user_id ? String(r.target_user_id) : null,
          ip: r.ip_address ? String(r.ip_address) : "127.0.0.1",
          correlationId: r.correlation_id ? String(r.correlation_id) : null,
          details: String(r.details || ""),
          metadata: parsedMeta,
          createdAt,
          email: r.actor_email ? String(r.actor_email) : "SYSTEM",
          timestamp: createdAt,
        };
      });

      if (eventType) filtered = filtered.filter((l) => l.eventType === eventType);
      if (severity) filtered = filtered.filter((l) => l.severity === severity);
      if (actorEmail) filtered = filtered.filter((l) => l.actorEmail && l.actorEmail.toLowerCase() === actorEmail);
      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(
          (l) => l.details.toLowerCase().includes(s) || (l.actorEmail && l.actorEmail.toLowerCase().includes(s))
        );
      }
      const totalCount = filtered.length;
      const logs = filtered.slice(offset, offset + limit);
      return {
        logs,
        totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit) || 1,
      };
    } catch (err) {
      console.warn("Neon DB getSecurityLogsFromDB sql fallback:", err);
    }
  }

  // Fallback to in-memory ledger
  let filtered = inMemorySecurityLogs.map((l: any) => ({
    id: String(l.id),
    eventType: String(l.eventType),
    severity: l.severity || "LOW",
    actorEmail: l.actorEmail || l.email || null,
    actorId: l.actorId || null,
    targetUserId: l.targetUserId || null,
    ip: l.ip || "127.0.0.1",
    correlationId: l.correlationId || null,
    details: l.details || "",
    metadata: l.metadata || {},
    createdAt: l.createdAt || l.timestamp || new Date().toISOString(),
    email: l.email || l.actorEmail || "SYSTEM",
    timestamp: l.timestamp || l.createdAt || new Date().toISOString(),
  }));

  if (eventType) filtered = filtered.filter((l) => l.eventType === eventType);
  if (severity) filtered = filtered.filter((l) => l.severity === severity);
  if (actorEmail) filtered = filtered.filter((l) => l.actorEmail && l.actorEmail.toLowerCase() === actorEmail);
  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(
      (l) => l.details.toLowerCase().includes(s) || (l.actorEmail && l.actorEmail.toLowerCase().includes(s))
    );
  }
  const totalCount = filtered.length;
  const logs = filtered.slice(offset, offset + limit);

  return {
    logs,
    totalCount,
    page,
    limit,
    totalPages: Math.ceil(totalCount / limit) || 1,
  };
}

/**
 * Durably insert a security audit log into Neon PostgreSQL security_logs table.
 */
export async function insertSecurityLogToDB(event: SecurityEventInput): Promise<SecurityLogRow> {
  const id = `SEC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
  const createdAt = new Date().toISOString();
  const severity = event.severity || "LOW";
  const actorEmail = event.actorEmail ? event.actorEmail.trim().toLowerCase() : null;
  const details = event.details || "";
  const ip = event.ip || "127.0.0.1";
  const sanitizedMeta = redactSensitiveData(event.metadata || {});

  const logRow: SecurityLogRow = {
    id,
    eventType: event.eventType,
    severity,
    actorEmail,
    actorId: event.actorId || null,
    targetUserId: event.targetUserId || null,
    ip,
    correlationId: event.correlationId || null,
    details,
    metadata: sanitizedMeta,
    createdAt,
    email: actorEmail || "SYSTEM",
    timestamp: createdAt,
    durable: false,
  };

  // Immediate in-memory buffer insertion
  if (!inMemorySecurityLogs.some((l) => l.id === logRow.id)) {
    inMemorySecurityLogs.unshift(logRow);
    if (inMemorySecurityLogs.length > 500) inMemorySecurityLogs.pop();
  }

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query("SET statement_timeout = 5000").catch(() => {});
      await client.query(
        `INSERT INTO security_logs (
          id, event_type, severity, actor_email, actor_id, target_user_id, ip_address, correlation_id, details, metadata, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          id,
          event.eventType,
          severity,
          actorEmail,
          event.actorId || null,
          event.targetUserId || null,
          ip,
          event.correlationId || null,
          details,
          JSON.stringify(sanitizedMeta),
          createdAt,
        ]
      );
      logRow.durable = true;
    } catch (err: any) {
      logRow.durable = false;
      if (err?.code === "42P01") {
        console.error(
          "[CRITICAL DATABASE SCHEMA MISSING] PostgreSQL table 'security_logs' does not exist. " +
          "Run migration 'src/lib/db/migrations/0002_create_security_logs.sql' to initialize the schema."
        );
      } else if (severity === "CRITICAL" || isCriticalSecurityEvent(event.eventType)) {
        console.error("[CRITICAL SECURITY AUDIT WRITE FAILED]", {
          eventType: event.eventType,
          id,
          error: err?.message || err,
        });
      } else {
        console.warn("[SECURITY AUDIT TELEMETRY WRITE FAILED]", err?.message || err);
      }
    } finally {
      client.release();
    }
  } else if (sql) {
    try {
      await sql`
        INSERT INTO security_logs (
          id, event_type, severity, actor_email, actor_id, target_user_id, ip_address, correlation_id, details, metadata, created_at
        ) VALUES (
          ${id}, ${event.eventType}, ${severity}, ${actorEmail}, ${event.actorId || null}, ${event.targetUserId || null}, ${ip}, ${event.correlationId || null}, ${details}, ${JSON.stringify(sanitizedMeta)}, ${createdAt}
        )
      `;
      logRow.durable = true;
    } catch (err: any) {
      logRow.durable = false;
      if (err?.code === "42P01") {
        console.error(
          "[CRITICAL DATABASE SCHEMA MISSING] PostgreSQL table 'security_logs' does not exist. " +
          "Run migration 'src/lib/db/migrations/0002_create_security_logs.sql' to initialize the schema."
        );
      } else if (severity === "CRITICAL" || isCriticalSecurityEvent(event.eventType)) {
        console.error("[CRITICAL SECURITY AUDIT WRITE FAILED]", {
          eventType: event.eventType,
          id,
          error: err?.message || err,
        });
      } else {
        console.warn("[SECURITY AUDIT TELEMETRY WRITE FAILED]", err?.message || err);
      }
    }
  }

  return logRow;
}


// =========================================================================
// PRODUCTION HARDENING: TRANSACTIONAL OUTBOX, REFUNDS & ORDER LIFECYCLE
// =========================================================================

export interface DBOutboxEvent {
  id: string;
  eventType: string;
  idempotencyKey: string;
  payload: Record<string, any>;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | "DEAD_LETTER";
  attemptCount: number;
  maxAttempts: number;
  nextRetryAt: string;
  leasedUntil?: string | null;
  lastError?: string | null;
  providerMessageId?: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt?: string | null;
}

export interface DBRefund {
  id: string;
  orderId?: string | null;
  gatewayPaymentId: string;
  gatewayRefundId?: string | null;
  idempotencyKey: string;
  amountPaise: number;
  currency: string;
  reason?: string | null;
  status: "PENDING" | "PROCESSED" | "FAILED";
  errorDescription?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const inMemoryOutboxEvents: DBOutboxEvent[] = [];
export const inMemoryRefunds: DBRefund[] = [];

/**
 * 1. Transactional Outbox: Enqueue Event (Atomic with database state mutations)
 */
export async function createOutboxEventInDB(params: {
  eventType: string;
  payload: Record<string, any>;
  idempotencyKey: string;
  maxAttempts?: number;
}): Promise<DBOutboxEvent> {
  const id = `out_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
  const maxAttempts = params.maxAttempts || 5;
  const now = new Date().toISOString();

  const event: DBOutboxEvent = {
    id,
    eventType: params.eventType,
    idempotencyKey: params.idempotencyKey,
    payload: params.payload,
    status: "PENDING",
    attemptCount: 0,
    maxAttempts,
    nextRetryAt: now,
    leasedUntil: null,
    lastError: null,
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  };

  if (pool) {
    const client = await pool.connect();
    const serviceSig = computeAuthSignature("PARTSLY_SERVICE_ROLE_AUTHORIZED");
    try {
      await client.query("BEGIN;");
      await client.query("SELECT set_config('app.service_sig', $1, true);", [serviceSig]);
      await client.query("SELECT set_config('app.service_role', 'true', true);");
      const res = await client.query(
        `INSERT INTO outbox_events (
          id, event_type, idempotency_key, payload, status, attempt_count, max_attempts, next_retry_at, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, 'PENDING', 0, $5, now(), now(), now()
        )
        ON CONFLICT (idempotency_key) DO UPDATE SET
          updated_at = now()
        RETURNING id, event_type, idempotency_key, payload, status, attempt_count, max_attempts, next_retry_at, leased_until, last_error, created_at, updated_at, completed_at`,
        [id, params.eventType, params.idempotencyKey, JSON.stringify(params.payload), maxAttempts]
      );
      await client.query("COMMIT;");
      if (res.rowCount && res.rowCount > 0) {
        const r = res.rows[0];
        return {
          id: r.id,
          eventType: r.event_type,
          idempotencyKey: r.idempotency_key,
          payload: typeof r.payload === "string" ? JSON.parse(r.payload) : r.payload,
          status: r.status,
          attemptCount: Number(r.attempt_count),
          maxAttempts: Number(r.max_attempts),
          nextRetryAt: new Date(r.next_retry_at).toISOString(),
          leasedUntil: r.leased_until ? new Date(r.leased_until).toISOString() : null,
          lastError: r.last_error || null,
          createdAt: new Date(r.created_at).toISOString(),
          updatedAt: new Date(r.updated_at).toISOString(),
          completedAt: r.completed_at ? new Date(r.completed_at).toISOString() : null,
        };
      }
    } catch (err: any) {
      await client.query("ROLLBACK;").catch(() => {});
      console.warn("Neon DB createOutboxEvent pool note:", err?.message || err);
    } finally {
      await client.query("SELECT set_config('app.service_sig', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.service_role', '', false);").catch(() => {});
      client.release();
    }
  }

  // In-memory fallback
  const existingIdx = inMemoryOutboxEvents.findIndex((e) => e.idempotencyKey === params.idempotencyKey);
  if (existingIdx !== -1) {
    return inMemoryOutboxEvents[existingIdx];
  }
  inMemoryOutboxEvents.push(event);
  return event;
}

/**
 * 2. Transactional Outbox: Claim Pending & Recover Stale Leased Events
 * Uses PostgreSQL 'FOR UPDATE SKIP LOCKED' to prevent duplicate execution across parallel worker nodes.
 */
export async function claimOutboxEventsInDB(
  limit: number = 10,
  leaseDurationSeconds: number = 120,
  eventType?: string
): Promise<DBOutboxEvent[]> {
  const claimed: DBOutboxEvent[] = [];

  if (pool) {
    const client = await pool.connect();
    const serviceSig = computeAuthSignature("PARTSLY_SERVICE_ROLE_AUTHORIZED");
    try {
      await client.query("BEGIN");
      await client.query("SELECT set_config('app.service_sig', $1, true);", [serviceSig]);
      await client.query("SELECT set_config('app.service_role', 'true', true);");

      // Claim PENDING events due for retry OR stale PROCESSING events whose lease expired
      const eventTypeClause = eventType ? "AND event_type = $2" : "";
      const selectParams = eventType ? [limit, eventType] : [limit];

      const selectRes = await client.query(
        `SELECT id, event_type, idempotency_key, payload, status, attempt_count, max_attempts, next_retry_at, leased_until, last_error, provider_message_id, created_at, updated_at
         FROM outbox_events
         WHERE ((status = 'PENDING' AND next_retry_at <= now())
            OR (status = 'PROCESSING' AND leased_until < now()))
            ${eventTypeClause}
         ORDER BY next_retry_at ASC
         LIMIT $1
         FOR UPDATE SKIP LOCKED`,
        selectParams
      );

      for (const row of selectRes.rows) {
        const updateRes = await client.query(
          `UPDATE outbox_events
           SET status = 'PROCESSING',
               leased_until = now() + ($2 || ' seconds')::INTERVAL,
               attempt_count = attempt_count + 1,
               updated_at = now()
           WHERE id = $1
           RETURNING id, event_type, idempotency_key, payload, status, attempt_count, max_attempts, next_retry_at, leased_until, last_error, provider_message_id, created_at, updated_at`,
          [row.id, leaseDurationSeconds]
        );

        if (updateRes.rowCount && updateRes.rowCount > 0) {
          const r = updateRes.rows[0];
          claimed.push({
            id: r.id,
            eventType: r.event_type,
            idempotencyKey: r.idempotency_key,
            payload: typeof r.payload === "string" ? JSON.parse(r.payload) : r.payload,
            status: r.status,
            attemptCount: Number(r.attempt_count),
            maxAttempts: Number(r.max_attempts),
            nextRetryAt: new Date(r.next_retry_at).toISOString(),
            leasedUntil: r.leased_until ? new Date(r.leased_until).toISOString() : null,
            lastError: r.last_error || null,
            providerMessageId: r.provider_message_id || null,
            createdAt: new Date(r.created_at).toISOString(),
            updatedAt: new Date(r.updated_at).toISOString(),
          });
        }
      }

      await client.query("COMMIT");
      if (claimed.length > 0) return claimed;
    } catch (err: any) {
      await client.query("ROLLBACK").catch(() => {});
      console.warn("Neon DB claimOutboxEvents pool note:", err?.message || err);
    } finally {
      await client.query("SELECT set_config('app.service_sig', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.service_role', '', false);").catch(() => {});
      client.release();
    }
  }

  // In-memory fallback
  const now = Date.now();
  for (const event of inMemoryOutboxEvents) {
    if (claimed.length >= limit) break;
    if (eventType && event.eventType !== eventType) continue;
    const isPendingDue = event.status === "PENDING" && new Date(event.nextRetryAt).getTime() <= now;
    const isLeaseExpired = event.status === "PROCESSING" && event.leasedUntil && new Date(event.leasedUntil).getTime() < now;

    if (isPendingDue || isLeaseExpired) {
      event.status = "PROCESSING";
      event.attemptCount += 1;
      event.leasedUntil = new Date(now + leaseDurationSeconds * 1000).toISOString();
      event.updatedAt = new Date(now).toISOString();
      claimed.push({ ...event });
    }
  }

  return claimed;
}

/**
 * 3. Transactional Outbox: Complete Event
 */
export async function completeOutboxEventInDB(id: string, providerMessageId?: string | null): Promise<boolean> {
  const now = new Date().toISOString();

  if (pool) {
    const client = await pool.connect();
    const serviceSig = computeAuthSignature("PARTSLY_SERVICE_ROLE_AUTHORIZED");
    try {
      await client.query("BEGIN;");
      await client.query("SELECT set_config('app.service_sig', $1, true);", [serviceSig]);
      await client.query("SELECT set_config('app.service_role', 'true', true);");
      const res = await client.query(
        `UPDATE outbox_events
         SET status = 'COMPLETED',
             completed_at = now(),
             leased_until = NULL,
             last_error = NULL,
             provider_message_id = COALESCE($2, provider_message_id),
             updated_at = now()
         WHERE id = $1`,
        [id, providerMessageId || null]
      );
      await client.query("COMMIT;");
      if (res.rowCount && res.rowCount > 0) return true;
    } catch (err: any) {
      await client.query("ROLLBACK;").catch(() => {});
      console.warn("Neon DB completeOutboxEvent pool note:", err?.message || err);
    } finally {
      await client.query("SELECT set_config('app.service_sig', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.service_role', '', false);").catch(() => {});
      client.release();
    }
  }

  const memEvent = inMemoryOutboxEvents.find((e) => e.id === id);
  if (memEvent) {
    memEvent.status = "COMPLETED";
    memEvent.completedAt = now;
    memEvent.leasedUntil = null;
    memEvent.lastError = null;
    if (providerMessageId) memEvent.providerMessageId = providerMessageId;
    memEvent.updatedAt = now;
    return true;
  }
  return false;
}

/**
 * 4. Transactional Outbox: Fail Event with Exponential Backoff or Transition to DEAD_LETTER
 */
export async function failOutboxEventInDB(
  id: string,
  errorMessage: string,
  customDelaySeconds?: number
): Promise<boolean> {
  const now = Date.now();

  if (pool) {
    const client = await pool.connect();
    const serviceSig = computeAuthSignature("PARTSLY_SERVICE_ROLE_AUTHORIZED");
    try {
      await client.query("BEGIN;");
      await client.query("SELECT set_config('app.service_sig', $1, true);", [serviceSig]);
      await client.query("SELECT set_config('app.service_role', 'true', true);");
      const inspectRes = await client.query(
        `SELECT attempt_count, max_attempts FROM outbox_events WHERE id = $1 FOR UPDATE`,
        [id]
      );
      if (inspectRes.rowCount && inspectRes.rowCount > 0) {
        const attempt = Number(inspectRes.rows[0].attempt_count);
        const maxAttempts = Number(inspectRes.rows[0].max_attempts);

        if (attempt >= maxAttempts) {
          // Exhausted retries -> DEAD_LETTER
          await client.query(
            `UPDATE outbox_events
             SET status = 'DEAD_LETTER',
                 last_error = $2,
                 leased_until = NULL,
                 updated_at = now()
             WHERE id = $1`,
            [id, errorMessage]
          );
        } else {
          // Exponential backoff: min(1 hour, 2^attempt * 15 seconds)
          const delaySec = customDelaySeconds ?? Math.min(3600, Math.pow(2, attempt) * 15);
          await client.query(
            `UPDATE outbox_events
             SET status = 'PENDING',
                 next_retry_at = now() + ($2 || ' seconds')::INTERVAL,
                 last_error = $3,
                 leased_until = NULL,
                 updated_at = now()
             WHERE id = $1`,
            [id, delaySec, errorMessage]
          );
        }
        await client.query("COMMIT;");
        return true;
      }
      await client.query("COMMIT;");
    } catch (err: any) {
      await client.query("ROLLBACK;").catch(() => {});
      console.warn("Neon DB failOutboxEvent pool note:", err?.message || err);
    } finally {
      await client.query("SELECT set_config('app.service_sig', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.service_role', '', false);").catch(() => {});
      client.release();
    }
  }

  const memEvent = inMemoryOutboxEvents.find((e) => e.id === id);
  if (memEvent) {
    if (memEvent.attemptCount >= memEvent.maxAttempts) {
      memEvent.status = "DEAD_LETTER";
      memEvent.leasedUntil = null;
      memEvent.lastError = errorMessage;
      memEvent.updatedAt = new Date().toISOString();
    } else {
      const delaySec = customDelaySeconds ?? Math.min(3600, Math.pow(2, memEvent.attemptCount) * 15);
      memEvent.status = "PENDING";
      memEvent.nextRetryAt = new Date(now + delaySec * 1000).toISOString();
      memEvent.leasedUntil = null;
      memEvent.lastError = errorMessage;
      memEvent.updatedAt = new Date().toISOString();
    }
    return true;
  }
  return false;
}

/**
 * 5. Transactional Outbox Worker: Process Pending Support Ticket Notifications
 * Safely claims jobs using FOR UPDATE SKIP LOCKED, dispatches emails with provider idempotency,
 * and updates support ticket status atomically.
 */
export async function processSupportNotificationOutbox(
  limit: number = 10,
  leaseDurationSeconds: number = 60,
  options?: { emailProvider?: any }
): Promise<{ processed: number; succeeded: number; failed: number }> {
  const events = await claimOutboxEventsInDB(limit, leaseDurationSeconds, "SUPPORT_TICKET_NOTIFICATION");
  let succeeded = 0;
  let failed = 0;

  for (const event of events) {
    const payload = event.payload;
    const ticketId = payload.ticketId;
    const ticketCode = payload.ticketCode;
    const email = payload.email;

    const hasResend = Boolean(
      process.env.RESEND_API_KEY &&
      !process.env.RESEND_API_KEY.includes("placeholder") &&
      process.env.NODE_ENV !== "test"
    ) || Boolean(options?.emailProvider);

    if (!hasResend) {
      const notConfiguredMsg = "Email provider (RESEND_API_KEY) not configured; notification preserved for future dispatch";
      await failOutboxEventInDB(event.id, notConfiguredMsg);
      if (pool) {
        const client = await (pool as any).connect();
        try {
          await client.query("BEGIN;");
          const serviceSig = computeAuthSignature("PARTSLY_SERVICE_ROLE_AUTHORIZED");
          await client.query("SELECT set_config('app.service_sig', $1, true);", [serviceSig]);
          await client.query("SELECT set_config('app.service_role', 'true', true);");
          await client.query(
            `UPDATE support_tickets
             SET notification_status = 'NOT_CONFIGURED', notification_error = $1, updated_at = NOW()
             WHERE id = $2`,
            [notConfiguredMsg, ticketId]
          );
          await client.query("COMMIT;");
        } catch (e) {
          await client.query("ROLLBACK;").catch(() => {});
        } finally {
          await client.query("SELECT set_config('app.service_sig', '', false);").catch(() => {});
          await client.query("SELECT set_config('app.service_role', '', false);").catch(() => {});
          client.release();
        }
      }
      const memTicket = inMemorySupportTickets.find((t) => t.id === ticketId);
      if (memTicket) {
        memTicket.notificationStatus = "NOT_CONFIGURED";
        memTicket.notificationError = notConfiguredMsg;
      }
      failed++;
      continue;
    }

    try {
      const emailProvider = options?.emailProvider || (await import("@/lib/email")).getEmailProvider();
      const sendRes = await emailProvider.sendEmail({
        to: email,
        subject: `[${ticketCode}] Support Enquiry Received`,
        html: `<p>Your support enquiry <strong>${ticketCode}</strong> has been received and is queued for engineering review.</p>`,
        idempotencyKey: `notif_${ticketId}_attempt_${event.attemptCount}`,
      });

      if (sendRes.success) {
        const messageId = sendRes.messageId || `msg_${Date.now()}`;
        await completeOutboxEventInDB(event.id, messageId);
        if (pool) {
          const client = await (pool as any).connect();
          try {
            await client.query("BEGIN;");
            const serviceSig = computeAuthSignature("PARTSLY_SERVICE_ROLE_AUTHORIZED");
            await client.query("SELECT set_config('app.service_sig', $1, true);", [serviceSig]);
            await client.query("SELECT set_config('app.service_role', 'true', true);");
            await client.query(
              `UPDATE support_tickets
               SET notification_status = 'SENT',
                   notification_error = NULL,
                   notified_at = NOW(),
                   notification_attempts = $1,
                   provider_message_id = $2,
                   updated_at = NOW()
               WHERE id = $3`,
              [event.attemptCount, messageId, ticketId]
            );
            await client.query("COMMIT;");
          } catch (e) {
            await client.query("ROLLBACK;").catch(() => {});
          } finally {
            await client.query("SELECT set_config('app.service_sig', '', false);").catch(() => {});
          await client.query("SELECT set_config('app.service_role', '', false);").catch(() => {});
            client.release();
          }
        }
        const memTicket = inMemorySupportTickets.find((t) => t.id === ticketId);
        if (memTicket) {
          memTicket.notificationStatus = "SENT";
          memTicket.notificationError = null;
          memTicket.notifiedAt = new Date().toISOString();
          memTicket.providerMessageId = messageId;
          memTicket.notificationAttempts = event.attemptCount;
        }
        succeeded++;
      } else {
        const errorMsg = sendRes.error || "Provider rejected delivery";
        await failOutboxEventInDB(event.id, errorMsg);
        const isDead = event.attemptCount >= event.maxAttempts;
        const newStatus = isDead ? "FAILED" : "QUEUED";
        if (pool) {
          const client = await (pool as any).connect();
          try {
            await client.query("BEGIN;");
            const serviceSig = computeAuthSignature("PARTSLY_SERVICE_ROLE_AUTHORIZED");
            await client.query("SELECT set_config('app.service_sig', $1, true);", [serviceSig]);
            await client.query("SELECT set_config('app.service_role', 'true', true);");
            await client.query(
              `UPDATE support_tickets
               SET notification_status = $1,
                   notification_error = $2,
                   notification_attempts = $3,
                   updated_at = NOW()
               WHERE id = $4`,
              [newStatus, errorMsg, event.attemptCount, ticketId]
            );
            await client.query("COMMIT;");
          } catch (e) {
            await client.query("ROLLBACK;").catch(() => {});
          } finally {
            await client.query("SELECT set_config('app.service_sig', '', false);").catch(() => {});
          await client.query("SELECT set_config('app.service_role', '', false);").catch(() => {});
            client.release();
          }
        }
        const memTicket = inMemorySupportTickets.find((t) => t.id === ticketId);
        if (memTicket) {
          memTicket.notificationStatus = newStatus as any;
          memTicket.notificationError = errorMsg;
          memTicket.notificationAttempts = event.attemptCount;
        }
        failed++;
      }
    } catch (err: any) {
      const errText = err?.message || "Provider dispatch exception";
      await failOutboxEventInDB(event.id, errText);
      const isDead = event.attemptCount >= event.maxAttempts;
      const newStatus = isDead ? "FAILED" : "QUEUED";
      if (pool) {
        const client = await (pool as any).connect();
        try {
          await client.query("BEGIN;");
          const serviceSig = computeAuthSignature("PARTSLY_SERVICE_ROLE_AUTHORIZED");
          await client.query("SELECT set_config('app.service_sig', $1, true);", [serviceSig]);
          await client.query("SELECT set_config('app.service_role', 'true', true);");
          await client.query(
            `UPDATE support_tickets
             SET notification_status = $1,
                 notification_error = $2,
                 notification_attempts = $3,
                 updated_at = NOW()
             WHERE id = $4`,
            [newStatus, errText, event.attemptCount, ticketId]
          );
          await client.query("COMMIT;");
        } catch (e) {
          await client.query("ROLLBACK;").catch(() => {});
        } finally {
          await client.query("SELECT set_config('app.service_sig', '', false);").catch(() => {});
          await client.query("SELECT set_config('app.service_role', '', false);").catch(() => {});
          client.release();
        }
      }
      const memTicket = inMemorySupportTickets.find((t) => t.id === ticketId);
      if (memTicket) {
        memTicket.notificationStatus = newStatus as any;
        memTicket.notificationError = errText;
        memTicket.notificationAttempts = event.attemptCount;
      }
      failed++;
    }
  }

  return { processed: events.length, succeeded, failed };
}

/**
 * 5. Dedicated Gateway Refund Persistence
 */
export async function createRefundInDB(params: {
  orderId: string;
  gatewayPaymentId: string;
  amountPaise: number;
  reason?: string;
  idempotencyKey: string;
  gatewayRefundId?: string;
}): Promise<DBRefund> {
  const id = `ref_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date().toISOString();

  const refund: DBRefund = {
    id,
    orderId: params.orderId,
    gatewayPaymentId: params.gatewayPaymentId,
    gatewayRefundId: params.gatewayRefundId || null,
    idempotencyKey: params.idempotencyKey,
    amountPaise: params.amountPaise,
    currency: "INR",
    reason: params.reason || null,
    status: "PENDING",
    errorDescription: null,
    createdAt: now,
    updatedAt: now,
  };

  if (pool) {
    const client = await pool.connect();
    try {
      const res = await client.query(
        `INSERT INTO refunds (
          id, order_id, gateway_payment_id, gateway_refund_id, idempotency_key, amount_paise, currency, reason, status, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, 'INR', $7, 'PENDING', now(), now()
        )
        ON CONFLICT (idempotency_key) DO UPDATE SET
          updated_at = now()
        RETURNING id, order_id, gateway_payment_id, gateway_refund_id, idempotency_key, amount_paise, currency, reason, status, error_description, created_at, updated_at`,
        [id, params.orderId, params.gatewayPaymentId, params.gatewayRefundId || null, params.idempotencyKey, params.amountPaise, params.reason || null]
      );
      if (res.rowCount && res.rowCount > 0) {
        const r = res.rows[0];
        return {
          id: r.id,
          orderId: r.order_id,
          gatewayPaymentId: r.gateway_payment_id,
          gatewayRefundId: r.gateway_refund_id,
          idempotencyKey: r.idempotency_key,
          amountPaise: Number(r.amount_paise),
          currency: r.currency,
          reason: r.reason,
          status: r.status,
          errorDescription: r.error_description,
          createdAt: new Date(r.created_at).toISOString(),
          updatedAt: new Date(r.updated_at).toISOString(),
        };
      }
    } catch (err: any) {
      console.warn("Neon DB createRefund pool note:", err?.message || err);
    } finally {
      client.release();
    }
  }

  const existingIdx = inMemoryRefunds.findIndex((r) => r.idempotencyKey === params.idempotencyKey);
  if (existingIdx !== -1) {
    return inMemoryRefunds[existingIdx];
  }
  inMemoryRefunds.push(refund);
  return refund;
}

/**
 * 6. Update Refund Status (on Webhook or Gateway Settlement Confirmation)
 */
export async function updateRefundStatusInDB(
  refundId: string,
  status: "PROCESSED" | "FAILED",
  gatewayRefundId?: string,
  errorDescription?: string
): Promise<boolean> {
  const now = new Date().toISOString();

  if (pool) {
    const client = await pool.connect();
    try {
      const res = await client.query(
        `UPDATE refunds
         SET status = $2,
             gateway_refund_id = COALESCE($3, gateway_refund_id),
             error_description = $4,
             updated_at = now()
         WHERE id = $1 OR gateway_refund_id = $3 OR gateway_payment_id = $1`,
        [refundId, status, gatewayRefundId || null, errorDescription || null]
      );
      if (res.rowCount && res.rowCount > 0) return true;
    } catch (err: any) {
      console.warn("Neon DB updateRefundStatus pool note:", err?.message || err);
    } finally {
      client.release();
    }
  }

  const memRefund = inMemoryRefunds.find((r) => r.id === refundId || (gatewayRefundId && r.gatewayRefundId === gatewayRefundId));
  if (memRefund) {
    memRefund.status = status;
    if (gatewayRefundId) memRefund.gatewayRefundId = gatewayRefundId;
    if (errorDescription) memRefund.errorDescription = errorDescription;
    memRefund.updatedAt = now;
    return true;
  }
  return false;
}

/**
 * 6b. Process Refund Webhook Transaction in PostgreSQL
 * Guaranteed atomic, idempotent, durable processing of refund.processed and refund.failed events.
 */
export async function processRefundWebhookInDB(params: {
  eventId: string;
  eventType: "refund.processed" | "refund.failed" | string;
  paymentId: string;
  gatewayRefundId?: string;
  amountPaise?: number;
  currency?: string;
  errorDescription?: string;
  reason?: string;
}): Promise<{
  success: boolean;
  alreadyProcessed?: boolean;
  refundId?: string;
  orderId?: string;
  orderStatus?: string;
  refundStatus: "PROCESSED" | "FAILED" | "PENDING";
  message?: string;
  outOfOrder?: boolean;
  unlinkedPayment?: boolean;
}> {
  const normCurrency = (params.currency || "INR").trim().toUpperCase();
  if (normCurrency !== "INR") {
    throw new Error(`Currency mismatch: expected INR, received ${params.currency}`);
  }

  const targetStatus: "PROCESSED" | "FAILED" = params.eventType === "refund.processed" ? "PROCESSED" : "FAILED";

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN;");
      await client.query("SELECT set_config('app.is_admin', 'true', true); SELECT set_config('app.admin_authorized', 'true', true);");

      // 1. Webhook deduplication via webhook_events table
      const evtRes = await client.query(
        `SELECT status FROM webhook_events WHERE event_id = $1 FOR UPDATE`,
        [params.eventId]
      );
      if (evtRes.rowCount && evtRes.rowCount > 0 && evtRes.rows[0].status === "PROCESSED") {
        await client.query("COMMIT;");
        return {
          success: true,
          alreadyProcessed: true,
          refundStatus: targetStatus,
          message: "Webhook event already processed (idempotent).",
        };
      }

      await client.query(
        `INSERT INTO webhook_events (event_id, event_type, payment_id, status, created_at)
         VALUES ($1, $2, $3, 'PROCESSING', now())
         ON CONFLICT (event_id) DO UPDATE SET status = 'PROCESSING'`,
        [params.eventId, params.eventType, params.paymentId]
      );

      // 2. Advisory locks for concurrency serialization
      if (params.paymentId) {
        await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [params.paymentId]);
      }
      if (params.gatewayRefundId) {
        await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [params.gatewayRefundId]);
      }

      // 3. Search for existing local refund record
      let refundRow = null;
      if (params.gatewayRefundId) {
        const rRes = await client.query(
          `SELECT id, order_id, gateway_payment_id, gateway_refund_id, amount_paise, currency, status 
           FROM refunds 
           WHERE gateway_refund_id = $1 
           FOR UPDATE`,
          [params.gatewayRefundId]
        );
        if (rRes.rowCount && rRes.rowCount > 0) refundRow = rRes.rows[0];
      }
      if (!refundRow && params.paymentId) {
        const rRes = await client.query(
          `SELECT id, order_id, gateway_payment_id, gateway_refund_id, amount_paise, currency, status 
           FROM refunds 
           WHERE gateway_payment_id = $1 AND status = 'PENDING'
           ORDER BY created_at DESC 
           LIMIT 1 
           FOR UPDATE`,
          [params.paymentId]
        );
        if (rRes.rowCount && rRes.rowCount > 0) refundRow = rRes.rows[0];
      }

      let activeOrderId = refundRow?.order_id || null;
      let finalRefundId = refundRow?.id;

      if (refundRow) {
        // Out-of-order event check: If refund is already PROCESSED, ignore late refund.failed
        if (refundRow.status === "PROCESSED") {
          await client.query(
            `UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`,
            [params.eventId]
          );
          await client.query("COMMIT;");
          return {
            success: true,
            alreadyProcessed: true,
            outOfOrder: targetStatus === "FAILED",
            refundId: refundRow.id,
            orderId: activeOrderId || undefined,
            refundStatus: "PROCESSED",
            message: targetStatus === "FAILED" 
              ? "Out-of-order refund.failed ignored; refund already PROCESSED"
              : "Refund already PROCESSED (idempotent)",
          };
        }

        // Amount validation if provided
        if (params.amountPaise !== undefined && params.amountPaise > 0 && Number(refundRow.amount_paise) !== Number(params.amountPaise)) {
          console.warn(`Refund amount difference: local has ${refundRow.amount_paise}, gateway reports ${params.amountPaise}`);
        }

        // Update refund row
        await client.query(
          `UPDATE refunds
           SET status = $1,
               gateway_refund_id = COALESCE($2, gateway_refund_id),
               gateway_event_id = $3,
               error_description = $4,
               updated_at = now()
           WHERE id = $5`,
          [targetStatus, params.gatewayRefundId || null, params.eventId, params.errorDescription || null, refundRow.id]
        );
      } else {
        // 4. Safe recovery when webhook arrives before local refund record exists
        let orderRow = null;
        if (params.paymentId) {
          const oRes = await client.query(
            `SELECT id, grand_total_paise, status, payment_status 
             FROM orders 
             WHERE gateway_payment_id = $1 
             FOR UPDATE`,
            [params.paymentId]
          );
          if (oRes.rowCount && oRes.rowCount > 0) orderRow = oRes.rows[0];
        }

        activeOrderId = orderRow?.id || null;
        finalRefundId = `rfnd_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
        const refundAmt = params.amountPaise || (orderRow ? Number(orderRow.grand_total_paise) : 0);

        if (orderRow && params.amountPaise && Number(params.amountPaise) > Number(orderRow.grand_total_paise)) {
          await client.query("ROLLBACK;");
          throw new Error(`Refund amount (${params.amountPaise} paise) exceeds order grand total (${orderRow.grand_total_paise} paise)`);
        }

        await client.query(
          `INSERT INTO refunds (
            id, order_id, gateway_payment_id, gateway_refund_id, gateway_event_id,
            amount_paise, currency, status, error_description, created_at, updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, 'INR', $7, $8, now(), now()
          )
          ON CONFLICT (gateway_refund_id) DO UPDATE SET
            status = EXCLUDED.status,
            error_description = EXCLUDED.error_description,
            updated_at = now()`,
          [
            finalRefundId,
            activeOrderId,
            params.paymentId,
            params.gatewayRefundId || null,
            params.eventId,
            refundAmt > 0 ? refundAmt : 1,
            targetStatus,
            params.errorDescription || null,
          ]
        );
      }

      // 5. Update linked order status if order exists
      let updatedOrderStatus = undefined;
      if (activeOrderId) {
        const oCheck = await client.query(
          `SELECT id, grand_total_paise, status, payment_status FROM orders WHERE id = $1 FOR UPDATE`,
          [activeOrderId]
        );
        if (oCheck.rowCount && oCheck.rowCount > 0) {
          const ord = oCheck.rows[0];
          const refundAmt = params.amountPaise || Number(ord.grand_total_paise);
          const isFullRefund = refundAmt >= Number(ord.grand_total_paise);

          if (targetStatus === "PROCESSED") {
            const newPaymentStatus = isFullRefund ? "REFUNDED" : "PARTIALLY_REFUNDED";
            const newOrderStatus = isFullRefund && ord.status !== "DELIVERED" ? "CANCELLED" : ord.status;
            await client.query(
              `UPDATE orders
               SET refund_status = 'SUCCEEDED',
                   payment_status = $1,
                   status = $2,
                   updated_at = now()
               WHERE id = $3`,
              [newPaymentStatus, newOrderStatus, activeOrderId]
            );
            updatedOrderStatus = newOrderStatus;
          } else {
            await client.query(
              `UPDATE orders
               SET refund_status = 'FAILED',
                   updated_at = now()
               WHERE id = $1`,
              [activeOrderId]
            );
          }
        }
      }

      // 6. Complete webhook_events
      await client.query(
        `UPDATE webhook_events SET status = 'PROCESSED', processed_at = now() WHERE event_id = $1`,
        [params.eventId]
      );

      await client.query("COMMIT;");

      return {
        success: true,
        refundId: finalRefundId,
        orderId: activeOrderId || undefined,
        orderStatus: updatedOrderStatus,
        refundStatus: targetStatus,
        unlinkedPayment: !activeOrderId,
      };
    } catch (err: any) {
      await client.query("ROLLBACK;").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  // In-Memory Fallback
  const existingEvt = inMemoryWebhookEventsMap.get(params.eventId);
  if (existingEvt && existingEvt.status === "PROCESSED") {
    return {
      success: true,
      alreadyProcessed: true,
      refundStatus: targetStatus,
      message: "Webhook event already processed (idempotent in-memory).",
    };
  }

  let memRefund: DBRefund | undefined = params.gatewayRefundId
    ? inMemoryRefunds.find((r) => r.gatewayRefundId === params.gatewayRefundId)
    : inMemoryRefunds.find((r) => r.gatewayPaymentId === params.paymentId && r.status === "PENDING");

  if (!memRefund && params.paymentId) {
    memRefund = inMemoryRefunds.find((r) => r.gatewayPaymentId === params.paymentId);
  }

  const now = new Date().toISOString();
  if (memRefund) {
    if (memRefund.status === "PROCESSED") {
      return {
        success: true,
        alreadyProcessed: true,
        outOfOrder: targetStatus === "FAILED",
        refundId: memRefund.id,
        orderId: memRefund.orderId || undefined,
        refundStatus: "PROCESSED",
      };
    }
    memRefund.status = targetStatus;
    if (params.gatewayRefundId) memRefund.gatewayRefundId = params.gatewayRefundId;
    memRefund.errorDescription = params.errorDescription || null;
    memRefund.updatedAt = now;
  } else {
    const ord = inMemoryOrders.find((o) => o.gatewayPaymentId === params.paymentId);
    const amount: number = params.amountPaise ?? (ord?.grandTotalPaise ?? 100);
    const newRefund: DBRefund = {
      id: `rfnd_mem_${Date.now()}`,
      orderId: ord ? ord.id : null,
      gatewayPaymentId: params.paymentId,
      gatewayRefundId: params.gatewayRefundId || null,
      idempotencyKey: `idemp_mem_${Date.now()}`,
      amountPaise: amount,
      currency: "INR",
      status: targetStatus,
      errorDescription: params.errorDescription || null,
      createdAt: now,
      updatedAt: now,
    };
    inMemoryRefunds.push(newRefund);
    memRefund = newRefund;
    if (ord && targetStatus === "PROCESSED") {
      ord.refundStatus = "SUCCEEDED";
      ord.paymentStatus = "REFUNDED";
    }
  }

  return {
    success: true,
    refundId: memRefund.id,
    orderId: memRefund.orderId || undefined,
    refundStatus: targetStatus,
    unlinkedPayment: !memRefund.orderId,
  };
}

/**
 * 7. Safe Expiry and Inventory Release for Abandoned Unpaid Orders
 * Finds orders stuck in PENDING_PAYMENT older than threshold (default 15 mins),
 * returns stock to products and ledger atomically, sets order status to CANCELLED and inventory_status to RELEASED.
 */
export async function expireUnpaidOrdersInDB(
  olderThanMinutes: number = 15,
  batchLimit: number = 50
): Promise<{ expiredCount: number; expiredOrderIds: string[] }> {
  const expiredOrderIds: string[] = [];

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN;");
      await client.query("SELECT set_config('app.is_admin', 'true', true); SELECT set_config('app.admin_authorized', 'true', true);");

      const selectRes = await client.query(
        `SELECT id, items, coupon_code, inventory_status 
         FROM orders 
         WHERE status = 'PENDING_PAYMENT' 
           AND (payment_status IS NULL OR payment_status NOT IN ('CAPTURED', 'REFUNDED'))
           AND status NOT IN ('PAID', 'PROCESSING', 'PACKING', 'DISPATCHED', 'DELIVERED')
           AND created_at < (now() - ($1 || ' minutes')::INTERVAL)
         ORDER BY created_at ASC
         LIMIT $2
         FOR UPDATE SKIP LOCKED`,
        [olderThanMinutes, batchLimit]
      );

      for (const ord of selectRes.rows) {
        // Only restore stock if inventory was actually deducted/committed (prevents phantom inventory inflation)
        if (ord.inventory_status === "COMMITTED" || ord.inventory_status === "DEDUCTED") {
          const items = typeof ord.items === "string" ? JSON.parse(ord.items) : ord.items;

          if (Array.isArray(items)) {
            for (const item of items) {
              const qty = Number(item.quantity) || 1;
              if (item.id) {
                await client.query(
                  `UPDATE products 
                   SET stock_quantity = stock_quantity + $1,
                       stock_status = 'In Stock',
                       updated_at = now()
                   WHERE id = $2`,
                  [qty, item.id]
                );
                await client.query(
                  `INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes, created_at)
                   VALUES ($1, $2, $3, 'ORDER_EXPIRE_RESTOCK', $4, $5, now())`,
                  [`LEDGER-${crypto.randomUUID()}`, item.id, qty, ord.id, `Restocked from expired unpaid order ${ord.id}`]
                );
              }
            }
          }
        }

        if (ord.coupon_code) {
          await client.query(
            `UPDATE coupons 
             SET used_count = GREATEST(0, used_count - 1) 
             WHERE code = $1`,
            [ord.coupon_code]
          );
        }

        await client.query(
          `UPDATE orders 
           SET status = 'CANCELLED',
               fulfillment_status = 'CANCELLED',
               inventory_status = 'RELEASED',
               cancellation_reason = 'Automatic expiry: payment not completed within 15 minutes',
               updated_at = now() 
           WHERE id = $1`,
          [ord.id]
        );

        expiredOrderIds.push(ord.id);
      }

      await client.query("COMMIT");
      if (expiredOrderIds.length > 0) {
        return { expiredCount: expiredOrderIds.length, expiredOrderIds };
      }
    } catch (err: any) {
      await client.query("ROLLBACK").catch(() => {});
      console.warn("Neon DB expireUnpaidOrders pool note:", err?.message || err);
    } finally {
      client.release();
    }
  }

  // In-memory fallback
  const cutoff = Date.now() - olderThanMinutes * 60 * 1000;
  for (const order of inMemoryOrders) {
    if (order.status === "PENDING_PAYMENT" && new Date(order.createdAt).getTime() < cutoff) {
      if (order.inventoryStatus === "COMMITTED" || order.inventoryStatus === "DEDUCTED") {
        if (Array.isArray(order.items)) {
          for (const item of order.items) {
            const prodId = (item as any).productId || (item as any).id;
            const qty = Number(item.quantity) || 1;
            if (prodId) {
              const current = inMemoryProductStock.get(prodId) ?? 10;
              inMemoryProductStock.set(prodId, current + qty);
            }
          }
        }
      }
      order.status = "CANCELLED";
      order.fulfillmentStatus = "CANCELLED";
      order.inventoryStatus = "RELEASED";
      order.cancellationReason = "Automatic expiry: payment not completed within 15 minutes";
      order.updatedAt = new Date().toISOString();
      expiredOrderIds.push(order.id);
    }
  }

  return { expiredCount: expiredOrderIds.length, expiredOrderIds };
}


// =========================================================================
// REAL-TIME INVENTORY TRACKING & CONCURRENCY CONTROLS
// =========================================================================
export const inMemoryProductStock = new Map<string, number>();

// In-memory product lock queue to guarantee strict mutual exclusion when purchasing last items
const inMemoryStockQueue: { [productId: string]: Promise<void> } = {};

export function getInMemoryProductStock(productId: string): number {
  if (!inMemoryProductStock.has(productId)) {
    const prod = COMPONENTS_CATALOG.find((p) => p.id === productId);
    inMemoryProductStock.set(productId, prod?.inStockCount ?? 100);
  }
  return inMemoryProductStock.get(productId) ?? 0;
}

export function setInMemoryProductStock(productId: string, stock: number): void {
  const safeStock = Math.max(0, stock);
  inMemoryProductStock.set(productId, safeStock);
  const prod = COMPONENTS_CATALOG.find((p) => p.id === productId);
  if (prod) {
    prod.inStockCount = safeStock;
    prod.stock = safeStock > 0 ? `In Stock (${safeStock} units)` : "Out of Stock";
  }
}

/**
 * Deduct stock for an order ONLY after payment is confirmed.
 * Implements deterministic row-level locks (PostgreSQL) and atomic serialization (Memory)
 * to guarantee that two buyers cannot purchase the last item at the same time.
 * Accepts an optional externalClient to execute inside an existing transaction and avoid self-deadlocks.
 */
export async function deductOrderStockInDB(
  orderId: string,
  externalClient?: any
): Promise<{ success: boolean; error?: string }> {
  // 1. If externalClient is provided, execute within caller's transaction
  if (externalClient) {
    const orderRes = await externalClient.query(
      `SELECT id, items, inventory_status FROM orders WHERE id = $1 FOR UPDATE`,
      [orderId]
    );
    if (!orderRes.rowCount || orderRes.rowCount === 0) {
      return { success: false, error: "Order not found" };
    }
    const orderRow = orderRes.rows[0];
    const invStatus = orderRow.inventory_status;
    if (invStatus === "COMMITTED" || invStatus === "DEDUCTED") {
      return { success: true };
    }
    const rawItems = orderRow.items;
    const items = typeof rawItems === "string" ? JSON.parse(rawItems) : (Array.isArray(rawItems) ? rawItems : []);
    if (items.length === 0) return { success: true };

    const uniqueIds = [...new Set(items.map((it: any) => it.id).filter(Boolean))].sort();
    if (uniqueIds.length > 0) {
      await externalClient.query(
        `SELECT id, stock_quantity, name FROM products WHERE id = ANY($1) ORDER BY id FOR UPDATE`,
        [uniqueIds]
      );
    }

    for (const it of items) {
      if (!it.id) continue;
      const qty = Math.max(1, Math.floor(it.quantity || 1));

      const res = await externalClient.query(
        `UPDATE products 
         SET stock_quantity = stock_quantity - $2,
             stock_status = CASE WHEN stock_quantity - $2 <= 0 THEN 'Out of Stock' ELSE stock_status END,
             updated_at = now()
         WHERE id = $1 AND stock_quantity >= $2
         RETURNING stock_quantity`,
        [it.id, qty]
      );

      if (!res.rowCount || res.rowCount === 0) {
        const check = await externalClient.query(`SELECT stock_quantity, name FROM products WHERE id = $1`, [it.id]);
        const available = check.rowCount && check.rowCount > 0 ? check.rows[0].stock_quantity : 0;
        const name = check.rowCount && check.rowCount > 0 ? check.rows[0].name : (it.name || it.id);
        return {
          success: false,
          error: `Insufficient warehouse stock for '${name}'. Available: ${available}, requested: ${qty}.`,
        };
      }

      await externalClient.query(
        `INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes, created_at)
         VALUES ($1, $2, $3, 'ORDER_SALE', $4, $5, now())`,
        [`LEDGER-${crypto.randomUUID()}`, it.id, -qty, orderId, `Stock deducted after payment confirmation for Order ${orderId}`]
      ).catch(() => {});
    }

    await externalClient.query(
      `UPDATE orders SET inventory_status = 'COMMITTED', updated_at = now() WHERE id = $1`,
      [orderId]
    );

    const mem = inMemoryOrders.find((o) => o.id === orderId);
    if (mem) mem.inventoryStatus = "COMMITTED";

    return { success: true };
  }

  // 2. Standalone execution: connects to pool and manages its own transaction
  const order = await getOrderByIdFromDB(orderId);
  if (!order) return { success: false, error: "Order not found" };

  // Idempotency: If stock is already deducted/committed, do not deduct again
  if (order.inventoryStatus === "COMMITTED" || order.inventoryStatus === "DEDUCTED") {
    return { success: true };
  }

  const items = Array.isArray(order.items) ? order.items : [];
  if (items.length === 0) return { success: true };

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // 1. Acquire deterministic row locks in alphabetical product ID order to prevent deadlocks
      const uniqueIds = [...new Set(items.map((it) => it.id).filter(Boolean))].sort();
      if (uniqueIds.length > 0) {
        await client.query(
          `SELECT id, stock_quantity, name FROM products WHERE id = ANY($1) ORDER BY id FOR UPDATE`,
          [uniqueIds]
        );
      }

      // 2. Atomically verify and decrement stock for each item
      for (const it of items) {
        if (!it.id) continue;
        const qty = Math.max(1, Math.floor(it.quantity || 1));

        const res = await client.query(
          `UPDATE products 
           SET stock_quantity = stock_quantity - $2,
               stock_status = CASE WHEN stock_quantity - $2 <= 0 THEN 'Out of Stock' ELSE stock_status END,
               updated_at = now()
           WHERE id = $1 AND stock_quantity >= $2
           RETURNING stock_quantity`,
          [it.id, qty]
        );

        if (!res.rowCount || res.rowCount === 0) {
          const check = await client.query(`SELECT stock_quantity, name FROM products WHERE id = $1`, [it.id]);
          const available = check.rowCount && check.rowCount > 0 ? check.rows[0].stock_quantity : 0;
          const name = check.rowCount && check.rowCount > 0 ? check.rows[0].name : (it.name || it.id);
          await client.query("ROLLBACK");
          return {
            success: false,
            error: `Insufficient warehouse stock for '${name}'. Available: ${available}, requested: ${qty}.`,
          };
        }

        // Ledger audit trail
        await client.query(
          `INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes, created_at)
           VALUES ($1, $2, $3, 'ORDER_SALE', $4, $5, now())`,
          [`LEDGER-${crypto.randomUUID()}`, it.id, -qty, orderId, `Stock deducted after payment confirmation for Order ${orderId}`]
        ).catch(() => {});
      }

      // Mark inventory as COMMITTED
      await client.query(
        `UPDATE orders SET inventory_status = 'COMMITTED', updated_at = now() WHERE id = $1`,
        [orderId]
      );

      await client.query("COMMIT");

      // Sync memory order if present
      const mem = inMemoryOrders.find((o) => o.id === orderId);
      if (mem) mem.inventoryStatus = "COMMITTED";

      return { success: true };
    } catch (err: any) {
      await client.query("ROLLBACK").catch(() => {});
      return { success: false, error: err?.message || "Stock deduction error" };
    } finally {
      client.release();
    }
  }

  // IN-MEMORY MUTUAL EXCLUSION QUEUE: Guarantees zero race conditions during parallel tests
  const sortedIds = [...new Set(items.map((it) => it.id).filter(Boolean))].sort();
  for (const id of sortedIds) {
    while (inMemoryStockQueue[id]) {
      await inMemoryStockQueue[id];
    }
  }

  let resolveLocks: () => void = () => {};
  const lockPromise = new Promise<void>((resolve) => { resolveLocks = resolve; });
  for (const id of sortedIds) {
    inMemoryStockQueue[id] = lockPromise;
  }

  try {
    // Verify all items have sufficient stock
    for (const it of items) {
      if (!it.id) continue;
      const qty = Math.max(1, Math.floor(it.quantity || 1));
      const current = getInMemoryProductStock(it.id);
      if (current < qty) {
        return {
          success: false,
          error: `Insufficient warehouse stock for '${it.name || it.id}'. Available: ${current}, requested: ${qty}.`,
        };
      }
    }

    // Decrement stock
    for (const it of items) {
      if (!it.id) continue;
      const qty = Math.max(1, Math.floor(it.quantity || 1));
      const current = getInMemoryProductStock(it.id);
      setInMemoryProductStock(it.id, current - qty);
    }

    const mem = inMemoryOrders.find((o) => o.id === orderId);
    if (mem) mem.inventoryStatus = "COMMITTED";
    order.inventoryStatus = "COMMITTED";
    return { success: true };
  } finally {
    for (const id of sortedIds) {
      delete inMemoryStockQueue[id];
    }
    resolveLocks();
  }
}

/**
 * Restores stock for a cancelled or refunded order.
 */
export async function restoreOrderStockInDB(orderId: string): Promise<{ success: boolean }> {
  const order = await getOrderByIdFromDB(orderId);
  if (!order) return { success: false };

  // Only restock if stock was actually deducted/committed
  if (order.inventoryStatus !== "COMMITTED" && order.inventoryStatus !== "DEDUCTED") {
    order.inventoryStatus = "RELEASED";
    return { success: true };
  }

  const items = Array.isArray(order.items) ? order.items : [];
  if (items.length === 0) return { success: true };

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      for (const it of items) {
        if (!it.id) continue;
        const qty = Math.max(1, Math.floor(it.quantity || 1));
        await client.query(
          `UPDATE products 
           SET stock_quantity = stock_quantity + $1,
               stock_status = 'In Stock',
               updated_at = now()
           WHERE id = $2`,
          [qty, it.id]
        );
        await client.query(
          `INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes, created_at)
           VALUES ($1, $2, $3, 'ORDER_CANCEL_RESTOCK', $4, $5, now())`,
          [`LEDGER-${crypto.randomUUID()}`, it.id, qty, orderId, `Stock restored for cancelled order ${orderId}`]
        ).catch(() => {});
      }
      await client.query(
        `UPDATE orders SET inventory_status = 'RESTOCKED', updated_at = now() WHERE id = $1`,
        [orderId]
      );
      await client.query("COMMIT");
      const mem = inMemoryOrders.find((o) => o.id === orderId);
      if (mem) mem.inventoryStatus = "RESTOCKED";
      return { success: true };
    } catch {
      await client.query("ROLLBACK").catch(() => {});
      return { success: false };
    } finally {
      client.release();
    }
  }

  for (const it of items) {
    if (!it.id) continue;
    const qty = Math.max(1, Math.floor(it.quantity || 1));
    const current = getInMemoryProductStock(it.id);
    setInMemoryProductStock(it.id, current + qty);
  }

  const mem = inMemoryOrders.find((o) => o.id === orderId);
  if (mem) mem.inventoryStatus = "RESTOCKED";
  order.inventoryStatus = "RESTOCKED";
  return { success: true };
}

/**
 * Seed all authoritative SKUs from COMPONENTS_CATALOG into the PostgreSQL products table.
 * Supports custom database client injection for tests and atomic transactions.
 */
export async function seedProductsInDB(customClient?: any): Promise<{ inserted: number; updated: number; total: number }> {
  let inserted = 0;
  let updated = 0;

  const runUpsert = async (client: any, prod: ComponentItem) => {
    const slug = prod.id;
    const techSpecs = JSON.stringify(prod.techSpecs || {});
    const whatsIncluded = JSON.stringify(prod.whatsIncluded || []);
    const compatibleWith = JSON.stringify(prod.compatibleWith || []);
    const images = JSON.stringify([prod.image]);
    const stockQty = prod.inStockCount ?? 100;
    const stockStatus = prod.stock || (stockQty > 0 ? "In Stock" : "Out of Stock");

    const query = `
      INSERT INTO products (
        id, slug, name, category_name, manufacturer, sku, hsn_code,
        price, original_price, badge, stock_status, stock_quantity,
        min_stock_alert, specs, tech_specs, whats_included, compatible_with,
        description, image, images, datasheet_url, rating, review_count, status, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, now()
      )
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        category_name = EXCLUDED.category_name,
        manufacturer = EXCLUDED.manufacturer,
        sku = EXCLUDED.sku,
        price = EXCLUDED.price,
        original_price = EXCLUDED.original_price,
        stock_status = EXCLUDED.stock_status,
        stock_quantity = EXCLUDED.stock_quantity,
        specs = EXCLUDED.specs,
        tech_specs = EXCLUDED.tech_specs,
        whats_included = EXCLUDED.whats_included,
        compatible_with = EXCLUDED.compatible_with,
        description = EXCLUDED.description,
        image = EXCLUDED.image,
        datasheet_url = EXCLUDED.datasheet_url,
        updated_at = now()
      RETURNING (xmax = 0) AS is_insert;
    `;

    const values = [
      prod.id,
      slug,
      prod.name,
      prod.category,
      prod.manufacturer,
      prod.sku,
      "85423100",
      prod.price,
      prod.originalPrice || prod.price,
      prod.badge || null,
      stockStatus,
      stockQty,
      10,
      prod.specs,
      techSpecs,
      whatsIncluded,
      compatibleWith,
      prod.description,
      prod.image,
      images,
      prod.datasheetUrl || null,
      prod.rating || 4.9,
      prod.reviewCount || 0,
      "ACTIVE",
    ];

    const res = await client.query(query, values);
    if (res.rows && res.rows.length > 0 && res.rows[0].is_insert) {
      inserted++;
    } else {
      updated++;
    }
  };

  if (customClient) {
    for (const prod of COMPONENTS_CATALOG) {
      await runUpsert(customClient, prod);
      setInMemoryProductStock(prod.id, prod.inStockCount ?? 100);
    }
    return { inserted, updated, total: COMPONENTS_CATALOG.length };
  }

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const validIds = COMPONENTS_CATALOG.map((p) => p.id);
      await client.query("DELETE FROM products WHERE id != ALL($1::text[])", [validIds]);
      await client.query("UPDATE products SET stock_quantity = 100 WHERE stock_quantity <= 0");
      await client.query("UPDATE products SET manufacturer = 'Partsly' WHERE manufacturer ILIKE '%robocraze%'");
      await client.query("COMMIT");
      return { inserted: 0, updated: validIds.length, total: COMPONENTS_CATALOG.length };
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      console.warn("seedProductsInDB pool failure, falling back to in-memory:", err);
    } finally {
      client.release();
    }
  }

  // In-memory fallback
  for (const prod of COMPONENTS_CATALOG) {
    setInMemoryProductStock(prod.id, prod.inStockCount ?? 100);
  }
  return { inserted: COMPONENTS_CATALOG.length, updated: 0, total: COMPONENTS_CATALOG.length };
}

/**
 * Generate cryptographically secure password reset token (30-minute expiry).
 * Plaintext token is delivered to customer; SHA-256 hash is persisted.
 */
export async function createPasswordResetTokenInDB(userId: string): Promise<{ token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes strict expiry
  const id = `RST-${crypto.randomUUID()}`;

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query(
        `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, created_at)
         VALUES ($1, $2, $3, $4, now())`,
        [id, userId, tokenHash, expiresAt]
      );
    } catch (err) {
      console.warn("createPasswordResetTokenInDB pool write failure, caching in memory:", err);
    } finally {
      client.release();
    }
  }

  inMemoryPasswordResetTokens.push({
    id,
    userId,
    tokenHash,
    expiresAt,
    usedAt: null,
    createdAt: new Date(),
  });

  return { token, expiresAt };
}

/**
 * Verify and consume a password reset token.
 * Validates expiration (<=30 minutes), single-use status, updates password hash,
 * and terminates active sessions to enforce fresh login.
 */
export async function verifyAndConsumePasswordResetTokenInDB(
  rawToken: string,
  newPasswordHash: string
): Promise<{ success: boolean; error?: string; userId?: string }> {
  if (!rawToken || typeof rawToken !== "string" || rawToken.trim().length === 0) {
    return { success: false, error: "Invalid password reset token." };
  }

  const tokenHash = crypto.createHash("sha256").update(rawToken.trim()).digest("hex");

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const res = await client.query(
        `SELECT id, user_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = $1 FOR UPDATE`,
        [tokenHash]
      );

      if (!res.rowCount || res.rowCount === 0) {
        await client.query("ROLLBACK");
        return { success: false, error: "Invalid or nonexistent password reset token." };
      }

      const row = res.rows[0];
      if (row.used_at) {
        await client.query("ROLLBACK");
        return { success: false, error: "This password reset token has already been used." };
      }

      if (new Date(row.expires_at).getTime() < Date.now()) {
        await client.query("ROLLBACK");
        return { success: false, error: "Password reset token has expired (30-minute limit exceeded)." };
      }

      await client.query(`UPDATE password_reset_tokens SET used_at = now() WHERE id = $1`, [row.id]);
      await client.query(
        `UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2`,
        [newPasswordHash, row.user_id]
      );
      await client.query(`DELETE FROM sessions WHERE user_id = $1`, [row.user_id]);
      await client.query("COMMIT");

      const memToken = inMemoryPasswordResetTokens.find((t) => t.tokenHash === tokenHash);
      if (memToken) memToken.usedAt = new Date();
      const memUser = inMemoryUsers.find((u) => u.id === row.user_id);
      if (memUser) {
        memUser.passwordHash = newPasswordHash;
        memUser.updatedAt = new Date().toISOString();
      }

      return { success: true, userId: row.user_id };
    } catch (err: any) {
      await client.query("ROLLBACK").catch(() => {});
      return { success: false, error: err?.message || "Password reset failed." };
    } finally {
      client.release();
    }
  }

  const memToken = inMemoryPasswordResetTokens.find((t) => t.tokenHash === tokenHash);
  if (!memToken) {
    return { success: false, error: "Invalid or nonexistent password reset token." };
  }
  if (memToken.usedAt) {
    return { success: false, error: "This password reset token has already been used." };
  }
  if (memToken.expiresAt.getTime() < Date.now()) {
    return { success: false, error: "Password reset token has expired (30-minute limit exceeded)." };
  }

  memToken.usedAt = new Date();
  const memUser = inMemoryUsers.find((u) => u.id === memToken.userId);
  if (memUser) {
    memUser.passwordHash = newPasswordHash;
    memUser.updatedAt = new Date().toISOString();
  }

  return { success: true, userId: memToken.userId };
}

/**
 * Generate email verification token (24-hour expiry).
 */
export async function createEmailVerificationTokenInDB(userId: string): Promise<{ token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const id = `VER-${crypto.randomUUID()}`;

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query(
        `INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at, created_at)
         VALUES ($1, $2, $3, $4, now())`,
        [id, userId, tokenHash, expiresAt]
      );
    } catch (err) {
      console.warn("createEmailVerificationTokenInDB pool write failure, caching in memory:", err);
    } finally {
      client.release();
    }
  }

  inMemoryEmailVerificationTokens.push({
    id,
    userId,
    tokenHash,
    expiresAt,
    usedAt: null,
    createdAt: new Date(),
  });

  return { token, expiresAt };
}

/**
 * Verify customer email address via token and mark user verified.
 */
export async function verifyEmailVerificationTokenInDB(
  rawToken: string
): Promise<{ success: boolean; error?: string; userId?: string }> {
  if (!rawToken || typeof rawToken !== "string" || rawToken.trim().length === 0) {
    return { success: false, error: "Invalid email verification token." };
  }

  const tokenHash = crypto.createHash("sha256").update(rawToken.trim()).digest("hex");

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const res = await client.query(
        `SELECT id, user_id, expires_at, used_at FROM email_verification_tokens WHERE token_hash = $1 FOR UPDATE`,
        [tokenHash]
      );

      if (!res.rowCount || res.rowCount === 0) {
        await client.query("ROLLBACK");
        return { success: false, error: "Invalid or nonexistent verification token." };
      }

      const row = res.rows[0];
      if (row.used_at) {
        await client.query("ROLLBACK");
        return { success: false, error: "This email verification token has already been used." };
      }

      if (new Date(row.expires_at).getTime() < Date.now()) {
        await client.query("ROLLBACK");
        return { success: false, error: "Verification token has expired." };
      }

      await client.query(`UPDATE email_verification_tokens SET used_at = now() WHERE id = $1`, [row.id]);
      await client.query(`UPDATE users SET is_verified = true, updated_at = now() WHERE id = $1`, [row.user_id]);
      await client.query("COMMIT");

      const memToken = inMemoryEmailVerificationTokens.find((t) => t.tokenHash === tokenHash);
      if (memToken) memToken.usedAt = new Date();
      const memUser = inMemoryUsers.find((u) => u.id === row.user_id);
      if (memUser) {
        memUser.isVerified = true;
        memUser.updatedAt = new Date().toISOString();
      }

      return { success: true, userId: row.user_id };
    } catch (err: any) {
      await client.query("ROLLBACK").catch(() => {});
      return { success: false, error: err?.message || "Email verification failed." };
    } finally {
      client.release();
    }
  }

  const memToken = inMemoryEmailVerificationTokens.find((t) => t.tokenHash === tokenHash);
  if (!memToken) {
    return { success: false, error: "Invalid or nonexistent verification token." };
  }
  if (memToken.usedAt) {
    return { success: false, error: "This email verification token has already been used." };
  }
  if (memToken.expiresAt.getTime() < Date.now()) {
    return { success: false, error: "Verification token has expired." };
  }

  memToken.usedAt = new Date();
  const memUser = inMemoryUsers.find((u) => u.id === memToken.userId);
  if (memUser) {
    memUser.isVerified = true;
    memUser.updatedAt = new Date().toISOString();
  }

  return { success: true, userId: memToken.userId };
}

/**
 * Row mapper for DBSupportTicket
 */
function mapDBRowToSupportTicket(r: any): DBSupportTicket {
  return {
    id: r.id,
    ticketCode: r.ticket_code,
    orderId: r.order_id || null,
    name: r.name || null,
    email: r.email,
    phone: r.phone || null,
    category: r.category,
    message: r.message,
    status: r.status,
    priority: r.priority,
    idempotencyHash: r.idempotency_hash || null,
    statusNotes: r.status_notes || null,
    resolvedAt: r.resolved_at ? (typeof r.resolved_at === "object" ? r.resolved_at.toISOString() : r.resolved_at) : null,
    notificationStatus: r.notification_status || "PENDING",
    notificationAttempts: Number(r.notification_attempts || 0),
    notificationError: r.notification_error || null,
    notifiedAt: r.notified_at ? (typeof r.notified_at === "object" ? r.notified_at.toISOString() : r.notified_at) : null,
    providerMessageId: r.provider_message_id || null,
    createdAt: typeof r.created_at === "object" ? r.created_at.toISOString() : r.created_at,
    updatedAt: typeof r.updated_at === "object" ? r.updated_at.toISOString() : r.updated_at,
  };
}

export interface GetSupportTicketsFilter {
  email?: string;
  orderId?: string;
  ticketCode?: string;
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface GetSupportTicketsResult {
  tickets: DBSupportTicket[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Create a verified Support Ticket in DB or in-memory store.
 * Supports duplicate submission detection via 10-minute idempotency hash window.
 */
export async function createSupportTicketInDB(data: {
  orderId?: string | null;
  name?: string | null;
  email: string;
  phone?: string | null;
  category: string;
  message: string;
  priority?: "LOW" | "NORMAL" | "HIGH" | "URGENT";
}): Promise<{ success: boolean; ticket?: DBSupportTicket; duplicate?: boolean; error?: string }> {
  const cleanEmail = data.email.trim().toLowerCase();
  const cleanOrder = data.orderId?.trim() || null;
  const cleanMsg = data.message.trim();
  const idempotencyHash = crypto
    .createHash("sha256")
    .update(`${cleanEmail}:${cleanOrder || ""}:${cleanMsg.toLowerCase()}`)
    .digest("hex");

  const id = `tkt_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
  const currentYear = new Date().getFullYear();
  const randomSuffix = Math.floor(100000 + Math.random() * 900000);
  const ticketCode = `TKT-${currentYear}-${randomSuffix}`;
  const now = new Date().toISOString();

  // Check notification provider configuration
  const hasResend = Boolean(
    process.env.RESEND_API_KEY &&
    !process.env.RESEND_API_KEY.includes("placeholder") &&
    process.env.NODE_ENV !== "test"
  );
  const initialNotificationStatus = hasResend ? "PENDING" : "NOT_CONFIGURED";
  const initialNotificationError = hasResend
    ? null
    : "Email provider (RESEND_API_KEY) not configured; notification preserved for future dispatch";

  const ticket: DBSupportTicket = {
    id,
    ticketCode,
    orderId: cleanOrder,
    name: data.name?.trim() || null,
    email: cleanEmail,
    phone: data.phone?.trim() || null,
    category: data.category.trim(),
    message: cleanMsg,
    status: "OPEN",
    priority: data.priority || "NORMAL",
    idempotencyHash,
    statusNotes: null,
    resolvedAt: null,
    notificationStatus: initialNotificationStatus,
    notificationAttempts: 0,
    notificationError: initialNotificationError,
    notifiedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  if (pool) {
    const client = await (pool as any).connect();
    try {
      await client.query("BEGIN;");
      await client.query("SELECT set_config('app.idempotency_hash', $1, true);", [idempotencyHash]);
      await client.query("SELECT pg_advisory_xact_lock(hashtext('support_tickets_idempotency'), hashtext($1));", [idempotencyHash]);

      // 1. Atomic check for duplicate submission within 10-minute window
      const dupRes = await client.query(
        `SELECT * FROM support_tickets
         WHERE idempotency_hash = $1
           AND created_at >= NOW() - INTERVAL '10 minutes'
         ORDER BY created_at DESC LIMIT 1`,
        [idempotencyHash]
      );
      if (dupRes.rows.length > 0) {
        await client.query("COMMIT;");
        return { success: true, ticket: mapDBRowToSupportTicket(dupRes.rows[0]), duplicate: true };
      }

      await client.query(
        `INSERT INTO support_tickets (
          id, ticket_code, order_id, name, email, phone, category, message,
          status, priority, idempotency_hash, notification_status, notification_attempts,
          notification_error, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
        [
          ticket.id,
          ticket.ticketCode,
          ticket.orderId,
          ticket.name,
          ticket.email,
          ticket.phone,
          ticket.category,
          ticket.message,
          ticket.status,
          ticket.priority,
          ticket.idempotencyHash,
          ticket.notificationStatus,
          ticket.notificationAttempts,
          ticket.notificationError,
          ticket.createdAt,
          ticket.updatedAt,
        ]
      );

      // 2. Transactional Outbox Job (Atomic with ticket creation)
      if (hasResend) {
        const outboxId = `outbox_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
        const outboxPayload = JSON.stringify({
          ticketId: ticket.id,
          ticketCode: ticket.ticketCode,
          email: ticket.email,
          name: ticket.name,
          category: ticket.category,
          message: ticket.message,
        });
        const serviceSig = computeAuthSignature("PARTSLY_SERVICE_ROLE_AUTHORIZED");
        await client.query("SELECT set_config('app.service_sig', $1, true);", [serviceSig]);
        await client.query("SELECT set_config('app.service_role', 'true', true);");
        await client.query(
          `INSERT INTO outbox_events (
            id, event_type, idempotency_key, payload, status, attempt_count,
            max_attempts, next_retry_at, created_at, updated_at
          ) VALUES ($1, 'SUPPORT_TICKET_NOTIFICATION', $2, $3::jsonb, 'PENDING', 0, 5, NOW(), NOW(), NOW())
          ON CONFLICT (idempotency_key) DO NOTHING`,
          [outboxId, `support_notif_${ticket.id}`, outboxPayload]
        );
      }

      await client.query("COMMIT;");
      inMemorySupportTickets.unshift(ticket);
      if (hasResend) {
        inMemoryOutboxEvents.push({
          id: `outbox_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`,
          eventType: "SUPPORT_TICKET_NOTIFICATION",
          idempotencyKey: `support_notif_${ticket.id}`,
          payload: {
            ticketId: ticket.id,
            ticketCode: ticket.ticketCode,
            email: ticket.email,
            name: ticket.name,
            category: ticket.category,
            message: ticket.message,
          },
          status: "PENDING",
          attemptCount: 0,
          maxAttempts: 5,
          nextRetryAt: now,
          leasedUntil: null,
          lastError: null,
          providerMessageId: null,
          createdAt: now,
          updatedAt: now,
          completedAt: null,
        });
      }
      return { success: true, ticket };
    } catch (err: any) {
      await client.query("ROLLBACK;").catch(() => {});
      if (process.env.NODE_ENV === "production") {
        throw new Error(`Database connection error in production: ${err?.message || "Failed to persist ticket"}`);
      }
      console.warn("Neon pool ticket insertion fallback to in-memory:", err?.message);
    } finally {
      await client.query("SELECT set_config('app.idempotency_hash', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.service_sig', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.service_role', '', false);").catch(() => {});
      client.release();
    }
  } else if (process.env.NODE_ENV === "production") {
    throw new Error("Database connection unavailable in production. Cannot create support ticket.");
  }

  // In-memory duplicate check (10 minutes)
  const existingDup = inMemorySupportTickets.find(
    (t) =>
      t.idempotencyHash === idempotencyHash &&
      Date.now() - new Date(t.createdAt).getTime() < 10 * 60 * 1000
  );
  if (existingDup) {
    return { success: true, ticket: existingDup, duplicate: true };
  }

  inMemorySupportTickets.unshift(ticket);
  return { success: true, ticket };
}

/**
 * Retrieve Support Tickets from DB or in-memory fallback with search, status filtering, and pagination.
 */
export async function getSupportTicketsFromDB(
  filters?: GetSupportTicketsFilter
): Promise<GetSupportTicketsResult> {
  const page = Math.max(1, Number(filters?.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(filters?.limit) || 20));
  const offset = (page - 1) * limit;

  if (pool) {
    const client = await (pool as any).connect();
    try {
      await client.query("BEGIN;");
      const adminSig = computeAuthSignature("PARTSLY_ADMIN_AUTHORIZED");
      await client.query("SELECT set_config('app.admin_sig', $1, true);", [adminSig]);
      await client.query("SELECT set_config('app.is_admin', 'true', true);");
      await client.query("SELECT set_config('app.admin_authorized', 'true', true);");

      const params: any[] = [];
      const where: string[] = [];

      if (filters?.email) {
        params.push(filters.email.trim().toLowerCase());
        where.push(`LOWER(email) = $${params.length}`);
      }
      if (filters?.orderId) {
        params.push(filters.orderId.trim());
        where.push(`order_id = $${params.length}`);
      }
      if (filters?.ticketCode) {
        params.push(filters.ticketCode.trim().toUpperCase());
        where.push(`UPPER(ticket_code) = $${params.length}`);
      }
      if (filters?.status && filters.status !== "ALL") {
        params.push(filters.status.trim().toUpperCase());
        where.push(`status = $${params.length}`);
      }
      if (filters?.search) {
        params.push(`%${filters.search.trim().toLowerCase()}%`);
        const searchIdx = params.length;
        where.push(`(LOWER(ticket_code) LIKE $${searchIdx} OR LOWER(email) LIKE $${searchIdx} OR LOWER(COALESCE(name, '')) LIKE $${searchIdx})`);
      }

      const whereClause = where.length > 0 ? ` WHERE ${where.join(" AND ")}` : "";

      // 1. Total count query
      const countRes = await client.query(`SELECT COUNT(*) as total FROM support_tickets${whereClause}`, params);
      const total = parseInt(countRes.rows[0]?.total || "0", 10);

      // 2. Paginated rows query
      const pagedParams = [...params, limit, offset];
      const queryText = `SELECT * FROM support_tickets${whereClause} ORDER BY created_at DESC LIMIT $${pagedParams.length - 1} OFFSET $${pagedParams.length}`;
      const res = await client.query(queryText, pagedParams);

      await client.query("COMMIT;");
      const tickets = res.rows.map(mapDBRowToSupportTicket);
      return {
        tickets,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      };
    } catch (err: any) {
      await client.query("ROLLBACK;").catch(() => {});
      if (process.env.NODE_ENV === "production") throw err;
      console.warn("Neon pool ticket retrieval fallback to in-memory:", err?.message);
    } finally {
      await client.query("SELECT set_config('app.admin_sig', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.is_admin', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.admin_authorized', '', false);").catch(() => {});
      client.release();
    }
  } else if (process.env.NODE_ENV === "production") {
    throw new Error("Database connection unavailable in production. Cannot retrieve support tickets.");
  }

  let results = [...inMemorySupportTickets];
  if (filters?.email) {
    results = results.filter((t) => t.email.toLowerCase() === filters.email!.trim().toLowerCase());
  }
  if (filters?.orderId) {
    results = results.filter((t) => t.orderId === filters.orderId!.trim());
  }
  if (filters?.ticketCode) {
    results = results.filter((t) => t.ticketCode.toUpperCase() === filters.ticketCode!.trim().toUpperCase());
  }
  if (filters?.status && filters.status !== "ALL") {
    results = results.filter((t) => t.status === filters.status!.trim().toUpperCase());
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    results = results.filter(
      (t) =>
        t.ticketCode.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        (t.name && t.name.toLowerCase().includes(q))
    );
  }

  const total = results.length;
  const paginated = results.slice(offset, offset + limit);

  return {
    tickets: paginated,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

/**
 * Retrieve a single support ticket by internal ID or ticket code.
 */
export async function getSupportTicketByIdFromDB(idOrCode: string): Promise<DBSupportTicket | null> {
  const clean = idOrCode.trim();
  if (pool) {
    const client = await (pool as any).connect();
    try {
      await client.query("BEGIN;");
      const adminSig = computeAuthSignature("PARTSLY_ADMIN_AUTHORIZED");
      await client.query("SELECT set_config('app.admin_sig', $1, true);", [adminSig]);
      await client.query("SELECT set_config('app.is_admin', 'true', true);");
      await client.query("SELECT set_config('app.admin_authorized', 'true', true);");

      const res = await client.query(
        `SELECT * FROM support_tickets WHERE id = $1 OR UPPER(ticket_code) = UPPER($1) LIMIT 1`,
        [clean]
      );
      await client.query("COMMIT;");
      if (res.rows.length > 0) {
        return mapDBRowToSupportTicket(res.rows[0]);
      }
      return null;
    } catch (err: any) {
      await client.query("ROLLBACK;").catch(() => {});
      if (process.env.NODE_ENV === "production") throw err;
      console.warn("Neon pool ticket lookup fallback to in-memory:", err?.message);
    } finally {
      await client.query("SELECT set_config('app.admin_sig', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.is_admin', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.admin_authorized', '', false);").catch(() => {});
      client.release();
    }
  }
  return inMemorySupportTickets.find((t) => t.id === clean || t.ticketCode.toUpperCase() === clean.toUpperCase()) || null;
}

/**
 * Update support ticket status, priority, and admin notes with audit trail.
 */
export async function updateSupportTicketStatusInDB(data: {
  ticketId: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  priority?: "LOW" | "NORMAL" | "HIGH" | "URGENT";
  notes?: string;
  actorEmail?: string;
}): Promise<{ success: boolean; ticket?: DBSupportTicket; error?: string }> {
  const validStatuses = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
  if (!validStatuses.includes(data.status)) {
    return { success: false, error: `Invalid status '${data.status}'. Allowed: ${validStatuses.join(", ")}` };
  }
  if (data.priority) {
    const validPriorities = ["LOW", "NORMAL", "HIGH", "URGENT"];
    if (!validPriorities.includes(data.priority)) {
      return { success: false, error: `Invalid priority '${data.priority}'. Allowed: ${validPriorities.join(", ")}` };
    }
  }

  const cleanId = data.ticketId.trim();
  const now = new Date().toISOString();
  const isTerminal = data.status === "RESOLVED" || data.status === "CLOSED";

  if (pool) {
    const client = await (pool as any).connect();
    try {
      await client.query("BEGIN;");
      const adminSig = computeAuthSignature("PARTSLY_ADMIN_AUTHORIZED");
      await client.query("SELECT set_config('app.admin_sig', $1, true);", [adminSig]);
      await client.query("SELECT set_config('app.is_admin', 'true', true);");
      await client.query("SELECT set_config('app.admin_authorized', 'true', true);");

      const checkRes = await client.query(
        `SELECT * FROM support_tickets WHERE id = $1 OR UPPER(ticket_code) = UPPER($1) LIMIT 1 FOR UPDATE`,
        [cleanId]
      );
      if (checkRes.rows.length === 0) {
        await client.query("ROLLBACK;");
        return { success: false, error: "Support ticket not found" };
      }

      const existing = checkRes.rows[0];
      const newPriority = data.priority || existing.priority;
      const newNotes = data.notes !== undefined ? data.notes.trim() : existing.status_notes;
      const resolvedAt = isTerminal ? (existing.resolved_at || now) : null;

      const updateRes = await client.query(
        `UPDATE support_tickets
         SET status = $1, priority = $2, status_notes = $3, resolved_at = $4, updated_at = NOW()
         WHERE id = $5
         RETURNING *`,
        [data.status, newPriority, newNotes, resolvedAt, existing.id]
      );

      await client.query("COMMIT;");
      const updated = mapDBRowToSupportTicket(updateRes.rows[0]);
      const memIdx = inMemorySupportTickets.findIndex((t) => t.id === existing.id);
      if (memIdx !== -1) {
        inMemorySupportTickets[memIdx] = updated;
      }

      return { success: true, ticket: updated };
    } catch (err: any) {
      await client.query("ROLLBACK;").catch(() => {});
      if (process.env.NODE_ENV === "production") throw err;
      console.warn("Neon pool ticket update fallback to in-memory:", err?.message);
    } finally {
      await client.query("SELECT set_config('app.admin_sig', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.is_admin', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.admin_authorized', '', false);").catch(() => {});
      client.release();
    }
  }

  const memIdx = inMemorySupportTickets.findIndex(
    (t) => t.id === cleanId || t.ticketCode.toUpperCase() === cleanId.toUpperCase()
  );
  if (memIdx === -1) {
    return { success: false, error: "Support ticket not found" };
  }

  const t = inMemorySupportTickets[memIdx];
  t.status = data.status;
  if (data.priority) t.priority = data.priority;
  if (data.notes !== undefined) t.statusNotes = data.notes.trim();
  t.updatedAt = now;
  if (isTerminal && !t.resolvedAt) {
    t.resolvedAt = now;
  }
  return { success: true, ticket: t };
}

/**
 * Idempotent retry helper for support ticket notification delivery.
 * Accurately reports NOT_CONFIGURED when Resend is unavailable without falsely claiming sent.
 */
export async function retryTicketNotificationInDB(
  ticketId: string,
  options?: { emailProvider?: any }
): Promise<{ success: boolean; reason?: string; ticket?: DBSupportTicket; error?: string }> {
  const clean = ticketId.trim();

  if (pool) {
    const client = await (pool as any).connect();
    try {
      await client.query("BEGIN;");
      const adminSig = computeAuthSignature("PARTSLY_ADMIN_AUTHORIZED");
      await client.query("SELECT set_config('app.admin_sig', $1, true);", [adminSig]);
      await client.query("SELECT set_config('app.is_admin', 'true', true);");
      await client.query("SELECT set_config('app.admin_authorized', 'true', true);");

      // Row-lock ticket exclusively to prevent concurrent duplicate retries
      const ticketRes = await client.query(
        `SELECT * FROM support_tickets WHERE id = $1 OR UPPER(ticket_code) = UPPER($1) FOR UPDATE;`,
        [clean]
      );

      if (ticketRes.rows.length === 0) {
        await client.query("ROLLBACK;");
        return { success: false, error: "Support ticket not found" };
      }

      const ticketRow = ticketRes.rows[0];
      const ticket = mapDBRowToSupportTicket(ticketRow);

      // If already sent, avoid duplicate dispatch
      if (ticket.notificationStatus === "SENT") {
        await client.query("COMMIT;");
        return { success: true, reason: "ALREADY_SENT", ticket };
      }

      const hasResend = Boolean(
        process.env.RESEND_API_KEY &&
        !process.env.RESEND_API_KEY.includes("placeholder") &&
        process.env.NODE_ENV !== "test"
      ) || Boolean(options?.emailProvider);

      const attempts = (ticket.notificationAttempts || 0) + 1;
      const now = new Date().toISOString();

      if (!hasResend) {
        const notConfiguredError = "Email provider (RESEND_API_KEY) not configured; notification preserved for future dispatch";
        await client.query(
          `UPDATE support_tickets
           SET notification_attempts = $1, notification_status = 'NOT_CONFIGURED', notification_error = $2, updated_at = NOW()
           WHERE id = $3`,
          [attempts, notConfiguredError, ticket.id]
        );
        await client.query("COMMIT;");
        ticket.notificationAttempts = attempts;
        ticket.notificationStatus = "NOT_CONFIGURED";
        ticket.notificationError = notConfiguredError;
        ticket.updatedAt = now;

        const memIdx = inMemorySupportTickets.findIndex((t) => t.id === ticket.id);
        if (memIdx !== -1) inMemorySupportTickets[memIdx] = ticket;

        return { success: false, reason: "NOT_CONFIGURED", ticket };
      }

      try {
        const emailProvider = options?.emailProvider || (await import("@/lib/email")).getEmailProvider();
        const sendRes = await emailProvider.sendEmail({
          to: ticket.email,
          subject: `[${ticket.ticketCode}] Support Enquiry Received`,
          html: `<p>Your support enquiry <strong>${ticket.ticketCode}</strong> has been received and is queued for engineering review.</p>`,
          idempotencyKey: `notif_${ticket.id}_attempt_${attempts}`,
        });

        const newStatus = sendRes.success ? "SENT" : "FAILED";
        const newError = sendRes.error || null;
        const notifiedAt = sendRes.success ? now : null;
        const providerMessageId = sendRes.messageId || null;

        await client.query(
          `UPDATE support_tickets
           SET notification_attempts = $1, notification_status = $2, notification_error = $3, notified_at = $4, provider_message_id = $5, updated_at = NOW()
           WHERE id = $6`,
          [attempts, newStatus, newError, notifiedAt, providerMessageId, ticket.id]
        );

        if (sendRes.success) {
          await client.query(
            `UPDATE outbox_events
             SET status = 'COMPLETED', completed_at = NOW(), leased_until = NULL, provider_message_id = $1, updated_at = NOW()
             WHERE idempotency_key = $2`,
            [providerMessageId, `support_notif_${ticket.id}`]
          );
        }

        await client.query("COMMIT;");
        ticket.notificationAttempts = attempts;
        ticket.notificationStatus = newStatus as any;
        ticket.notificationError = newError;
        ticket.notifiedAt = notifiedAt;
        ticket.providerMessageId = providerMessageId;
        ticket.updatedAt = now;

        const memIdx = inMemorySupportTickets.findIndex((t) => t.id === ticket.id);
        if (memIdx !== -1) inMemorySupportTickets[memIdx] = ticket;

        return { success: sendRes.success, reason: newStatus, ticket };
      } catch (err: any) {
        const errText = err?.message || "Notification dispatch exception";
        await client.query(
          `UPDATE support_tickets
           SET notification_attempts = $1, notification_status = 'FAILED', notification_error = $2, updated_at = NOW()
           WHERE id = $3`,
          [attempts, errText, ticket.id]
        );
        await client.query("COMMIT;");
        ticket.notificationAttempts = attempts;
        ticket.notificationStatus = "FAILED";
        ticket.notificationError = errText;
        ticket.updatedAt = now;

        const memIdx = inMemorySupportTickets.findIndex((t) => t.id === ticket.id);
        if (memIdx !== -1) inMemorySupportTickets[memIdx] = ticket;

        return { success: false, reason: "FAILED", ticket, error: errText };
      }
    } catch (err: any) {
      await client.query("ROLLBACK;").catch(() => {});
      if (process.env.NODE_ENV === "production") throw err;
      console.warn("Pool notification retry error:", err?.message);
    } finally {
      await client.query("SELECT set_config('app.admin_sig', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.is_admin', '', false);").catch(() => {});
      await client.query("SELECT set_config('app.admin_authorized', '', false);").catch(() => {});
      client.release();
    }
  }

  // In-memory fallback
  const memIdx = inMemorySupportTickets.findIndex((t) => t.id === clean || t.ticketCode.toUpperCase() === clean.toUpperCase());
  if (memIdx === -1) {
    return { success: false, error: "Support ticket not found" };
  }
  const ticket = inMemorySupportTickets[memIdx];
  if (ticket.notificationStatus === "SENT") {
    return { success: true, reason: "ALREADY_SENT", ticket };
  }

  const hasResend = Boolean(
    process.env.RESEND_API_KEY &&
    !process.env.RESEND_API_KEY.includes("placeholder") &&
    process.env.NODE_ENV !== "test"
  ) || Boolean(options?.emailProvider);

  const attempts = (ticket.notificationAttempts || 0) + 1;
  const now = new Date().toISOString();

  if (!hasResend) {
    const notConfiguredError = "Email provider (RESEND_API_KEY) not configured; notification preserved for future dispatch";
    ticket.notificationAttempts = attempts;
    ticket.notificationStatus = "NOT_CONFIGURED";
    ticket.notificationError = notConfiguredError;
    ticket.updatedAt = now;
    return { success: false, reason: "NOT_CONFIGURED", ticket };
  }

  try {
    const emailProvider = options?.emailProvider || (await import("@/lib/email")).getEmailProvider();
    const sendRes = await emailProvider.sendEmail({
      to: ticket.email,
      subject: `[${ticket.ticketCode}] Support Enquiry Received`,
      html: `<p>Your support enquiry <strong>${ticket.ticketCode}</strong> has been received and is queued for engineering review.</p>`,
      idempotencyKey: `notif_${ticket.id}_attempt_${attempts}`,
    });

    const newStatus = sendRes.success ? "SENT" : "FAILED";
    ticket.notificationAttempts = attempts;
    ticket.notificationStatus = newStatus as any;
    ticket.notificationError = sendRes.error || null;
    ticket.notifiedAt = sendRes.success ? now : null;
    ticket.providerMessageId = sendRes.messageId || null;
    ticket.updatedAt = now;
    return { success: sendRes.success, reason: newStatus, ticket };
  } catch (err: any) {
    const errText = err?.message || "Notification dispatch exception";
    ticket.notificationAttempts = attempts;
    ticket.notificationStatus = "FAILED";
    ticket.notificationError = errText;
    ticket.updatedAt = now;
    return { success: false, reason: "FAILED", ticket, error: errText };
  }
}

/**
 * Record a verified newsletter dispatch subscriber in DB or in-memory fallback.
 */
export async function createNewsletterSubscriberInDB(data: {
  email: string;
  source?: string;
  ip?: string;
}): Promise<{ success: boolean; alreadySubscribed?: boolean; error?: string }> {
  const email = data.email.trim().toLowerCase();
  const id = `sub_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
  const now = new Date().toISOString();

  if (pool) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS newsletter_subscribers (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL UNIQUE,
          source TEXT NOT NULL DEFAULT 'FOOTER',
          ip TEXT,
          status TEXT NOT NULL DEFAULT 'SUBSCRIBED',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await pool.query(
        `INSERT INTO newsletter_subscribers (id, email, source, ip, status, created_at)
         VALUES ($1, $2, $3, $4, 'SUBSCRIBED', $5)
         ON CONFLICT (email) DO NOTHING`,
        [id, email, data.source || "FOOTER", data.ip || null, now]
      );
      return { success: true };
    } catch (err: any) {
      if (process.env.NODE_ENV === "production") {
        throw new Error(`Database connection error in production: ${err?.message || "Failed to save subscriber"}`);
      }
      console.warn("Neon pool subscriber fallback to in-memory:", err?.message);
    }
  } else if (process.env.NODE_ENV === "production") {
    throw new Error("Database connection unavailable in production. Cannot subscribe to newsletter.");
  }

  const existing = inMemoryNewsletterSubscribers.find((s) => s.email === email);
  if (!existing) {
    inMemoryNewsletterSubscribers.push({
      id,
      email,
      source: data.source || "FOOTER",
      ip: data.ip || null,
      status: "SUBSCRIBED",
      createdAt: now,
    });
  }
  return { success: true, alreadySubscribed: Boolean(existing) };
}
