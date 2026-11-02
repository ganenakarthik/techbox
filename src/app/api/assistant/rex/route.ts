import { NextResponse } from "next/server";
import { getOrdersFromDB } from "@/lib/neon";
import { getSessionUser } from "@/lib/auth";
import { queryRexAgent } from "@/lib/rexAiBrain";

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    const query = String(message || "").trim();

    // 1. Order Status check (Preserve authenticated order queries)
    const lowerQuery = query.toLowerCase();
    if (lowerQuery.includes("order") || (lowerQuery.includes("status") && !lowerQuery.includes("pin")) || lowerQuery.includes("track")) {
      const session = await getSessionUser(req);
      if (session) {
        const orders = await getOrdersFromDB(session.user.email);
        if (orders.length > 0) {
          const latest = orders[0];
          return NextResponse.json({
            reply: `Found your latest order #${latest.id} placed on ${new Date(latest.createdAt).toLocaleDateString("en-IN")}. Current status is: [${latest.status}]. Total: ₹${latest.grandTotal}.`,
            suggestions: ["Track another order", "View components in catalog", "Show ESP32 Pinout"],
          });
        }
      }
      return NextResponse.json({
        reply: "To check your order status, please sign in with your email or mobile number, or head to the Orders & Account tab.",
        suggestions: ["Sign In", "Browse Microcontrollers", "Explore Projects"],
      });
    }

    // 2. Delegate to Rex AI Hardware Brain Engine
    const rexResponse = queryRexAgent(query);
    return NextResponse.json(rexResponse);
  } catch (error: any) {
    return NextResponse.json({
      reply: "🦖 Rex is recalibrating sensors and recharging the power rail! Please ask again in a moment.",
      error: error.message,
      suggestions: ["Show ESP32 Pinout", "Explore Project Kits", "Search Catalog"],
    });
  }
}
