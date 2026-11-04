import { neon } from "@neondatabase/serverless";
import { COMPONENTS_CATALOG, ComponentItem } from "@/data/componentsCatalog";
import { SOLE_ADMIN_EMAIL, SOLE_ADMIN_PHONE, isSoleAdminIdentifier } from "@/lib/security";

// Database Connection String from Environment
const DATABASE_URL = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || "";

export const sql = DATABASE_URL ? neon(DATABASE_URL) : null;

export interface DBUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "admin" | "customer";
  passwordHash: string;
  createdAt: string;
}

export interface DBOrder {
  id: string;
  customerName: string;
  email: string;
  address: string;
  items: Array<{ id: string; name: string; price: number; quantity: number }>;
  subtotal: number;
  gstAmount: number;
  shippingFee: number;
  grandTotal: number;
  paymentMethod?: string;
  paymentId?: string;
  utrNumber?: string;
  status: "PAYMENT_PENDING" | "UTR_PENDING" | "VERIFIED" | "PROCESSING" | "DISPATCHED" | "DELIVERED" | "REJECTED" | "CANCELLED";
  trackingNumber?: string;
  courierPartner?: string;
  cancellationReason?: string;
  createdAt: string;
}

export interface DBRFQ {
  id: string;
  bomItems: Array<{ partNumber: string; description: string; quantity: number; targetPrice: number }>;
  totalTargetPrice: number;
  contactEmail: string;
  status: "SUBMITTED" | "IN_REVIEW" | "QUOTED";
  createdAt: string;
}

// Default Admin Password Pre-hashed with current salt (password: "admin123")
const ADMIN_INIT_HASH = "171f7f268f65c78ec35c67c19b2f73f7f3142ee17ef586c6a6f4c494f8c02b84";

// In-Memory Ledger for Active Session Data
export const inMemoryUsers: DBUser[] = [
  {
    id: "USR-0001",
    name: "Partsly Administrator",
    email: SOLE_ADMIN_EMAIL,
    phone: SOLE_ADMIN_PHONE,
    role: "admin",
    passwordHash: ADMIN_INIT_HASH,
    createdAt: new Date().toISOString(),
  },
  {
    id: "USR-0002",
    name: "Sample Customer",
    email: "customer@techbox.com",
    phone: "9876543210",
    role: "customer",
    passwordHash: ADMIN_INIT_HASH,
    createdAt: new Date().toISOString(),
  }
];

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

    // Seed default coupon
    await sql`
      INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, is_active)
      VALUES ('PARTSLY10', 'PERCENTAGE', 10.00, 499.00, true)
      ON CONFLICT (code) DO NOTHING;
    `;
  } catch (err) {
    console.warn("Database schema initialization note:", err);
  }
}

/**
 * Find User By Email or Mobile Phone Number
 */
export async function getUserByEmailFromDB(identifier: string): Promise<DBUser | null> {
  const target = identifier.trim().toLowerCase();
  const digitsOnly = target.replace(/\D/g, "");

  if (sql) {
    try {
      await ensureDatabaseSchema();
      const rows = await sql`
        SELECT * FROM users 
        WHERE LOWER(email) = ${target} 
           OR phone = ${target} 
           OR (${digitsOnly.length >= 10} AND phone = ${digitsOnly})
        LIMIT 1
      `;
      if (rows && rows.length > 0) {
        const u = rows[0];
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          role: u.role,
          passwordHash: u.password_hash || u.passwordHash,
          createdAt: u.created_at || u.createdAt,
        };
      }
    } catch (err) {
      console.warn("Neon DB User query fallback:", err);
    }
  }

  // In-memory lookup: match email OR phone number
  const found = inMemoryUsers.find((u) => {
    const emailMatch = u.email.toLowerCase() === target;
    const phoneMatch = Boolean(
      u.phone && (
        u.phone === target ||
        (digitsOnly.length >= 10 && u.phone.replace(/\D/g, "").endsWith(digitsOnly.slice(-10)))
      )
    );
    return emailMatch || phoneMatch;
  });

  return found || null;
}

/**
 * Register User in DB
 */
export async function createUserInDB(user: Omit<DBUser, "id" | "createdAt">): Promise<DBUser> {
  const newUser: DBUser = {
    ...user,
    id: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toISOString(),
  };

  if (sql) {
    try {
      await ensureDatabaseSchema();
      await sql`
        INSERT INTO users (id, name, email, phone, role, password_hash, created_at)
        VALUES (${newUser.id}, ${newUser.name}, ${newUser.email}, ${newUser.phone || null}, ${newUser.role}, ${newUser.passwordHash}, ${newUser.createdAt})
        ON CONFLICT (email) DO UPDATE SET 
          password_hash = ${newUser.passwordHash},
          role = ${newUser.role}
      `;
    } catch (err) {
      console.warn("Neon DB User insert fallback:", err);
    }
  }

  inMemoryUsers.unshift(newUser);
  return newUser;
}

/**
 * Query products from DB or fallback catalog
 */
export async function getProductsFromDB(category?: string, query?: string): Promise<ComponentItem[]> {
  if (sql) {
    try {
      const rows = await sql`SELECT * FROM products ORDER BY rating DESC`;
      if (rows && rows.length > 0) {
        return rows as unknown as ComponentItem[];
      }
    } catch (err) {
      console.warn("Neon DB Query fallback to static catalog:", err);
    }
  }

  let items = COMPONENTS_CATALOG;
  if (category && category !== "All Categories") {
    items = items.filter((p) => p.category === category);
  }
  if (query) {
    const q = query.toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.manufacturer.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
  }
  return items;
}

