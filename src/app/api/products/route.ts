import { NextResponse } from "next/server";
import { getProductsByIdsInDB, queryCatalogProductsFromDB } from "@/lib/db";
import { ProductFilterSchema, type ProductFilterInput } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const idsParam = (searchParams.get("ids") || "").trim();
    if (idsParam) {
      const ids = idsParam
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 100);
      const products = await getProductsByIdsInDB(ids);
      return NextResponse.json({
        success: true,
        totalCount: products.length,
        page: 1,
        limit: 100,
        totalPages: 1,
        count: products.length,
        products,
      });
    }

    const rawInput = {
      category: searchParams.get("category") || undefined,
      brand: searchParams.get("brand") || searchParams.get("brands") || undefined,
      query: searchParams.get("query") || searchParams.get("search") || searchParams.get("q") || undefined,
      minPrice: searchParams.get("minPrice") || undefined,
      maxPrice: searchParams.get("maxPrice") || undefined,
      inStockOnly: searchParams.get("inStockOnly") || undefined,
      minRating: searchParams.get("minRating") || undefined,
      sort: searchParams.get("sort") || undefined,
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
    };

    const parsedParams = ProductFilterSchema.safeParse(rawInput);

    // Defensive field-by-field fallback so an invalid optional parameter never wipes out active search/filters
    const filter: Partial<ProductFilterInput> = parsedParams.success
      ? parsedParams.data
      : {
          category: rawInput.category?.trim() || undefined,
          brand: rawInput.brand?.trim().slice(0, 1000) || undefined,
          query: rawInput.query?.trim().slice(0, 200) || undefined,
          minPrice:
            rawInput.minPrice && Number.isFinite(Number(rawInput.minPrice))
              ? Math.max(0, Number(rawInput.minPrice))
              : undefined,
          maxPrice:
            rawInput.maxPrice && Number.isFinite(Number(rawInput.maxPrice))
              ? Math.max(0, Number(rawInput.maxPrice))
              : undefined,
          inStockOnly:
            rawInput.inStockOnly === "true" || rawInput.inStockOnly === "1"
              ? true
              : rawInput.inStockOnly === "false" || rawInput.inStockOnly === "0"
                ? false
                : undefined,
          minRating:
            rawInput.minRating && Number.isFinite(Number(rawInput.minRating))
              ? Math.min(5, Math.max(0, Number(rawInput.minRating)))
              : undefined,
          sort: ProductFilterSchema.shape.sort.catch("popular").parse(rawInput.sort),
          page: Math.max(1, Math.floor(Number(rawInput.page) || 1)),
          limit: Math.min(100, Math.max(1, Math.floor(Number(rawInput.limit) || 48))),
        };
    const normalizedSort =
      filter.sort === "price-asc"
        ? "price_asc"
        : filter.sort === "price-desc"
          ? "price_desc"
          : (filter.sort as "price_asc" | "price_desc" | "rating" | "newest" | "popular" | undefined) || "popular";

    const result = await queryCatalogProductsFromDB({
      category: filter.category,
      brand: filter.brand,
      query: filter.query,
      minPrice: filter.minPrice,
      maxPrice: filter.maxPrice,
      inStockOnly: filter.inStockOnly,
      minRating: filter.minRating,
      sort: normalizedSort,
      page: filter.page || 1,
      limit: filter.limit || 48,
    });

    return NextResponse.json(
      {
        success: true,
        totalCount: result.totalCount,
        totalCatalogCount: result.totalCatalogCount ?? result.totalCount,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
        count: result.products.length,
        brandCounts: result.brandCounts || {},
        products: result.products,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: "Error fetching catalog products", error: error.message },
      { status: 500 }
    );
  }
}
