function getBypassSecret(): string {
  const secret = process.env.MAINTENANCE_SIGNING_SECRET || process.env.SESSION_SECRET || process.env.MAINTENANCE_PASSKEY;
  if (!secret) {
    if (process.env.NODE_ENV !== "test") {
      throw new Error("MAINTENANCE_SIGNING_SECRET or SESSION_SECRET must be configured for bypass tokens.");
    }
    return "PARTSLY_TEST_MOCK_SIGNING_SECRET_32_CHARS_MIN";
  }
  return secret;
}

async function getHmacKey(secret: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function createSignedBypassToken(): Promise<string> {
  const timestampHex = Date.now().toString(16);
  const enc = new TextEncoder();
  const key = await getHmacKey(getBypassSecret());
  const signatureBuffer = await crypto.subtle.sign("HMAC", key, enc.encode(timestampHex));
  const sigHex = Array.from(new Uint8Array(signatureBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${timestampHex}.${sigHex}`;
}

export async function verifySignedBypassToken(token?: string | null): Promise<boolean> {
  if (!token || typeof token !== "string" || !token.includes(".")) return false;
  const [timestampHex, sigHex] = token.split(".");
  if (!timestampHex || !sigHex || sigHex.length !== 64) return false;

  const timestamp = parseInt(timestampHex, 16);
  if (isNaN(timestamp)) return false;

  // Enforce 7-day token expiration
  const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
  const now = Date.now();
  if (now - timestamp > SEVEN_DAYS_MS || timestamp > now + 60000) {
    return false;
  }

  try {
    const enc = new TextEncoder();
    const key = await getHmacKey(getBypassSecret());
    const signatureBytes = new Uint8Array(
      sigHex.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) || []
    );

    return crypto.subtle.verify("HMAC", key, signatureBytes, enc.encode(timestampHex));
  } catch {
    return false;
  }
}
