import { NextResponse } from "next/server";
import fs from "fs/promises";
import { requireAdmin } from "@/lib/auth";
import { inMemoryUploads } from "@/lib/manufacturingUploads";
import { pool } from "@/lib/neon";
import { downloadFromCloudStorage, getPresignedDownloadUrl, isCloudStorageConfigured } from "@/lib/cloudStorage";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { session, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const wantsPresigned = url.searchParams.get("presigned") === "true";

  const { id } = await params;
  let uploadRecord = inMemoryUploads.find((u) => u.id === id);

  if (!uploadRecord && pool) {
    const client = await pool.connect();
    try {
      const res = await client.query(`SELECT * FROM manufacturing_uploads WHERE id = $1 LIMIT 1`, [id]);
      if (res.rows.length > 0) {
        uploadRecord = {
          id: res.rows[0].id,
          userId: res.rows[0].user_id,
          type: res.rows[0].type,
          fileName: res.rows[0].original_name,
          fileSize: res.rows[0].file_size,
          fileSha256: res.rows[0].file_sha256,
          storagePath: res.rows[0].storage_path,
          createdAt: res.rows[0].created_at,
          fileBuffer: res.rows[0].file_data ? Buffer.from(res.rows[0].file_data) : undefined,
        };
      }
    } finally {
      client.release();
    }
  }

  if (!uploadRecord) {
    return NextResponse.json({ success: false, message: "Manufacturing file record not found" }, { status: 404 });
  }

  const isCloudUri =
    uploadRecord.storagePath.startsWith("r2://") ||
    uploadRecord.storagePath.startsWith("s3://") ||
    uploadRecord.storagePath.startsWith("custom://");

  try {
    // 1. Cloud Object Storage Download Handling
    if (isCloudUri || isCloudStorageConfigured()) {
      if (wantsPresigned) {
        const presignedUrl = await getPresignedDownloadUrl(uploadRecord.storagePath, 900);
        return NextResponse.json({ success: true, downloadUrl: presignedUrl, expiresInSeconds: 900 });
      }

      const fileBuffer = await downloadFromCloudStorage(uploadRecord.storagePath);
      return new Response(new Uint8Array(fileBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": `attachment; filename="${uploadRecord.fileName}"`,
          "Content-Length": String(fileBuffer.length),
        },
      });
    }

    // 2. Database BYTEA or In-Memory buffer fallback
    if (uploadRecord.fileBuffer) {
      return new Response(new Uint8Array(uploadRecord.fileBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": `attachment; filename="${uploadRecord.fileName}"`,
          "Content-Length": String(uploadRecord.fileBuffer.length),
        },
      });
    }

    // 3. Local Filesystem Fallback
    const fileBuffer = await fs.readFile(uploadRecord.storagePath);
    return new Response(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${uploadRecord.fileName}"`,
        "Content-Length": String(uploadRecord.fileSize),
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: "Underlying file not accessible", error: err.message },
      { status: 404 }
    );
  }
}
