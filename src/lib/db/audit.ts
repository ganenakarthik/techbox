import { d1All, d1First, d1Run, getD1, type D1BindValue } from "./d1";
import { inMemorySecurityLogs } from "./state";
import {
  isCriticalSecurityEvent,
  parseJsonSafe,
  redactSensitiveData,
  type GetSecurityLogsOptions,
  type PaginatedSecurityLogsResult,
  type SecurityEventInput,
  type SecurityLogRow,
} from "./types";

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

  if (!inMemorySecurityLogs.some((l) => l.id === logRow.id)) {
    inMemorySecurityLogs.unshift(logRow);
    if (inMemorySecurityLogs.length > 500) inMemorySecurityLogs.pop();
  }

  const db = await getD1();
  if (db) {
    try {
      await d1Run(
        `INSERT INTO security_logs (
          id, event_type, severity, actor_email, actor_id, target_user_id, ip_address, correlation_id, details, metadata, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
      const errMsg = String(err?.message || err);
      if (errMsg.includes("no such table") || errMsg.includes("security_logs")) {
        console.error(
          "[CRITICAL DATABASE SCHEMA MISSING] D1 table 'security_logs' does not exist. Apply migrations/0001_init.sql."
        );
      } else if (severity === "CRITICAL" || isCriticalSecurityEvent(event.eventType)) {
        console.error("[CRITICAL SECURITY AUDIT WRITE FAILED]", {
          eventType: event.eventType,
          id,
          error: errMsg,
        });
      } else {
        console.warn("[SECURITY AUDIT TELEMETRY WRITE FAILED]", errMsg);
      }
    }
  }

  return logRow;
}

export async function getSecurityLogsFromDB(
  options: GetSecurityLogsOptions = {}
): Promise<PaginatedSecurityLogsResult> {
  const page = Math.max(1, Math.floor(Number(options.page) || 1));
  const limit = Math.min(100, Math.max(1, Math.floor(Number(options.limit) || 25)));
  const offset = (page - 1) * limit;

  const eventType =
    options.eventType && options.eventType !== "all" ? options.eventType.trim() : null;
  const severity =
    options.severity && options.severity !== "all" ? options.severity.trim().toUpperCase() : null;
  const actorEmail = options.actorEmail ? options.actorEmail.trim().toLowerCase() : null;
  const search = options.search ? options.search.trim().toLowerCase() : null;

  const db = await getD1();
  if (db) {
    const conditions: string[] = [];
    const params: D1BindValue[] = [];
    if (eventType) {
      conditions.push("event_type = ?");
      params.push(eventType);
    }
    if (severity) {
      conditions.push("severity = ?");
      params.push(severity);
    }
    if (actorEmail) {
      conditions.push("lower(actor_email) = ?");
      params.push(actorEmail);
    }
    if (search) {
      const like = `%${search}%`;
      conditions.push("(lower(details) LIKE ? OR lower(actor_email) LIKE ? OR lower(event_type) LIKE ? OR ip_address LIKE ?)");
      params.push(like, like, like, like);
    }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [countRow, rows] = await Promise.all([
      d1First<{ total: number }>(`SELECT COUNT(*) AS total FROM security_logs ${whereClause}`, params),
      d1All<Record<string, unknown>>(
        `SELECT id, event_type, severity, actor_email, actor_id, target_user_id, ip_address, correlation_id, details, metadata, created_at
         FROM security_logs ${whereClause}
         ORDER BY created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      ),
    ]);

    const totalCount = Number(countRow?.total ?? 0);
    return {
      logs: rows.map((r) => {
        const meta = parseJsonSafe<Record<string, any>>(r.metadata, {});
        const createdAt = String(r.created_at || new Date().toISOString());
        const email = r.actor_email ? String(r.actor_email) : null;
        return {
          id: String(r.id),
          eventType: String(r.event_type),
          severity: String(r.severity || "LOW") as SecurityLogRow["severity"],
          actorEmail: email,
          actorId: r.actor_id ? String(r.actor_id) : null,
          targetUserId: r.target_user_id ? String(r.target_user_id) : null,
          ip: String(r.ip_address || "127.0.0.1"),
          correlationId: r.correlation_id ? String(r.correlation_id) : null,
          details: String(r.details || ""),
          metadata: meta,
          createdAt,
          email: email || "SYSTEM",
          timestamp: createdAt,
          durable: true,
        };
      }),
      totalCount,
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit) || 1,
    };
  }

  let filtered = [...inMemorySecurityLogs];
  if (eventType) filtered = filtered.filter((l) => l.eventType === eventType);
  if (severity) filtered = filtered.filter((l) => l.severity === severity);
  if (actorEmail) filtered = filtered.filter((l) => l.actorEmail?.toLowerCase() === actorEmail);
  if (search) {
    filtered = filtered.filter(
      (l) =>
        l.details.toLowerCase().includes(search) ||
        (l.actorEmail && l.actorEmail.toLowerCase().includes(search)) ||
        l.eventType.toLowerCase().includes(search) ||
        l.ip.includes(search)
    );
  }
  const totalCount = filtered.length;
  return {
    logs: filtered.slice(offset, offset + limit),
    totalCount,
    page,
    limit,
    totalPages: Math.ceil(totalCount / limit) || 1,
  };
}
