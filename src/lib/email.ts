/**
 * Transactional Email Subsystem (Partsly)
 * Resend Provider Abstraction, HTML Templates & Safe Idempotent Dispatch
 */

import { DBOrder } from "@/lib/neon";

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  idempotencyKey?: string;
}

export interface SendEmailResponse {
  success: boolean;
  providerMessageId?: string;
  error?: string;
  isMock?: boolean;
}

export interface EmailProvider {
  name: string;
  sendEmail(options: SendEmailOptions): Promise<SendEmailResponse>;
}

// In-memory ledger for test/dev environments
export interface MockSentEmail extends SendEmailOptions {
  messageId: string;
  timestamp: string;
}

export const mockSentEmails: MockSentEmail[] = [];
let mockEmailFailureMode = false;

export function setMockEmailFailure(shouldFail: boolean) {
  mockEmailFailureMode = shouldFail;
}

export function getMockSentEmails(): MockSentEmail[] {
  return [...mockSentEmails];
}

export function clearMockSentEmails() {
  mockSentEmails.length = 0;
  mockEmailFailureMode = false;
}

/**
 * Resend Email API Provider
 */
export class ResendEmailProvider implements EmailProvider {
  name = "resend";
  private apiKey: string;
  private fromAddress: string;

  constructor(apiKey: string, fromAddress?: string) {
    this.apiKey = apiKey;
    this.fromAddress = fromAddress || process.env.EMAIL_FROM || "Partsly Orders <orders@partsly.in>";
  }

  async sendEmail(options: SendEmailOptions): Promise<SendEmailResponse> {
    try {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      };

      if (options.idempotencyKey) {
        headers["Idempotency-Key"] = options.idempotencyKey;
      }

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers,
        body: JSON.stringify({
          from: this.fromAddress,
          to: [options.to],
          subject: options.subject,
          html: options.html,
          text: options.text,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        return {
          success: false,
          error: errData.message || `Resend API returned HTTP ${res.status}`,
        };
      }

      const data = await res.json();
      return {
        success: true,
        providerMessageId: data.id,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || "Network error connecting to Resend API",
      };
    }
  }
}

/**
 * Mock Provider for Tests and Local Development
 */
export class MockEmailProvider implements EmailProvider {
  name = "mock";

