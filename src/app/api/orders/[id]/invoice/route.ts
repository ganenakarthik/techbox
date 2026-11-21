import { NextResponse } from "next/server";
import { getOrderByIdFromDB } from "@/lib/neon";
import { requireAuth, getSessionUser } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";
import {
  verifyGuestTrackingToken,
  maskPhoneNumber,
  maskEmail,
  maskAddress,
} from "@/lib/guestPrivacy";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  const clientIp = getClientIp(request);
  try {
    const params = await props.params;
    const orderId = sanitizeInput(params.id);

    if (!orderId) {
      return NextResponse.json(
        { success: false, message: "Valid Order ID is required." },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(request.url);
    const guestEmail = searchParams.get("email");

    // 1. Fetch Order from DB
    const order = await getOrderByIdFromDB(orderId);
    if (!order) {
      // If neither guest match nor order exists, enforce auth first if not guest
      if (!guestEmail) {
        const { session, errorResponse } = await requireAuth(request);
        if (errorResponse) return errorResponse;
      }
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    // 2. Authorization: Session (Owner/Admin) OR Verified Guest Tracking Token
    const { session, errorResponse } = await requireAuth(request);
    const isOwner =
      Boolean(session?.user?.id &&
      ((order.userId && order.userId === session.user.id) ||
        (order.email && session.user.email && order.email.toLowerCase() === session.user.email.toLowerCase())));
    const isAdmin = Boolean(session?.isAdmin);

    let isAuthorized = false;
    let isGuest = false;
    let actorEmail: string | null = session?.user?.email || null;
    let actorId: string | null = session?.user?.id || null;

    if (isOwner || isAdmin) {
      isAuthorized = true;
      isGuest = false;
    } else if (guestEmail) {
      // Guest Verification: Requires BOTH matching email AND valid cryptographic tracking token
      const token = searchParams.get("token") || request.headers.get("x-guest-tracking-token");
      const cleanGuestEmail = sanitizeInput(guestEmail.trim().toLowerCase());

      if (token && order.email && order.email.toLowerCase() === cleanGuestEmail) {
        const tokenResult = verifyGuestTrackingToken(token, order.id, order.email);
        if (tokenResult.valid) {
          isAuthorized = true;
          isGuest = true;
          actorEmail = cleanGuestEmail;
          actorId = "GUEST_VERIFIED";
        } else {
          await recordSecurityEvent({
            eventType: "INVALID_TRACKING_TOKEN",
            actorEmail: cleanGuestEmail,
            actorId: "GUEST_REJECTED",
            targetUserId: order.userId || null,
            ip: clientIp,
            details: `Guest invoice access rejected: ${tokenResult.reason}`,
            severity: "HIGH",
            metadata: { orderId, reason: tokenResult.reason },
          });
        }
      }
    } else if (errorResponse) {
      return errorResponse;
    }

    if (!isAuthorized) {
      await recordSecurityEvent({
        eventType: "IDOR_ATTEMPT_BLOCKED",
        actorEmail: actorEmail || guestEmail,
        actorId: actorId || "UNAUTHORIZED_GUEST",
        targetUserId: order.userId || null,
        ip: clientIp,
        details: `Unauthorized invoice access attempt for order ${orderId}`,
        severity: "HIGH",
        metadata: { orderId },
      });
      return NextResponse.json(
        { success: false, message: "Unauthorized. Valid guest tracking token required." },
        { status: 403 }
      );
    }

    const invoiceNo = `INV-2026-${order.id.replace("ORD-", "")}`;
    const invoiceDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    const subtotal = order.subtotal || Math.round(order.grandTotal / 1.18);
    const gstAmount = order.gstAmount || Math.round(subtotal * 0.18);
    const cgstAmount = Math.round(gstAmount / 2);
    const sgstAmount = gstAmount - cgstAmount;
    const shippingFee = order.shippingFee || 0;
    const grandTotal = order.grandTotal;

    // Systematic PII minimization: mask for guests; unmask for authenticated owners/admins
    const displayCustomerName = isGuest
      ? (order.customerName
          ? order.customerName
              .split(" ")
              .map((s: string) => (s.length > 1 ? `${s[0]}••••` : s))
              .join(" ")
          : "Customer (Guest)")
      : (order.customerName || "Customer");

    const displayEmail = isGuest ? maskEmail(order.email) : order.email;
    const displayPhone = isGuest ? maskPhoneNumber(order.phone) : (order.phone || "");
    const displayAddress = isGuest
      ? (typeof order.address === "string"
          ? "•••••••••••••••••••• (Protected for Guest Privacy)"
          : maskAddress(order.address))
      : order.address;

    const url = new URL(request.url);
    const format = url.searchParams.get("format");
    const acceptsHtml = request.headers.get("accept")?.includes("text/html");

    // Return HTML if specifically requested or browser navigation
    if (format === "html" || (acceptsHtml && format !== "json")) {
      const itemsRows = (Array.isArray(order.items) ? order.items : []).map((item: any, idx: number) => {
        const itemTotal = Number(item.price) * Number(item.quantity);
        return `
          <tr style="border-bottom: 1px solid #e5e7eb;">
            <td style="padding: 10px 8px; text-align: center; color: #6b7280;">${idx + 1}</td>
            <td style="padding: 10px 8px;">
              <div style="font-weight: 600; color: #111827;">${item.name}</div>
              <div style="font-size: 10px; color: #6b7280; font-family: monospace;">SKU: ${item.id || 'GEN-PART'}</div>
            </td>
            <td style="padding: 10px 8px; text-align: center; font-family: monospace;">85423100</td>
            <td style="padding: 10px 8px; text-align: center;">${item.quantity}</td>
            <td style="padding: 10px 8px; text-align: right; font-family: monospace;">₹${Number(item.price).toFixed(2)}</td>
            <td style="padding: 10px 8px; text-align: right; font-family: monospace; font-weight: 600;">₹${itemTotal.toFixed(2)}</td>
          </tr>
        `;
      }).join("");

      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Tax Invoice - ${invoiceNo} | Partsly Technologies</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 24px; color: #111827; background: #f9fafb; }
    .invoice-card { max-width: 800px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 16px; padding: 32px; box-shadow: 0 4px 20px rgba(0,0,0,0.04); }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #ff6a00; padding-bottom: 20px; }
    .brand { font-size: 24px; font-weight: 900; letter-spacing: -0.5px; }
    .brand span { color: #ff6a00; }
    .badge { background: #fff0e4; color: #ff6a00; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: bold; }
    .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 24px 0; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin: 20px 0; }
    th { background: #f3f4f6; padding: 10px 8px; text-align: left; font-weight: 700; color: #374151; }
    .totals { margin-left: auto; width: 280px; font-size: 12px; margin-top: 16px; }
    .totals-row { display: flex; justify-content: space-between; padding: 4px 0; }
    .grand-total { border-top: 2px solid #111827; font-weight: 800; font-size: 14px; padding-top: 8px; margin-top: 8px; }
    .btn-print { background: #ff6a00; color: white; border: none; padding: 8px 18px; border-radius: 8px; font-weight: bold; cursor: pointer; float: right; margin-bottom: 16px; }
    @media print {
      body { background: white; padding: 0; }
      .invoice-card { border: none; box-shadow: none; padding: 0; }
      .btn-print { display: none; }
    }
  </style>
</head>
<body>
  <div style="max-width: 800px; margin: 0 auto;">
    <button class="btn-print" onclick="window.print()">Print / Save PDF</button>
  </div>
  <div class="invoice-card">
    <div class="header">
      <div>
        <div class="brand">partsly<span>.in</span> <span class="badge">ORIGINAL TAX INVOICE</span></div>
        <p style="margin: 6px 0 2px 0; font-size: 12px; font-weight: 700;">PARTSLY TECHNOLOGIES</p>
        <p style="margin: 0; font-size: 11px; color: #4b5563;"><strong>Contracting Seller:</strong> Partsly Technologies</p>
        <p style="margin: 1px 0; font-size: 11px; color: #6b7280;">Madhapur, Hyderabad, Telangana - 500081, India</p>
        ${process.env.COMPANY_GSTIN ? `<p style="margin: 2px 0; font-size: 11px; color: #374151;"><strong>State Code:</strong> 36 (Telangana) • <strong>GSTIN:</strong> ${process.env.COMPANY_GSTIN}</p>` : `<p style="margin: 2px 0; font-size: 11px; color: #374151;"><strong>State:</strong> Telangana (State Code: 36)</p>`}
      </div>
      <div style="text-align: right; font-size: 12px;">
        <div><strong>Invoice No:</strong> <span style="font-family: monospace;">${invoiceNo}</span></div>
        <div style="margin: 4px 0;"><strong>Date:</strong> ${invoiceDate}</div>
        <div><strong>Order ID:</strong> <span style="font-family: monospace;">${order.id}</span></div>
        <div style="margin-top: 4px; font-size: 11px; color: #059669;"><strong>Status:</strong> ${order.status || 'VERIFIED'}</div>
      </div>
    </div>

    <div class="details-grid">
      <div style="background: #f9fafb; padding: 14px; border-radius: 10px; border: 1px solid #e5e7eb;">
        <strong style="color: #6b7280; font-size: 10px; text-transform: uppercase;">Billed &amp; Shipped To:</strong>
        <div style="font-weight: 700; margin-top: 4px; font-size: 13px;">${displayCustomerName}</div>
        <div style="color: #4b5563; margin-top: 2px;">${displayAddress}</div>
        <div style="margin-top: 4px; color: #4b5563;">Email: ${displayEmail}</div>
        ${displayPhone ? `<div style="color: #4b5563;">Phone: ${displayPhone}</div>` : ''}
      </div>

      <div style="background: #f9fafb; padding: 14px; border-radius: 10px; border: 1px solid #e5e7eb;">
        <strong style="color: #6b7280; font-size: 10px; text-transform: uppercase;">Payment &amp; Logistics:</strong>
        <div style="margin-top: 4px;"><strong>Payment Method:</strong> ${order.paymentMethod || 'Online'}</div>
        <div style="margin-top: 2px;"><strong>Ref / UTR:</strong> <span style="font-family: monospace;">${order.utrNumber || 'PRE_PAID'}</span></div>
        <div style="margin-top: 2px;"><strong>Courier Partner:</strong> ${order.courierPartner || 'Express Air Courier'}</div>
        ${order.trackingNumber ? `<div style="margin-top: 2px;"><strong>Waybill / AWB:</strong> <span style="font-family: monospace;">${order.trackingNumber}</span></div>` : ''}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width: 30px; text-align: center;">#</th>
          <th>Item Description</th>
          <th style="text-align: center;">HSN</th>
          <th style="text-align: center;">Qty</th>
          <th style="text-align: right;">Unit Rate</th>
          <th style="text-align: right;">Total Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemsRows}
      </tbody>
    </table>

    <div style="display: flex; justify-content: space-between; align-items: flex-end;">
      <div style="font-size: 11px; color: #6b7280; max-width: 440px;">
        <p style="margin: 0 0 4px 0;"><strong>Declaration:</strong></p>
        <p style="margin: 0;">We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct. Computer-generated tax invoice pursuant to Section 31 of CGST Act, 2017.</p>
      </div>

      <div class="totals">
        <div class="totals-row"><span>Taxable Amount:</span> <span>₹${subtotal.toFixed(2)}</span></div>
        <div class="totals-row"><span>CGST (9.0%):</span> <span>₹${cgstAmount.toFixed(2)}</span></div>
        <div class="totals-row"><span>SGST (9.0%):</span> <span>₹${sgstAmount.toFixed(2)}</span></div>
        <div class="totals-row"><span>Shipping &amp; Handling:</span> <span>₹${shippingFee.toFixed(2)}</span></div>
        <div class="totals-row grand-total"><span>Grand Total (INR):</span> <span>₹${grandTotal.toFixed(2)}</span></div>
      </div>
    </div>
  </div>
</body>
</html>`;

      return new NextResponse(html, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    return NextResponse.json({
      success: true,
      invoice: {
        invoiceNo,
        invoiceDate,
        orderId: order.id,
        customerName: displayCustomerName,
        email: displayEmail,
        phone: displayPhone,
        address: displayAddress,
        isGuestMasked: isGuest,
        subtotal,
        gstAmount,
        cgstAmount,
        sgstAmount,
        shippingFee,
        grandTotal,
        paymentMethod: order.paymentMethod,
        utrNumber: order.utrNumber,
        status: order.status,
        company: {
          name: "PARTSLY TECHNOLOGIES",
          contractingSeller: "Partsly Technologies",
          location: "Hyderabad, Telangana, India",
          stateCode: "36",
          stateName: "Telangana",
          ...(process.env.COMPANY_GSTIN ? { gstin: process.env.COMPANY_GSTIN } : {}),
        },
        items: order.items,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || "Failed to generate invoice." },
      { status: 500 }
    );
  }
}