/**
 * Order creation
 */
export async function createOrderInDB(orderData: Omit<DBOrder, "id" | "status" | "createdAt"> & { status?: DBOrder["status"] }): Promise<DBOrder> {
  const defaultStatus =
    orderData.status ||
    (orderData.paymentMethod === "COD"
      ? "PROCESSING"
      : orderData.paymentId || (orderData.utrNumber && orderData.utrNumber.length >= 10)
      ? "VERIFIED"
      : "UTR_PENDING");

  const newOrder: DBOrder = {
    ...orderData,
    id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
    status: defaultStatus,
    createdAt: new Date().toISOString(),
  };

  if (sql) {
    try {
      await sql`
        INSERT INTO orders (id, customer_name, email, items, grand_total, utr_number, status, created_at)
        VALUES (${newOrder.id}, ${newOrder.customerName}, ${newOrder.email}, ${JSON.stringify(newOrder.items)}, ${newOrder.grandTotal}, ${newOrder.utrNumber}, ${newOrder.status}, ${newOrder.createdAt})
      `;

      // Enterprise Double-Entry Inventory Ledger: Auto-decrement stock for purchased items
      for (const it of newOrder.items) {
        if (!it.id) continue;
        const qty = Math.max(1, Math.floor(it.quantity || 1));
        try {
          await sql`
            UPDATE products 
            SET stock_quantity = GREATEST(0, stock_quantity - ${qty}),
                stock_status = CASE WHEN stock_quantity - ${qty} <= 0 THEN 'Out of Stock' ELSE stock_status END,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ${it.id}
          `;
          await sql`
            INSERT INTO inventory_ledger (id, product_id, change_qty, reference_type, reference_id, notes)
            VALUES (${`LEDGER-${Date.now()}-${Math.floor(Math.random() * 1000)}`}, ${it.id}, ${-qty}, 'ORDER_SALE', ${newOrder.id}, ${`Deducted for Order ${newOrder.id}`})
          `;
        } catch {
          // If custom quote or line item not in products table, skip ledger deduction smoothly
        }
      }
    } catch (err) {
      console.warn("Neon DB Order insert fallback:", err);
    }
  }

  inMemoryOrders.unshift(newOrder);
  return newOrder;
}

/**
 * Fetch orders for admin or user
 */
export async function getOrdersFromDB(userEmail?: string): Promise<DBOrder[]> {
  if (sql) {
    try {
      if (userEmail) {
        const rows = await sql`
          SELECT * FROM orders 
          WHERE LOWER(email) = LOWER(${userEmail})
          ORDER BY created_at DESC
        `;
        if (rows) return rows as unknown as DBOrder[];
      } else {
        const rows = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
        if (rows && rows.length > 0) return rows as unknown as DBOrder[];
      }
    } catch (err) {
      console.warn("Neon DB Orders fetch fallback:", err);
    }
  }

  if (userEmail) {
    const target = userEmail.toLowerCase();
    return inMemoryOrders.filter((o) => o.email.toLowerCase() === target);
  }
  return inMemoryOrders;
}

/**
 * Fetch a single order by ID
 */
export async function getOrderByIdFromDB(orderId: string): Promise<DBOrder | null> {
  if (sql) {
    try {
      const rows = await sql`
        SELECT * FROM orders 
        WHERE id = ${orderId}
        LIMIT 1
      `;
      if (rows && rows.length > 0) return rows[0] as unknown as DBOrder;
    } catch (err) {
      console.warn("Neon DB getOrderById fallback:", err);
    }
  }

  const found = inMemoryOrders.find((o) => o.id === orderId);
  return found || null;
}

/**
 * Cancel an order and record cancellation reason
 */
export async function cancelOrderInDB(orderId: string, reason?: string): Promise<boolean> {
  if (sql) {
    try {
      await sql`
        UPDATE orders 
        SET status = 'CANCELLED',
            cancellation_reason = ${reason || null}
        WHERE id = ${orderId}
      `;

      // Restock inventory in ledger
      const ordRows = await sql`SELECT items FROM orders WHERE id = ${orderId} LIMIT 1`;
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
    order.status = "CANCELLED";
    if (reason) order.cancellationReason = reason;
    return true;
  }
  return false;
}

/**
 * Update Order Status and optional Tracking/Fulfillment (Admin only)
 */
export async function updateOrderStatusInDB(
  orderId: string,
  status: DBOrder["status"],
  fulfillment?: { trackingNumber?: string; courierPartner?: string }
): Promise<boolean> {
  if (sql) {
    try {
      if (fulfillment?.trackingNumber || fulfillment?.courierPartner) {
        await sql`
          UPDATE orders 
          SET status = ${status},
              tracking_number = COALESCE(${fulfillment.trackingNumber || null}, tracking_number),
              courier_partner = COALESCE(${fulfillment.courierPartner || null}, courier_partner)
          WHERE id = ${orderId}
        `;
      } else {
        await sql`UPDATE orders SET status = ${status} WHERE id = ${orderId}`;
      }
    } catch (err) {
      console.warn("Neon DB Order update fallback:", err);
    }
  }

  const order = inMemoryOrders.find((o) => o.id === orderId);
  if (order) {
    order.status = status;
    if (fulfillment?.trackingNumber) order.trackingNumber = fulfillment.trackingNumber;
    if (fulfillment?.courierPartner) order.courierPartner = fulfillment.courierPartner;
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
