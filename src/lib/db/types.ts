import type { ComponentItem } from "@/lib/catalogTypes";

export interface DBUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "admin" | "customer";
  passwordHash: string;
  avatar?: string;
  isVerified?: boolean;
  gstin?: string | null;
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
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
    sku?: string;
    hsnCode?: string;
    quoteId?: string;
  }>;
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

export interface DBProductReview {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  authorAvatar?: string | null;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublicProductReview {
  id: string;
  productId: string;
  authorName: string;
  authorAvatar?: string | null;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  isOwner: boolean;
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductReviewSummary {
  averageRating: number;
  totalReviews: number;
  verifiedCount: number;
  distribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export type ReviewSortOption = "newest" | "oldest" | "highest" | "lowest";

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

export interface InMemoryToken {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt?: Date | null;
  createdAt: Date;
}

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
  status: "CREATED" | "AUTHORIZED" | "CAPTURED" | "PAID" | "FAILED" | "EXPIRED";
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
  processedAt?: string | null;
  createdAt: string;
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
  reconciliationStatus: "PENDING" | "RECONCILED" | "REFUNDED" | "RESOLVED";
  createdAt: string;
  updatedAt: string;
}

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
  orderId: string | null;
  gatewayPaymentId: string;
  gatewayRefundId?: string | null;
  idempotencyKey?: string | null;
  amountPaise: number;
  currency: string;
  reason?: string | null;
  status: "PENDING" | "PROCESSED" | "FAILED";
  errorDescription?: string | null;
  createdAt: string;
  updatedAt: string;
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

export interface CatalogQueryOptions {
  category?: string;
  query?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  stockFilter?: "ALL" | "OUT" | "LOW" | "IN";
  minRating?: number;
  sort?: "price_asc" | "price_desc" | "rating" | "newest" | "popular";
  page?: number;
  limit?: number;
}

export interface PaginatedCatalogResult {
  products: ComponentItem[];
  totalCount: number;
  page: number;
  limit: number;
  totalPages: number;
  brandCounts?: Record<string, number>;
  totalCatalogCount?: number;
}

export const VALID_ORDER_STATUSES: ReadonlySet<DBOrder["status"]> = new Set<DBOrder["status"]>([
  "PENDING_PAYMENT",
  "DELIVERY_PAID_WAITING",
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

export function parseJsonSafe<T>(raw: unknown, fallback: T): T {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }
  if (typeof raw === "object") return raw as T;
  return fallback;
}

export function normalizePhoneIdentifier(identifier: string): string {
  const digits = String(identifier || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function mapDBRowToComponentItem(row: any): ComponentItem {
  const techSpecs = parseJsonSafe<Record<string, string>>(row.tech_specs ?? row.techSpecs, {});
  const whatsIncluded = parseJsonSafe<string[]>(row.whats_included ?? row.whatsIncluded, []);
  const compatibleWith = parseJsonSafe<string[]>(row.compatible_with ?? row.compatibleWith, []);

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
    techSpecs,
    whatsIncluded,
    compatibleWith,
    description: String(row.description || ""),
  };
}

export function mapDBRowToOrder(raw: unknown): DBOrder {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error("Invalid database order row: expected an object");
  }

  const r = raw as Record<string, unknown>;
  const id =
    r.id !== undefined && r.id !== null
      ? String(r.id).trim()
      : r.order_id !== undefined && r.order_id !== null
      ? String(r.order_id).trim()
      : "";
  if (!id) throw new Error("Missing or invalid 'id' in database order row");

  const rawUserId = r.user_id !== undefined ? r.user_id : r.userId;
  const userId =
    rawUserId !== undefined && rawUserId !== null ? String(rawUserId).trim() || null : null;

  const rawCustomerName =
    r.customer_name !== undefined && r.customer_name !== null ? r.customer_name : r.customerName;
  const customerName =
    rawCustomerName !== undefined && rawCustomerName !== null ? String(rawCustomerName).trim() : "";
  if (!customerName) throw new Error(`Missing or invalid 'customerName' in database order row [${id}]`);

  const email = r.email !== undefined && r.email !== null ? String(r.email).trim() : "";
  if (!email) throw new Error(`Missing or invalid 'email' in database order row [${id}]`);

  const phone = r.phone !== undefined && r.phone !== null ? String(r.phone).trim() || null : null;
  if (r.address === undefined || r.address === null) {
    throw new Error(`Missing required 'address' in database order row [${id}]`);
  }
  const address = String(r.address);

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

  const rawDiscount = r.discount_amount !== undefined ? r.discount_amount : r.discountAmount;
  let discountAmount = 0;
  if (rawDiscount !== null && rawDiscount !== undefined && rawDiscount !== "") {
    const num = Number(rawDiscount);
    if (!Number.isFinite(num)) {
      throw new Error(`Malformed numeric value for 'discountAmount' in order [${id}]: ${String(rawDiscount)}`);
    }
    discountAmount = num;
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

  const status = String(r.status ?? "").trim() as DBOrder["status"];
  if (!VALID_ORDER_STATUSES.has(status)) {
    throw new Error(`Invalid or unknown order status '${String(r.status)}' in order [${id}]`);
  }

  const parseDate = (fieldName: string, val: unknown): string => {
    if (!val) throw new Error(`Missing required timestamp '${fieldName}' in order [${id}]`);
    const d = val instanceof Date ? val : new Date(String(val));
    if (isNaN(d.getTime())) {
      throw new Error(`Malformed timestamp for '${fieldName}' in order [${id}]: ${String(val)}`);
    }
    return d.toISOString();
  };

  const createdAt = parseDate("createdAt", r.created_at !== undefined ? r.created_at : r.createdAt);
  const rawUpdatedAt = r.updated_at !== undefined ? r.updated_at : r.updatedAt;
  const updatedAt = rawUpdatedAt ? parseDate("updatedAt", rawUpdatedAt) : undefined;

  const parseNullableString = (sn: unknown, cc: unknown): string | null => {
    const val = sn !== undefined ? sn : cc;
    if (val === null || val === undefined) return null;
    return String(val).trim() || null;
  };
  const parseOptionalString = (sn: unknown, cc: unknown): string | undefined => {
    const val = sn !== undefined ? sn : cc;
    if (val === null || val === undefined) return undefined;
    return String(val).trim() || undefined;
  };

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
    couponCode: parseNullableString(r.coupon_code, r.couponCode),
    gstAmount,
    shippingFee,
    grandTotal,
    grandTotalPaise,
    paymentMethod: parseOptionalString(r.payment_method, r.paymentMethod),
    paymentId: parseOptionalString(r.payment_id, r.paymentId),
    gatewayOrderId: parseNullableString(r.gateway_order_id, r.gatewayOrderId),
    gatewayPaymentId: parseNullableString(r.gateway_payment_id, r.gatewayPaymentId),
    idempotencyKey: parseNullableString(r.idempotency_key, r.idempotencyKey),
    utrNumber: parseOptionalString(r.utr_number, r.utrNumber),
    deliveryPaidAt: parseNullableString(r.delivery_paid_at, r.deliveryPaidAt),
    productPaymentUnlockAt: parseNullableString(r.product_payment_unlock_at, r.productPaymentUnlockAt),
    status,
    paymentStatus: (parseOptionalString(r.payment_status, r.paymentStatus) ||
      (status === "PAID" ? "CAPTURED" : status === "PAYMENT_FAILED" ? "FAILED" : "PENDING")) as DBOrder["paymentStatus"],
    fulfillmentStatus: (parseOptionalString(r.fulfillment_status, r.fulfillmentStatus) ||
      (status === "CANCELLED"
        ? "CANCELLED"
        : status === "DELIVERED"
        ? "DELIVERED"
        : status === "DISPATCHED"
        ? "SHIPPED"
        : "UNFULFILLED")) as DBOrder["fulfillmentStatus"],
    refundStatus: (parseOptionalString(r.refund_status, r.refundStatus) || "NONE") as DBOrder["refundStatus"],
    inventoryStatus: (parseOptionalString(r.inventory_status, r.inventoryStatus) ||
      (status === "CANCELLED" ? "RESTOCKED" : status === "PAYMENT_FAILED" ? "RELEASED" : "COMMITTED")) as DBOrder["inventoryStatus"],
    trackingNumber: parseOptionalString(r.tracking_number, r.trackingNumber),
    courierPartner: parseOptionalString(r.courier_partner, r.courierPartner),
    cancellationReason: parseOptionalString(r.cancellation_reason, r.cancellationReason),
    createdAt,
    updatedAt,
  };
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
    if (t === "key" && i > 0 && ["api", "private", "secret", "access", "auth", "license"].includes(tokens[i - 1])) {
      return true;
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
