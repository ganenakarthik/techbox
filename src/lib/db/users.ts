import crypto from "crypto";
import { d1All, d1Batch, d1First, d1Run, getD1, type D1BindValue } from "./d1";
import {
  inMemoryAddresses,
  inMemoryEmailVerificationTokens,
  inMemoryPasswordResetTokens,
  inMemoryUserCarts,
  inMemoryUsers,
} from "./state";
import {
  normalizePhoneIdentifier,
  parseJsonSafe,
  type DBUser,
  type GetUsersOptions,
  type PaginatedUsersResult,
  type SafeUser,
  type UserAddress,
} from "./types";

function mapRowToDBUser(u: any): DBUser {
  return {
    id: String(u.id),
    name: String(u.name),
    email: String(u.email),
    phone: u.phone ? String(u.phone) : undefined,
    role: u.role === "admin" ? "admin" : "customer",
    passwordHash: String(u.password_hash || u.passwordHash || ""),
    avatar: u.avatar && !u.avatar.startsWith("/avatars/") ? u.avatar : "",
    isVerified:
      u.is_verified !== undefined
        ? Boolean(Number(u.is_verified))
        : u.isVerified !== undefined
        ? Boolean(u.isVerified)
        : true,
    gstin: u.gstin || null,
    createdAt: String(u.created_at || u.createdAt || new Date().toISOString()),
    updatedAt: u.updated_at || u.updatedAt ? String(u.updated_at || u.updatedAt) : undefined,
  };
}

export async function getUserByEmailFromDB(identifier: string): Promise<DBUser | null> {
  const target = identifier.trim().toLowerCase();
  const digitsOnly = normalizePhoneIdentifier(target);

  const db = await getD1();
  if (db) {
    const row = await d1First<Record<string, unknown>>(
      `SELECT * FROM users
       WHERE lower(email) = ?
          OR phone = ?
          OR (? = 1 AND phone = ?)
       LIMIT 1`,
      [target, target, digitsOnly.length >= 10 ? 1 : 0, digitsOnly]
    );
    return row ? mapRowToDBUser(row) : null;
  }

  const found = inMemoryUsers.find((u) => {
    const emailMatch = u.email.toLowerCase() === target;
    const phoneMatch = Boolean(
      u.phone &&
        (u.phone === target ||
          (digitsOnly.length >= 10 &&
            u.phone.replace(/\D/g, "").endsWith(digitsOnly.slice(-10))))
    );
    return emailMatch || phoneMatch;
  });
  return found || null;
}

export async function getUserByIdFromDB(userId: string): Promise<DBUser | null> {
  if (!userId) return null;
  const db = await getD1();
  if (db) {
    const row = await d1First<Record<string, unknown>>(
      `SELECT * FROM users WHERE id = ? LIMIT 1`,
      [userId]
    );
    return row ? mapRowToDBUser(row) : null;
  }
  return inMemoryUsers.find((u) => u.id === userId) || null;
}

export async function createUserInDB(
  user: Omit<DBUser, "id" | "createdAt" | "role"> & { role?: "admin" | "customer" }
): Promise<DBUser> {
  const now = new Date().toISOString();
  const newUser: DBUser = {
    isVerified: user.isVerified !== undefined ? user.isVerified : false,
    ...user,
    role: user.role === "admin" ? "admin" : "customer",
    id: (user as any).id || `USR-${Math.floor(1000 + Math.random() * 9000)}-${crypto.randomBytes(2).toString("hex")}`,
    createdAt: now,
    updatedAt: now,
  };

  const db = await getD1();
  if (db) {
    await d1Run(
      `INSERT INTO users (id, name, email, phone, role, password_hash, is_verified, avatar, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (email) DO UPDATE SET
         password_hash = excluded.password_hash,
         role = excluded.role,
         updated_at = excluded.updated_at`,
      [
        newUser.id,
        newUser.name,
        newUser.email.toLowerCase(),
        newUser.phone || null,
        newUser.role,
        newUser.passwordHash,
        newUser.isVerified ? 1 : 0,
        newUser.avatar || null,
        newUser.createdAt,
        now,
      ]
    );
  }

  inMemoryUsers.unshift(newUser);
  return newUser;
}

