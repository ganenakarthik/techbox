import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { processManufacturingUpload } from "@/lib/manufacturingUploads";
import { checkRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";
import { recordSecurityEvent } from "@/lib/security";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rateLimit = checkRateLimit({
      key: `upload:${clientIp}`,
      limit: 20,
      windowMs: 10 * 60 * 1000, // 20 uploads per 10 minutes per IP
    });

    if (!rateLimit.success) {
      await recordSecurityEvent({
        eventType: "RATE_LIMIT_EXCEEDED",
        ip: clientIp,
        actorEmail: null,
        details: "Too many file upload attempts",
        severity: "HIGH",
      }).catch((err) => {
        console.warn("[SECURITY AUDIT TELEMETRY FAILED]", err?.message || err);
      });
      return createRateLimitResponse(rateLimit.resetMs, "Too many file uploads. Please wait a moment.");
    }

    const session = await getSessionUser(req);
    const userId = session?.user?.id || `guest_${clientIp.replace(/[^a-zA-Z0-9]/g, "_")}`;

    const formData = await req.formData();
    const type = formData.get("type") as string;
    const file = formData.get("file") as File | null;

    if (!type || (type !== "PCB" && type !== "3D_PRINT")) {
      return NextResponse.json(
        { success: false, error: "Invalid manufacturing type. Must be 'PCB' or '3D_PRINT'." },
        { status: 400 }
      );
    }

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided in form submission." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await processManufacturingUpload({
      buffer,
      originalName: file.name,
      userId,
      type,
    });

    return NextResponse.json({
      success: true,
      fileId: result.fileId,
      fileSha256: result.fileSha256,
      fileName: result.fileName,
      fileSize: result.fileSize,
    });
  } catch (err: any) {
    console.error("Manufacturing Upload Error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "File upload processing failed." },
      { status: 400 }
    );
  }
}
