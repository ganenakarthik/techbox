import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | Partsly Hardware Network",
  description: "Partsly's privacy policy compliant with India's Digital Personal Data Protection Act (DPDP).",
  alternates: {
    canonical: "https://partsly.in/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <div className="wrap py-12 max-w-4xl space-y-8">
      <div className="border-b border-[var(--line)] pb-4 space-y-2">
        <p className="eyebrow text-xs uppercase font-bold text-[var(--accent)] tracking-wider">
          Legal & Compliance
        </p>
        <h1 className="text-3xl font-black tracking-tight text-[var(--text)]">
          Partsly Privacy Policy
        </h1>
        <p className="text-xs text-[var(--muted)]">
          Effective Date: January 1, 2026 • Compliant with the Digital Personal Data Protection Act (DPDP), 2023
        </p>
      </div>

      <div className="space-y-6 text-xs leading-relaxed text-[var(--text)]">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">1. Commitment to Privacy</h2>
          <p className="text-[var(--muted)]">
            Partsly Technologies (&quot;Partsly&quot;, &quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) operates partsly.in to supply engineering components, rapid custom PCB fabrication, 3D printing services, and project prototyping across India. We strictly respect your digital privacy and collect only the minimum data required to process orders, deliver components, and issue compliant GST tax invoices.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">2. Information We Collect</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)]">
            <li><strong className="text-[var(--text)]">Account & Identification:</strong> Name, 10-digit mobile phone number, email address, and encrypted password hash.</li>
            <li><strong className="text-[var(--text)]">Fulfillment & Delivery:</strong> Campus hostel/lab location, gate number, room number, or home delivery postal address and Indian 6-digit Pincode.</li>
            <li><strong className="text-[var(--text)]">B2B GST Details:</strong> Registered company/entity name and GSTIN for business tax invoices.</li>
            <li><strong className="text-[var(--text)]">Manufacturing Files:</strong> Gerber ZIP archives, STL/3MF 3D models, and BOM spreadsheets uploaded for quotation and fabrication. All files are private and encrypted in storage.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">3. How We Use Your Data</h2>
          <p className="text-[var(--muted)]">
            Your personal information is used exclusively to dispatch orders, calculate exact GST tax brackets, verify UTR/UPI payments, send real-time delivery OTPs, and provide engineering customer support.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text)]">4. Intellectual Property & Customer Design Privacy</h2>
          <p className="text-[var(--muted)]">
            Any Gerber circuit board layout, CAD model, 3D STL file, or firmware uploaded to Partsly remains 100% your exclusive intellectual property. We do not sell, publicize, or reuse client design files.
          </p>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-2 text-xs">
            <h3 className="font-bold text-[var(--text)]">Fabrication &amp; CAD Data Governance Framework:</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)]">
              <li><strong className="text-[var(--text)]">Storage Infrastructure &amp; Encryption:</strong> Uploaded CAD archives are stored in isolated encrypted cloud buckets utilizing AES-256 server-side encryption at rest and TLS 1.3 in transit, with SHA-256 checksums to verify payload integrity.</li>
              <li><strong className="text-[var(--text)]">Access Controls &amp; NDAs:</strong> Access is strictly restricted to certified CAM/DFM engineers under binding non-disclosure agreements (NDAs) solely for pre-flight design rule checking (DRC) and machine tooling generation.</li>
              <li><strong className="text-[var(--text)]">Manufacturing Partner Transmission:</strong> When dispatched to our domestic IPC Class 2 fabrication partners in Hyderabad/Bengaluru, files are transmitted exclusively over encrypted private links under bilateral NDAs.</li>
              <li><strong className="text-[var(--text)]">Retention &amp; Auto-Purge:</strong> Manufacturing geometry archives are retained for exactly 30 calendar days following parcel delivery to service potential warranty re-spins and tolerance claims, after which CAD files are permanently purged from active storage.</li>
              <li><strong className="text-[var(--text)]">Right to Immediate Deletion:</strong> Customers may request immediate, permanent deletion of their design assets at any time prior to the 30-day window by emailing <span className="font-mono text-[var(--accent)] font-bold">karthik@partsly.in</span> with their Order ID.</li>
              <li><strong className="text-[var(--text)]">Automated Security Scanning:</strong> All incoming archives undergo automated MIME type verification, zip-bomb decompression protection, and heuristic malware analysis prior to ingestion into our engineering queue.</li>
            </ul>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text)]">5. Grievance Redressal Officer</h2>
          <p className="text-[var(--muted)]">
            In compliance with the Information Technology Act and DPDP Act, the designated Grievance Officer is:
          </p>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-1">
            <p className="font-bold text-[var(--text)]">Grievance Officer: Ganena Karthik</p>
            <p className="text-[var(--muted)]">Email: <span className="font-mono text-[var(--accent)]">karthik@partsly.in</span> / <span className="font-mono text-[var(--accent)]">karthik@partsly.in</span></p>
            <p className="text-[var(--muted)]">Operating Entity: Partsly Technologies &bull; Hyderabad, Telangana, India</p>
          </div>
        </section>

        <div className="pt-4 border-t border-[var(--line)] flex gap-4">
          <Link href="/terms" className="text-[var(--accent)] hover:underline font-bold">
            Terms of Service →
          </Link>
          <Link href="/returns" className="text-[var(--accent)] hover:underline font-bold">
            Return &amp; Cancellation Policy →
          </Link>
          <Link href="/shipping" className="text-[var(--accent)] hover:underline font-bold">
            Shipping & Campus Delivery →
          </Link>
        </div>
      </div>
    </div>
  );
}
