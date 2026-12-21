import type { ProductFeedItem } from "@/lib/productFeed";
import { ProductCard } from "./ProductCard";

type ProductGridProps = {
  products: ProductFeedItem[];
  emptyMessage?: string;
  emptyHint?: string;
  /** How many leading cards to load eagerly (above the fold). */
  priorityCount?: number;
  /**
   * The app's column choice (2/3/4 on phones; 3–6 on desktop). Omitted:
   * a fixed responsive grid (e.g. related products).
   */
  columns?: 2 | 3 | 4;
};

const GRID: Record<2 | 3 | 4, string> = {
  2: "grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4",
  3: "dense grid-cols-3 gap-2 lg:grid-cols-4 xl:grid-cols-5",
  4: "dense grid-cols-4 gap-1.5 lg:grid-cols-5 xl:grid-cols-6",
};

const SIZES: Record<2 | 3 | 4, string> = {
  2: "(max-width: 1024px) 50vw, 25vw",
  3: "(max-width: 1024px) 33vw, 20vw",
  4: "(max-width: 1024px) 25vw, 17vw",
};

export function ProductGrid({
  products,
  emptyMessage = "কোনো পণ্য পাওয়া যায়নি",
  emptyHint = "অন্য ক্যাটাগরি বা অন্য শব্দ দিয়ে খুঁজে দেখুন।",
  priorityCount = 0,
  columns,
}: ProductGridProps) {
  if (!products.length) {
    return (
      <div className="flex flex-col items-center px-6 pb-12 pt-12 text-center">
        <p className="mb-1.5 text-base font-semibold text-[#374151]">{emptyMessage}</p>
        <p className="text-[13px] leading-[19px] text-[#9CA3AF]">{emptyHint}</p>
      </div>
    );
  }

  const layout = columns
    ? GRID[columns]
    : "grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";
  return (
    <div className={`grid lg:gap-4 ${layout}`}>
      {products.map((product, i) => (
        <ProductCard
          key={`${product.isSponsored ? "ad-" : ""}${product.id}`}
          product={product}
          priority={i < priorityCount}
          sizes={columns ? SIZES[columns] : undefined}
        />
      ))}
    </div>
  );
}
