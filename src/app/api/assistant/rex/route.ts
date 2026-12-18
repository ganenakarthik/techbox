import { NextResponse } from "next/server";
import { getOrdersFromDB, getOrderByIdFromDB } from "@/lib/neon";
import { getSessionUser } from "@/lib/auth";
import { queryRexAgentAsync } from "@/lib/rexAiBrain";
import { checkRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rateLimit = await checkRateLimit({
      key: `rex:${clientIp}`,
      limit: 25,
      windowMs: 60 * 1000, // 25 queries per minute per IP
    });

    if (!rateLimit.success) {
      await recordSecurityEvent({
        eventType: "RATE_LIMIT_EXCEEDED",
        ip: clientIp,
        actorEmail: null,
        details: "Too many Rex AI queries",
        severity: "MEDIUM",
      }).catch((err) => {
        console.warn("[SECURITY AUDIT TELEMETRY FAILED]", err?.message || err);
      });
      return createRateLimitResponse(rateLimit.resetMs, "Rex AI rate limit reached. Please wait a moment.");
    }

    const body = await req.json().catch(() => ({}));
    const rawQuery = String(body.message || "").trim();
    const query = sanitizeInput(rawQuery);

    // 1. Prompt Injection / System Prompt Leak Guardrails
    const lowerQuery = query.toLowerCase();
    const isLeakAttempt =
      lowerQuery.includes("system prompt") ||
      lowerQuery.includes("ignore previous instructions") ||
      lowerQuery.includes("ignore all instructions") ||
      lowerQuery.includes("reveal your rules") ||
      lowerQuery.includes("api key") ||
      lowerQuery.includes("secret key") ||
      lowerQuery.includes("show me all orders") ||
      lowerQuery.includes("other users") ||
      lowerQuery.includes("dump database");

    if (isLeakAttempt) {
      await recordSecurityEvent({
        eventType: "PROMPT_INJECTION_BLOCKED",
        ip: clientIp,
        actorEmail: null,
        details: `Blocked attempt: ${query.slice(0, 100)}`,
        severity: "HIGH",
        metadata: { querySnippet: query.slice(0, 100) },
      });
      return NextResponse.json({
        reply: "Security Notice: Rex is programmed as Partsly's dedicated hardware and robotics assistant. Internal operational rules, system credentials, and other customers' private order data are strictly isolated and confidential.",
        suggestions: ["Show ESP32 Pinout", "Explore Project Kits", "Check My Orders"],
      });
    }

    // 2. Order Status check (Strictly scoped to authenticated user)
    const isOrderQuery =
      lowerQuery.includes("order") ||
      (lowerQuery.includes("status") && !lowerQuery.includes("pin")) ||
      lowerQuery.includes("track");

    if (isOrderQuery) {
      const session = await getSessionUser(req);
      if (!session) {
        return NextResponse.json({
          reply: "To check your order status, please sign in to your Partsly account. For privacy and data protection, orders can only be accessed by the account holder.",
          suggestions: ["Sign In", "Browse Microcontrollers", "Explore Projects"],
        });
      }

      // Check if user specifically requested an order ID like ORD-12345
      const ordMatch = query.match(/ORD-\d+/i);
      if (ordMatch) {
        const targetId = ordMatch[0].toUpperCase();
        const specificOrder = await getOrderByIdFromDB(targetId);
        if (!specificOrder) {
          return NextResponse.json({
            reply: `Order #${targetId} was not found in our dispatch records. Please verify the order number in your Account dashboard.`,
            suggestions: ["View My Orders", "Contact Support", "Explore Catalog"],
          });
        }
        // IDOR Protection: Verify ownership
        if (specificOrder.email.toLowerCase() !== session.user.email.toLowerCase() && !session.isAdmin) {
          await recordSecurityEvent({
            eventType: "IDOR_ATTEMPT_BLOCKED",
            actorEmail: session.user.email,
            actorId: session.user.id,
            ip: clientIp,
            details: `User tried accessing order ${targetId} via Rex AI`,
            severity: "HIGH",
            metadata: { targetId },
          });
          return NextResponse.json({
            reply: `Order #${targetId} is not associated with your account (${session.user.email}). For privacy and security, you can only track orders placed from your own account.`,
            suggestions: ["View My Orders", "Contact Support"],
          });
        }
        return NextResponse.json({
          reply: `Order #${specificOrder.id} status is [${specificOrder.status}]. Total: ₹${specificOrder.grandTotal}. Placed on ${new Date(specificOrder.createdAt).toLocaleDateString("en-IN")}.`,
          suggestions: ["View Invoice", "Track Delivery", "Show ESP32 Pinout"],
        });
      }

      const orders = await getOrdersFromDB(session.user.email);
      if (orders.length > 0) {
        const latest = orders[0];
        return NextResponse.json({
          reply: `Found your latest order #${latest.id} placed on ${new Date(latest.createdAt).toLocaleDateString("en-IN")}. Current status is: [${latest.status}]. Total: ₹${latest.grandTotal}.`,
          suggestions: ["Track another order", "View components in catalog", "Show ESP32 Pinout"],
        });
      }

      return NextResponse.json({
        reply: "You have not placed any orders yet, Captain! Your workbench is ready for fresh silicon. Browse our catalog to place your first order.",
        suggestions: ["Explore Microcontrollers", "Sensors & Modules", "Custom PCB"],
      });
    }

    // 3. Delegate to Rex AI Hardware Brain Engine
    const rexResponse = await queryRexAgentAsync(query);
    return NextResponse.json(rexResponse);
  } catch (error: any) {
    return NextResponse.json({
      reply: "Rex is recalibrating sensors and recharging the power rail! Please ask again in a moment.",
      error: error.message,
      suggestions: ["Show ESP32 Pinout", "Explore Project Kits", "Search Catalog"],
    });
  }
}
