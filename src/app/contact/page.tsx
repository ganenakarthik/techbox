import React from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Clock, ShieldCheck, FileText } from "lucide-react";

export const metadata = {
  title: "Contact Us | Partsly Hardware Labs",
  description: "Official contact information, physical office address, support hotline, and grievance officer details for Partsly.",
};

export default function ContactPage() {
  return (
    <div className="bg-[#FAF9F6] min-h-screen py-10 sm:py-16">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 space-y-10">
        
        {/* Header Breadcrumb & Title */}
        <div className="border-b border-[#171717]/10 pb-6 space-y-2">
          <div className="flex items-center gap-2 text-xs font-heading font-bold text-[#FF6A00] uppercase tracking-wider">
            <span>Corporate Compliance</span>
            <span>&bull;</span>
            <span>Customer Desk</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-heading tracking-tight text-[#171717]">
            Contact Us &amp; Support Desk
          </h1>
          <p className="text-sm text-[#737373] font-sans max-w-2xl">
            Have questions about your order, need technical pinout help, or requesting a bulk commercial quotation? Our hardware engineering team is here to assist you.
          </p>
        </div>

        {/* 3 Contact Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Customer & Order Support */}
          <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 shadow-2xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF0E4] text-[#FF6A00] flex items-center justify-center border border-[#FF6A00]/25 shadow-xs">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading font-extrabold text-base text-[#171717]">Customer Support</h3>
              <p className="text-xs text-[#737373] mt-1 font-sans">For orders, dispatch status, returns, and invoice queries.</p>
            </div>
            <div className="pt-2 border-t border-[#171717]/8 space-y-1 text-xs font-mono">
              <p className="text-[#171717] font-bold">
                <a href="mailto:orders@partsly.in" className="text-[#FF6A00] hover:underline">orders@partsly.in</a>
              </p>
              <p className="text-[#737373]">
                <a href="mailto:support@partsly.in" className="hover:underline">support@partsly.in</a>
              </p>
            </div>
          </div>

          {/* Card 2: Phone & WhatsApp Desk */}
          <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 shadow-2xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200/60 shadow-xs">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading font-extrabold text-base text-[#171717]">Direct Support Hotline</h3>
              <p className="text-xs text-[#737373] mt-1 font-sans">Instant WhatsApp engineering chat &amp; voice telephone assistance.</p>
            </div>
            <div className="pt-2 border-t border-[#171717]/8 space-y-1 text-xs">
              <p className="text-[#171717] font-mono font-bold">
                <a href="mailto:support@partsly.in" className="hover:underline text-emerald-700">
                  support@partsly.in
                </a>
              </p>
              <p className="text-[11px] text-[#737373] font-sans flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#FF6A00]" />
                <span>Email Support: Mon – Sat (Response within 24 hours)</span>
              </p>
            </div>
          </div>

          {/* Card 3: Registered Operating Facility */}
          <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 shadow-2xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-200/60 shadow-xs">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading font-extrabold text-base text-[#171717]">Fulfillment Desk</h3>
              <p className="text-xs text-[#737373] mt-1 font-sans">Dispatch center and hardware procurement desk.</p>
            </div>
            <div className="pt-2 border-t border-[#171717]/8 space-y-1 text-xs text-[#525252] font-sans leading-relaxed">
              <p className="font-semibold text-[#171717]">Partsly</p>
              <p>Bengaluru, Karnataka, India</p>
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
                Business Identification &amp; Grievance Redressal
              </h2>
              <p className="text-xs text-[#737373] font-sans">
                Statutory disclosures under Indian e-commerce consumer guidelines.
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
                <li><strong className="text-[#171717]">Operating Brand:</strong> Partsly</li>
                <li><strong className="text-[#171717]">Business Type:</strong> Electronic Components &amp; Maker Hardware Desk</li>
                <li><strong className="text-[#171717]">Operating City:</strong> Bengaluru, Karnataka, India</li>
                <li><strong className="text-[#171717]">Payment Processing:</strong> Razorpay PCI-DSS Level 1 compliant gateway</li>
              </ul>
            </div>

            <div className="space-y-3 bg-[#F8F9FA] rounded-2xl p-5 border border-[#171717]/8">
              <h4 className="font-heading font-bold text-sm text-[#171717] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Nodal Grievance Officer</span>
              </h4>
              <p className="text-xs text-[#737373]">
                For legal grievances, unresolved support tickets, or data protection requests:
              </p>
              <ul className="space-y-2">
                <li><strong className="text-[#171717]">Officer Name:</strong> Ganen Karthik</li>
                <li><strong className="text-[#171717]">Designation:</strong> Head of Operations &amp; Grievance Redressal</li>
                <li><strong className="text-[#171717]">Direct Email:</strong> <a href="mailto:grievance@partsly.in" className="text-[#FF6A00] font-mono hover:underline">grievance@partsly.in</a></li>
                <li><strong className="text-[#171717]">Grievance Resolution TAT:</strong> Within 48 business hours</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Quick Legal Navigation Pills */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#171717]/10 text-xs font-heading font-bold">
          <span className="text-[#737373]">Compliance &amp; Policy Pages:</span>
          <div className="flex flex-wrap gap-4">
            <Link href="/terms" className="text-[#FF6A00] hover:underline">
              Terms of Service &rarr;
            </Link>
            <Link href="/privacy" className="text-[#FF6A00] hover:underline">
              Privacy Policy &rarr;
            </Link>
            <Link href="/returns" className="text-[#FF6A00] hover:underline">
              Refund, Return &amp; Cancellation Policy &rarr;
            </Link>
            <Link href="/shipping" className="text-[#FF6A00] hover:underline">
              Shipping Policy &rarr;
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
