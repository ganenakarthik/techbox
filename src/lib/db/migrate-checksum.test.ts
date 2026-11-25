import { describe, it, expect } from "vitest";
import crypto from "crypto";

function computeFileChecksum(content: string): string {
  const normalized = content.replace(/\r\n/g, "\n");
  return crypto.createHash("sha256").update(normalized, "utf8").digest("hex");
}

describe("Migration Checksum Integrity (Task 3)", () => {
  it("normalizes CRLF to LF to produce deterministic SHA-256 hashes across operating systems", () => {
    const unixText = "CREATE TABLE test (\n  id SERIAL PRIMARY KEY\n);\n";
    const winText = "CREATE TABLE test (\r\n  id SERIAL PRIMARY KEY\r\n);\r\n";

    const hashUnix = computeFileChecksum(unixText);
    const hashWin = computeFileChecksum(winText);

    expect(hashUnix).toBe(hashWin);
    expect(hashUnix).toMatch(/^[a-f0-9]{64}$/);
  });

  it("detects any modification to migration file content (tamper detection)", () => {
    const originalMigration = "CREATE TABLE audit_log (id UUID PRIMARY KEY);";
    const alteredMigration = "CREATE TABLE audit_log (id UUID PRIMARY KEY, extra TEXT);";

    const originalHash = computeFileChecksum(originalMigration);
    const alteredHash = computeFileChecksum(alteredMigration);

    expect(originalHash).not.toBe(alteredHash);
  });
});
