import type {
  DBUser,
  DBOrder,
  DBOrderIntent,
  DBWebhookEventRecord,
  DBUnreconciledCapture,
  DBOutboxEvent,
  DBRefund,
  DBSupportTicket,
  DBNewsletterSubscriber,
  DBProductReview,
  DBRFQ,
  UserAddress,
  SecurityLogRow,
  InMemoryToken,
} from "./types";

const ADMIN_INIT_HASH =
  "scrypt$32768$8$1$UGFydHNseUFkbWluU2FsdA==$z1on2RkkZQAK0361Ulh4oxiCmNaB2Jwd0zj0pdmWwdItUQhcKMhG2iorry++x03TaqPKY0x7d7HJMmo3N4N2tw==";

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
  },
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
      { id: "nema17-stepper-motor", name: "NEMA 17 Stepper Motor", price: 649, quantity: 1 },
    ],
    subtotal: 1147,
    gstAmount: 206,
    shippingFee: 0,
    grandTotal: 1353,
    utrNumber: "384792019482",
    status: "DISPATCHED",
    createdAt: new Date().toISOString(),
  },
];

export const inMemoryRFQs: DBRFQ[] = [];
export const inMemorySupportTickets: DBSupportTicket[] = [];
export const inMemoryNewsletterSubscribers: DBNewsletterSubscriber[] = [];
export const inMemoryProductReviews: DBProductReview[] = [];
export const inMemoryWaitlistSubscribers: Array<{ id: string; contact: string; createdAt: string }> = [];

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
  },
];

export const usedQuoteIds = new Set<string>();
export const inMemoryPasswordResetTokens: InMemoryToken[] = [];
export const inMemoryEmailVerificationTokens: InMemoryToken[] = [];
export const inMemoryUserCarts: Record<string, any[]> = {};

export const inMemoryOrderIntents: Record<string, DBOrderIntent> = {};
export const inMemoryWebhookEventsMap = new Map<string, DBWebhookEventRecord>();
export const inMemoryUnreconciledCaptures: DBUnreconciledCapture[] = [];
export const inMemoryOutboxEvents: DBOutboxEvent[] = [];
export const inMemoryRefunds: DBRefund[] = [];
export const inMemoryProductStock = new Map<string, number>();

export class WebhookEventsSet {
  has(key: string): boolean {
    return inMemoryWebhookEventsMap.has(key);
  }
  add(key: string): this {
    if (!inMemoryWebhookEventsMap.has(key)) {
      inMemoryWebhookEventsMap.set(key, {
        eventId: key,
        eventType: "payment.captured",
        status: "PROCESSED",
        createdAt: new Date().toISOString(),
      });
    }
    return this;
  }
  clear(): void {
    inMemoryWebhookEventsMap.clear();
  }
  get size(): number {
    return inMemoryWebhookEventsMap.size;
  }
}

export const inMemoryWebhookEvents = new WebhookEventsSet();

export function upsertInMemoryUnreconciledCapture(capture: DBUnreconciledCapture): DBUnreconciledCapture {
  const idx = inMemoryUnreconciledCaptures.findIndex(
    (c) => c.gatewayPaymentId === capture.gatewayPaymentId
  );
  if (idx !== -1) {
    inMemoryUnreconciledCaptures[idx] = {
      ...inMemoryUnreconciledCaptures[idx],
      ...capture,
      updatedAt: new Date().toISOString(),
    };
    return inMemoryUnreconciledCaptures[idx];
  }
  inMemoryUnreconciledCaptures.unshift(capture);
  return capture;
}

export function getInMemoryProductStock(productId: string): number {
  if (inMemoryProductStock.has(productId)) {
    return inMemoryProductStock.get(productId)!;
  }
  return 100;
}

export function setInMemoryProductStock(productId: string, stock: number): void {
  inMemoryProductStock.set(productId, Math.max(0, stock));
}
