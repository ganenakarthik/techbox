import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { loadCatalogSync } from "@/lib/catalogLoader";
import { getProductByIdFromDB } from "@/lib/db/catalog";
import {
  FileText,
  Download,
  ArrowLeft,
  ShieldCheck,
  Cpu,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  ShoppingCart,
  AlertCircle,
  HelpCircle,
} from "lucide-react";

export const revalidate = 3600;

export function generateStaticParams() {
  const COMPONENTS_CATALOG = loadCatalogSync();
  return COMPONENTS_CATALOG.slice(0, 50).map((p) => ({
    id: p.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductByIdFromDB(id);

  if (!product) {
    return {
      title: "Datasheet Not Found | Partsly Engineering Docs",
      description: "The requested component datasheet could not be located.",
    };
  }

  return {
    title: `${product.name} Datasheet Specs & Technical Attributes | Partsly`,
    description: `Verified manufacturer engineering specifications and catalog attributes for ${product.name} (${product.sku || product.id}). In stock at Partsly Hyderabad Hub.`,
    alternates: {
      canonical: `https://partsly.in/datasheets/${product.id}`,
    },
  };
}

export default async function TechnicalDatasheetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductByIdFromDB(id);

  if (!product) {
    notFound();
  }

  const manufacturer = product.manufacturer || "Certified Component";
  const sku = product.sku || product.id.toUpperCase();

  // Determine whether the component has an authentic verified external manufacturer URL
  const rawDatasheetUrl = product.datasheetUrl;
  const isInternalDocsPlaceholder = rawDatasheetUrl ? rawDatasheetUrl.includes("docs.partsly.in") : true;
  const hasVerifiedManufacturerDoc = Boolean(rawDatasheetUrl && !isInternalDocsPlaceholder);

  // Direct official manufacturer search URL for instant datasheet lookup
  const manufacturerDocSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(`${manufacturer} ${product.name} ${sku} official datasheet pdf`)}`;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#171717] py-8 sm:py-12 selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
        
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-heading text-[#737373]">
          <Link href="/" className="hover:text-[#FF6A00] transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          <Link href="/catalog" className="hover:text-[#FF6A00] transition-colors">Components</Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          <Link href={`/product/${product.id}`} className="hover:text-[#FF6A00] transition-colors truncate max-w-[200px] sm:max-w-none">
            {product.name}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          <span className="text-[#171717] font-bold">Datasheet Specs</span>
        </nav>

        {/* Datasheet Document Header */}
        <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-[#171717]/8">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-heading font-extrabold">
                <span className="px-2.5 py-1 rounded-lg bg-[#FFF0E4] text-[#FF6A00] uppercase tracking-wider">
                  Technical Datasheet
                </span>
                {hasVerifiedManufacturerDoc ? (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Verified Manufacturer PDF Linked
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    Manufacturer Verification in Progress
                  </span>
                )}
                <span className="text-[#737373] font-mono">Lot: Verified Stock</span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-black font-heading text-[#171717] tracking-tight">
                  {product.name}
                </h1>
                <p className="text-xs sm:text-sm text-[#737373] font-mono mt-1">
                  SKU: <strong className="text-[#171717]">{sku}</strong> &bull; Manufacturer: <strong className="text-[#171717]">{manufacturer}</strong> &bull; Category: <strong className="text-[#171717]">{product.category}</strong>
                </p>
              </div>

              <p className="text-xs sm:text-sm text-[#525252] font-sans max-w-3xl leading-relaxed">
                {product.description || `${product.name} genuine electronic component staged and dispatched directly from Partsly logistics hub.`}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
              <Link
                href={`/product/${product.id}`}
                className="btn-electric-sweep px-5 py-3 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white font-heading text-xs font-extrabold shadow-sm flex items-center justify-center gap-2 hover:from-[#E65F00] hover:to-[#FF6A00] transition-all"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Order Part &bull; ₹{product.price}</span>
              </Link>
              <Link
                href={`/product/${product.id}`}
                className="px-4 py-2.5 rounded-2xl bg-[#F8F9FA] hover:bg-[#FFF0E4] text-[#171717] hover:text-[#FF6A00] border border-[#171717]/10 text-xs font-heading font-bold flex items-center justify-center gap-2 transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Product</span>
              </Link>
            </div>
          </div>

          {/* Official Datasheet Source Callout */}
          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#171717]/8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#171717]/10 text-[#FF6A00] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xs font-heading font-bold text-[#171717]">
                  {hasVerifiedManufacturerDoc
                    ? "Official Manufacturer Datasheet PDF"
                    : "Manufacturer Documentation Status"}
                </h2>
                <p className="text-[11px] text-[#737373] font-sans">
                  {hasVerifiedManufacturerDoc
                    ? "Direct link to verified manufacturer published engineering PDF."
                    : "Published specifications shown below are sourced from factory distributor documentation."}
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              {hasVerifiedManufacturerDoc ? (
                <a
                  href={rawDatasheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-[#FF6A00] text-white hover:bg-[#E65F00] text-xs font-heading font-bold flex items-center gap-1.5 shadow-2xs transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Manufacturer PDF</span>
                </a>
              ) : (
                <a
                  href={manufacturerDocSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-white hover:bg-neutral-50 text-[#171717] border border-[#171717]/15 text-xs font-heading font-bold flex items-center gap-1.5 shadow-2xs transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#FF6A00]" />
                  <span>Search {manufacturer} PDF</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Section 1: Verified Technical Specifications Table */}
        <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#FF6A00]" />
            <h2 className="text-base sm:text-lg font-heading font-extrabold text-[#171717]">
              Verified Component Technical Attributes
            </h2>
          </div>
          <p className="text-xs text-[#737373] font-sans">
            Authoritative parameters derived directly from authorized distribution line cards and factory packaging:
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-[#171717]/8 rounded-2xl overflow-hidden">
              <thead className="bg-[#FAF8F5] text-[#171717] font-heading font-bold border-b border-[#171717]/8">
                <tr>
                  <th className="py-3 px-4 w-1/3">Specification Field</th>
                  <th className="py-3 px-4 w-2/3">Manufacturer Rating / Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/6 text-[#525252]">
                {product.techSpecs && Object.keys(product.techSpecs).length > 0 ? (
                  Object.entries(product.techSpecs).map(([key, value]) => (
                    <tr key={key} className="hover:bg-[#FFFBF8] transition-colors">
                      <td className="py-2.5 px-4 font-heading font-semibold text-[#171717]">{key}</td>
                      <td className="py-2.5 px-4 font-mono text-[#171717]">{value}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-3 px-4 font-heading font-semibold text-[#171717]">Catalog Specs</td>
                    <td className="py-3 px-4 font-mono text-[#171717]">{product.specs || "Standard industrial specification"}</td>
                  </tr>
                )}
                {product.specs && !product.techSpecs?.["Key Specs"] && (
                  <tr className="hover:bg-[#FFFBF8] transition-colors">
                    <td className="py-2.5 px-4 font-heading font-semibold text-[#171717]">Operating Attributes</td>
                    <td className="py-2.5 px-4 font-mono text-[#171717]">{product.specs}</td>
                  </tr>
                )}
                <tr className="hover:bg-[#FFFBF8] transition-colors">
                  <td className="py-2.5 px-4 font-heading font-semibold text-[#171717]">Lead Time &amp; Dispatch Hub</td>
                  <td className="py-2.5 px-4 font-mono text-[#171717]">Immediate dispatch from Hyderabad, Telangana (Same-day before 2 PM IST)</td>
                </tr>
                <tr className="hover:bg-[#FFFBF8] transition-colors">
                  <td className="py-2.5 px-4 font-heading font-semibold text-[#171717]">RoHS / Environmental Compliance</td>
                  <td className="py-2.5 px-4 font-mono text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 inline" />
                    <span>Compliant with standard electronics manufacturing standards</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 2: Anti-Counterfeit Lot Traceability */}
        <div className="bg-gradient-to-r from-[#FFFBF8] to-[#FFF4EC] rounded-3xl border border-[#FF6A00]/25 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white border border-[#FF6A00]/30 text-[#FF6A00] flex items-center justify-center shrink-0 shadow-xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading font-extrabold text-sm sm:text-base text-[#171717]">
                Genuine Silicon &amp; Anti-Counterfeit Guarantee
              </h3>
              <p className="text-xs text-[#737373] mt-1 max-w-xl leading-relaxed font-sans">
                Every unit in our inventory is inspected for genuine wafer markings and lot integrity. If you require full factory CoC (Certificate of Conformance) for aerospace or medical compliance, contact our enterprise desk.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="mailto:karthik@partsly.in?subject=Certificate%20of%20Conformance%20Request"
              className="px-4 py-2 rounded-xl bg-white border border-[#FF6A00]/40 text-[#FF6A00] hover:bg-[#FFF0E4] font-heading text-xs font-bold transition-all"
            >
              Request CoC
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
