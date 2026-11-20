import { NextResponse } from "next/server";
import { getProductsFromDB } from "@/lib/neon";
import { ProductFilterSchema, type ProductFilterInput } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsedParams = ProductFilterSchema.safeParse({
      category: searchParams.get("category") || undefined,
      query: searchParams.get("query") || undefined,
      minPrice: searchParams.get("minPrice") || undefined,
      maxPrice: searchParams.get("maxPrice") || undefined,
      inStockOnly: searchParams.get("inStockOnly") || undefined,
      sort: searchParams.get("sort") || undefined,
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
    });

    const filter: Partial<ProductFilterInput> = parsedParams.success ? parsedParams.data : {};
    let products = await getProductsFromDB(filter.category, filter.query);

    // Apply Price and Stock Filters
    if (filter.minPrice !== undefined) {
      products = products.filter((p) => p.price >= filter.minPrice!);
    }
    if (filter.maxPrice !== undefined) {
      products = products.filter((p) => p.price <= filter.maxPrice!);
    }
    if (filter.inStockOnly) {
      products = products.filter((p) => p.stock.toLowerCase().includes("in stock"));
    }

    // Apply Sorting
    if (filter.sort === "price_asc") {
      products = [...products].sort((a, b) => a.price - b.price);
    } else if (filter.sort === "price_desc") {
      products = [...products].sort((a, b) => b.price - a.price);
    } else if (filter.sort === "rating") {
      products = [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    const totalCount = products.length;
    const page = filter.page || 1;
    const limit = filter.limit || 300;
    const startIndex = (page - 1) * limit;
    const paginatedProducts = products.slice(startIndex, startIndex + limit);

    return NextResponse.json({
      success: true,
      totalCount,
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit),
      count: paginatedProducts.length,
      products: paginatedProducts,
    }, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: "Error fetching catalog products", error: error.message },
      { status: 500 }
    );
  }
}
