import { NextResponse } from "next/server";
import { submitBOMRFQToDB } from "@/lib/neon";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";
import { checkRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rateLimit = await checkRateLimit({
    key: `rfq_bom:${clientIp}`,
    limit: 15,
    windowMs: 10 * 60 * 1000, // 15 RFQ submissions per 10 minutes per IP
  });

  if (!rateLimit.success) {
    await recordSecurityEvent({
      eventType: "RATE_LIMIT_EXCEEDED",
      ip: clientIp,
      actorEmail: null,
      details: "Excessive BOM RFQ submissions",
      severity: "MEDIUM",
    }).catch(() => {});
    return createRateLimitResponse(rateLimit.resetMs, "Too many RFQ requests. Please wait a moment.");
  }

  try {
    const body = await request.json().catch(() => ({}));
    let { bomItems, totalTargetPrice, contactEmail, projectName, contactName, phone, notes, fileName, tier } = body;

    const cleanEmail = contactEmail ? sanitizeInput(String(contactEmail).trim().toLowerCase()) : "";
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json({ success: false, error: "Please provide a valid contact email address." }, { status: 400 });
    }

    const cleanProject = projectName ? sanitizeInput(String(projectName).trim()).slice(0, 150) : "";
    const cleanNotes = notes ? sanitizeInput(String(notes).trim()).slice(0, 1000) : "";
    const cleanContactName = contactName ? sanitizeInput(String(contactName).trim()).slice(0, 100) : "";

    if (!bomItems || !Array.isArray(bomItems) || bomItems.length === 0) {
      if (cleanProject || cleanNotes || fileName) {
        bomItems = [
          {
            partNumber: cleanProject || "Custom Hardware Assembly",
            description: `${fileName ? `[File: ${sanitizeInput(String(fileName)).slice(0, 80)}] ` : ""}${tier ? `[Tier: ${sanitizeInput(String(tier)).slice(0, 30)}] ` : ""}${cleanNotes || "Custom Engineering Project Specification"}`,
            quantity: 1,
            targetPrice: Math.max(0, Number(totalTargetPrice) || 0),
          },
        ];
      } else {
        return NextResponse.json({ success: false, error: "BOM items or project specifications are required." }, { status: 400 });
      }
    }

    if (bomItems.length > 500) {
      return NextResponse.json({ success: false, error: "BOM list exceeds maximum limit of 500 items per request." }, { status: 400 });
    }

    const sanitizedBomItems = bomItems.map((item: any) => ({
      partNumber: sanitizeInput(String(item.partNumber || "")).slice(0, 80),
      description: sanitizeInput(String(item.description || "")).slice(0, 300),
      quantity: Math.min(100000, Math.max(1, Math.floor(Number(item.quantity) || 1))),
      targetPrice: Math.max(0, Number(item.targetPrice) || 0),
      ...(item.stockStatus ? { stockStatus: item.stockStatus } : {}),
      ...(item.leadTime ? { leadTime: sanitizeInput(String(item.leadTime)).slice(0, 50) } : {}),
    }));

    const finalEmail = cleanEmail || (cleanContactName ? `${cleanContactName.replace(/\s+/g, "").toLowerCase()}@partsly.in` : "engineer@partsly.in");

    const rfq = await submitBOMRFQToDB({
      bomItems: sanitizedBomItems,
      totalTargetPrice: Math.max(0, Number(totalTargetPrice) || 0),
      contactEmail: finalEmail,
    });

    return NextResponse.json({
      success: true,
      message: "Project RFQ successfully submitted to Partsly Build Desk. An itemized engineering proposal will be sent following engineering review.",
      rfq,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
