import type { Metadata } from "next";
import { ProductsView } from "@/components/catalog/CatalogViews";
import { getAuthSession } from "@/lib/auth";
import { isSellerAccount } from "@/lib/accountType";
import { fetchCategories, fetchSubcategories } from "@/lib/categories";
import { fetchActiveFeaturedStores } from "@/lib/featuredStores";
import { categoryLabel } from "@/lib/labels";
import { fetchInitialProductFeed, parseCatalogStoreType } from "@/lib/products";

export const metadata: Metadata = {
  title: "সব পণ্য",
  description:
    "বাংলাদেশের পাইকারি ও খুচরা সেলারদের পোশাক — সার্ভিস চার্জসহ দাম, MOQ অনুযায়ী অর্ডার। Browse wholesale clothing from Bangladeshi suppliers.",
};

type ProductsPageProps = {
  searchParams: Promise<{ category?: string; subcategory?: string; storeType?: string }>;
};

/** Same catalogue as the home Products tab; links from emails, Google and the app keep working. */
export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const categoryId = params.category || undefined;
  const subcategoryId = categoryId ? params.subcategory || undefined : undefined;
  const storeType = parseCatalogStoreType(params.storeType);

  const [categories, subcategories, stores, feed, { user, profile }] = await Promise.all([
    fetchCategories(),
    fetchSubcategories(),
    fetchActiveFeaturedStores(),
    fetchInitialProductFeed({ categoryId, subcategoryId, storeType }),
    getAuthSession(),
  ]);

  const category = categories.find((c) => c.id === categoryId);
  const subcategory = subcategories.find((s) => s.id === subcategoryId);
  const title = subcategory
    ? subcategory.name
    : category
      ? `${categoryLabel(category.name)} পোশাক`
      : storeType === "wholesale"
        ? "পাইকারি পণ্য"
        : storeType === "retail"
          ? "খুচরা পণ্য"
          : "সব পণ্য";

  return (
    <ProductsView
      basePath="/products"
      heading={title}
      headingLevel="h1"
      categories={categories}
      subcategories={subcategories}
      categoryId={categoryId}
      subcategoryId={subcategoryId}
      storeType={storeType}
      stores={stores}
      feed={feed}
      viewer={{
        signedIn: Boolean(user),
        isSeller: isSellerAccount(profile?.store_type),
        isWholesale: profile?.store_type === "wholesale",
      }}
    />
  );
}
