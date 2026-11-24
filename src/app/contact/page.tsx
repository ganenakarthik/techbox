"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  FileText,
  MessageSquare,
  Send,
  CheckCircle2,
  AlertCircle,
  Cpu,
  Layers,
  Box,
  Truck,
  ExternalLink,
} from "lucide-react";

export default function ContactPage() {
  // Order Support Ticket Form State
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState("Order Tracking & Delivery");
  const [message, setMessage] = useState("");
  const [submittedTicket, setSubmittedTicket] = useState<{
    ticketId: string;
    orderId: string;
    category: string;
    createdAt: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!email || !email.includes("@")) {
      setFormError("Please enter a valid contact email address.");
      return;
    }
    if (!message || message.trim().length < 10) {
      setFormError("Please describe your query or issue with at least 10 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: orderId.trim() || undefined,
          email: email.trim(),
          category,
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success && data.ticket) {
        setSubmittedTicket({
          ticketId: data.ticket.ticketCode,
          orderId: data.ticket.orderId || "General Inquiry",
          category: data.ticket.category,
          createdAt: new Date(data.ticket.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
        });
        setMessage("");
      } else {
        setFormError(data.error || "Failed to submit support ticket. Please try again or reach out on WhatsApp.");
      }
    } catch {
      setFormError("Network error while connecting to support desk. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-10 sm:py-16">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 space-y-10">
        
        {/* Header Breadcrumb & Title */}
        <div className="border-b border-[#171717]/10 pb-6 space-y-2">
          <div className="flex items-center gap-2 text-xs font-heading font-bold text-[#FF6A00] uppercase tracking-wider">
            <span>Customer Service</span>
            <span>&bull;</span>
            <span>Technical Desk</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-heading tracking-tight text-[#171717]">
            Contact Us &amp; Engineering Support Desk
          </h1>
          <p className="text-sm text-[#737373] font-sans max-w-2xl leading-relaxed">
            Have questions about your component order, need pinout guidance, or want to check manufacturing lead times? Reach our engineering and dispatch team through our verified digital channels below.
          </p>
        </div>

        {/* 3 Contact Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Email Customer & Order Support */}
          <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 shadow-2xs space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25 shadow-xs">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading font-extrabold text-base text-[#171717]">Email Support Desk</h3>
                <p className="text-xs text-[#737373] mt-1 font-sans">
                  Official inbox for order dispatch, tax invoice copies, technical queries, and B2B RFQs.
                </p>
              </div>
              <div className="space-y-1 text-xs font-mono">
                <p className="text-[#171717] font-bold">
                  <a href="mailto:support@partsly.in" className="text-[#FF6A00] hover:underline">support@partsly.in</a>
                </p>
                <p className="text-[#737373]">
                  <a href="mailto:orders@partsly.in" className="hover:underline">orders@partsly.in</a>
                </p>
              </div>
            </div>
            <div className="pt-3 border-t border-[#171717]/8 text-[11px] text-[#737373] font-sans flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
              <span>Response TAT: Within 24 business hours (Mon–Sat)</span>
            </div>
          </div>

          {/* Card 2: WhatsApp Support Desk (Direct Link & Real Hours) */}
          <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 shadow-2xs space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200/60 shadow-xs">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading font-extrabold text-base text-[#171717]">WhatsApp Support Desk</h3>
                <p className="text-xs text-[#737373] mt-1 font-sans">
                  Direct WhatsApp chat assistance for order updates, pinout guidance, and AWB consignment lookups.
                </p>
              </div>
              <div className="space-y-2 pt-1">
                <a
                  href="https://wa.me/917032635858?text=Hi%20Partsly%20Support%2C%20I%20have%20an%20inquiry%20regarding%20my%20hardware%20order."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-heading text-xs font-bold transition-all shadow-xs"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>+91 70326 35858 (Chat on WhatsApp)</span>
                  <ExternalLink className="w-3 h-3 ml-0.5 opacity-80" />
                </a>
                <p className="text-[11px] text-[#737373] font-sans">
                  Dedicated digital chat desk. Voice telephone lines reserved for enterprise accounts.
                </p>
              </div>
            </div>
            <div className="pt-3 border-t border-[#171717]/8 text-[11px] text-[#737373] font-sans space-y-0.5">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="font-medium text-[#171717]">Support Hours: 9:00 AM – 6:00 PM IST (Mon–Sat)</span>
              </div>
              <p className="pl-5 text-[10px]">Expected Chat Response: Within 2–4 business hours</p>
            </div>
          </div>

          {/* Card 3: Operating Facility & Prototyping Lab */}
          <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 shadow-2xs space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-200/60 shadow-xs">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading font-extrabold text-base text-[#171717]">Fulfillment &amp; Prototyping Hub</h3>
                <p className="text-xs text-[#737373] mt-1 font-sans">Central inventory staging, ESD packaging, and dispatch lab.</p>
              </div>
              <div className="pt-1 space-y-1 text-xs text-[#525252] font-sans leading-relaxed">
                <p className="font-semibold text-[#171717]">Partsly Technologies</p>
                <p>Madhapur, Hyderabad, Telangana – 500081, India</p>
                <p className="text-[11px] text-[#737373]">Note: Online order dispatch only; walk-in retail counter unavailable.</p>
              </div>
            </div>
            <div className="pt-3 border-t border-[#171717]/8 text-[11px] text-[#737373] font-sans flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Daily Dispatch Cutoff: 4:00 PM IST</span>
            </div>
          </div>

        </div>

        {/* Order-Specific Support Ticket Submission Form */}
        <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4 border-b border-[#171717]/8 pb-4">
            <div>
              <h2 className="text-lg font-heading font-extrabold text-[#171717] flex items-center gap-2">
                <Send className="w-5 h-5 text-[#FF6A00]" />
                <span>Submit an Order Support Ticket</span>
              </h2>
              <p className="text-xs text-[#737373] font-sans mt-0.5">
                Directly route your request to our fulfillment and hardware engineering desks.
              </p>
            </div>
            <div className="text-[11px] font-heading font-bold text-[#FF6A00] bg-[#FFF0E4] px-3 py-1 rounded-full border border-[#FF6A00]/20">
              Guaranteed 24-Hour TAT
            </div>
          </div>

          {submittedTicket ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 font-heading font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Support Ticket Created Successfully!</span>
              </div>
              <p className="text-xs text-[#404040] leading-relaxed">
                We have registered ticket <strong className="font-mono text-[#171717]">{submittedTicket.ticketId}</strong> for reference <span className="font-mono font-semibold">{submittedTicket.orderId}</span>. Our desk has assigned this to an engineering specialist.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-[11px] font-sans">
                <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-200/50">
                  <span className="text-[#737373] block text-[10px]">Ticket ID</span>
                  <strong className="font-mono text-[#171717]">{submittedTicket.ticketId}</strong>
                </div>
                <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-200/50">
                  <span className="text-[#737373] block text-[10px]">Category</span>
                  <span className="font-medium text-[#171717]">{submittedTicket.category}</span>
                </div>
                <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-200/50">
                  <span className="text-[#737373] block text-[10px]">Response SLA</span>
                  <span className="font-medium text-emerald-700">Within 24 Hours</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSubmittedTicket(null)}
                className="mt-3 text-xs text-emerald-700 font-heading font-bold hover:underline cursor-pointer"
              >
                &larr; Submit another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitTicket} className="space-y-4">
              {formError && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-heading font-bold uppercase tracking-wider text-[#737373] mb-1.5">
                    Order ID (Optional for general inquiries)
                  </label>
                  <input
                    type="text"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    placeholder="e.g. ORD-2026-94812"
                    className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-mono text-[#171717] focus:border-[#FF6A00] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-heading font-bold uppercase tracking-wider text-[#737373] mb-1.5">
                    Your Contact Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-sans text-[#171717] focus:border-[#FF6A00] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-heading font-bold uppercase tracking-wider text-[#737373] mb-1.5">
                  Ticket Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-heading font-semibold text-[#171717] focus:border-[#FF6A00] focus:outline-none cursor-pointer"
                >
                  <option value="Order Tracking & Delivery">Order Tracking &amp; Delivery Update</option>
                  <option value="Dead-On-Arrival (DOA) / 7-Day Replacement">Dead-On-Arrival (DOA) / 7-Day Replacement Claim</option>
                  <option value="Component Technical Query & Datasheet">Component Technical Query &amp; Datasheet Clarification</option>
                  <option value="Tax Invoice Copy Request">GST Tax Invoice Copy Request</option>
                  <option value="Custom Manufacturing / PCB / 3D RFQ">Custom Manufacturing / PCB / 3D Printing Inquiry</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-heading font-bold uppercase tracking-wider text-[#737373] mb-1.5">
                  Detailed Query or Issue Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Please describe your hardware query, order milestone, or defect details..."
                  className="w-full rounded-xl border border-[#171717]/10 bg-[#F8F9FA] p-3 text-xs font-sans text-[#171717] focus:border-[#FF6A00] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-[#737373] font-sans">
                  Support Operating Hours: Monday – Saturday (9 AM – 6 PM IST)
                </span>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] hover:from-[#E65F00] hover:to-[#FF6A00] text-white font-heading text-xs font-extrabold shadow-orange-button active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Generating Ticket..." : "Submit Support Ticket"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Evidence & Verification Transparency Section */}
        <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="flex items-center gap-3 border-b border-[#171717]/8 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#FF6A00]" />
            </div>
            <div>
              <h2 className="text-lg font-heading font-extrabold text-[#171717]">
                Operational Transparency &amp; Verification Evidence
              </h2>
              <p className="text-xs text-[#737373] font-sans">
                Substantiation for our procurement models, testing protocols, tolerances, and logistics coverage.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#525252] font-sans">
            
            {/* Box 1: Component Procurement Model */}
            <div className="space-y-2.5 bg-[#F8F9FA] rounded-2xl p-5 border border-[#171717]/8">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Cpu className="w-4 h-4 text-[#FF6A00]" />
                <span>Component Procurement &amp; Authenticity</span>
              </div>
              <p className="leading-relaxed">
                Partsly does <strong>not</strong> operate unverified gray-market channels. All active semiconductors, microcontrollers, and precision sensors are procured through <strong>franchised authorized distributors and certified direct supply chains</strong> (including Espressif, Raspberry Pi, STMicroelectronics, and Microchip authorized partners).
              </p>
              <ul className="list-disc pl-5 space-y-1 text-[#737373] text-[11px]">
                <li>Incoming inspection: 40x optical microscope check on laser markings and package pin coplanarity.</li>
                <li>Batch sample power-draw and firmware flash testing on microcontrollers.</li>
                <li>Vacuum-sealed ESD packaging with moisture indicators.</li>
                <li>Full 7-day DOA replacement guarantee if any part is defective.</li>
              </ul>
            </div>

            {/* Box 2: PCB Bare-Board Flying-Probe Testing */}
            <div className="space-y-2.5 bg-[#F8F9FA] rounded-2xl p-5 border border-[#171717]/8">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Layers className="w-4 h-4 text-[#2563EB]" />
                <span>Custom PCB Testing Methodology</span>
              </div>
              <p className="leading-relaxed">
                All fabricated FR-4 printed circuit boards undergo <strong>automated bare-board electrical testing</strong> before solder mask and surface finishing.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-[#737373] text-[11px]">
                <li><strong>Netlist Testing:</strong> Dual-sided automated flying probe testers verify 100% netlist continuity and isolation against the customer IPC-D-356 netlist.</li>
                <li><strong>Class Standard:</strong> Fabricated to IPC-A-600 Class 2 commercial electronics criteria.</li>
                <li><strong>Layer Metallization:</strong> Electroless copper barrel plating with min. 20&micro;m copper thickness.</li>
              </ul>
            </div>

            {/* Box 3: Measured 3D Printing Tolerances */}
            <div className="space-y-2.5 bg-[#F8F9FA] rounded-2xl p-5 border border-[#171717]/8">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Box className="w-4 h-4 text-purple-600" />
                <span>Realistic 3D Printing Tolerances</span>
              </div>
              <p className="leading-relaxed">
                We clearly differentiate between mechanical FDM printing and high-precision optical SLA resin:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-[#737373] text-[11px]">
                <li><strong>FDM Prototyping (PLA+, PETG, ABS):</strong> Dimensional tolerance is <strong>&plusmn;0.3mm</strong> (0.4mm nozzle, layer height 0.16mm–0.28mm). Designed for functional enclosures and brackets.</li>
                <li><strong>SLA Precision Resin:</strong> Dimensional tolerance is <strong>&plusmn;0.1mm</strong> (UV stereolithography, layer height 0.05mm). Designed for smooth aesthetic housings and optical snap-fits.</li>
              </ul>
            </div>

            {/* Box 4: Logistics & Delivery Coverage */}
            <div className="space-y-2.5 bg-[#F8F9FA] rounded-2xl p-5 border border-[#171717]/8">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#171717]">
                <Truck className="w-4 h-4 text-emerald-600" />
                <span>Realistic Logistics &amp; Pincode Reach</span>
              </div>
              <p className="leading-relaxed">
                Our logistics network utilizes multiple tiers to ensure reliable Hyderabad reach:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-[#737373] text-[11px]">
                <li><strong>Private Express Carriers (Blue Dart, Delhivery, DTDC):</strong> Express door-to-door transit (24–48h) for metro hubs and major tier-1/tier-2 industrial clusters.</li>
                <li><strong>India Post Speed Post:</strong> Guarantees universal delivery reach across all 19,000+ postal PIN codes in India, including tier-3 colleges and rural labs.</li>
              </ul>
            </div>

          </div>
        </div>

        {/* Legal & Business Entity Identification Panel */}
        <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="flex items-center gap-3 border-b border-[#171717]/8 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#FF6A00]" />
            </div>
            <div>
              <h2 className="text-lg font-heading font-extrabold text-[#171717]">
                Business Identification &amp; Statutory Grievance Redressal
              </h2>
              <p className="text-xs text-[#737373] font-sans">
                Statutory disclosures in compliance with Indian Consumer Protection (E-Commerce) Rules.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#525252] font-sans">
            <div className="space-y-3 bg-[#F8F9FA] rounded-2xl p-5 border border-[#171717]/8">
              <h4 className="font-heading font-bold text-sm text-[#171717] flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#FF6A00]" />
                <span>Entity &amp; Logistics Details</span>
              </h4>
              <ul className="space-y-2">
                <li><strong className="text-[#171717]">Operating Legal Entity:</strong> Partsly Technologies</li>
                <li><strong className="text-[#171717]">Trading Brand:</strong> Partsly</li>
                <li><strong className="text-[#171717]">Business Type:</strong> Electronic Components Procurement &amp; Rapid Prototyping Desk</li>
                <li><strong className="text-[#171717]">Operating Location:</strong> Hyderabad, Telangana, India</li>
                <li><strong className="text-[#171717]">Contracting Seller:</strong> Partsly Technologies</li>
                <li><strong className="text-[#171717]">Payment Processing:</strong> Razorpay PCI-DSS Level 1 compliant gateway</li>
              </ul>
            </div>

            <div className="space-y-3 bg-[#F8F9FA] rounded-2xl p-5 border border-[#171717]/8">
              <h4 className="font-heading font-bold text-sm text-[#171717] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Nodal Grievance Redressal Officer</span>
              </h4>
              <p className="text-xs text-[#737373]">
                For statutory grievances, unresolved support tickets, or data protection inquiries:
              </p>
              <ul className="space-y-2">
                <li><strong className="text-[#171717]">Officer Name:</strong> Ganen Karthik</li>
                <li><strong className="text-[#171717]">Designation:</strong> Head of Operations &amp; Grievance Redressal</li>
                <li><strong className="text-[#171717]">Direct Email:</strong> <a href="mailto:grievance@partsly.in" className="text-[#FF6A00] font-mono hover:underline">grievance@partsly.in</a></li>
                <li><strong className="text-[#171717]">Grievance Resolution TAT:</strong> Acknowledged within 48 business hours; resolved within 30 days</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Quick Legal Navigation Pills */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#171717]/10 text-xs font-heading font-bold">
          <span className="text-[#737373]">Fulfillment &amp; Policy Pages:</span>
          <div className="flex flex-wrap gap-4">
            <Link href="/shipping" className="text-[#FF6A00] hover:underline">
              Shipping &amp; Fulfillment SLA &rarr;
            </Link>
            <Link href="/returns" className="text-[#FF6A00] hover:underline">
              7-Day Returns Policy &rarr;
            </Link>
            <Link href="/terms" className="text-[#FF6A00] hover:underline">
              Terms of Service &rarr;
            </Link>
            <Link href="/privacy" className="text-[#FF6A00] hover:underline">
              Privacy Policy &rarr;
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
