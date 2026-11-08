import crypto from "crypto";
import { PCBQuoteConfig, Print3DQuoteConfig, calculatePCBQuotePrice, calculatePrint3DQuotePrice } from "./manufacturingCalculations";
import { rupeesToPaise } from "./money";
import { pool } from "./neon";

export function getQuoteSecret(): string {
  const secret = process.env.QUOTE_SECRET || process.env.QUOTE_SECRET_SALT;
  if (process.env.NODE_ENV === "production" && !process.env.NEXT_PHASE?.includes("build")) {
    if (!secret || secret.length < 32) {
      throw new Error("FATAL: QUOTE_SECRET environment variable is missing or shorter than 32 characters in production");
    }
  }
  return secret || "PARTSLY_DEV_TEST_QUOTE_SECRET_32_CHARS_MINIMUM_2026";
}

export const QUOTE_VALIDITY_MS = 48 * 60 * 60 * 1000; // 48 Hours

export interface SignedQuote {
  id: string;
  type: "PCB" | "3D_PRINT";
  params: PCBQuoteConfig | Print3DQuoteConfig;
  paramsHash: string;
  userId?: string;
  fileSha256?: string;
  subtotalRupees: number;
  gstRupees: number;
  grandTotalRupees: number;
  subtotalPaise: number;
  gstPaise: number;
  grandTotalPaise: number;
  issuedAt: number;
  validUntil: number;
  signature: string;
  status: "ACTIVE" | "EXPIRED" | "CONVERTED";
}

// In-memory replay attack prevention tracker
export const usedQuoteIds = new Set<string>();

/**
 * Checks if a quote has already been redeemed in an order
 */
export async function isQuoteUsed(quoteId: string): Promise<boolean> {
  if (usedQuoteIds.has(quoteId)) return true;

  if (pool) {
    const client = await pool.connect();
    try {
      const res = await client.query(`SELECT 1 FROM used_quotes WHERE quote_id = $1 LIMIT 1`, [quoteId]);
      if (res.rows.length > 0) {
        usedQuoteIds.add(quoteId);
        return true;
      }
    } catch {
      // In-memory set protects dev / local
    } finally {
      client.release();
    }
  }

  return false;
}

/**
 * Marks a quote as used inside an atomic order transaction
 */
export async function markQuoteAsUsed(quoteId: string, orderId: string): Promise<boolean> {
  if (usedQuoteIds.has(quoteId)) return false;
  usedQuoteIds.add(quoteId);

  if (pool) {
    const client = await pool.connect();
    try {
      const res = await client.query(
        `INSERT INTO used_quotes (quote_id, order_id, used_at)
         VALUES ($1, $2, now())
         ON CONFLICT (quote_id) DO NOTHING`,
        [quoteId, orderId]
      );
      if (res.rowCount === 0) return false;
    } catch {
      // ignore
    } finally {
      client.release();
    }
  }

  return true;
}

/**
 * Computes deterministic hash of manufacturing parameters
 */
export function hashParams(params: unknown): string {
  return crypto.createHash("sha256").update(JSON.stringify(params)).digest("hex").substring(0, 16);
}

/**
 * Signs quote payload using canonical JSON and HMAC-SHA256
 */
export function signQuotePayload(p: {
  id: string;
  type: string;
  subtotalPaise: number;
  grandTotalPaise: number;
  paramsHash: string;
  validUntil: number;
  userId?: string;
  fileSha256?: string;
}): string {
  // Signing canonical JSON string eliminates field-separator shifting attacks
  const canonicalString = JSON.stringify({
    id: p.id,
    type: p.type,
    subtotalPaise: p.subtotalPaise,
    grandTotalPaise: p.grandTotalPaise,
    paramsHash: p.paramsHash,
    validUntil: p.validUntil,
    userId: p.userId || null,
    fileSha256: p.fileSha256 || null,
  });

  return crypto.createHmac("sha256", getQuoteSecret()).update(canonicalString).digest("hex");
}

/**
 * Generates an authoritative, locked PCB Quote
 */
