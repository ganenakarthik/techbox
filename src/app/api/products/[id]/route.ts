import { NextResponse } from "next/server";
import { getProductsFromDB } from "@/lib/neon";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ success: false, message: "Product ID required" }, { status: 400 });
    }

    const cleanId = decodeURIComponent(id).trim().toLowerCase();
    const allProducts = await getProductsFromDB();
    const product = allProducts.find(
      (p) => p.id.toLowerCase() === cleanId || p.sku.toLowerCase() === cleanId || p.name.toLowerCase().includes(cleanId)
    );

    if (!product) {
      return NextResponse.json({ success: false, message: `Product '${id}' not found` }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      product: {
        ...product,
        origin: "Authorized Silicon Reel Import",
        warranty: "7-Day Genuine Replacement Guarantee",
        hsnCode: "85423100",
        gstRatePercent: 18,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: "Error fetching product details", error: error.message },
      { status: 500 }
    );
  }
}
