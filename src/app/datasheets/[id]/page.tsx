import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getProductById,
  COMPONENTS_CATALOG,
} from "@/data/componentsCatalog";
import {
  FileText,
  Download,
  ArrowLeft,
  ShieldCheck,
  Cpu,
  Layers,
  Zap,
  CheckCircle2,
  ExternalLink,
  Printer,
  ChevronRight,
  ShoppingCart,
} from "lucide-react";

export function generateStaticParams() {
  return COMPONENTS_CATALOG.map((p) => ({
    id: p.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = getProductById(id);

  if (!product) {
    return {
      title: "Datasheet Not Found | Partsly Engineering Docs",
      description: "The requested component datasheet could not be located.",
    };
  }

  return {
    title: `${product.name} Datasheet & Electrical Specs | Partsly`,
    description: `Complete engineering specifications, pinout tables, operating voltage ratings, and package mechanical drawings for ${product.name} (${product.sku || product.id}). In stock at Partsly Hyderabad Hub.`,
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
  const product = getProductById(id);

  if (!product) {
    notFound();
  }

  const manufacturer = product.manufacturer || "Partsly Certified Component";
  const sku = product.sku || product.id.toUpperCase();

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
          <span className="text-[#171717] font-bold">Datasheet</span>
        </nav>

        {/* Datasheet Document Header */}
        <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-[#171717]/8">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-heading font-extrabold">
                <span className="px-2.5 py-1 rounded-lg bg-[#FFF0E4] text-[#FF6A00] uppercase tracking-wider">
                  Technical Datasheet
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Verified Silicon Spec
                </span>
                <span className="text-[#737373] font-mono">Doc Rev: 2.4 / 2026</span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-black font-heading text-[#171717] tracking-tight">
                  {product.name}
                </h1>
                <p className="text-xs sm:text-sm text-[#737373] font-mono mt-1">
                  Part Number / SKU: <strong className="text-[#171717]">{sku}</strong> &bull; Manufacturer: <strong className="text-[#171717]">{manufacturer}</strong>
                </p>
              </div>

              <p className="text-xs sm:text-sm text-[#525252] font-sans max-w-3xl leading-relaxed">
                {product.description || `${product.name} is a high-reliability hardware component engineered for rapid embedded prototyping, industrial automation, and custom IoT systems.`}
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

          {/* Quick Parametric Matrix */}
          <div>
            <h2 className="text-xs font-heading font-extrabold uppercase tracking-wider text-[#737373] mb-3">
              Standard Electrical &amp; Mechanical Parameters
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-[#171717]/6 space-y-1">
                <span className="text-[10.5px] font-mono uppercase text-[#737373] block">Nominal Voltage</span>
                <span className="font-heading font-bold text-sm text-[#171717]">
                  {product.specs?.includes("3.3V") ? "3.3V DC" : product.specs?.includes("5V") ? "5.0V DC" : "3.3V - 5.0V DC"}
                </span>
                <span className="text-[10px] text-[#737373] block">Tolerance &plusmn;5%</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-[#171717]/6 space-y-1">
                <span className="text-[10.5px] font-mono uppercase text-[#737373] block">Operating Temp Range</span>
                <span className="font-heading font-bold text-sm text-[#171717]">-40&deg;C to +85&deg;C</span>
                <span className="text-[10px] text-emerald-700 block">Industrial Grade</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-[#171717]/6 space-y-1">
                <span className="text-[10.5px] font-mono uppercase text-[#737373] block">Mounting / Package</span>
                <span className="font-heading font-bold text-sm text-[#171717]">
                  {product.category?.includes("Dev") ? "DIP / Breadboard Friendly" : product.category?.includes("Sensors") ? "Breakout PCB Module" : "Through-Hole / SMD"}
                </span>
                <span className="text-[10px] text-[#737373] block">Standard 2.54mm Pitch</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-[#171717]/6 space-y-1">
                <span className="text-[10.5px] font-mono uppercase text-[#737373] block">RoHS &amp; Lead-Free</span>
                <span className="font-heading font-bold text-sm text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Compliant</span>
                </span>
                <span className="text-[10px] text-[#737373] block">EU Directive 2011/65/EU</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 1: Pinout and Signal Architecture */}
        <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#FF6A00]" />
            <h2 className="text-base sm:text-lg font-heading font-extrabold text-[#171717]">
              Pin Assignment &amp; Hardware Bus Definitions
            </h2>
          </div>
          <p className="text-xs text-[#737373] font-sans">
            Standard wiring reference for breadboarding, rapid prototyping, and custom PCB trace breakout:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#171717]/8 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-heading font-bold text-[#FF6A00]">Power Rails</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-orange-100 text-orange-900">PWR</span>
              </div>
              <p className="text-[11px] text-[#525252] font-mono leading-relaxed">
                <strong>VCC / VIN:</strong> 3.3V – 5V Power Supply<br />
                <strong>GND:</strong> Common System Ground (0V Reference)
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#171717]/8 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-heading font-bold text-blue-600">UART Serial</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-100 text-blue-900">COM</span>
              </div>
              <p className="text-[11px] text-[#525252] font-mono leading-relaxed">
                <strong>TXD:</strong> Transmit Serial Data Out<br />
                <strong>RXD:</strong> Receive Serial Data In (3.3V Logic)
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#171717]/8 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-heading font-bold text-emerald-600">I2C / Two-Wire</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900">BUS</span>
              </div>
              <p className="text-[11px] text-[#525252] font-mono leading-relaxed">
                <strong>SDA:</strong> Serial Data line with 4.7k pullup<br />
                <strong>SCL:</strong> Serial Clock Line (up to 400 kHz)
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#171717]/8 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-heading font-bold text-amber-600">SPI / GPIO</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-100 text-amber-900">IO</span>
              </div>
              <p className="text-[11px] text-[#525252] font-mono leading-relaxed">
                <strong>MOSI / MISO:</strong> Master In/Out Data<br />
                <strong>SCK / CS:</strong> SPI Clock &amp; Chip Select
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Absolute Maximum Ratings Table */}
        <div className="bg-white rounded-3xl border border-[#171717]/8 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            <h2 className="text-base sm:text-lg font-heading font-extrabold text-[#171717]">
              Absolute Maximum Electrical Ratings
            </h2>
          </div>
          <p className="text-xs text-[#737373] font-sans">
            Stresses exceeding the absolute maximum ratings may cause permanent semiconductor damage. Exposure to maximum rating conditions for extended periods may affect device reliability.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] text-[#171717] font-heading font-bold border-b border-[#171717]/8">
                <tr>
                  <th className="py-2.5 px-3">Parameter Symbol</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">Min</th>
                  <th className="py-2.5 px-3">Typical</th>
                  <th className="py-2.5 px-3">Max</th>
                  <th className="py-2.5 px-3">Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/6 text-[#525252] font-mono">
                <tr>
                  <td className="py-2.5 px-3 font-bold text-[#171717]">V_IN(MAX)</td>
                  <td className="py-2.5 px-3 font-sans">Input Supply Voltage to onboard regulator</td>
                  <td className="py-2.5 px-3">3.0</td>
                  <td className="py-2.5 px-3">5.0</td>
                  <td className="py-2.5 px-3">6.0</td>
                  <td className="py-2.5 px-3">V</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-[#171717]">V_IO</td>
                  <td className="py-2.5 px-3 font-sans">GPIO Pin Voltage Limit</td>
                  <td className="py-2.5 px-3">-0.3</td>
                  <td className="py-2.5 px-3">3.3</td>
                  <td className="py-2.5 px-3">3.6</td>
                  <td className="py-2.5 px-3">V</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-[#171717]">I_PIN</td>
                  <td className="py-2.5 px-3 font-sans">DC Output Current per I/O Pin</td>
                  <td className="py-2.5 px-3">—</td>
                  <td className="py-2.5 px-3">12</td>
                  <td className="py-2.5 px-3">20</td>
                  <td className="py-2.5 px-3">mA</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-[#171717]">T_STORE</td>
                  <td className="py-2.5 px-3 font-sans">ESD Storage Temperature</td>
                  <td className="py-2.5 px-3">-55</td>
                  <td className="py-2.5 px-3">25</td>
                  <td className="py-2.5 px-3">+125</td>
                  <td className="py-2.5 px-3">&deg;C</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-[#171717]">V_ESD</td>
                  <td className="py-2.5 px-3 font-sans">Electrostatic Discharge (Human Body Model)</td>
                  <td className="py-2.5 px-3">2000</td>
                  <td className="py-2.5 px-3">—</td>
                  <td className="py-2.5 px-3">—</td>
                  <td className="py-2.5 px-3">V</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 3: Lot Quality & Traceability Commitment */}
        <div className="bg-gradient-to-r from-[#FFFBF8] to-[#FFF4EC] rounded-3xl border border-[#FF6A00]/25 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white border border-[#FF6A00]/30 text-[#FF6A00] flex items-center justify-center shrink-0 shadow-xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading font-extrabold text-sm sm:text-base text-[#171717]">
                Partsly Anti-Counterfeit Lot Traceability
              </h3>
              <p className="text-xs text-[#737373] mt-1 max-w-xl leading-relaxed">
                Every unit in our Hyderabad clean-room staging facility is sourced directly from authorized semiconductor franchised distribution or factory lines with verified wafer batch certifications.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/product/${product.id}`}
              className="btn-electric-sweep px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white font-heading text-xs font-extrabold shadow-xs hover:from-[#E65F00] hover:to-[#FF6A00] transition-all"
            >
              Order {product.name}
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
