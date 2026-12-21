import crypto from "crypto";
import { d1All, d1First, d1Run, getD1, type D1BindValue } from "./d1";
import {
  inMemoryNewsletterSubscribers,
  inMemoryOutboxEvents,
  inMemoryRFQs,
  inMemorySupportTickets,
  inMemoryWaitlistSubscribers,
} from "./state";
import {
  parseJsonSafe,
  type DBOutboxEvent,
  type DBRFQ,
  type DBSupportTicket,
  type GetSupportTicketsFilter,
  type GetSupportTicketsResult,
} from "./types";

export async function submitBOMRFQToDB(
  rfqData: Omit<DBRFQ, "id" | "status" | "createdAt">
): Promise<DBRFQ> {
  const newRFQ: DBRFQ = {
    ...rfqData,
    id: `RFQ-${Math.floor(1000 + Math.random() * 9000)}`,
    status: "SUBMITTED",
    createdAt: new Date().toISOString(),
  };

  const db = await getD1();
  if (db) {
    await d1Run(
      `INSERT INTO rfqs (id, bom_items, total_target_price, contact_email, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        newRFQ.id,
        JSON.stringify(newRFQ.bomItems),
        newRFQ.totalTargetPrice,
        newRFQ.contactEmail,
        newRFQ.status,
        newRFQ.createdAt,
      ]
    );
  }
  inMemoryRFQs.unshift(newRFQ);
  return newRFQ;
}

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

  const db = await getD1();
  if (db) {
    await d1Run(
      `INSERT INTO outbox_events (
        id, event_type, idempotency_key, payload, status, attempt_count, max_attempts, next_retry_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'PENDING', 0, ?, ?, ?, ?)
      ON CONFLICT (idempotency_key) DO UPDATE SET updated_at = excluded.updated_at`,
      [id, params.eventType, params.idempotencyKey, JSON.stringify(params.payload), maxAttempts, now, now, now]
    );
    const r = await d1First<Record<string, unknown>>(
      `SELECT * FROM outbox_events WHERE idempotency_key = ? LIMIT 1`,
      [params.idempotencyKey]
    );
    if (r) {
      return {
        id: String(r.id),
        eventType: String(r.event_type),
        idempotencyKey: String(r.idempotency_key),
        payload: parseJsonSafe<Record<string, any>>(r.payload, {}),
        status: String(r.status) as DBOutboxEvent["status"],
        attemptCount: Number(r.attempt_count || 0),
        maxAttempts: Number(r.max_attempts || 5),
        nextRetryAt: String(r.next_retry_at),
        leasedUntil: r.leased_until ? String(r.leased_until) : null,
        lastError: r.last_error ? String(r.last_error) : null,
        providerMessageId: r.provider_message_id ? String(r.provider_message_id) : null,
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
        completedAt: r.completed_at ? String(r.completed_at) : null,
      };
    }
  }

  const existingIdx = inMemoryOutboxEvents.findIndex((e) => e.idempotencyKey === params.idempotencyKey);
  if (existingIdx !== -1) return inMemoryOutboxEvents[existingIdx];
  inMemoryOutboxEvents.push(event);
  return event;
}

export async function claimOutboxEventsInDB(
  limit: number = 10,
  leaseDurationSeconds: number = 120,
  eventType?: string
): Promise<DBOutboxEvent[]> {
  const nowIso = new Date().toISOString();
  const leaseUntil = new Date(Date.now() + leaseDurationSeconds * 1000).toISOString();

  const db = await getD1();
  if (db) {
    const typeFilter = eventType ? "AND event_type = ?" : "";
    const params: D1BindValue[] = eventType ? [nowIso, nowIso, eventType, limit] : [nowIso, nowIso, limit];
    const rows = await d1All<Record<string, unknown>>(
      `SELECT * FROM outbox_events
       WHERE ((status = 'PENDING' AND next_retry_at <= ?) OR (status = 'PROCESSING' AND leased_until < ?))
         ${typeFilter}
       ORDER BY created_at ASC
       LIMIT ?`,
      params
    );

    const claimed: DBOutboxEvent[] = [];
    for (const r of rows) {
      const upd = await d1Run(
        `UPDATE outbox_events
         SET status = 'PROCESSING', attempt_count = attempt_count + 1, leased_until = ?, updated_at = ?
         WHERE id = ? AND ((status = 'PENDING' AND next_retry_at <= ?) OR (status = 'PROCESSING' AND leased_until < ?))`,
        [leaseUntil, nowIso, String(r.id), nowIso, nowIso]
      );
      if (upd.changes > 0) {
        claimed.push({
          id: String(r.id),
          eventType: String(r.event_type),
          idempotencyKey: String(r.idempotency_key),
          payload: parseJsonSafe<Record<string, any>>(r.payload, {}),
          status: "PROCESSING",
          attemptCount: Number(r.attempt_count || 0) + 1,
          maxAttempts: Number(r.max_attempts || 5),
          nextRetryAt: String(r.next_retry_at),
          leasedUntil: leaseUntil,
          lastError: r.last_error ? String(r.last_error) : null,
          providerMessageId: r.provider_message_id ? String(r.provider_message_id) : null,
          createdAt: String(r.created_at),
          updatedAt: nowIso,
        });
      }
    }
    return claimed;
  }

  const claimed: DBOutboxEvent[] = [];
  for (const e of inMemoryOutboxEvents) {
    if (claimed.length >= limit) break;
    if (eventType && e.eventType !== eventType) continue;
    const duePending = e.status === "PENDING" && e.nextRetryAt <= nowIso;
    const expiredLease = e.status === "PROCESSING" && e.leasedUntil && e.leasedUntil < nowIso;
    if (duePending || expiredLease) {
      e.status = "PROCESSING";
      e.attemptCount += 1;
      e.leasedUntil = leaseUntil;
      e.updatedAt = nowIso;
      claimed.push(e);
    }
  }
  return claimed;
}

export async function completeOutboxEventInDB(
  id: string,
  providerMessageId?: string | null
): Promise<boolean> {
  const now = new Date().toISOString();
  const db = await getD1();
  if (db) {
    const res = await d1Run(
      `UPDATE outbox_events
       SET status = 'COMPLETED', completed_at = ?, leased_until = NULL, last_error = NULL,
           provider_message_id = COALESCE(?, provider_message_id), updated_at = ?
       WHERE id = ?`,
      [now, providerMessageId || null, now, id]
    );
    if (res.changes > 0) return true;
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

export async function failOutboxEventInDB(
  id: string,
  errorMessage: string,
  customDelaySeconds?: number
): Promise<boolean> {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const db = await getD1();
  if (db) {
    const row = await d1First<{ attempt_count: number; max_attempts: number }>(
      `SELECT attempt_count, max_attempts FROM outbox_events WHERE id = ? LIMIT 1`,
      [id]
    );
    if (row) {
      const attempt = Number(row.attempt_count);
      const maxAttempts = Number(row.max_attempts);
      if (attempt >= maxAttempts) {
        await d1Run(
          `UPDATE outbox_events SET status = 'DEAD_LETTER', last_error = ?, leased_until = NULL, updated_at = ? WHERE id = ?`,
          [errorMessage, nowIso, id]
        );
      } else {
        const delaySec = customDelaySeconds ?? Math.min(3600, Math.pow(2, attempt) * 15);
        const nextRetry = new Date(nowMs + delaySec * 1000).toISOString();
        await d1Run(
          `UPDATE outbox_events SET status = 'PENDING', next_retry_at = ?, last_error = ?, leased_until = NULL, updated_at = ? WHERE id = ?`,
          [nextRetry, errorMessage, nowIso, id]
        );
      }
      return true;
    }
  }

  const memEvent = inMemoryOutboxEvents.find((e) => e.id === id);
  if (memEvent) {
    if (memEvent.attemptCount >= memEvent.maxAttempts) {
      memEvent.status = "DEAD_LETTER";
    } else {
      const delaySec = customDelaySeconds ?? Math.min(3600, Math.pow(2, memEvent.attemptCount) * 15);
      memEvent.status = "PENDING";
      memEvent.nextRetryAt = new Date(nowMs + delaySec * 1000).toISOString();
    }
    memEvent.leasedUntil = null;
    memEvent.lastError = errorMessage;
    memEvent.updatedAt = nowIso;
    return true;
  }
  return false;
}

function mapSupportTicketRow(r: any): DBSupportTicket {
  return {
    id: String(r.id),
    ticketCode: String(r.ticket_code || r.ticketCode),
    orderId: r.order_id || r.orderId || null,
    name: r.name || null,
    email: String(r.email),
    phone: r.phone || null,
    category: String(r.category),
    message: String(r.message),
    status: (r.status || "OPEN") as DBSupportTicket["status"],
    priority: (r.priority || "NORMAL") as DBSupportTicket["priority"],
    idempotencyHash: r.idempotency_hash || r.idempotencyHash || null,
    statusNotes: r.status_notes || r.statusNotes || null,
    resolvedAt: r.resolved_at || r.resolvedAt || null,
    notificationStatus: (r.notification_status || r.notificationStatus || "PENDING") as DBSupportTicket["notificationStatus"],
    notificationAttempts: Number(r.notification_attempts ?? r.notificationAttempts ?? 0),
    notificationError: r.notification_error || r.notificationError || null,
    notifiedAt: r.notified_at || r.notifiedAt || null,
    providerMessageId: r.provider_message_id || r.providerMessageId || null,
    createdAt: String(r.created_at || r.createdAt),
    updatedAt: String(r.updated_at || r.updatedAt || r.created_at),
  };
}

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
  const ticketCode = `TKT-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const now = new Date().toISOString();
  const windowStart = new Date(Date.now() - 10 * 60 * 1000).toISOString();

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
    providerMessageId: null,
    createdAt: now,
    updatedAt: now,
  };

  const db = await getD1();
  if (db) {
    const dup = await d1First<Record<string, unknown>>(
      `SELECT * FROM support_tickets WHERE idempotency_hash = ? AND created_at >= ? ORDER BY created_at DESC LIMIT 1`,
      [idempotencyHash, windowStart]
    );
    if (dup) {
      return { success: true, duplicate: true, ticket: mapSupportTicketRow(dup) };
    }

    await d1Run(
      `INSERT INTO support_tickets (
        id, ticket_code, order_id, name, email, phone, category, message, status, priority,
        idempotency_hash, notification_status, notification_attempts, notification_error, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
      [
        ticket.id,
        ticket.ticketCode,
        ticket.orderId || null,
        ticket.name || null,
        ticket.email,
        ticket.phone || null,
        ticket.category,
        ticket.message,
        ticket.status,
        ticket.priority,
        idempotencyHash,
        ticket.notificationStatus,
        ticket.notificationError || null,
        now,
        now,
      ]
    );

    if (hasResend) {
      await createOutboxEventInDB({
        eventType: "SUPPORT_TICKET_NOTIFICATION",
        idempotencyKey: `support-ticket-${ticket.id}`,
        payload: {
          ticketId: ticket.id,
          ticketCode: ticket.ticketCode,
          email: ticket.email,
          category: ticket.category,
          message: ticket.message,
        },
      }).catch(() => {});
    }
    return { success: true, ticket };
  }

  const memDup = inMemorySupportTickets.find(
    (t) => t.idempotencyHash === idempotencyHash && t.createdAt >= windowStart
  );
  if (memDup) return { success: true, duplicate: true, ticket: memDup };
  inMemorySupportTickets.unshift(ticket);
  return { success: true, ticket };
}

export async function getSupportTicketsFromDB(
  filter: GetSupportTicketsFilter = {}
): Promise<GetSupportTicketsResult> {
  const page = Math.max(1, Math.floor(Number(filter.page) || 1));
  const limit = Math.min(100, Math.max(1, Math.floor(Number(filter.limit) || 25)));
  const offset = (page - 1) * limit;

  const db = await getD1();
  if (db) {
    const conditions: string[] = [];
    const params: D1BindValue[] = [];
    if (filter.email) {
      conditions.push("lower(email) = ?");
      params.push(filter.email.trim().toLowerCase());
    }
    if (filter.orderId) {
      conditions.push("order_id = ?");
      params.push(filter.orderId.trim());
    }
    if (filter.ticketCode) {
      conditions.push("ticket_code = ?");
      params.push(filter.ticketCode.trim());
    }
    if (filter.status && filter.status !== "ALL") {
      conditions.push("status = ?");
      params.push(filter.status.trim().toUpperCase());
    }
    if (filter.search) {
      const like = `%${filter.search.trim().toLowerCase()}%`;
      conditions.push("(lower(ticket_code) LIKE ? OR lower(email) LIKE ? OR lower(message) LIKE ?)");
      params.push(like, like, like);
    }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const [countRow, rows] = await Promise.all([
      d1First<{ total: number }>(`SELECT COUNT(*) AS total FROM support_tickets ${whereClause}`, params),
      d1All<Record<string, unknown>>(
        `SELECT * FROM support_tickets ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      ),
    ]);
    const total = Number(countRow?.total ?? 0);
    return {
      tickets: rows.map(mapSupportTicketRow),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  let filtered = [...inMemorySupportTickets];
  if (filter.email) filtered = filtered.filter((t) => t.email.toLowerCase() === filter.email!.trim().toLowerCase());
  if (filter.orderId) filtered = filtered.filter((t) => t.orderId === filter.orderId!.trim());
  if (filter.ticketCode) filtered = filtered.filter((t) => t.ticketCode === filter.ticketCode!.trim());
  if (filter.status && filter.status !== "ALL") {
    filtered = filtered.filter((t) => t.status === filter.status!.trim().toUpperCase());
  }
  const total = filtered.length;
  return {
    tickets: filtered.slice(offset, offset + limit),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

export async function getSupportTicketByIdFromDB(idOrCode: string): Promise<DBSupportTicket | null> {
  const db = await getD1();
  if (db) {
    const r = await d1First<Record<string, unknown>>(
      `SELECT * FROM support_tickets WHERE id = ? OR ticket_code = ? LIMIT 1`,
      [idOrCode, idOrCode]
    );
    return r ? mapSupportTicketRow(r) : null;
  }
  return inMemorySupportTickets.find((t) => t.id === idOrCode || t.ticketCode === idOrCode) || null;
}

export async function updateSupportTicketStatusInDB(data: {
  idOrCode?: string;
  ticketId?: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  priority?: string;
  statusNotes?: string;
  notes?: string;
  actorEmail?: string;
}): Promise<{ success: boolean; ticket?: DBSupportTicket; error?: string }> {
  const targetId = data.idOrCode || data.ticketId || "";
  if (!targetId) return { success: false, error: "Support ticket ID is required." };
  const resolvedNotes = data.statusNotes ?? data.notes;
  const now = new Date().toISOString();
  const resolvedAt = data.status === "RESOLVED" || data.status === "CLOSED" ? now : null;
  const db = await getD1();
  if (db) {
    const res = await d1Run(
      `UPDATE support_tickets
       SET status = ?, status_notes = COALESCE(?, status_notes), priority = COALESCE(?, priority), resolved_at = COALESCE(?, resolved_at), updated_at = ?
       WHERE id = ? OR ticket_code = ?`,
      [data.status, resolvedNotes || null, data.priority || null, resolvedAt, now, targetId, targetId]
    );
    if (res.changes === 0) return { success: false, error: "Support ticket not found." };
    const updated = await getSupportTicketByIdFromDB(targetId);
    return { success: true, ticket: updated || undefined };
  }

  const mem = inMemorySupportTickets.find((t) => t.id === targetId || t.ticketCode === targetId);
  if (!mem) return { success: false, error: "Support ticket not found." };
  mem.status = data.status;
  if (resolvedNotes) mem.statusNotes = resolvedNotes;
  if (resolvedAt) mem.resolvedAt = resolvedAt;
  mem.updatedAt = now;
  return { success: true, ticket: mem };
}

export async function retryTicketNotificationInDB(
  idOrCode: string,
  options?: { emailProvider?: any }
): Promise<{ success: boolean; reason?: string; ticket?: DBSupportTicket; error?: string }> {
  const ticket = await getSupportTicketByIdFromDB(idOrCode);
  if (!ticket) return { success: false, reason: "NOT_FOUND", error: "Ticket not found." };

  const hasResend =
    Boolean(
      process.env.RESEND_API_KEY &&
        !process.env.RESEND_API_KEY.includes("placeholder") &&
        process.env.NODE_ENV !== "test"
    ) || Boolean(options?.emailProvider);
  if (!hasResend) {
    return {
      success: false,
      reason: "NOT_CONFIGURED",
      ticket,
      error: "Email provider (RESEND_API_KEY) not configured.",
    };
  }

  await createOutboxEventInDB({
    eventType: "SUPPORT_TICKET_NOTIFICATION",
    idempotencyKey: `support-ticket-retry-${ticket.id}-${Date.now()}`,
    payload: {
      ticketId: ticket.id,
      ticketCode: ticket.ticketCode,
      email: ticket.email,
      category: ticket.category,
      message: ticket.message,
    },
  });
  return { success: true, ticket };
}

export async function processSupportNotificationOutbox(
  limit: number = 10,
  leaseDurationSeconds: number = 60,
  options?: { emailProvider?: any }
): Promise<{ processed: number; succeeded: number; failed: number }> {
  const events = await claimOutboxEventsInDB(limit, leaseDurationSeconds, "SUPPORT_TICKET_NOTIFICATION");
  let succeeded = 0;
  let failed = 0;

  for (const event of events) {
    const ticketId = event.payload.ticketId;
    const hasResend =
      Boolean(
        process.env.RESEND_API_KEY &&
          !process.env.RESEND_API_KEY.includes("placeholder") &&
          process.env.NODE_ENV !== "test"
      ) || Boolean(options?.emailProvider);

    if (!hasResend) {
      await failOutboxEventInDB(event.id, "Email provider not configured");
      failed++;
      continue;
    }

    try {
      const { getEmailProvider } = await import("@/lib/email");
      const provider = options?.emailProvider || getEmailProvider();
      await provider.sendEmail({
        to: event.payload.email,
        subject: `Support Ticket Received [${event.payload.ticketCode}]`,
        html: `<p>Your Partsly support ticket <strong>${event.payload.ticketCode}</strong> has been received.</p>`,
      });
      await completeOutboxEventInDB(event.id);
      const db = await getD1();
      if (db && ticketId) {
        await d1Run(
          `UPDATE support_tickets SET notification_status = 'SENT', notification_attempts = notification_attempts + 1, notified_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
          [ticketId]
        );
      }
      succeeded++;
    } catch (err: any) {
      await failOutboxEventInDB(event.id, err?.message || "Email send failed");
      failed++;
    }
  }
  return { processed: events.length, succeeded, failed };
}

export async function createNewsletterSubscriberInDB(data: {
  email: string;
  source?: string;
  ip?: string;
}): Promise<{ success: boolean; alreadySubscribed?: boolean; error?: string }> {
  const email = data.email.trim().toLowerCase();
  const id = `sub_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
  const now = new Date().toISOString();

  const db = await getD1();
  if (db) {
    const res = await d1Run(
      `INSERT OR IGNORE INTO newsletter_subscribers (id, email, source, ip, status, created_at)
       VALUES (?, ?, ?, ?, 'SUBSCRIBED', ?)`,
      [id, email, data.source || "FOOTER", data.ip || null, now]
    );
    return { success: true, alreadySubscribed: res.changes === 0 };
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

export async function insertWaitlistSubscriberInDB(contact: string): Promise<{ id: string; contact: string; createdAt: string }> {
  const entry = {
    id: `VIP-${Math.floor(10000 + Math.random() * 90000)}`,
    contact,
    createdAt: new Date().toISOString(),
  };
  const db = await getD1();
  if (db) {
    await d1Run(
      `INSERT INTO waitlist_subscribers (id, contact, created_at) VALUES (?, ?, ?)`,
      [entry.id, entry.contact, entry.createdAt]
    ).catch((err) => {
      console.warn("D1 waitlist insert fallback:", err);
    });
  }
  inMemoryWaitlistSubscribers.unshift(entry);
  return entry;
}

export async function getWaitlistSubscribersFromDB(): Promise<Array<{ id: string; contact: string; createdAt: string }>> {
  const db = await getD1();
  if (db) {
    const rows = await d1All<{ id: string; contact: string; created_at: string }>(
      `SELECT id, contact, created_at FROM waitlist_subscribers ORDER BY created_at DESC LIMIT 100`
    );
    return rows.map((r) => ({ id: r.id, contact: r.contact, createdAt: r.created_at }));
  }
  return inMemoryWaitlistSubscribers;
}

export async function insertManufacturingUploadInDB(record: {
  id: string;
  userId: string;
  type: string;
  originalName: string;
  fileSize: number;
  fileSha256: string;
  storagePath: string;
  fileData: Buffer | null;
}): Promise<void> {
  const db = await getD1();
  if (!db) return;
  await d1Run(
    `INSERT INTO manufacturing_uploads (id, user_id, type, original_name, file_size, file_sha256, storage_path, file_data, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
    [
      record.id,
      record.userId,
      record.type,
      record.originalName,
      record.fileSize,
      record.fileSha256,
      record.storagePath,
      record.fileData ? new Uint8Array(record.fileData) : null,
    ]
  ).catch((err) => {
    console.warn("D1 upload insert note:", err);
  });
}

export async function getManufacturingUploadByIdFromDB(id: string): Promise<{
  id: string;
  userId: string;
  type: "PCB" | "3D_PRINT";
  fileName: string;
  fileSize: number;
  fileSha256: string;
  storagePath: string;
  createdAt: string;
  fileBuffer?: Buffer;
} | null> {
  const db = await getD1();
  if (!db) return null;
  const r = await d1First<Record<string, unknown>>(
    `SELECT * FROM manufacturing_uploads WHERE id = ? LIMIT 1`,
    [id]
  );
  if (!r) return null;
  return {
    id: String(r.id),
    userId: String(r.user_id),
    type: String(r.type) as "PCB" | "3D_PRINT",
    fileName: String(r.original_name),
    fileSize: Number(r.file_size),
    fileSha256: String(r.file_sha256),
    storagePath: String(r.storage_path || ""),
    createdAt: String(r.created_at),
    fileBuffer: r.file_data ? Buffer.from(r.file_data as Uint8Array) : undefined,
  };
}

export async function checkDatabaseHealthFromDB(): Promise<{
  connected: boolean;
  latencyMs: number;
  provider: string;
}> {
  const db = await getD1();
  if (!db) {
    return { connected: false, latencyMs: -1, provider: "Cloudflare D1 (unconfigured)" };
  }
  try {
    const start = Date.now();
    await d1First(`SELECT 1 AS ok`);
    return { connected: true, latencyMs: Date.now() - start, provider: "Cloudflare D1" };
  } catch {
    return { connected: false, latencyMs: -1, provider: "Cloudflare D1" };
  }
}

export async function getAdminDbAuditFromDB(): Promise<{
  connected: boolean;
  database: string;
  timestamp: string;
  adminUsers: any[];
  totalOrders: number;
  statusBreakdown: Array<{ status: string; count: number }>;
  orderItemsCount: number;
  orderColumns: Array<{ name: string; type: string; nullable: string }>;
} | null> {
  const db = await getD1();
  if (!db) return null;

  const [timeRow, adminUsers, orderCountRow, statusBreakdown, orderItemsRow, pragmaCols] =
    await Promise.all([
      d1First<{ now_ts: string }>(`SELECT CURRENT_TIMESTAMP AS now_ts`),
      d1All<Record<string, unknown>>(
        `SELECT id, email, phone, role, created_at FROM users WHERE role = 'admin' ORDER BY created_at ASC`
      ),
      d1First<{ total_orders: number }>(`SELECT COUNT(*) AS total_orders FROM orders`),
      d1All<{ status: string; count: number }>(
        `SELECT status, COUNT(*) AS count FROM orders GROUP BY status ORDER BY count DESC`
      ),
      d1First<{ total_items: number }>(`SELECT COUNT(*) AS total_items FROM order_items`).catch(() => null),
      d1All<{ name: string; type: string; notnull: number }>(`PRAGMA table_info('orders')`),
    ]);

  return {
    connected: true,
    database: "techbox-db (Cloudflare D1)",
    timestamp: timeRow?.now_ts || new Date().toISOString(),
    adminUsers,
    totalOrders: Number(orderCountRow?.total_orders ?? 0),
    statusBreakdown,
    orderItemsCount: Number(orderItemsRow?.total_items ?? 0),
    orderColumns: pragmaCols.map((c) => ({
      name: c.name,
      type: c.type,
      nullable: c.notnull ? "NO" : "YES",
    })),
  };
}
