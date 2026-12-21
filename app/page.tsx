import { ManufacturersView, ProductsView } from "@/components/catalog/CatalogViews";
import { jsonLdString } from "@/lib/jsonLd";
import { getAuthSession } from "@/lib/auth";
import { isSellerAccount } from "@/lib/accountType";
import { fetchCategories, fetchSubcategories } from "@/lib/categories";
import { BRAND } from "@/lib/constants";
import { fetchActiveFeaturedStores } from "@/lib/featuredStores";
import { fetchInitialProductFeed, parseCatalogStoreType } from "@/lib/products";
import { fetchInitialSellerFeed, fetchWholesaleSellers } from "@/lib/sellers";

type HomeProps = {
  searchParams: Promise<{ mode?: string; seller?: string; category?: string; subcategory?: string; storeType?: string }>;
};

/** The app's home tab: Products (default) or Manufacturers (?mode=manufacturers). */
export default async function HomePage({ searchParams }: HomeProps) {
  const params = await searchParams;
  const manufacturers = params.mode === "manufacturers";
  const { user, profile } = await getAuthSession();
  const viewer = {
    signedIn: Boolean(user),
    isSeller: isSellerAccount(profile?.store_type),
    isWholesale: profile?.store_type === "wholesale",
  };

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.jbhinternationallimited.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND.name,
    description: BRAND.description,
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${siteUrl}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
  const head = (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <h1 className="sr-only">
        {BRAND.name} — {BRAND.tagline}
      </h1>
    </>
  );

  if (manufacturers) {
    const sellerId = params.seller || undefined;
    const [sellers, feed] = await Promise.all([fetchWholesaleSellers(), fetchInitialSellerFeed(sellerId)]);
    return (
      <>
        {head}
        <ManufacturersView sellers={sellers} sellerId={sellerId} feed={feed} viewer={viewer} />
      </>
    );
  }

  const categoryId = params.category || undefined;
  const subcategoryId = categoryId ? params.subcategory || undefined : undefined;
  const storeType = parseCatalogStoreType(params.storeType);
  const [categories, subcategories, stores, feed] = await Promise.all([
    fetchCategories(),
    fetchSubcategories(),
    fetchActiveFeaturedStores(),
    fetchInitialProductFeed({ categoryId, subcategoryId, storeType }),
  ]);

  return (
    <>
      {head}
      <ProductsView
        basePath="/"
        categories={categories}
        subcategories={subcategories}
        categoryId={categoryId}
        subcategoryId={subcategoryId}
        storeType={storeType}
        stores={stores}
        feed={feed}
        viewer={viewer}
      />
    </>
  );
}
