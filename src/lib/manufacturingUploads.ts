import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { pool, sql } from "@/lib/neon";
import { isCloudStorageConfigured, uploadToCloudStorage } from "@/lib/cloudStorage";
import { validateGerberArchive } from "@/lib/gerberValidator";

export const MAX_UPLOAD_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_ZIP_UNCOMPRESSED_BYTES = 100 * 1024 * 1024; // 100 MB max expanded size (anti zip-bomb)
export const MAX_ZIP_ENTRIES = 100;

export interface UploadedFileRecord {
  id: string;
  userId: string;
  type: "PCB" | "3D_PRINT";
  fileName: string;
  fileSize: number;
  fileSha256: string;
  storagePath: string;
  fileBuffer?: Buffer;
  createdAt: string;
}

export const inMemoryUploads: UploadedFileRecord[] = [];

/**
 * Validates a Gerber ZIP archive using magic bytes and central directory limits
 */
export function validateGerberZip(buf: Buffer): { isValid: boolean; error?: string; fileCount?: number } {
  if (buf.length < 22) {
    return { isValid: false, error: "File too small to be a valid ZIP archive." };
  }

  // Magic bytes check (PK\x03\x04 or PK\x05\x06)
  if (buf[0] !== 0x50 || buf[1] !== 0x4b) {
    return { isValid: false, error: "Invalid file signature. File is not a valid ZIP archive." };
  }

  // Find End of Central Directory Record (EOCD) from the end of the buffer
  let eocdOffset = -1;
  const maxSearch = Math.min(buf.length, 65557);
  for (let i = buf.length - 22; i >= buf.length - maxSearch; i--) {
    if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 0x05 && buf[i + 3] === 0x06) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset === -1) {
    return { isValid: false, error: "Corrupted ZIP archive: Missing End of Central Directory record." };
  }

  const totalEntries = buf.readUInt16LE(eocdOffset + 10);
  const cdSize = buf.readUInt32LE(eocdOffset + 12);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);

  if (totalEntries > MAX_ZIP_ENTRIES) {
    return {
      isValid: false,
      error: `ZIP contains too many files (${totalEntries}). Maximum allowed is ${MAX_ZIP_ENTRIES} entries to prevent zip bombs.`,
    };
  }

  if (cdOffset + cdSize > buf.length) {
    return { isValid: false, error: "Corrupted ZIP Central Directory bounds." };
  }

  // Traverse Central Directory headers to check total uncompressed size and path traversal
  let currentOffset = cdOffset;
  let totalUncompressed = 0;

  for (let i = 0; i < totalEntries; i++) {
    if (currentOffset + 46 > buf.length) break;
    if (buf[currentOffset] !== 0x50 || buf[currentOffset + 1] !== 0x4b) break;

    const uncompressedSize = buf.readUInt32LE(currentOffset + 24);
    const fileNameLength = buf.readUInt16LE(currentOffset + 28);
    const extraLength = buf.readUInt16LE(currentOffset + 30);
    const commentLength = buf.readUInt16LE(currentOffset + 32);

    totalUncompressed += uncompressedSize;
    if (totalUncompressed > MAX_ZIP_UNCOMPRESSED_BYTES) {
      return {
        isValid: false,
        error: `Uncompressed size exceeds ${MAX_ZIP_UNCOMPRESSED_BYTES / (1024 * 1024)}MB. Potential ZIP bomb detected.`,
      };
    }

    const fileName = buf.toString("utf-8", currentOffset + 46, currentOffset + 46 + fileNameLength);
    if (fileName.includes("..") || fileName.startsWith("/") || fileName.startsWith("\\")) {
      return { isValid: false, error: "ZIP contains unsafe relative path traversal characters." };
    }

    currentOffset += 46 + fileNameLength + extraLength + commentLength;
  }

  return { isValid: true, fileCount: totalEntries };
}

/**
 * Validates a 3D CAD model (.stl, .step, .3mf) by inspecting file headers
 */
