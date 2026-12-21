import type { ReactNode } from "react";
import { catalogUrl } from "@/components/catalog/catalogUrl";
import { GridColumnSwitcher } from "@/components/catalog/GridColumnSwitcher";
import { HomeCategories } from "@/components/catalog/HomeCategories";
import { MarketBanner } from "@/components/catalog/MarketBanner";
import { QuickActionsRail, QuickActionsRow } from "@/components/catalog/QuickActions";
import { SellerFilterBar } from "@/components/catalog/SellerFilterBar";
import { StoreTypeChips } from "@/components/catalog/StoreTypeChips";
import { ProductFeedSection } from "@/components/products/ProductFeedSection";
import { FeaturedStores } from "@/components/stores/FeaturedStores";
import type { Category, Subcategory } from "@/lib/categories";
import type { FeaturedStore } from "@/lib/featuredStores";
import type { ProductFeedItem } from "@/lib/productFeed";
import type { CatalogStoreTypeFilter } from "@/lib/products";
import type { SellerListItem } from "@/lib/sellers";

type Feed = { products: ProductFeedItem[]; organicIds: string[]; nextOffset: number };

type Viewer = { signedIn: boolean; isSeller: boolean; isWholesale: boolean };

/** Page frame: the app's single column on phones; on desktop a sticky shortcuts rail on the left. */
export function CatalogFrame({ viewer, children }: { viewer: Viewer; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1320px] px-3 pb-2 pt-3 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6 lg:px-6 lg:py-6">
      <aside className="hidden lg:block">
        <div className="sticky top-[88px]">
          <QuickActionsRail isSeller={viewer.isSeller} signedIn={viewer.signedIn} />
        </div>
      </aside>
      <div className="flex min-w-0 flex-col gap-3.5">
        {viewer.isWholesale && <MarketBanner />}
        {children}
      </div>
    </div>
  );
}

function SectionHead({ title, as: Tag = "h2", children }: { title: string; as?: "h1" | "h2"; children?: ReactNode }) {
  return (
    <div className="mt-0.5">
      <div className="flex items-center gap-2">
        <Tag className="app-section-title min-w-0 flex-1">{title}</Tag>
        <GridColumnSwitcher />
      </div>
      {children}
    </div>
  );
}

/** The app's Products tab: categories, shortcuts, featured stores, filters and the endless feed. */
export function ProductsView({
  basePath,
  heading,
  headingLevel = "h2",
  categories,
  subcategories,
  categoryId,
  subcategoryId,
  storeType,
  stores,
  feed,
  viewer,
}: {
  basePath: string;
  /** Overrides the app's section title (e.g. the /products page's own h1). */
  heading?: string;
  headingLevel?: "h1" | "h2";
  categories: Category[];
  subcategories: Subcategory[];
  categoryId?: string;
  subcategoryId?: string;
  storeType: CatalogStoreTypeFilter;
  stores: FeaturedStore[];
  feed: Feed;
  viewer: Viewer;
}) {
  const title = heading ?? (!categoryId ? "সব পণ্য" : subcategoryId ? "পণ্য" : "ক্যাটাগরির পণ্য");
  return (
    <CatalogFrame viewer={viewer}>
      <HomeCategories
        categories={categories}
        subcategories={subcategories}
        selectedCategoryId={categoryId}
        selectedSubcategoryId={subcategoryId}
        storeType={storeType}
        basePath={basePath}
      />
      <div className="lg:hidden">
        <QuickActionsRow isSeller={viewer.isSeller} />
      </div>
      {!categoryId && <FeaturedStores stores={stores} />}
      <SectionHead title={title} as={headingLevel}>
        <div className="mt-2.5">
          <StoreTypeChips
            value={storeType}
            hrefFor={(type) => catalogUrl(basePath, { cat: categoryId, sub: subcategoryId, type })}
          />
        </div>
      </SectionHead>
      <ProductFeedSection
        key={`${categoryId ?? ""}|${subcategoryId ?? ""}|${storeType}`}
        initialProducts={feed.products}
        organicIds={feed.organicIds}
        initialOffset={feed.nextOffset}
        emptyHint="অন্য ক্যাটাগরি বেছে নিন বা পরে আবার দেখুন।"
      />
    </CatalogFrame>
  );
}

/** The app's Manufacturers tab: wholesale sellers strip and their products. */
export function ManufacturersView({
  sellers,
  sellerId,
  feed,
  viewer,
}: {
  sellers: SellerListItem[];
  sellerId?: string;
  feed: Feed;
  viewer: Viewer;
}) {
  const seller = sellers.find((s) => s.id === sellerId);
  const sellerName = seller ? seller.store_name?.trim() || seller.full_name?.trim() || "সেলার" : null;
  return (
    <CatalogFrame viewer={viewer}>
      <SellerFilterBar sellers={sellers} selectedSellerId={sellerId} />
      <SectionHead title={sellerName ? `${sellerName}-এর পণ্য` : "সেলারদের পণ্য"}>
        {!sellerId && (
          <p className="ml-0.5 mt-1 text-xs font-medium text-[#9CA3AF]">
            সব সেলারের পণ্য দেখানো হচ্ছে · ফিল্টার করতে স্টোরে ট্যাপ করুন
          </p>
        )}
      </SectionHead>
      <ProductFeedSection
        key={sellerId ?? "all"}
        initialProducts={feed.products}
        organicIds={feed.organicIds}
        initialOffset={feed.nextOffset}
        emptyMessage={sellerId ? "এই সেলারের কোনো পণ্য নেই" : "কোনো পণ্য পাওয়া যায়নি"}
        emptyHint={sellerId ? "অন্য সেলার বেছে নিন বা তাদের স্টোর দেখুন।" : "পরে আবার দেখুন।"}
      />
    </CatalogFrame>
  );
}
