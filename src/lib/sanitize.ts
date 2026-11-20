/**
 * Partsly Safe Input Sanitization & Entity Decoding
 * Client & Server safe (no Node.js/pg/crypto dependencies)
 */

/**
 * XSS prevention: Sanitize untrusted input strings
 * Note: Forward slashes '/' are preserved intentionally so electronics component
 * names (e.g. PIC16F877A / PIC18F4550, 3.3V/5V) do not get corrupted with &#x2F;
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

/**
 * Decodes HTML entities safely back to readable characters
 * Decodes &#x2F;, &#47;, &#x27;, &#39;, &quot;, &lt;, &gt;, and &amp;
 */
export function decodeHtmlEntities(input: string): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/&#x2F;/gi, "/")
    .replace(/&#47;/g, "/")
    .replace(/&#x27;/gi, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&");
}
