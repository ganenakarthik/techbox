import { NextResponse } from "next/server";
import { getProductByIdFromDB, queryCatalogProductsFromDB } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ success: false, message: "Product ID required" }, { status: 400 });
    }

    const decoded = decodeURIComponent(id).trim();
    const cleanId = decoded.toLowerCase();

    let product = await getProductByIdFromDB(decoded);
    if (!product && decoded !== cleanId) {
      product = await getProductByIdFromDB(cleanId);
    }
    if (!product) {
      const searchResult = await queryCatalogProductsFromDB({ query: decoded, limit: 1 });
      product = searchResult.products[0] || null;
    }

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
