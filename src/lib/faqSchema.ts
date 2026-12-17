import type { ComponentItem } from "@/lib/catalogTypes";

export interface FaqSchemaItem {
  question: string;
  answer: string;
}

export function buildFaqPageJsonLd(pageUrl: string, items: FaqSchemaItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export const HOME_FAQS: FaqSchemaItem[] = [
  {
    question: "Can I find electronic components on Partsly without knowing the exact model number?",
    answer:
      "Yes. You can browse or search by application and category—such as Wi-Fi IoT boards, temperature and gas sensors, robot motors, drone ESCs, LiPo batteries, or OLED displays—without knowing exact MPNs or SKUs.",
  },
  {
    question: "How fast does Partsly ship electronic components across India?",
    answer:
      "Orders are verified, ESD-packed, and dispatched from our Hyderabad hub via tracked express couriers (Bluedart, Delhivery, DTDC) with typical delivery in 1–2 business days for metro cities and 2–4 business days across India.",
  },
  {
    question: "Does Partsly provide GST tax invoices and genuine parts warranty?",
    answer:
      "Yes. Every order includes an 18% GST-compliant tax invoice suitable for college lab reimbursements and business Input Tax Credit, backed by our 7-day Defective on Arrival (DOA) replacement or refund guarantee.",
  },
  {
    question: "Can I order BOM quotes, custom PCBs, or 3D printed parts together with components?",
    answer:
      "Yes. Partsly combines a 4,460+ SKU electronic components store with an Excel/CSV BOM sourcing RFQ desk, custom FR4 PCB estimator, and STL/STEP 3D printing quote calculator in one platform.",
  },
];

export const CATALOG_FAQS: FaqSchemaItem[] = [
  {
    question: "How do I search the catalog if I only know my project type or sensor need?",
    answer:
      "Enter plain terms like wifi, temperature, ultrasonic, screen, drone, battery, or regulator in the search bar, or filter by department, price ceiling, and stock status in the sidebar.",
  },
  {
    question: "Are the electronic components in the Partsly catalog authentic and ESD-safe?",
    answer:
      "Yes. Active semiconductors, microcontrollers, and sensor modules are sourced from verified supply chains and packed in anti-static ESD bags prior to dispatch from Hyderabad.",
  },
  {
    question: "Do product listings include technical datasheets and GST billing?",
    answer:
      "Yes. Product pages link to technical attribute sheets and datasheets, and every checkout generates a GST-compliant commercial invoice.",
  },
];

export const PCB_FAQS: FaqSchemaItem[] = [
  {
    question: "What Gerber file formats and layer counts are supported for custom PCB fabrication?",
    answer:
      "The Partsly PCB estimator supports standard RS-274X Gerber zip archives from KiCad, Altium Designer, Eagle, or EasyEDA across 1, 2, 4, and 6-layer FR-4 TG130/TG150 boards with HASL or ENIG finishes.",
  },
  {
    question: "Are custom circuit boards electrically tested before shipping?",
    answer:
      "Yes. Boards undergo Automated Optical Inspection (AOI) and flying-probe electrical continuity testing, then ship vacuum moisture-barrier sealed across India.",
  },
];

export const PRINT3D_FAQS: FaqSchemaItem[] = [
  {
    question: "Which 3D CAD file formats and materials are supported for 3D printing quotes?",
    answer:
      "Upload STL or STEP models for instant volumetric slicing in Tough PLA+, heat-resistant PETG, ABS, or high-resolution SLA resin with optional M2/M3 brass threaded heat-set inserts.",
  },
  {
    question: "What dimensional accuracy can I expect for electronic enclosures?",
    answer:
      "Calibrated industrial printers deliver ±0.1 mm dimensional accuracy for snug PCB standoffs, sensor cutouts, and robotics mounting brackets.",
  },
];

export const SOURCING_FAQS: FaqSchemaItem[] = [
  {
    question: "How does Excel or CSV BOM sourcing work on Partsly?",
    answer:
      "Upload your Excel or CSV Bill of Materials to automatically match in-stock catalog components, review transparent INR line pricing, and submit custom or high-volume parts for a formal institutional RFQ quote.",
  },
  {
    question: "Can universities, labs, and startups receive GST invoices for bulk BOM orders?",
    answer:
      "Yes. Bulk BOM procurement orders include formal quotations, lot traceability, and 18% GST tax invoices for institutional procurement and reimbursement.",
  },
];

export const ABOUT_FAQS: FaqSchemaItem[] = [
  {
    question: "What does Partsly supply for engineers, students, and hardware teams?",
    answer:
      "Partsly supplies 4,460+ electronic components, microcontrollers, sensors, motors, power modules, and prototyping tools alongside BOM Excel sourcing, custom PCB fabrication quotes, and 3D printing.",
  },
  {
    question: "Where does Partsly ship from and how are payments handled?",
    answer:
      "Orders ship from Hyderabad, Telangana across India with tracked couriers, secure Razorpay checkout (UPI, Cards, NetBanking), and GST-compliant invoicing.",
  },
];

export const FAQ_PAGE_SCHEMA_ITEMS: FaqSchemaItem[] = [
  {
    question: "When is the daily dispatch cutoff for component orders?",
    answer:
      "Standard catalog orders placed before 2:00 PM IST (Monday through Saturday) are verified, ESD-shielded, and handed to express couriers the same business day from our Hyderabad hub.",
  },
  {
    question: "What are the delivery timelines across India?",
    answer:
      "Metro cities typically receive orders in 1 to 2 business days, and Tier-2/Tier-3 cities across India take 2 to 4 business days with live AWB tracking.",
  },
  {
    question: "How does Partsly ensure silicon components are 100% genuine?",
    answer:
      "Partsly sources microcontrollers, power ICs, and sensors through authorized distribution channels and packs sensitive semiconductors in conductive anti-static ESD bags.",
  },
  {
    question: "Can I claim 18% GST Input Tax Credit on Partsly orders?",
    answer:
      "Yes. Every order includes an official GST-compliant commercial tax invoice with itemized HSN codes, CGST/SGST/IGST breakdown, and optional buyer GSTIN.",
  },
  {
    question: "What is Partsly's 7-Day Defective on Arrival (DOA) return policy?",
    answer:
      "If a component arrives physically damaged or fails initial electrical verification within 7 days of verified delivery, Partsly provides a free replacement or 100% refund.",
  },
];

export function buildProductFaqs(product: ComponentItem): FaqSchemaItem[] {
  const inStock =
    (product.inStockCount ?? 0) > 0 &&
    !(product.stock || "").toLowerCase().includes("out of stock");
  const mfr = product.manufacturer || "Partsly Verified";

  return [
    {
      question: `Is ${product.name} in stock and what is the price in India?`,
      answer: `${product.name} (${product.sku}) by ${mfr} is currently ${
        inStock ? "in stock" : "listed for restock/inquiry"
      } at ₹${product.price.toLocaleString("en-IN")} (18% GST included) with tracked express shipping across India.`,
    },
    {
      question: `What are the key specifications and applications of ${product.name}?`,
      answer: `${product.name} falls under ${product.category} (${
        product.specs || "verified hardware specification"
      }) and can be paired with standard microcontroller platforms like Arduino, ESP32, and Raspberry Pi.`,
    },
    {
      question: `Does ${product.name} include a datasheet and GST tax invoice?`,
      answer: `Yes. You can view technical attributes on the dedicated datasheet page (/datasheets/${product.id}), and every order includes an official GST invoice plus our 7-day DOA replacement guarantee.`,
    },
  ];
}