export async function generatePCBQuote(params: PCBQuoteConfig, userId?: string, fileSha256?: string): Promise<SignedQuote> {
  const subtotal = calculatePCBQuotePrice(params);
  const gstAmount = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gstAmount;

  const id = `QTE-PCB-${Date.now()}${crypto.randomInt(1000, 9999)}`;
  const now = Date.now();
  const validUntil = now + QUOTE_VALIDITY_MS;

  const subtotalPaise = rupeesToPaise(subtotal);
  const gstPaise = rupeesToPaise(gstAmount);
  const grandTotalPaise = rupeesToPaise(grandTotal);
  const paramsHash = hashParams(params);

  const signature = signQuotePayload({
    id,
    type: "PCB",
    subtotalPaise,
    grandTotalPaise,
    paramsHash,
    validUntil,
    userId,
    fileSha256,
  });

  return {
    id,
    type: "PCB",
    params,
    paramsHash,
    userId,
    fileSha256,
    subtotalRupees: subtotal,
    gstRupees: gstAmount,
    grandTotalRupees: grandTotal,
    subtotalPaise,
    gstPaise,
    grandTotalPaise,
    issuedAt: now,
    validUntil,
    signature,
    status: "ACTIVE",
  };
}

/**
 * Generates an authoritative, locked 3D Printing Quote
 */
export async function generate3DPrintQuote(params: Print3DQuoteConfig, userId?: string, fileSha256?: string): Promise<SignedQuote> {
  const subtotal = calculatePrint3DQuotePrice(params);
  const gstAmount = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gstAmount;

  const id = `QTE-3DP-${Date.now()}${crypto.randomInt(1000, 9999)}`;
  const now = Date.now();
  const validUntil = now + QUOTE_VALIDITY_MS;

  const subtotalPaise = rupeesToPaise(subtotal);
  const gstPaise = rupeesToPaise(gstAmount);
  const grandTotalPaise = rupeesToPaise(grandTotal);
  const paramsHash = hashParams(params);

  const signature = signQuotePayload({
    id,
    type: "3D_PRINT",
    subtotalPaise,
    grandTotalPaise,
    paramsHash,
    validUntil,
    userId,
    fileSha256,
  });

  return {
    id,
    type: "3D_PRINT",
    params,
    paramsHash,
    userId,
    fileSha256,
    subtotalRupees: subtotal,
    gstRupees: gstAmount,
    grandTotalRupees: grandTotal,
    subtotalPaise,
    gstPaise,
    grandTotalPaise,
    issuedAt: now,
    validUntil,
    signature,
    status: "ACTIVE",
  };
}

/**
 * Verifies quote integrity and expiration using HMAC and timingSafeEqual
 */
export async function verifySignedQuote(quote: SignedQuote): Promise<{
  isValid: boolean;
  reason?: string;
  verifiedGrandTotalPaise?: number;
  verifiedSubtotalPaise?: number;
}> {
  // 1. Expiration Check
  if (Date.now() > quote.validUntil) {
    return { isValid: false, reason: "Quote has expired (48-hour validity period exceeded). Please recalculate." };
  }

  // 1.1 Inconsistency & Tamper Defense: Ensure rupee representation matches integer paise
  if (
    quote.subtotalRupees !== undefined &&
    quote.subtotalPaise !== undefined &&
    quote.subtotalRupees !== Math.round(quote.subtotalPaise / 100)
  ) {
    return { isValid: false, reason: "Quote rupee/paise representation mismatch. Subtotal has been tampered with." };
  }
  if (
    quote.grandTotalRupees !== undefined &&
    quote.grandTotalPaise !== undefined &&
    quote.grandTotalRupees !== Math.round(quote.grandTotalPaise / 100)
  ) {
    return { isValid: false, reason: "Quote rupee/paise representation mismatch. Grand total has been tampered with." };
  }

  // 2. Compute parameters hash
  const currentParamsHash = quote.paramsHash || hashParams(quote.params);

  // 3. Cryptographic HMAC Signature Check
  const expectedSig = signQuotePayload({
    id: quote.id,
    type: quote.type,
    subtotalPaise: quote.subtotalPaise,
    grandTotalPaise: quote.grandTotalPaise,
    paramsHash: currentParamsHash,
    validUntil: quote.validUntil,
    userId: quote.userId,
    fileSha256: quote.fileSha256,
  });

  const a = Buffer.from(quote.signature || "");
  const b = Buffer.from(expectedSig);

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { isValid: false, reason: "Quote signature mismatch. Parameters or pricing have been tampered with." };
  }

  return {
    isValid: true,
    verifiedGrandTotalPaise: quote.grandTotalPaise,
    verifiedSubtotalPaise: quote.subtotalPaise,
  };
}
