import { describe, it, expect } from "vitest";
import {
  generatePCBQuote,
  generate3DPrintQuote,
  verifySignedQuote,
  QUOTE_VALIDITY_MS,
  SignedQuote,
} from "./quotes";

describe("Signed & Expiring Quote Engine (Checklist Phase 3.1)", () => {
  it("should generate a valid PCB quote with 48h expiration and signature", async () => {
    const quote = await generatePCBQuote({
      layers: 2,
      widthMm: 100,
      heightMm: 100,
      quantity: 5,
      surfaceFinish: "HASL Lead-Free",
    });

    expect(quote.id).toMatch(/^QTE-PCB-\d+$/);
    expect(quote.type).toBe("PCB");
    expect(quote.status).toBe("ACTIVE");
    expect(quote.signature).toHaveLength(64); // SHA-256 hex string
    expect(quote.validUntil - quote.issuedAt).toBe(QUOTE_VALIDITY_MS);

    const verification = await verifySignedQuote(quote);
    expect(verification.isValid).toBe(true);
  });

  it("should generate a valid 3D Print quote with signature and pricing in paise", async () => {
    const quote = await generate3DPrintQuote({
      material: "PETG Pro",
      infillPercent: 40,
      finish: "Standard FDM",
      quantity: 2,
      estimatedWeightGrams: 50,
    });

    expect(quote.id).toMatch(/^QTE-3DP-\d+$/);
    expect(quote.type).toBe("3D_PRINT");
    expect(quote.grandTotalPaise).toBeGreaterThan(0);

    const verification = await verifySignedQuote(quote);
    expect(verification.isValid).toBe(true);
  });

  it("should reject tampered quote pricing", async () => {
    const legitimate = await generatePCBQuote({
      layers: 4,
      widthMm: 50,
      heightMm: 50,
      quantity: 10,
      surfaceFinish: "ENIG Gold",
    });

    // Attacker modifies price from legitimate price to ₹100
    const tampered: SignedQuote = {
      ...legitimate,
      grandTotalRupees: 100,
      grandTotalPaise: 10000,
    };

    const verification = await verifySignedQuote(tampered);
    expect(verification.isValid).toBe(false);
    expect(verification.reason).toContain("signature mismatch");
  });

  it("should reject expired quotes", async () => {
    const quote = await generatePCBQuote({
      layers: 2,
      widthMm: 10,
      heightMm: 10,
      quantity: 5,
      surfaceFinish: "HASL",
    });

    // Force quote to be expired (issued 3 days ago)
    const expired: SignedQuote = {
      ...quote,
      validUntil: Date.now() - 1000,
    };

    const verification = await verifySignedQuote(expired);
    expect(verification.isValid).toBe(false);
    expect(verification.reason).toContain("expired");
  });
});
