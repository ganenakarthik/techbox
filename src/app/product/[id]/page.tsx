"use client";

import React, { use } from "react";
import Link from "next/link";
import { getProductById } from "@/data/componentsCatalog";
import { useCart } from "@/context/CartContext";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const product = getProductById(resolvedParams.id);
  const { addToCart, setIsCartOpen } = useCart();

  if (!product) {
    return (
      <div className="wrap py-24 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#101010]">Product Not Found</h2>
        <Link href="/catalog" className="text-xs text-[#FF6A00] font-bold underline">
          &larr; Back to Catalog
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: 1,
    });
    setIsCartOpen(true);
  };

  return (
    <div className="wrap py-12 max-w-4xl">
      <div className="text-xs text-neutral-400 mb-6">
        <Link href="/catalog" className="hover:text-[#101010]">&larr; Back to Catalog</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start bg-white border border-[#E7E9ED] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="aspect-square bg-neutral-50 rounded-2xl border border-[#E7E9ED] p-6 flex items-center justify-center">
          <img src={product.image} alt={product.name} className="w-full h-full object-contain" />
        </div>

        <div className="space-y-4">
          <span className="text-xs font-bold text-[#FF6A00] uppercase tracking-wider">{product.category}</span>
          <h1 className="text-2xl font-black text-[#101010] tracking-tight">{product.name}</h1>
          <p className="text-xs text-neutral-500 leading-relaxed">{product.description}</p>
          <div className="text-2xl font-mono font-black text-[#101010]">₹{product.price}</div>

          <div className="pt-2">
            <button
              onClick={handleAddToCart}
              className="w-full py-3 rounded-xl bg-[#FF6A00] text-white text-xs font-bold hover:bg-[#E55F00] transition-colors shadow-sm"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
