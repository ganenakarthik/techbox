import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  isCloudStorageConfigured,
  getStorageProvider,
  uploadToCloudStorage,
  downloadFromCloudStorage,
  getPresignedDownloadUrl,
} from "./cloudStorage";

describe("Cloud Object Storage Engine (Cloudflare R2 & AWS S3)", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("reports unconfigured when no cloud storage env vars exist", () => {
    delete process.env.R2_ACCOUNT_ID;
    delete process.env.R2_ACCESS_KEY_ID;
    delete process.env.R2_SECRET_ACCESS_KEY;
    delete process.env.R2_BUCKET_NAME;
    delete process.env.AWS_S3_BUCKET_NAME;
    delete process.env.AWS_ACCESS_KEY_ID;
    delete process.env.AWS_SECRET_ACCESS_KEY;

    expect(isCloudStorageConfigured()).toBe(false);
    expect(getStorageProvider()).toBe("LOCAL");
  });

  it("throws a descriptive error when trying to upload without cloud storage configured", async () => {
    await expect(
      uploadToCloudStorage({
        key: "test/file.zip",
        buffer: Buffer.from("test"),
      })
    ).rejects.toThrow(/No cloud object storage configured/);
  });

  it("throws when downloading without cloud storage configured", async () => {
    await expect(downloadFromCloudStorage("r2://bucket/key")).rejects.toThrow(
      /No cloud object storage configured/
    );
  });

  it("throws when requesting presigned URL without cloud storage configured", async () => {
    await expect(getPresignedDownloadUrl("r2://bucket/key")).rejects.toThrow(
      /No cloud object storage configured/
    );
  });
});
