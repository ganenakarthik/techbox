import { NextResponse } from "next/server";
import fs from "fs/promises";
import { requireAdmin } from "@/lib/auth";
import { inMemoryUploads } from "@/lib/manufacturingUploads";
import { getManufacturingUploadByIdFromDB } from "@/lib/db";
import { downloadFromCloudStorage, getPresignedDownloadUrl, isCloudStorageConfigured } from "@/lib/cloudStorage";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { session, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const wantsPresigned = url.searchParams.get("presigned") === "true";

  const { id } = await params;
  let uploadRecord = inMemoryUploads.find((u) => u.id === id);

  if (!uploadRecord) {
    uploadRecord = (await getManufacturingUploadByIdFromDB(id).catch(() => null)) || undefined;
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
