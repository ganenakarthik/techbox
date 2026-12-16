"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  HelpCircle,
  Search,
  ChevronDown,
  Truck,
  ShieldCheck,
  Cpu,
  Layers,
  FileText,
  RotateCcw,
  Mail,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

interface FAQItem {
  id: string;
  category: "ordering" | "quality" | "prototyping" | "gst" | "returns";
  question: string;
  answer: string | React.ReactNode;
}

const FAQ_DATA: FAQItem[] = [
  // 1. Ordering & Dispatch
  {
    id: "dispatch-cutoff",
    category: "ordering",
    question: "When is the daily dispatch cutoff for component orders?",
    answer:
      "All standard catalog orders placed before 2:00 PM IST (Monday through Saturday) are verified, ESD-shielded, and handed over to our express logistics partners on the exact same business day from our Hyderabad central hub. Orders placed after 2:00 PM IST dispatch the following business day.",
  },
  {
    id: "delivery-slas",
    category: "ordering",
    question: "What are the delivery timelines across India?",
    answer:
      "Express Courier SLAs: Metro cities (Bengaluru, Hyderabad, Mumbai, Delhi-NCR, Chennai, Pune) typically arrive within 1 to 2 business days. Rest of India, Tier-2/Tier-3 cities, and regional engineering clusters take 2 to 4 business days. Real-time Air Waybill (AWB) consignment tracking is provided immediately upon courier pickup.",
  },
  {
    id: "shipping-charges",
    category: "ordering",
    question: "What are the shipping charges and free delivery threshold?",
    answer:
      "Orders totaling ₹999 or above receive FREE Priority Express Shipping nationwide. For orders below ₹999, a nominal flat rate of ₹60 is applied at checkout to cover express courier handing and protective anti-static packaging.",
  },
  {
    id: "track-consignment",
    category: "ordering",
    question: "How can I track my active order status?",
    answer: (
      <span>
        You can track your order in real time at our{" "}
        <Link href="/orders" className="text-[#FF6A00] font-bold underline">
          Live Dispatch Tracking Desk
        </Link>
        . Once handed to Bluedart, Delhivery, or DTDC, a tracking link is generated with direct status milestones.
      </span>
    ),
  },

  // 2. Silicon Authenticity & Quality
  {
    id: "counterfeit-protection",
    category: "quality",
    question: "How does Partsly ensure silicon components are 100% genuine?",
    answer:
      "We eliminate gray-market channels entirely. All microcontrollers (Espressif ESP32, STMicroelectronics STM32, Microchip AVR, Raspberry Pi), power ICs, and precision sensors are sourced directly from authorized franchised distributors and factory representatives. Every reel and tray lot code is verified prior to stocking.",
  },
  {
    id: "esd-packaging",
    category: "quality",
    question: "How are sensitive semiconductors protected against static damage?",
    answer:
      "Every integrated circuit, MOSFET, and sensor module is individually vacuum-packed in conductive metallized shielding anti-static ESD bags with silica gel desiccants. We operate ESD-grounded packing workstations with calibrated wrist straps and conductive dissipative mats.",
  },
  {
    id: "component-datasheets",
    category: "quality",
    question: "Are pinout diagrams and engineering datasheets available?",
    answer:
      "Yes. Every component listing in our catalog includes verified technical specifications, pinout descriptions, recommended operating voltages, and direct manufacturer datasheet links to accelerate your schematic design and firmware development.",
  },

  // 3. Prototyping: Custom PCB & 3D Printing
  {
    id: "pcb-gerber-specs",
    category: "prototyping",
    question: "What file formats and specs are accepted for Custom PCB fabrication?",
    answer: (
      <span>
        We accept standard RS-274X Gerber zip archives generated from KiCad, Altium Designer, Eagle, or EasyEDA. We support 1, 2, 4, and 6-layer boards with FR4 TG130/TG150 substrates, HASL lead-free or ENIG surface finishes, and green, black, blue, red, or white solder masks. Instant pricing is available on our{" "}
        <Link href="/pcb" className="text-[#FF6A00] font-bold underline">
          PCB Quote Calculator
        </Link>
        .
      </span>
    ),
  },
  {
    id: "3d-printing-materials",
    category: "prototyping",
    question: "Which 3D printing technologies and engineering filaments are offered?",
    answer: (
      <span>
        Our on-demand 3D print desk supports precision FDM and high-resolution SLA/DLP resin printing. Available materials include Tough PLA, PETG, ABS, Nylon (PA), and Engineering 8K Resin for high-detail enclosures, robotic joints, and sensor brackets. Upload your STL or STEP CAD file at our{" "}
        <Link href="/3d-printing" className="text-[#FF6A00] font-bold underline">
          3D Print Desk
        </Link>
        .
      </span>
    ),
  },
  {
    id: "bom-sourcing-service",
    category: "prototyping",
    question: "Can Partsly source a custom Bill of Materials (BOM) for my project?",
    answer: (
      <span>
        Yes. Our engineering procurement desk handles full project BOM kitting. Upload your CSV or Excel BOM spreadsheet at our{" "}
        <Link href="/sourcing" className="text-[#FF6A00] font-bold underline">
          BOM Sourcing Desk
        </Link>
        . We parse line items, match franchised distributor stock, optimize passive component counts, and return a formal RFQ proposal with price lock.
      </span>
    ),
  },

  // 4. GST & Invoicing
  {
    id: "gst-input-credit",
    category: "gst",
    question: "Can I claim 18% GST Input Tax Credit (ITC) for my business or college?",
    answer:
      "Yes. During checkout, provide your verified legal company/institution name and 15-character GSTIN. A computer-generated formal Tax Invoice showing the complete 18% ITC breakdown (CGST+SGST or IGST) and HSN codes is automatically issued with every dispatch and emailed upon payment capture.",
  },
  {
    id: "invoice-download",
    category: "gst",
    question: "Where can I download my order tax invoice?",
    answer:
      "Invoices are attached as downloadable PDFs in your order confirmation email and accessible anytime from your Account Orders dashboard or the public order status link.",
  },

  // 5. Returns, Replacements & Cancellations
  {
    id: "doa-replacement-guarantee",
    category: "returns",
    question: "What is the 7-Day Defective Replacement Policy?",
    answer:
      "If any component arrives dead-on-arrival (DOA), defective, or damaged in transit, notify our engineering desk within 7 days of delivery at karthik@partsly.in with your Order ID and photo/video proof. We will promptly dispatch a replacement unit after verification. Monetary refunds are not offered.",
  },
  {
    id: "cancel-order-policy",
    category: "returns",
    question: "Can I cancel an order prior to dispatch?",
    answer:
      "Standard catalog component orders can be cancelled prior to warehouse dispatch. Once dispatched with a carrier AWB, orders cannot be cancelled or refunded and are covered strictly under our 7-day replacement policy for verified defects.",
  },
  {
    id: "no-refund-policy",
    category: "returns",
    question: "Do you offer cash or bank refunds on returned items?",
    answer:
      "No. Partsly operates a replacement-only return policy and does not issue cash, UPI, or card refunds. Eligible defective or transit-damaged items reported within 7 days of delivery are replaced at zero additional cost.",
  },
];