  async sendEmail(options: SendEmailOptions): Promise<SendEmailResponse> {
    if (process.env.NODE_ENV === "production") {
      console.error("[CRITICAL PRODUCTION ERROR] Attempted to dispatch email using MockEmailProvider in production. Transactional emails require RESEND_API_KEY.");
      return {
        success: false,
        error: "Transactional email provider is not configured. Please configure RESEND_API_KEY in the production environment.",
        isMock: true,
      };
    }

    if (mockEmailFailureMode) {
      return {
        success: false,
        error: "Simulated email provider network failure",
        isMock: true,
      };
    }

    const messageId = `msg_mock_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    mockSentEmails.push({
      ...options,
      messageId,
      timestamp: new Date().toISOString(),
    });

    return {
      success: true,
      providerMessageId: messageId,
      isMock: true,
    };
  }
}

/**
 * Factory to retrieve active Email Provider
 */
export function getEmailProvider(): EmailProvider {
  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey && process.env.NODE_ENV !== "test" && !apiKey.includes("placeholder")) {
    return new ResendEmailProvider(apiKey);
  }
  return new MockEmailProvider();
}

/**
 * Template: Order Confirmation Receipt
 */
export function renderOrderConfirmationHtml(order: DBOrder): string {
  const items = Array.isArray(order.items) ? order.items : [];
  const itemsHtml = items
    .map(
      (item) => `
      <tr>
        <td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6;">
          <div style="font-weight: 600; color: #171717;">${item.name || item.id}</div>
          <div style="font-size: 11px; color: #737373;">Qty: ${item.quantity || 1} &bull; SKU: ${item.sku || "PRT-HW"}</div>
        </td>
        <td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; text-align: right; font-weight: 700; color: #171717;">
          ₹${((item.price || (item as any).unitPrice || 0) * (item.quantity || 1)).toLocaleString("en-IN")}
        </td>
      </tr>`
    )
    .join("");

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>Order Confirmation - Partsly</title>
  </head>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #FAFAFA; margin: 0; padding: 24px; color: #171717;">
    <div style="max-width: 580px; margin: 0 auto; background: #FFFFFF; border-radius: 16px; border: 1px solid #E5E7EB; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.04);">
      <!-- Header -->
      <div style="background: #171717; padding: 24px 32px; text-align: left;">
        <span style="font-size: 20px; font-weight: 900; color: #FFFFFF; letter-spacing: -0.5px;">partsly<span style="color: #FF6A00;">.in</span></span>
        <div style="color: #9CA3AF; font-size: 12px; margin-top: 4px;">Hardware Engineering &amp; Silicon Procurement</div>
      </div>
      
      <!-- Body -->
      <div style="padding: 32px;">
        <h1 style="font-size: 20px; font-weight: 800; color: #171717; margin: 0 0 8px 0;">Order Confirmed, Captain!</h1>
        <p style="font-size: 14px; color: #525252; margin: 0 0 24px 0; line-height: 1.5;">
          Thank you for choosing Partsly. Your hardware components are logged and assigned for ESD-shielded packing at our Hyderabad fulfillment desk.
        </p>

        <!-- Order Summary Card -->
        <div style="background: #F9FAFB; border-radius: 12px; padding: 16px; margin-bottom: 24px; border: 1px solid #F3F4F6;">
          <div style="font-size: 11px; color: #737373; text-transform: uppercase; font-weight: 700;">Order Identifier</div>
          <div style="font-size: 16px; font-weight: 800; color: #FF6A00; font-family: monospace; margin-top: 2px;">${order.id}</div>
          <div style="font-size: 12px; color: #525252; margin-top: 4px;">Placed on: ${new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
        </div>

        <!-- Items Table -->
        <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 24px;">
          <thead>
            <tr style="border-bottom: 2px solid #E5E7EB; text-align: left;">
              <th style="padding: 8px 0; color: #737373; font-size: 11px; text-transform: uppercase;">Component</th>
              <th style="padding: 8px 0; color: #737373; font-size: 11px; text-transform: uppercase; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <!-- Pricing Lockup -->
        <div style="border-top: 2px solid #F3F4F6; padding-top: 16px; margin-bottom: 24px; font-size: 13px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span style="color: #737373;">Subtotal:</span>
            <span style="font-weight: 600;">₹${order.subtotal?.toLocaleString("en-IN")}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span style="color: #737373;">Shipping (Hyderabad Tracked):</span>
            <span style="font-weight: 600;">₹${(order.shippingFee || 0).toLocaleString("en-IN")}</span>
          </div>
          ${order.discountAmount ? `
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px; color: #059669;">
            <span>Discount Applied:</span>
            <span style="font-weight: 600;">-₹${order.discountAmount.toLocaleString("en-IN")}</span>
          </div>` : ""}
          <div style="display: flex; justify-content: space-between; padding-top: 10px; border-top: 1px solid #E5E7EB; font-size: 16px; font-weight: 800; color: #171717;">
            <span>Grand Total:</span>
            <span style="color: #FF6A00;">₹${order.grandTotal?.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <!-- Shipping Destination -->
        <div style="background: #F9FAFB; border-radius: 12px; padding: 16px; font-size: 12px; color: #525252; line-height: 1.5; border: 1px solid #F3F4F6;">
          <div style="font-size: 11px; color: #737373; text-transform: uppercase; font-weight: 700; margin-bottom: 4px;">Delivery Destination</div>
          <div style="font-weight: 700; color: #171717;">${order.customerName}</div>
          <div>${order.address}</div>
          ${order.phone ? `<div>Phone: ${order.phone}</div>` : ""}
        </div>
      </div>

      <!-- Footer -->
      <div style="background: #F9FAFB; padding: 20px 32px; font-size: 11px; color: #9CA3AF; text-align: center; border-top: 1px solid #E5E7EB;">
        Partsly Technologies &bull; Madhapur, Hyderabad, Telangana - 500081<br>
        Track package: <a href="https://partsly.in/orders" style="color: #FF6A00; text-decoration: none;">partsly.in/orders</a>
      </div>
    </div>
  </body>
  </html>
  `;
}

/**
 * Template: Verified Payment Receipt
 * CRITICAL RULE: Must never be rendered or dispatched unless order.status === 'PAID'.
 */
export function renderOrderPaidHtml(order: DBOrder): string {
  if (order.status !== "PAID" && order.paymentStatus !== "CAPTURED") {
    throw new Error(
      `Illegal attempt to render payment confirmation receipt for unpaid order ${order.id} (status: ${order.status})`
    );
  }

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>Payment Receipt - Partsly</title>
  </head>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #FAFAFA; margin: 0; padding: 24px; color: #171717;">
    <div style="max-width: 580px; margin: 0 auto; background: #FFFFFF; border-radius: 16px; border: 1px solid #E5E7EB; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.04);">
      <div style="background: #059669; padding: 20px 32px; text-align: left; color: white;">
        <span style="font-size: 18px; font-weight: 900;">Payment Captured Successfully</span>
        <div style="font-size: 12px; opacity: 0.9;">Order: ${order.id}</div>
      </div>
      <div style="padding: 32px;">
        <p style="font-size: 14px; color: #525252; margin: 0 0 20px 0;">
          Your payment of <strong>₹${order.grandTotal?.toLocaleString("en-IN")}</strong> has been settled via <strong>${order.paymentMethod || "Razorpay"}</strong>.
        </p>
        <div style="background: #F9FAFB; border-radius: 12px; padding: 16px; font-size: 12px; border: 1px solid #E5E7EB; line-height: 1.6;">
          <div><strong>Payment Reference (UTR/PayID):</strong> ${order.gatewayPaymentId || order.utrNumber || "GATEWAY_SETTLED"}</div>
          <div><strong>Gateway Order ID:</strong> ${order.gatewayOrderId || "DIRECT"}</div>
          <div><strong>Settled At:</strong> ${new Date().toISOString()}</div>
        </div>
      </div>
    </div>
  </body>
  </html>
  `;
}

/**
 * Template: Password Reset Request (Strict 30-minute validity)
 */
export function renderPasswordResetHtml(resetUrl: string, name: string = "Customer"): string {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>Reset Your Partsly Password</title>
  </head>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #FAFAFA; margin: 0; padding: 24px; color: #171717;">
    <div style="max-width: 580px; margin: 0 auto; background: #FFFFFF; border-radius: 16px; border: 1px solid #E5E7EB; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.04);">
      <div style="background: #171717; padding: 24px 32px; text-align: left;">
        <span style="font-size: 20px; font-weight: 900; color: #FFFFFF; letter-spacing: -0.5px;">PARTSLY<span style="color: #FF6A00;">.</span></span>
        <div style="font-size: 12px; color: #9CA3AF; margin-top: 4px;">Security &amp; Account Protection Desk</div>
      </div>
      <div style="padding: 32px;">
        <h2 style="font-size: 18px; margin: 0 0 16px 0; color: #171717;">Password Reset Request</h2>
        <p style="font-size: 14px; color: #525252; margin: 0 0 20px 0; line-height: 1.6;">
          Hello <strong>${name}</strong>,<br>
          We received a request to reset the password for your Partsly engineering account. Click the button below to choose a new password.
        </p>
        <div style="text-align: center; margin: 28px 0;">
          <a href="${resetUrl}" style="background: #FF6A00; color: #FFFFFF; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block;">
            Reset Password &rarr;
          </a>
        </div>
        <div style="background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 8px; padding: 12px 16px; font-size: 12px; color: #92400E; margin-bottom: 20px;">
          ⏱ <strong>Notice:</strong> This password reset link strictly expires in <strong>30 minutes</strong>. If you did not request this, please disregard this email or contact security@partsly.in.
        </div>
        <p style="font-size: 11px; color: #9CA3AF; word-break: break-all;">
          Or copy and paste this URL into your browser:<br>
          <a href="${resetUrl}" style="color: #6B7280;">${resetUrl}</a>
        </p>
      </div>
    </div>
  </body>
  </html>
  `;
}

/**
 * Template: Email Address Verification on Signup
 */
export function renderEmailVerificationHtml(verifyUrl: string, name: string = "Customer"): string {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>Verify Your Email - Partsly</title>
  </head>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #FAFAFA; margin: 0; padding: 24px; color: #171717;">
    <div style="max-width: 580px; margin: 0 auto; background: #FFFFFF; border-radius: 16px; border: 1px solid #E5E7EB; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.04);">
      <div style="background: #171717; padding: 24px 32px; text-align: left;">
        <span style="font-size: 20px; font-weight: 900; color: #FFFFFF; letter-spacing: -0.5px;">PARTSLY<span style="color: #FF6A00;">.</span></span>
        <div style="font-size: 12px; color: #9CA3AF; margin-top: 4px;">Silicon Sourcing &amp; Prototyping Platform</div>
      </div>
      <div style="padding: 32px;">
        <h2 style="font-size: 18px; margin: 0 0 16px 0; color: #171717;">Welcome to Partsly, ${name}!</h2>
        <p style="font-size: 14px; color: #525252; margin: 0 0 20px 0; line-height: 1.6;">
          Thank you for creating an account. Please verify your email address to enable rapid order tracking, automated GST invoicing, and volume BOM pricing.
        </p>
        <div style="text-align: center; margin: 28px 0;">
          <a href="${verifyUrl}" style="background: #171717; color: #FFFFFF; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block;">
            Verify Email Address &rarr;
          </a>
        </div>
        <p style="font-size: 11px; color: #9CA3AF; word-break: break-all;">
          Or copy and paste this link:<br>
          <a href="${verifyUrl}" style="color: #6B7280;">${verifyUrl}</a>
        </p>
      </div>
    </div>
  </body>
  </html>
  `;
}

/**
 * Dispatch Password Reset Email
 */
export async function sendPasswordResetEmail(
  email: string,
  token: string,
  name: string = "Customer"
): Promise<SendEmailResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://partsly.in";
  const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(token)}`;
  const provider = getEmailProvider();

  return provider.sendEmail({
    to: email,
    subject: "Reset your Partsly password (30-minute validity)",
    html: renderPasswordResetHtml(resetUrl, name),
    text: `Reset your Partsly password here: ${resetUrl}. This link expires in 30 minutes.`,
  });
}

/**
 * Dispatch Email Verification Link
 */
export async function sendEmailVerificationEmail(
  email: string,
  token: string,
  name: string = "Customer"
): Promise<SendEmailResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://partsly.in";
  const verifyUrl = `${baseUrl}/verify-email?token=${encodeURIComponent(token)}`;
  const provider = getEmailProvider();

  return provider.sendEmail({
    to: email,
    subject: "Verify your email address - Partsly",
    html: renderEmailVerificationHtml(verifyUrl, name),
    text: `Verify your Partsly email address here: ${verifyUrl}`,
  });
}
