import type { CatalogStoreTypeFilter } from "@/lib/products";

/** Filters live in the URL so filtered pages can be shared and indexed. */
export function catalogUrl(
  basePath: string,
  next: { cat?: string | null; sub?: string | null; type?: CatalogStoreTypeFilter }
): string {
  const params = new URLSearchParams();
  if (next.cat) params.set("category", next.cat);
  if (next.cat && next.sub) params.set("subcategory", next.sub);
  if (next.type && next.type !== "all") params.set("storeType", next.type);
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}
