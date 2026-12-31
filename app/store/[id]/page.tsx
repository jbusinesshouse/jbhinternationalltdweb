import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MessageSellerButton } from "@/components/stores/MessageSellerButton";
import { StoreCatalog } from "@/components/stores/StoreCatalog";
import { FeatherChevronDown } from "@/components/ui/appIcons";
import { STORE_TYPE_LABEL } from "@/lib/labels";
import { fetchStoreProducts, fetchStoreProfile } from "@/lib/products";

type StorePageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: StorePageProps): Promise<Metadata> {
  const { id } = await params;
  const store = await fetchStoreProfile(id);
  if (!store || store.store_type === "general") return { title: "Store not found" };
  return {
    title: store.store_name ?? "Store",
    description: `${store.store_name ?? "এই স্টোর"}-এর সব পণ্য দেখুন JBH-এ। See all products from this store on JBH.`,
  };
}

/** The app's store screen: compact identity, collapsible store details, searchable products. */
export default async function StorePage({ params }: StorePageProps) {
  const { id } = await params;
  const [store, products] = await Promise.all([fetchStoreProfile(id), fetchStoreProducts(id)]);
  // General users have no store page.
  if (!store || store.store_type === "general") notFound();

  const name = store.store_name || "Store";
  const location = [store.upazila, store.district].filter(Boolean).join(", ");
  const typeLabel = store.store_type ? STORE_TYPE_LABEL[store.store_type] : null;

  const details = (
    <div className="flex flex-col gap-1 text-[13px] leading-[18px] text-[#4b5563]">
      {store.address && <p>Address: {store.address}</p>}
      {location && <p>Area: {location}</p>}
      {!store.address && !location && <p>No extra details available</p>}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1320px] px-[15px] pb-10 lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-6 lg:px-6 lg:py-6">
      <aside className="lg:sticky lg:rounded-[14px] lg:border lg:border-card-border lg:bg-white lg:shadow-[0_4px_10px_rgba(15,23,42,0.05)] lg:top-[88px] lg:p-5">
        <div className="flex items-center gap-3.5 pb-3 pt-4 lg:flex-col lg:items-start lg:pt-0">
          <span className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-[#e5e7eb] text-2xl font-bold text-[#6b7280] lg:h-20 lg:w-20">
            {store.avatar_url ? (
              <Image src={store.avatar_url} alt="" fill className="object-cover" sizes="80px" priority />
            ) : (
              name.charAt(0).toUpperCase()
            )}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="line-clamp-2 text-lg font-bold text-[#111827]">{name}</h1>
            {location && <p className="mt-[3px] truncate text-[13px] text-[#6b7280]">{location}</p>}
            {typeLabel && (
              <span className="mt-2 hidden rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary-strong lg:inline-block">
                {typeLabel} বিক্রেতা
              </span>
            )}
          </div>
        </div>

        <MessageSellerButton sellerId={store.id} />

        {/* Phones: collapsed by default, as in the app. */}
        <details className="group mb-1 lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between py-2.5 text-[13px] font-medium text-[#6b7280] [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Store details</span>
            <span className="hidden group-open:inline">Hide store details</span>
            <FeatherChevronDown size={18} className="opacity-45 transition-transform group-open:rotate-180" />
          </summary>
          <div className="pb-3">{details}</div>
        </details>

        {/* Desktop: the side card has room to show them. */}
        <div className="hidden border-t border-card-border pt-4 lg:block">
          <p className="mb-2 text-[13px] font-semibold text-[#111827]">Store details</p>
          {details}
        </div>
      </aside>

      <StoreCatalog products={products} />
    </div>
  );
}