export function validateCadModel(buf: Buffer, fileName: string): { isValid: boolean; error?: string; format?: string } {
  const ext = path.extname(fileName).toLowerCase();

  if (ext === ".stl") {
    // 1. Binary STL check
    if (buf.length >= 84) {
      const triangleCount = buf.readUInt32LE(80);
      const expectedBinarySize = 84 + triangleCount * 50;
      if (buf.length === expectedBinarySize) {
        return { isValid: true, format: "BINARY_STL" };
      }
    }

    // 2. ASCII STL check
    const header = buf.toString("utf-8", 0, Math.min(buf.length, 512)).trim().toLowerCase();
    if (header.startsWith("solid")) {
      return { isValid: true, format: "ASCII_STL" };
    }

    return { isValid: false, error: "Invalid STL format. File must be a valid binary or ASCII STL model." };
  }

  if (ext === ".step" || ext === ".stp") {
    const head = buf.toString("utf-8", 0, Math.min(buf.length, 256)).trim();
    if (head.startsWith("ISO-10303-21;") || head.includes("ISO-10303-21;")) {
      return { isValid: true, format: "STEP_CAD" };
    }
    return { isValid: false, error: "Invalid STEP format. Missing ISO-10303-21 standard CAD header." };
  }

  if (ext === ".3mf") {
    // 3MF is an OPC/ZIP package
    if (buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b) {
      return { isValid: true, format: "3MF_PACKAGE" };
    }
    return { isValid: false, error: "Invalid 3MF file: missing package header." };
  }

  return { isValid: false, error: `Unsupported CAD file extension: ${ext}` };
}

/**
 * Process and persist an uploaded manufacturing file
 */
export async function processManufacturingUpload({
  buffer,
  originalName,
  userId,
  type,
}: {
  buffer: Buffer;
  originalName: string;
  userId: string;
  type: "PCB" | "3D_PRINT";
}): Promise<{
  fileId: string;
  fileSha256: string;
  fileName: string;
  fileSize: number;
  gerberReport?: any;
  cadReport?: any;
}> {
  if (buffer.length > MAX_UPLOAD_SIZE_BYTES) {
    throw new Error(`File exceeds maximum allowed size of ${MAX_UPLOAD_SIZE_BYTES / (1024 * 1024)}MB.`);
  }

  let gerberReport: any = null;
  let cadReport: any = null;

  // Content validation
  if (type === "PCB") {
    const zipCheck = validateGerberZip(buffer);
    if (!zipCheck.isValid) {
      throw new Error(zipCheck.error || "Invalid ZIP archive");
    }
    const check = validateGerberArchive(buffer);
    if (!check.isValid) {
      throw new Error(check.error || "Invalid Gerber archive");
    }
    gerberReport = check;
  } else if (type === "3D_PRINT") {
    const check = validateCadModel(buffer, originalName);
    if (!check.isValid) {
      throw new Error(check.error || "Invalid 3D CAD model");
    }
    cadReport = check;
  }

  // Compute cryptographic SHA-256 hash of the uploaded payload
  const fileSha256 = crypto.createHash("sha256").update(buffer).digest("hex");
  const fileId = `UPL-${type}-${crypto.randomUUID()}`;
  const safeExt = path.extname(originalName).toLowerCase() || (type === "PCB" ? ".zip" : ".stl");

  let finalStoragePath: string;
  const isCloudActive = isCloudStorageConfigured();

  // 1. Primary: Cloudflare R2 / AWS S3 Private Object Storage
  if (isCloudActive) {
    const cloudKey = `manufacturing/${userId}/${fileId}${safeExt}`;
    const contentType = type === "PCB" ? "application/zip" : "model/stl";
    const uploadRes = await uploadToCloudStorage({
      key: cloudKey,
      buffer,
      contentType,
      metadata: {
        userId,
        fileSha256,
        originalName,
        type,
      },
    });
    finalStoragePath = uploadRes.storageUri;
  } else {
    // 2. Secondary Local Disk Fallback (Local Dev & Offline Testing)
    const storageDir = path.join(process.cwd(), "storage", "private", "manufacturing", userId);
    const targetPath = path.join(storageDir, `${fileId}${safeExt}`);
    await fs.mkdir(storageDir, { recursive: true }).catch(() => {});
    await fs.writeFile(targetPath, buffer).catch(() => {});
    finalStoragePath = targetPath;
  }

  const record: UploadedFileRecord = {
    id: fileId,
    userId,
    type,
    fileName: originalName,
    fileSize: buffer.length,
    fileSha256,
    storagePath: finalStoragePath,
    fileBuffer: buffer,
    createdAt: new Date().toISOString(),
  };

  inMemoryUploads.unshift(record);

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query(
        `INSERT INTO manufacturing_uploads (id, user_id, type, original_name, file_size, file_sha256, storage_path, file_data, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now())`,
        [fileId, userId, type, originalName, buffer.length, fileSha256, finalStoragePath, isCloudActive ? null : buffer]
      );
    } catch (err) {
      console.warn("Neon upload insert note:", err);
    } finally {
      client.release();
    }
  }

  return {
    fileId,
    fileSha256,
    fileName: originalName,
    fileSize: buffer.length,
    gerberReport,
    cadReport,
  };
}
