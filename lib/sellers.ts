import { serverApi } from "./api-server";
import { BATCH_SIZE } from "./productFeed";
import { fetchFeedIds, fetchProductsByIds } from "./products";

/** A seller in the Manufacturers directory (same shape as the app's). */
export type SellerListItem = {
  id: string;
  store_name: string | null;
  full_name: string | null;
  avatar_url: string | null;
  district: string | null;
  store_type: string | null;
  product_count: number;
};

/** Active wholesale sellers with at least one listed product (public). */
export async function fetchWholesaleSellers(limit = 80): Promise<SellerListItem[]> {
  try {
    const res = await serverApi<{ sellers: SellerListItem[] }>(
      `/feed/sellers?storeType=wholesale&limit=${limit}`,
      { auth: false, next: { revalidate: 60 } }
    );
    return res.sellers ?? [];
  } catch {
    return [];
  }
}

/** Manufacturers feed: every product, or one seller's, as the first batch plus ids for "load more". */
export async function fetchInitialSellerFeed(sellerId?: string) {
  const ids = await fetchFeedIds(sellerId ? { sellerId } : {});
  const first = ids.slice(0, BATCH_SIZE);
  const products = await fetchProductsByIds(first);
  return { products, organicIds: ids, nextOffset: first.length };
}
