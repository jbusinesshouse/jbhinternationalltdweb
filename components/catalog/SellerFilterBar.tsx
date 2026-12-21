import Image from "next/image";
import Link from "next/link";
import { FeatherExternalLink, FeatherUsers } from "@/components/ui/appIcons";
import { bnNumber } from "@/lib/labels";
import type { SellerListItem } from "@/lib/sellers";

const sellerHref = (id: string | null) => (id ? `/?mode=manufacturers&seller=${id}` : "/?mode=manufacturers");

/** The app's Manufacturers seller picker: tap filters products; the small icon opens the store. */
export function SellerFilterBar({ sellers, selectedSellerId }: { sellers: SellerListItem[]; selectedSellerId?: string }) {
  return (
    <section aria-label="সেলার" className="app-card pb-3 pt-3.5">
      <div className="mb-3 flex items-baseline gap-2 px-3">
        <h2 className="text-[15px] font-bold text-[#111827]">সেলার</h2>
        {sellers.length > 0 && <span className="text-xs font-medium text-[#9CA3AF]">ট্যাপ করে পণ্য ফিল্টার করুন</span>}
      </div>
      {sellers.length === 0 ? (
        <p className="px-3 pb-2 text-[13px] text-[#9CA3AF]">এখনো পণ্যসহ কোনো সক্রিয় সেলার নেই।</p>
      ) : (
        <div className="scrollbar-hide flex gap-2.5 overflow-x-auto px-2.5">
          <Link
            href={sellerHref(null)}
            scroll={false}
            aria-current={!selectedSellerId ? "page" : undefined}
            className="flex w-20 shrink-0 flex-col items-center"
          >
            <span
              className={`mb-1.5 grid h-14 w-14 place-items-center rounded-full ${
                !selectedSellerId ? "bg-primary text-white" : "bg-[#F3F4F6] text-[#6B7280]"
              }`}
            >
              <FeatherUsers size={20} />
            </span>
            <span className={`text-center text-[11px] leading-[14px] ${!selectedSellerId ? "font-bold text-[#111827]" : "font-medium text-[#6B7280]"}`}>
              সব সেলার
            </span>
          </Link>
          {sellers.map((seller) => {
            const active = selectedSellerId === seller.id;
            const label = seller.store_name?.trim() || seller.full_name?.trim() || "স্টোর";
            return (
              <div key={seller.id} className="relative shrink-0">
                <Link
                  href={sellerHref(active ? null : seller.id)}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className="flex w-20 flex-col items-center"
                >
                  <span
                    className={`relative mb-1.5 grid h-14 w-14 place-items-center overflow-hidden rounded-full border-2 bg-[#F3F4F6] font-bold text-[#6B7280] ${
                      active ? "border-primary" : "border-transparent"
                    }`}
                  >
                    {seller.avatar_url ? (
                      <Image src={seller.avatar_url} alt="" fill className="object-cover" sizes="56px" />
                    ) : (
                      label.charAt(0).toUpperCase()
                    )}
                  </span>
                  <span className={`line-clamp-2 text-center text-[11px] leading-[14px] ${active ? "font-bold text-[#111827]" : "font-medium text-[#6B7280]"}`}>
                    {label}
                  </span>
                  {seller.product_count > 0 && (
                    <span className="mt-0.5 text-[10px] font-medium text-[#9CA3AF]">{bnNumber(seller.product_count)}টি পণ্য</span>
                  )}
                </Link>
                <Link
                  href={`/store/${seller.id}`}
                  aria-label={`${label} স্টোর দেখুন`}
                  className="absolute right-0 top-0 grid h-[22px] w-[22px] place-items-center rounded-full border border-[#FFEDD5] bg-[#FFF7ED] text-primary"
                >
                  <FeatherExternalLink size={12} />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
