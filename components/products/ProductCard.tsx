import Image from "next/image";
import Link from "next/link";
import { bnNumber, bnPrice } from "@/lib/labels";
import type { ProductFeedItem } from "@/lib/productFeed";

type ProductCardProps = {
  product: ProductFeedItem;
  /** Eager-load the first row of a page. */
  priority?: boolean;
  /** Image sizes hint for the current column count. */
  sizes?: string;
};

/**
 * The app's product card (SingleProduct): white card, square image, title,
 * price and MOQ. Inside a `.dense` grid (3–4 columns on phones) it shrinks
 * like the app's dense card.
 */
export function ProductCard({
  product,
  priority = false,
  sizes = "(max-width: 1024px) 50vw, 20vw",
}: ProductCardProps) {
  const sponsored = Boolean(product.isSponsored);
  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#EEF0F3] bg-white shadow-[0_3px_8px_rgba(15,23,42,0.06)] transition-shadow hover:shadow-[0_8px_20px_rgba(15,23,42,0.12)]"
    >
      <div className="relative aspect-square bg-[#F8FAFC]">
        {product.productImg ? (
          <Image
            src={product.productImg}
            alt={product.name}
            fill
            priority={priority}
            className="object-cover"
            sizes={sizes}
          />
        ) : (
          <div className="grid h-full place-items-center text-xs text-[#9CA3AF]">ছবি নেই</div>
        )}
        {sponsored && (
          <span className="absolute left-2 top-2 flex items-center gap-[5px] rounded-md bg-[rgba(245,131,43,0.95)] px-2 py-1 max-lg:in-[.dense]:left-1.5 max-lg:in-[.dense]:top-1.5 max-lg:in-[.dense]:px-[5px] max-lg:in-[.dense]:py-[3px]">
            <span className="h-[5px] w-[5px] rounded-full bg-white" />
            <span className="text-[10px] font-extrabold uppercase leading-none tracking-[0.3px] text-white max-lg:in-[.dense]:hidden">
              প্রমোটেড
            </span>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-2 max-lg:in-[.dense]:px-1.5 max-lg:in-[.dense]:pb-2 max-lg:in-[.dense]:pt-1.5">
        {sponsored && (
          <p className="mb-[3px] text-[10px] font-bold uppercase tracking-[0.3px] text-primary-strong max-lg:in-[.dense]:hidden">
            প্রমোটেড
          </p>
        )}
        <h3
          className={`mb-[5px] min-h-[18px] text-[13px] font-medium leading-[17px] text-[#111827] max-lg:in-[.dense]:mb-[3px] max-lg:in-[.dense]:line-clamp-1 max-lg:in-[.dense]:min-h-[14px] max-lg:in-[.dense]:text-[11px] max-lg:in-[.dense]:leading-[14px] ${
            sponsored ? "line-clamp-1" : "line-clamp-2"
          }`}
        >
          {product.name}
        </h3>
        <p className="mb-[3px] text-[15px] font-bold leading-tight text-[#111827] max-lg:in-[.dense]:mb-0.5 max-lg:in-[.dense]:text-xs">
          {bnPrice(product.price)}
        </p>
        <p className="text-[11px] font-medium text-[#9CA3AF] max-lg:in-[.dense]:text-[10px]">
          MOQ {bnNumber(product.moq)}
        </p>
      </div>
    </Link>
  );
}
