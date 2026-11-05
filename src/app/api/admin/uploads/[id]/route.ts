import { NextResponse } from "next/server";
import fs from "fs/promises";
import { requireAdmin } from "@/lib/auth";
import { inMemoryUploads } from "@/lib/manufacturingUploads";
import { pool } from "@/lib/neon";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { session, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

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
        };
      }
    } finally {
      client.release();
    }
  }

  if (!uploadRecord) {
    return NextResponse.json({ success: false, message: "Manufacturing file record not found" }, { status: 404 });
  }

  try {
    const fileBuffer = await fs.readFile(uploadRecord.storagePath);
    return new Response(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${uploadRecord.fileName}"`,
        "Content-Length": String(uploadRecord.fileSize),
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: "Underlying file not accessible on disk" }, { status: 404 });
  }
}
