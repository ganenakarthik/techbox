import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { processManufacturingUpload } from "@/lib/manufacturingUploads";
import { checkRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";
import { recordSecurityEvent } from "@/lib/security";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rateLimit = await checkRateLimit({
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

    const contentType = req.headers.get("content-type") || "";
    let type: "PCB" | "3D_PRINT";
    let originalName: string;
    let buffer: Buffer;

    if (contentType.includes("application/json")) {
      const body = await req.json();
      type = body.type;
      originalName = body.fileName || (type === "PCB" ? "archive.zip" : "model.stl");
      if (!body.fileBase64) {
        return NextResponse.json({ success: false, error: "No file provided in form submission." }, { status: 400 });
      }
      buffer = Buffer.from(body.fileBase64, "base64");
    } else {
      const formData = await req.formData();
      type = formData.get("type") as "PCB" | "3D_PRINT";
      const file = formData.get("file");

      if (!file) {
        return NextResponse.json({ success: false, error: "No file provided in form submission." }, { status: 400 });
      }

      if (typeof file === "string") {
        buffer = Buffer.from(file, "binary");
        originalName = type === "PCB" ? "archive.zip" : "model.stl";
      } else if (typeof (file as any).arrayBuffer === "function") {
        const ab = await (file as any).arrayBuffer();
        buffer = Buffer.from(ab);
        originalName = (file as any).name || (type === "PCB" ? "archive.zip" : "model.stl");
      } else {
        buffer = Buffer.from(await (file as any).text(), "binary");
        originalName = (file as any).name || (type === "PCB" ? "archive.zip" : "model.stl");
      }
    }

    if (!type || (type !== "PCB" && type !== "3D_PRINT")) {
      return NextResponse.json(
        { success: false, error: "Invalid manufacturing type. Must be 'PCB' or '3D_PRINT'." },
        { status: 400 }
      );
    }

    const result = await processManufacturingUpload({
      buffer,
      originalName,
      userId,
      type,
    });

    return NextResponse.json({
      success: true,
      fileId: result.fileId,
      fileSha256: result.fileSha256,
      fileName: result.fileName,
      fileSize: result.fileSize,
      gerberReport: result.gerberReport,
      cadReport: result.cadReport,
    });
  } catch (err: any) {
    console.error("Manufacturing Upload Error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "File upload processing failed." },
      { status: 400 }
    );
  }
}
