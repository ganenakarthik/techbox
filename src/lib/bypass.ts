const BYPASS_SECRET = process.env.BYPASS_SECRET || "PARTSLY_DEV_BYPASS_TOKEN_SECRET_32_CHARS";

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
  const key = await getHmacKey(BYPASS_SECRET);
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

  const enc = new TextEncoder();
  const key = await getHmacKey(BYPASS_SECRET);
  const signatureBytes = new Uint8Array(
    sigHex.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) || []
  );

  return crypto.subtle.verify("HMAC", key, signatureBytes, enc.encode(timestampHex));
}
