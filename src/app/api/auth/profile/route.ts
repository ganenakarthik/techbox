import { NextResponse } from "next/server";
import { sql, inMemoryUsers } from "@/lib/neon";
import { requireAuth } from "@/lib/auth";
import { sanitizeInput } from "@/lib/security";

export async function GET(req: Request) {
  const { session, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  return NextResponse.json({
    success: true,
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      phone: session.user.phone,
      role: session.user.role,
      avatar: (session.user as any).avatar || "/avatars/avatar-maker-default.jpg",
    },
  });
}

export async function PATCH(req: Request) {
  try {
    const { session, errorResponse } = await requireAuth(req);
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const name = body.name ? sanitizeInput(String(body.name).trim()) : undefined;
    const phone = body.phone ? sanitizeInput(String(body.phone).trim().replace(/\D/g, "")) : undefined;
    const gstin = body.gstin ? sanitizeInput(String(body.gstin).trim().toUpperCase()) : undefined;
    const avatar = body.avatar ? sanitizeInput(String(body.avatar).trim()) : undefined;

    const userId = session.user.id;

    if (sql) {
      try {
        if (avatar) {
          await sql`UPDATE users SET avatar = ${avatar}, updated_at = CURRENT_TIMESTAMP WHERE id = ${userId}`;
        }
        if (name && phone) {
          await sql`UPDATE users SET name = ${name}, phone = ${phone}, gstin = ${gstin || null}, updated_at = CURRENT_TIMESTAMP WHERE id = ${userId}`;
        } else if (name) {
          await sql`UPDATE users SET name = ${name}, gstin = ${gstin || null}, updated_at = CURRENT_TIMESTAMP WHERE id = ${userId}`;
        } else if (phone) {
          await sql`UPDATE users SET phone = ${phone}, gstin = ${gstin || null}, updated_at = CURRENT_TIMESTAMP WHERE id = ${userId}`;
        }
      } catch (err) {
        console.warn("Neon user profile update fallback:", err);
      }
    }

    const inMem = inMemoryUsers.find((u) => u.id === userId || u.email.toLowerCase() === session.user.email.toLowerCase());
    if (inMem) {
      if (name) inMem.name = name;
      if (phone) inMem.phone = phone;
      if (avatar) inMem.avatar = avatar;
    }

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully!",
      user: {
        id: session.user.id,
        name: name || session.user.name,
        email: session.user.email,
        phone: phone || session.user.phone,
        role: session.user.role,
        avatar: avatar || inMem?.avatar || (session.user as any).avatar || "/avatars/avatar-maker-default.jpg",
        gstin,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: "Error updating profile", error: err.message }, { status: 500 });
  }
}

/**
 * DPDP Act (India, 2023) Right to Erasure Endpoint:
 * Allows authenticated customers to permanently anonymize their personal data.
 */
export async function DELETE(req: Request) {
  try {
    const { session, errorResponse } = await requireAuth(req);
    if (errorResponse) return errorResponse;

    const { anonymizeUserAccountInDB } = await import("@/lib/neon");
    const { recordSecurityEvent } = await import("@/lib/security");
    const { getClientIp } = await import("@/lib/rateLimit");

    const clientIp = getClientIp(req);
    const userId = session.user.id;
    const userEmail = session.user.email;

    await anonymizeUserAccountInDB(userId);

    await recordSecurityEvent({
      eventType: "DPDP_ACCOUNT_ANONYMIZED",
      actorId: userId,
      actorEmail: userEmail,
      ip: clientIp,
      details: "Customer account anonymized per DPDP Act (India, 2023) Right-to-Erasure request",
      severity: "LOW",
    }).catch(() => {});

    const response = NextResponse.json({
      success: true,
      message: "Your account and personal data have been anonymized in compliance with DPDP regulations.",
    });

    // Invalidate and clear session cookie
    response.cookies.set("partsly_session", "", {
      path: "/",
      maxAge: 0,
      sameSite: "lax",
    });

    return response;
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: "Error processing account erasure request", error: err?.message || err },
      { status: 500 }
    );
  }
}
