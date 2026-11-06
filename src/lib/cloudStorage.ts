import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

interface CloudStorageConfig {
  bucket: string;
  client: S3Client;
  provider: "R2" | "S3" | "CUSTOM";
}

let cachedConfig: CloudStorageConfig | null = null;
let configChecked = false;

function getStorageConfig(): CloudStorageConfig | null {
  if (configChecked) return cachedConfig;
  configChecked = true;

  // 1. Cloudflare R2 Configuration
  const r2AccountId = process.env.R2_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID;
  const r2AccessKey = process.env.R2_ACCESS_KEY_ID;
  const r2SecretKey = process.env.R2_SECRET_ACCESS_KEY;
  const r2Bucket = process.env.R2_BUCKET_NAME || process.env.CLOUDFLARE_R2_BUCKET;

  if (r2AccountId && r2AccessKey && r2SecretKey && r2Bucket) {
    const client = new S3Client({
      region: "auto",
      endpoint: `https://${r2AccountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: r2AccessKey,
        secretAccessKey: r2SecretKey,
      },
    });

    cachedConfig = {
      bucket: r2Bucket,
      client,
      provider: "R2",
    };
    return cachedConfig;
  }

  // 2. Generic AWS S3 or Compatible Endpoint (Supabase, Backblaze B2, MinIO)
  const s3Bucket = process.env.AWS_S3_BUCKET_NAME || process.env.S3_BUCKET_NAME;
  const s3AccessKey = process.env.AWS_ACCESS_KEY_ID || process.env.S3_ACCESS_KEY_ID;
  const s3SecretKey = process.env.AWS_SECRET_ACCESS_KEY || process.env.S3_SECRET_ACCESS_KEY;
  const s3Region = process.env.AWS_REGION || process.env.S3_REGION || "ap-south-1";
  const s3Endpoint = process.env.AWS_ENDPOINT || process.env.S3_ENDPOINT;

  if (s3Bucket && s3AccessKey && s3SecretKey) {
    const client = new S3Client({
      region: s3Region,
      ...(s3Endpoint ? { endpoint: s3Endpoint } : {}),
      credentials: {
        accessKeyId: s3AccessKey,
        secretAccessKey: s3SecretKey,
      },
    });

    cachedConfig = {
      bucket: s3Bucket,
      client,
      provider: s3Endpoint ? "CUSTOM" : "S3",
    };
    return cachedConfig;
  }

  return null;
}

export function isCloudStorageConfigured(): boolean {
  return Boolean(getStorageConfig());
}

export function getStorageProvider(): "R2" | "S3" | "CUSTOM" | "LOCAL" {
  const conf = getStorageConfig();
  return conf ? conf.provider : "LOCAL";
}

/**
 * Uploads a buffer directly to private Cloudflare R2 / AWS S3
 */
export async function uploadToCloudStorage({
  key,
  buffer,
  contentType = "application/octet-stream",
  metadata = {},
}: {
  key: string;
  buffer: Buffer;
  contentType?: string;
  metadata?: Record<string, string>;
}): Promise<{ storageUri: string; provider: string }> {
  const config = getStorageConfig();
  if (!config) {
    throw new Error("No cloud object storage configured (R2_ACCOUNT_ID or AWS_ACCESS_KEY_ID required).");
  }

  const cleanKey = key.replace(/^\/+/, "");
  await config.client.send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: cleanKey,
      Body: buffer,
      ContentType: contentType,
      Metadata: metadata,
    })
  );

  return {
    storageUri: `${config.provider.toLowerCase()}://${config.bucket}/${cleanKey}`,
    provider: config.provider,
  };
}

/**
 * Downloads a file buffer from Cloudflare R2 / AWS S3
 */
export async function downloadFromCloudStorage(key: string): Promise<Buffer> {
  const config = getStorageConfig();
  if (!config) {
    throw new Error("No cloud object storage configured.");
  }

  const cleanKey = key.replace(/^(r2|s3|custom):\/\/[^/]+\//, "").replace(/^\/+/, "");
  const response = await config.client.send(
    new GetObjectCommand({
      Bucket: config.bucket,
      Key: cleanKey,
    })
  );

  if (!response.Body) {
    throw new Error("Empty body received from cloud storage.");
  }

  const chunks: Uint8Array[] = [];
  // response.Body in Node S3 SDK implements AsyncIterable
  for await (const chunk of response.Body as AsyncIterable<Uint8Array>) {
    chunks.push(chunk);
  }

  return Buffer.concat(chunks);
}

/**
 * Generates a short-lived presigned download URL for private staff download
 */
export async function getPresignedDownloadUrl(
  key: string,
  expiresInSeconds: number = 900 // 15 minutes default
): Promise<string> {
  const config = getStorageConfig();
  if (!config) {
    throw new Error("No cloud object storage configured.");
  }

  const cleanKey = key.replace(/^(r2|s3|custom):\/\/[^/]+\//, "").replace(/^\/+/, "");
  const command = new GetObjectCommand({
    Bucket: config.bucket,
    Key: cleanKey,
  });

  return await getSignedUrl(config.client, command, { expiresIn: expiresInSeconds });
}

/**
 * Deletes an object from cloud storage
 */
export async function deleteFromCloudStorage(key: string): Promise<boolean> {
  const config = getStorageConfig();
  if (!config) return false;

  const cleanKey = key.replace(/^(r2|s3|custom):\/\/[^/]+\//, "").replace(/^\/+/, "");
  try {
    await config.client.send(
      new DeleteObjectCommand({
        Bucket: config.bucket,
        Key: cleanKey,
      })
    );
    return true;
  } catch {
    return false;
  }
}
