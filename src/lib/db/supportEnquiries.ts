import crypto from "crypto";
import { getD1, d1All, d1First, d1Run } from "./d1";

export interface DBSupportEnquiry {
  id: string;
  ticket_id: string;
  name: string;
  email: string;
  phone: string | null;
  order_id: string | null;
  category: string;
  subject: string | null;
  message: string;
  status: string;
  admin_notes: string | null;
  created_at: string;
}

const inMemoryEnquiries: DBSupportEnquiry[] = [];
let schemaEnsured = false;

export async function ensureSupportEnquiriesSchema(): Promise<void> {
  if (schemaEnsured) return;
  const db = await getD1();
  if (!db) return;
  try {
    await d1Run(`
      CREATE TABLE IF NOT EXISTS support_enquiries (
        id TEXT PRIMARY KEY,
        ticket_id TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        order_id TEXT,
        category TEXT NOT NULL,
        subject TEXT,
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'OPEN',
        admin_notes TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    schemaEnsured = true;
  } catch {
    // Allow fallback if DB is unavailable
  }
}

export async function createSupportEnquiryInDB(input: {
  name: string;
  email: string;
  phone?: string | null;
  order_id?: string | null;
  category: string;
  subject?: string | null;
  message: string;
}): Promise<DBSupportEnquiry> {
  await ensureSupportEnquiriesSchema();
  const id = `ENQ-${crypto.randomUUID()}`;
  const ticketNum = Math.floor(100000 + Math.random() * 900000);
  const ticket_id = `SUP-${ticketNum}`;
  const created_at = new Date().toISOString();

  const record: DBSupportEnquiry = {
    id,
    ticket_id,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || null,
    order_id: input.order_id?.trim() || null,
    category: input.category.trim(),
    subject: input.subject?.trim() || input.category.trim(),
    message: input.message.trim(),
    status: "OPEN",
    admin_notes: null,
    created_at,
  };

  const db = await getD1();
  if (db) {
    await d1Run(
      `INSERT INTO support_enquiries
       (id, ticket_id, name, email, phone, order_id, category, subject, message, status, admin_notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        record.id,
        record.ticket_id,
        record.name,
        record.email,
        record.phone,
        record.order_id,
        record.category,
        record.subject,
        record.message,
        record.status,
        record.admin_notes,
        record.created_at,
      ]
    );
  }
  inMemoryEnquiries.unshift(record);
  return record;
}

export async function getSupportEnquiriesFromDB(): Promise<DBSupportEnquiry[]> {
  await ensureSupportEnquiriesSchema();
  const db = await getD1();
  if (db) {
    const rows = await d1All<DBSupportEnquiry>(
      `SELECT id, ticket_id, name, email, phone, order_id, category, subject, message, status, admin_notes, created_at
       FROM support_enquiries
       ORDER BY created_at DESC
       LIMIT 200`
    );
    return rows || [];
  }
  return [...inMemoryEnquiries];
}

export async function updateSupportEnquiryInDB(
  id: string,
  updates: { status?: string; admin_notes?: string | null }
): Promise<DBSupportEnquiry | null> {
  await ensureSupportEnquiriesSchema();
  const db = await getD1();

  if (db) {
    const existing = await d1First<DBSupportEnquiry>(
      `SELECT id, ticket_id, name, email, phone, order_id, category, subject, message, status, admin_notes, created_at
       FROM support_enquiries WHERE id = ? OR ticket_id = ? LIMIT 1`,
      [id, id]
    );
    if (!existing) return null;

    const nextStatus = updates.status ?? existing.status;
    const nextNotes =
      updates.admin_notes !== undefined ? updates.admin_notes : existing.admin_notes;

    await d1Run(
      `UPDATE support_enquiries SET status = ?, admin_notes = ? WHERE id = ?`,
      [nextStatus, nextNotes, existing.id]
    );

    return {
      ...existing,
      status: nextStatus,
      admin_notes: nextNotes,
    };
  }

  const mem = inMemoryEnquiries.find((e) => e.id === id || e.ticket_id === id);
  if (!mem) return null;
  if (updates.status !== undefined) mem.status = updates.status;
  if (updates.admin_notes !== undefined) mem.admin_notes = updates.admin_notes;
  return { ...mem };
}