const CATEGORIES = [
  { id: "all", label: "All Questions", icon: HelpCircle },
  { id: "ordering", label: "Ordering & Dispatch", icon: Truck },
  { id: "quality", label: "Silicon Authenticity", icon: ShieldCheck },
  { id: "prototyping", label: "PCB & 3D Prototyping", icon: Layers },
  { id: "gst", label: "GST & Tax Invoicing", icon: FileText },
  { id: "returns", label: "Returns & Replacements", icon: RotateCcw },
] as const;

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [openItemIds, setOpenItemIds] = useState<Set<string>>(
    new Set(["dispatch-cutoff", "counterfeit-protection", "gst-input-credit"])
  );

  const toggleItem = (id: string) => {
    setOpenItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredFAQs = useMemo(() => {
    return FAQ_DATA.filter((item) => {
      const matchesCategory =
        activeCategory === "all" || item.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        (typeof item.answer === "string" && item.answer.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-10 sm:py-16">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 space-y-10">
        
        {/* Header Breadcrumb & Title */}
        <div className="border-b border-[#171717]/10 pb-8 space-y-4">
          <div className="flex items-center gap-2 text-xs font-heading font-bold text-[#FF6A00] uppercase tracking-wider">
            <span>Knowledge Base</span>
            <span>&bull;</span>
            <span>Support Reference</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-heading tracking-tight text-[#171717]">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-[#737373] font-sans max-w-2xl leading-relaxed">
            Essential information regarding genuine silicon sourcing, same-day Hyderabad dispatch, express delivery SLAs, custom PCB fabrication, and GST input tax credit.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-xl pt-2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keyword (e.g., dispatch, PCB, GST, ESP32, refund)..."
              className="w-full bg-white border border-[#171717]/15 rounded-2xl pl-11 pr-4 py-3 text-xs sm:text-sm text-[#171717] placeholder:text-[#94A3B8] shadow-xs focus:outline-none focus:border-[#FF6A00] focus:ring-4 focus:ring-[#FF6A00]/15 transition-all font-sans"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#737373] hover:text-[#171717] px-2 py-0.5 rounded-lg bg-neutral-100 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-heading font-bold whitespace-nowrap transition-all cursor-pointer shadow-2xs ${
                  isActive
                    ? "bg-[#FF6A00] text-white shadow-sm shadow-[#FF6A00]/25"
                    : "bg-white border border-[#171717]/10 text-[#525252] hover:bg-neutral-50 hover:text-[#171717]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-3">
          {filteredFAQs.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#171717]/10 p-10 text-center space-y-3 shadow-2xs">
              <HelpCircle className="w-10 h-10 text-[#94A3B8] mx-auto" />
              <h2 className="font-heading font-extrabold text-base text-[#171717]">
                No matching answers found
              </h2>
              <p className="text-xs text-[#737373] font-sans max-w-md mx-auto">
                We couldn&apos;t find an answer matching &quot;{searchQuery}&quot;. Reach our engineering support desk directly.
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6A00] text-white text-xs font-heading font-bold hover:bg-[#E65F00] transition-colors"
              >
                <span>Contact Engineering Support</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            filteredFAQs.map((item) => {
              const isOpen = openItemIds.has(item.id);
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#171717]/10 shadow-2xs overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    className="w-full text-left px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-neutral-50/50 transition-colors"
                  >
                    <span className="font-heading font-bold text-xs sm:text-sm text-[#171717] leading-snug">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#737373] shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#FF6A00]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-[#525252] font-sans leading-relaxed border-t border-[#171717]/5 animate-in fade-in duration-150">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Support Desk Card */}
        <div className="rounded-3xl border border-[#FF6A00]/25 bg-gradient-to-br from-[#FFF0E4]/60 to-[#FAF9F6] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xs">
          <div className="space-y-1.5 text-center sm:text-left">
            <h2 className="font-heading font-black text-lg text-[#171717]">
              Have a technical question not answered here?
            </h2>
            <p className="text-xs text-[#737373] font-sans max-w-lg">
              Our hardware engineering desk in Hyderabad assists with component pinout compatibility, custom PCB stackup design, and urgent order tracking.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#FF6A00] hover:bg-[#E65F00] text-white text-xs font-heading font-bold shadow-md shadow-[#FF6A00]/20 transition-all cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>Submit Support Ticket</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
