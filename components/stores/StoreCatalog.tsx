"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ProductGrid } from "@/components/products/ProductGrid";
import type { ProductFeedItem } from "@/lib/productFeed";

/**
 * The app's store product list: a "Products" heading, a field that filters the
 * store's products by name, and a two-column grid (more columns on desktop).
 */
export function StoreCatalog({ products }: { products: ProductFeedItem[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? products.filter((p) => p.name.toLowerCase().includes(q)) : products;
  }, [products, query]);

  return (
    <section className="flex flex-col">
      <h2 className="mb-3 mt-2 text-[17px] font-semibold text-[#111827] lg:mt-0">Products</h2>
      {products.length > 0 && (
        <div className="mb-3">
          <div className="flex h-11 items-center rounded-xl border border-[#E5E7EB] bg-surface px-3 lg:max-w-[420px] lg:bg-white">
            <Image src="/icons/search.png" alt="" width={16} height={16} className="mr-2 h-4 w-4 opacity-45" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products in this store"
              aria-label="Search products in this store"
              className="min-w-0 flex-1 bg-transparent text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="ml-1.5 grid h-6 w-6 place-items-center rounded-full bg-[#E5E7EB] text-[11px] font-bold text-[#6B7280]"
              >
                ✕
              </button>
            )}
          </div>
          {query.trim() && (
            <p className="mt-1.5 text-xs font-medium text-[#9CA3AF]">
              {filtered.length} of {products.length}
            </p>
          )}
        </div>
      )}
      <ProductGrid
        products={filtered}
        priorityCount={4}
        columns={2}
        emptyMessage={products.length === 0 ? "No products listed yet" : "No products match your search"}
        emptyHint={products.length === 0 ? "Check back later." : "Try another name."}
      />
    </section>
  );
}