export async function updateUserProfileInDB(params: {
  userId: string;
  userEmail: string;
  name?: string;
  phone?: string;
  gstin?: string;
  avatar?: string;
}): Promise<void> {
  const db = await getD1();
  if (db) {
    const sets: string[] = ["updated_at = CURRENT_TIMESTAMP"];
    const values: D1BindValue[] = [];
    if (params.avatar) {
      sets.push("avatar = ?");
      values.push(params.avatar);
    }
    if (params.name) {
      sets.push("name = ?");
      values.push(params.name);
    }
    if (params.phone) {
      sets.push("phone = ?");
      values.push(params.phone);
    }
    if (params.gstin !== undefined) {
      sets.push("gstin = ?");
      values.push(params.gstin || null);
    }
    if (values.length > 0) {
      await d1Run(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`, [...values, params.userId]);
    }
  }

  const inMem = inMemoryUsers.find(
    (u) => u.id === params.userId || u.email.toLowerCase() === params.userEmail.toLowerCase()
  );
  if (inMem) {
    if (params.name) inMem.name = params.name;
    if (params.phone) inMem.phone = params.phone;
    if (params.avatar) inMem.avatar = params.avatar;
    if (params.gstin !== undefined) inMem.gstin = params.gstin;
  }
}

export async function markUserVerifiedInDB(userId: string): Promise<void> {
  const db = await getD1();
  if (db) {
    await d1Run(`UPDATE users SET is_verified = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [userId]);
  }
  const u = inMemoryUsers.find((usr) => usr.id === userId);
  if (u) u.isVerified = true;
}

export async function setUserRoleInDB(email: string, role: "admin" | "customer"): Promise<boolean> {
  const target = email.trim().toLowerCase();
  const db = await getD1();
  if (db) {
    await d1Run(`UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE lower(email) = ?`, [
      role,
      target,
    ]);
  }
  const memUser = inMemoryUsers.find((u) => u.email.toLowerCase() === target);
  if (memUser) memUser.role = role;
  return true;
}

export async function anonymizeUserAccountInDB(userId: string): Promise<boolean> {
  if (!userId) return false;
  const anonEmail = `deleted_${userId}_${Date.now()}@anonymized.partsly.in`;
  const now = new Date().toISOString();

  const db = await getD1();
  if (db) {
    await d1Batch([
      {
        sql: `UPDATE users
              SET name = 'Anonymized User',
                  email = ?,
                  phone = NULL,
                  password_hash = 'ACCOUNT_DELETED_DPDP',
                  gstin = NULL,
                  avatar = NULL,
                  is_verified = 0,
                  updated_at = ?
              WHERE id = ?`,
        params: [anonEmail, now, userId],
      },
      { sql: `DELETE FROM user_addresses WHERE user_id = ?`, params: [userId] },
      { sql: `DELETE FROM user_carts WHERE user_id = ?`, params: [userId] },
      {
        sql: `UPDATE orders
              SET customer_name = 'Anonymized Customer',
                  email = ?,
                  phone = NULL,
                  address = 'REDACTED_PER_DPDP_ERASURE',
                  updated_at = ?
              WHERE user_id = ?`,
        params: [anonEmail, now, userId],
      },
      { sql: `DELETE FROM sessions WHERE user_id = ?`, params: [userId] },
    ]);
  }

  const memUser = inMemoryUsers.find((u) => u.id === userId);
  if (memUser) {
    memUser.name = "Anonymized User";
    memUser.email = anonEmail;
    memUser.phone = undefined;
    memUser.passwordHash = "ACCOUNT_DELETED_DPDP";
    memUser.isVerified = false;
    memUser.updatedAt = now;
  }

  for (let i = inMemoryAddresses.length - 1; i >= 0; i--) {
    if (inMemoryAddresses[i].userId === userId) inMemoryAddresses.splice(i, 1);
  }
  delete inMemoryUserCarts[userId];
  return true;
}

export async function getUsersFromDB(options: GetUsersOptions = {}): Promise<PaginatedUsersResult> {
  const page = Math.max(1, Math.floor(Number(options.page) || 1));
  const limit = Math.min(100, Math.max(1, Math.floor(Number(options.limit) || 20)));
  const offset = (page - 1) * limit;
  const search = options.search ? options.search.trim().toLowerCase() : null;
  const role = options.role && options.role !== "all" ? options.role.trim().toLowerCase() : null;

  const db = await getD1();
  if (db) {
    const conditions: string[] = [];
    const params: D1BindValue[] = [];
    if (search) {
      const like = `%${search}%`;
      conditions.push("(lower(name) LIKE ? OR lower(email) LIKE ? OR phone LIKE ?)");
      params.push(like, like, like);
    }
    if (role) {
      conditions.push("lower(role) = ?");
      params.push(role);
    }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [countRow, rows] = await Promise.all([
      d1First<{ total: number }>(`SELECT COUNT(*) AS total FROM users ${whereClause}`, params),
      d1All<Record<string, unknown>>(
        `SELECT id, name, email, phone, role, avatar, created_at
         FROM users ${whereClause}
         ORDER BY created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      ),
    ]);

    const totalCount = Number(countRow?.total ?? 0);
    return {
      users: rows.map((u) => ({
        id: String(u.id),
        name: String(u.name),
        email: String(u.email),
        phone: u.phone ? String(u.phone) : null,
        role: u.role === "admin" ? "admin" : "customer",
        avatar: u.avatar ? String(u.avatar) : null,
        createdAt: String(u.created_at),
      })),
      totalCount,
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit) || 1,
    };
  }

  let filtered: SafeUser[] = inMemoryUsers.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone || null,
    role: u.role,
    avatar: u.avatar || null,
    createdAt: u.createdAt,
  }));
  if (search) {
    filtered = filtered.filter(
      (u) =>
        u.name.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search) ||
        (u.phone && u.phone.includes(search))
    );
  }
  if (role) {
    filtered = filtered.filter((u) => u.role.toLowerCase() === role);
  }
  const totalCount = filtered.length;
  return {
    users: filtered.slice(offset, offset + limit),
    totalCount,
    page,
    limit,
    totalPages: Math.ceil(totalCount / limit) || 1,
  };
}

export async function createPasswordResetTokenInDB(
  userId: string
): Promise<{ token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
  const id = `RST-${crypto.randomUUID()}`;

  const db = await getD1();
  if (db) {
    await d1Run(
      `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, created_at)
       VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [id, userId, tokenHash, expiresAt.toISOString()]
    );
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

export async function verifyAndConsumePasswordResetTokenInDB(
  rawToken: string,
  newPasswordHash: string
): Promise<{ success: boolean; error?: string; userId?: string }> {
  if (!rawToken || typeof rawToken !== "string" || rawToken.trim().length === 0) {
    return { success: false, error: "Invalid password reset token." };
  }

  const tokenHash = crypto.createHash("sha256").update(rawToken.trim()).digest("hex");
  const nowIso = new Date().toISOString();

  const db = await getD1();
  if (db) {
    const row = await d1First<Record<string, unknown>>(
      `SELECT id, user_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = ? LIMIT 1`,
      [tokenHash]
    );
    if (!row) return { success: false, error: "Invalid or nonexistent password reset token." };
    if (row.used_at) return { success: false, error: "This password reset token has already been used." };
    if (new Date(String(row.expires_at)).getTime() < Date.now()) {
      return { success: false, error: "Password reset token has expired (30-minute limit exceeded)." };
    }

    const consumeRes = await d1Run(
      `UPDATE password_reset_tokens SET used_at = ? WHERE id = ? AND used_at IS NULL`,
      [nowIso, String(row.id)]
    );
    if (consumeRes.changes === 0) {
      return { success: false, error: "This password reset token has already been used." };
    }

    const userId = String(row.user_id);
    await d1Batch([
      {
        sql: `UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?`,
        params: [newPasswordHash, nowIso, userId],
      },
      { sql: `DELETE FROM sessions WHERE user_id = ?`, params: [userId] },
    ]);

    const memToken = inMemoryPasswordResetTokens.find((t) => t.tokenHash === tokenHash);
    if (memToken) memToken.usedAt = new Date();
    const memUser = inMemoryUsers.find((u) => u.id === userId);
    if (memUser) {
      memUser.passwordHash = newPasswordHash;
      memUser.updatedAt = nowIso;
    }
    return { success: true, userId };
  }

  const memToken = inMemoryPasswordResetTokens.find((t) => t.tokenHash === tokenHash);
  if (!memToken) return { success: false, error: "Invalid or nonexistent password reset token." };
  if (memToken.usedAt) return { success: false, error: "This password reset token has already been used." };
  if (memToken.expiresAt.getTime() < Date.now()) {
    return { success: false, error: "Password reset token has expired (30-minute limit exceeded)." };
  }

  memToken.usedAt = new Date();
  const memUser = inMemoryUsers.find((u) => u.id === memToken.userId);
  if (memUser) {
    memUser.passwordHash = newPasswordHash;
    memUser.updatedAt = nowIso;
  }
  return { success: true, userId: memToken.userId };
}

export async function createEmailVerificationTokenInDB(
  userId: string
): Promise<{ token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const id = `VER-${crypto.randomUUID()}`;

  const db = await getD1();
  if (db) {
    await d1Run(
      `INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at, created_at)
       VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [id, userId, tokenHash, expiresAt.toISOString()]
    ).catch((err) => {
      console.warn("createEmailVerificationTokenInDB D1 write warning:", err);
    });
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

export async function verifyEmailVerificationTokenInDB(
  rawToken: string
): Promise<{ success: boolean; error?: string; userId?: string }> {
  if (!rawToken || typeof rawToken !== "string" || rawToken.trim().length === 0) {
    return { success: false, error: "Invalid email verification token." };
  }

  const tokenHash = crypto.createHash("sha256").update(rawToken.trim()).digest("hex");
  const nowIso = new Date().toISOString();

  const db = await getD1();
  if (db) {
    const row = await d1First<Record<string, unknown>>(
      `SELECT id, user_id, expires_at, used_at FROM email_verification_tokens WHERE token_hash = ? LIMIT 1`,
      [tokenHash]
    );
    if (!row) return { success: false, error: "Invalid or unknown email verification token." };
    if (row.used_at) return { success: false, error: "Email address has already been verified." };
    if (new Date(String(row.expires_at)).getTime() < Date.now()) {
      return { success: false, error: "Verification token has expired (24-hour validity exceeded)." };
    }

    const consumeRes = await d1Run(
      `UPDATE email_verification_tokens SET used_at = ? WHERE id = ? AND used_at IS NULL`,
      [nowIso, String(row.id)]
    );
    if (consumeRes.changes === 0) {
      return { success: false, error: "Email address has already been verified." };
    }

    const userId = String(row.user_id);
    await d1Run(`UPDATE users SET is_verified = 1, updated_at = ? WHERE id = ?`, [nowIso, userId]);

    const memToken = inMemoryEmailVerificationTokens.find((t) => t.tokenHash === tokenHash);
    if (memToken) memToken.usedAt = new Date();
    const memUser = inMemoryUsers.find((u) => u.id === userId);
    if (memUser) memUser.isVerified = true;
    return { success: true, userId };
  }

  const memToken = inMemoryEmailVerificationTokens.find((t) => t.tokenHash === tokenHash);
  if (!memToken) return { success: false, error: "Invalid or unknown email verification token." };
  if (memToken.usedAt) return { success: false, error: "Email address has already been verified." };
  if (memToken.expiresAt.getTime() < Date.now()) {
    return { success: false, error: "Verification token has expired (24-hour validity exceeded)." };
  }
  memToken.usedAt = new Date();
  const memUser = inMemoryUsers.find((u) => u.id === memToken.userId);
  if (memUser) memUser.isVerified = true;
  return { success: true, userId: memToken.userId };
}

export async function getUserCartFromDB(userId: string): Promise<any[]> {
  const db = await getD1();
  if (db) {
    try {
      const row = await d1First<{ items: string }>(
        `SELECT items FROM user_carts WHERE user_id = ? LIMIT 1`,
        [userId]
      );
      if (row) return parseJsonSafe<any[]>(row.items, []);
      return [];
    } catch {
      return inMemoryUserCarts[userId] || [];
    }
  }
  return inMemoryUserCarts[userId] || [];
}

export async function saveUserCartToDB(userId: string, items: any[]): Promise<boolean> {
  inMemoryUserCarts[userId] = items;
  const db = await getD1();
  if (db) {
    try {
      await d1Run(
        `INSERT INTO user_carts (user_id, items, updated_at)
         VALUES (?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT (user_id) DO UPDATE SET
           items = excluded.items,
           updated_at = CURRENT_TIMESTAMP`,
        [userId, JSON.stringify(items)]
      );
      return true;
    } catch (err) {
      console.warn("D1 user cart save fallback:", err);
      return false;
    }
  }
  return true;
}

export async function getUserAddressesFromDB(userId: string): Promise<UserAddress[]> {
  if (!userId) return [];
  const db = await getD1();
  if (db) {
    try {
      const rows = await d1All<Record<string, unknown>>(
        `SELECT id, user_id, name, phone, address_line1, street, address_line2, landmark, city, state, pincode, address_type, is_default, created_at
         FROM user_addresses
         WHERE user_id = ?
         ORDER BY is_default DESC, created_at DESC`,
        [userId]
      );
      return rows.map((r) => ({
        id: String(r.id),
        userId: String(r.user_id),
        name: String(r.name),
        phone: String(r.phone),
        addressLine1: String(r.address_line1 || r.street || ""),
        addressLine2: String(r.address_line2 || ""),
        landmark: String(r.landmark || ""),
        city: String(r.city),
        state: String(r.state),
        pincode: String(r.pincode),
        addressType: (r.address_type || "HOME") as UserAddress["addressType"],
        isDefault: Boolean(Number(r.is_default)),
        createdAt: String(r.created_at),
      }));
    } catch {
      return inMemoryAddresses.filter((a) => a.userId === userId);
    }
  }
  return inMemoryAddresses.filter((a) => a.userId === userId);
}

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

  const db = await getD1();
  if (data.id) {
    if (db) {
      const existing = await d1First<{ user_id: string }>(
        `SELECT user_id FROM user_addresses WHERE id = ? LIMIT 1`,
        [data.id]
      );
      if (existing && existing.user_id !== userId) {
        throw new Error("Unauthorized: Cannot modify an address belonging to another user.");
      }
    }
    const memMatch = inMemoryAddresses.find((a) => a.id === data.id);
    if (memMatch && memMatch.userId !== userId) {
      throw new Error("Unauthorized: Cannot modify an address belonging to another user.");
    }
  }

  if (data.isDefault) {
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

  if (db) {
    const statements: Array<{ sql: string; params: D1BindValue[] }> = [];
    if (newAddress.isDefault) {
      statements.push({
        sql: `UPDATE user_addresses SET is_default = 0 WHERE user_id = ?`,
        params: [userId],
      });
    }
    statements.push({
      sql: `INSERT INTO user_addresses (
              id, user_id, name, phone, street, address_line1, address_line2, landmark, city, state, pincode, address_type, is_default, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT (id) DO UPDATE SET
              name = excluded.name,
              phone = excluded.phone,
              street = excluded.street,
              address_line1 = excluded.address_line1,
              address_line2 = excluded.address_line2,
              landmark = excluded.landmark,
              city = excluded.city,
              state = excluded.state,
              pincode = excluded.pincode,
              address_type = excluded.address_type,
              is_default = excluded.is_default,
              updated_at = excluded.updated_at
            WHERE user_addresses.user_id = ?`,
      params: [
        newAddress.id,
        userId,
        newAddress.name,
        newAddress.phone,
        newAddress.addressLine1,
        newAddress.addressLine1,
        newAddress.addressLine2 || "",
        newAddress.landmark || "",
        newAddress.city,
        newAddress.state,
        newAddress.pincode,
        newAddress.addressType,
        newAddress.isDefault ? 1 : 0,
        now,
        now,
        userId,
      ],
    });
    await d1Batch(statements);
  }

  const existingIdx = inMemoryAddresses.findIndex((a) => a.id === addressId);
  if (existingIdx >= 0) inMemoryAddresses[existingIdx] = newAddress;
  else inMemoryAddresses.unshift(newAddress);

  return newAddress;
}

export async function deleteUserAddressFromDB(userId: string, addressId: string): Promise<boolean> {
  const db = await getD1();
  if (db) {
    const res = await d1Run(`DELETE FROM user_addresses WHERE id = ? AND user_id = ?`, [addressId, userId]);
    const idx = inMemoryAddresses.findIndex((a) => a.id === addressId && a.userId === userId);
    if (idx >= 0) inMemoryAddresses.splice(idx, 1);
    return res.changes > 0 || idx >= 0;
  }
  const idx = inMemoryAddresses.findIndex((a) => a.id === addressId && a.userId === userId);
  if (idx >= 0) {
    inMemoryAddresses.splice(idx, 1);
    return true;
  }
  return false;
}

export async function setDefaultUserAddressInDB(userId: string, addressId: string): Promise<boolean> {
  const db = await getD1();
  if (db) {
    await d1Batch([
      { sql: `UPDATE user_addresses SET is_default = 0 WHERE user_id = ?`, params: [userId] },
      { sql: `UPDATE user_addresses SET is_default = 1 WHERE id = ? AND user_id = ?`, params: [addressId, userId] },
    ]);
  }
  inMemoryAddresses.forEach((a) => {
    if (a.userId === userId) a.isDefault = a.id === addressId;
  });
  return true;
}
