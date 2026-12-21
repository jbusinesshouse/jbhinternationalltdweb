import Image from "next/image";
import Link from "next/link";
import type { FeaturedStore } from "@/lib/featuredStores";

/** The app shows two rows of up to 8 stores in one sideways scroll. */
const PER_ROW = 8;

function StoreItem({ store }: { store: FeaturedStore }) {
  const name = store.store_name?.trim() || "Store";
  return (
    <Link href={`/store/${store.id}`} className="flex w-[76px] shrink-0 flex-col items-center lg:w-auto">
      <span className="relative grid h-[60px] w-[60px] place-items-center overflow-hidden rounded-full bg-[#F3F4F6] text-lg font-bold text-[#6B7280]">
        {store.avatar_url ? (
          <Image src={store.avatar_url} alt="" fill className="object-cover" sizes="60px" />
        ) : (
          name.charAt(0).toUpperCase()
        )}
      </span>
      <span className="mt-1.5 line-clamp-2 text-center text-xs font-medium leading-4 text-[#111827]">{name}</span>
    </Link>
  );
}

/** The app's "Featured Stores" block. Desktop: one wrapping grid instead of the sideways scroll. */
export function FeaturedStores({ stores }: { stores: FeaturedStore[] }) {
  if (!stores.length) return null;
  const top = stores.slice(0, PER_ROW);
  const bottom = stores.slice(PER_ROW, PER_ROW * 2);
  return (
    <section aria-label="Featured Stores" className="rounded-lg bg-white px-1 py-[15px] lg:rounded-[14px] lg:border lg:border-card-border lg:px-3">
      <h2 className="mb-3 px-2 text-[17px] font-semibold text-[#111827]">Featured Stores</h2>
      <div className="scrollbar-hide overflow-x-auto px-2 lg:hidden">
        <div className="flex w-max flex-col gap-3">
          {[top, bottom].map((row, i) =>
            row.length ? (
              <div key={i} className="flex gap-3">
                {row.map((s) => (
                  <StoreItem key={s.id} store={s} />
                ))}
              </div>
            ) : null
          )}
        </div>
      </div>
      <div className="hidden grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-3 px-2 lg:grid">
        {stores.slice(0, PER_ROW * 2).map((s) => (
          <StoreItem key={s.id} store={s} />
        ))}
      </div>
    </section>
  );
}
