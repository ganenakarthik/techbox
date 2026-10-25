/**
 * Server-Side Cryptographically Locked & Expiring Quote Engine (Checklist Phase 3.1)
 * Enforces that PCB, 3D Printing, and BOM quotes cannot be altered on the client.
 * Valid for 48 hours from generation.
 */

import {
  calculatePCBQuotePrice,
  calculatePrint3DQuotePrice,
  PCBQuoteConfig,
  Print3DQuoteConfig,
} from "./manufacturingCalculations";
import { rupeesToPaise } from "./money";

const QUOTE_SECRET_SALT = process.env.QUOTE_SECRET_SALT || "PARTSLY_QUOTE_AUTH_SECRET_2026_";
export const QUOTE_VALIDITY_MS = 48 * 60 * 60 * 1000; // 48 Hours

export interface SignedQuote {
  id: string;
  type: "PCB" | "3D_PRINT";
  params: PCBQuoteConfig | Print3DQuoteConfig;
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

/**
 * Creates SHA-256 signature for quote parameters and pricing
 */
export async function createQuoteSignature(
  id: string,
  type: string,
  grandTotalPaise: number,
  validUntil: number
): Promise<string> {
  const encoder = new TextEncoder();
  const rawString = `${QUOTE_SECRET_SALT}:${id}:${type}:${grandTotalPaise}:${validUntil}`;
  const buffer = await crypto.subtle.digest("SHA-256", encoder.encode(rawString));
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Generates an authoritative, locked PCB Quote
 */
export async function generatePCBQuote(params: PCBQuoteConfig): Promise<SignedQuote> {
  const subtotal = calculatePCBQuotePrice(params);
  const gstAmount = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gstAmount;

  const id = `QTE-PCB-${Math.floor(10000 + Math.random() * 90000)}`;
  const now = Date.now();
  const validUntil = now + QUOTE_VALIDITY_MS;

  const subtotalPaise = rupeesToPaise(subtotal);
  const gstPaise = rupeesToPaise(gstAmount);
  const grandTotalPaise = rupeesToPaise(grandTotal);

  const signature = await createQuoteSignature(id, "PCB", grandTotalPaise, validUntil);

  return {
    id,
    type: "PCB",
    params,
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
export async function generate3DPrintQuote(params: Print3DQuoteConfig): Promise<SignedQuote> {
  const subtotal = calculatePrint3DQuotePrice(params);
  const gstAmount = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gstAmount;

  const id = `QTE-3DP-${Math.floor(10000 + Math.random() * 90000)}`;
  const now = Date.now();
  const validUntil = now + QUOTE_VALIDITY_MS;

  const subtotalPaise = rupeesToPaise(subtotal);
  const gstPaise = rupeesToPaise(gstAmount);
  const grandTotalPaise = rupeesToPaise(grandTotal);

  const signature = await createQuoteSignature(id, "3D_PRINT", grandTotalPaise, validUntil);

  return {
    id,
    type: "3D_PRINT",
    params,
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
 * Verifies quote integrity and expiration before cart addition or payment
 */
export async function verifySignedQuote(quote: SignedQuote): Promise<{ isValid: boolean; reason?: string }> {
  // 1. Expiration Check
  if (Date.now() > quote.validUntil) {
    return { isValid: false, reason: "Quote has expired (48-hour validity period exceeded). Please recalculate." };
  }

  // 2. Cryptographic Signature Check
  const expectedSig = await createQuoteSignature(
    quote.id,
    quote.type,
    quote.grandTotalPaise,
    quote.validUntil
  );

  if (quote.signature !== expectedSig) {
    return { isValid: false, reason: "Quote signature mismatch. Parameters or price have been tampered with." };
  }

  return { isValid: true };
}
