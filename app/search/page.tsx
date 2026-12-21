import type { Metadata } from "next";
import { Suspense } from "react";
import { StoreTypeChips } from "@/components/catalog/StoreTypeChips";
import { AppSearchBox } from "@/components/layout/AppSearchBox";
import { ProductGrid } from "@/components/products/ProductGrid";
import { parseCatalogStoreType, searchProducts, type CatalogStoreTypeFilter } from "@/lib/products";

export const metadata: Metadata = {
  title: "Search Products",
  description: "JBH-এ পাইকারি ও খুচরা পোশাক খুঁজুন। Search wholesale clothing on JBH International.",
};

type SearchPageProps = {
  searchParams: Promise<{ q?: string; storeType?: string }>;
};

/** The app's search screen: "Showing Results For '…'", store-type chips, two-column results. */
export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const storeType = parseCatalogStoreType(params.storeType);
  const products = query ? await searchProducts(query, { storeType }) : [];

  const hrefFor = (type: CatalogStoreTypeFilter) => {
    const next = new URLSearchParams({ q: query });
    if (type !== "all") next.set("storeType", type);
    return `/search?${next.toString()}`;
  };

  return (
    <div className="mx-auto flex max-w-[1320px] flex-col px-[15px] py-5 lg:px-6 lg:py-6">
      {query ? (
        <>
          <h1 className="mb-[15px] text-sm text-[#111827] lg:text-base">
            Showing Results For <span className="font-semibold">&apos;{query}&apos;</span>
          </h1>
          <div className="mb-4">
            <StoreTypeChips value={storeType} hrefFor={hrefFor} />
          </div>
          <ProductGrid products={products} priorityCount={4} columns={2} />
        </>
      ) : (
        <div className="app-card mx-auto flex w-full max-w-[620px] flex-col gap-3 p-5">
          <h1 className="app-section-title">Search For Products</h1>
          {/* Phones already have the field in the header. */}
          <div className="hidden lg:block">
            <Suspense fallback={<div className="h-10 rounded-full bg-surface" />}>
              <AppSearchBox variant="pill" />
            </Suspense>
          </div>
          <p className="text-[13px] text-[#9CA3AF]">e.g. Jersey, Polo Shirt, Jeans, Baby wear</p>
        </div>
      )}
    </div>
  );
}
