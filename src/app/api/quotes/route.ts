import { NextResponse } from "next/server";
import { generatePCBQuote, generate3DPrintQuote, verifySignedQuote } from "@/lib/quotes";
import { PCBQuoteConfig, Print3DQuoteConfig } from "@/lib/manufacturingCalculations";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { type, params } = body;

    if (!type || !params) {
      return NextResponse.json(
        { success: false, error: "Quote type ('PCB' or '3D_PRINT') and manufacturing parameters are required." },
        { status: 400 }
      );
    }

    if (type === "PCB") {
      const quote = await generatePCBQuote(params as PCBQuoteConfig);
      return NextResponse.json({ success: true, quote });
    }

    if (type === "3D_PRINT") {
      const quote = await generate3DPrintQuote(params as Print3DQuoteConfig);
      return NextResponse.json({ success: true, quote });
    }

    return NextResponse.json(
      { success: false, error: "Invalid fabrication type. Must be 'PCB' or '3D_PRINT'." },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to generate quote." },
      { status: 500 }
    );
  }
}
