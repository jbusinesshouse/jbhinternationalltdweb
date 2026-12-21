import Link from "next/link";
import type { CatalogStoreTypeFilter } from "@/lib/products";

const OPTIONS: { value: CatalogStoreTypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "retail", label: "Retail" },
  { value: "wholesale", label: "Wholesale" },
];

/** The app's All / Retail / Wholesale chips. `hrefFor` builds the link for each choice. */
export function StoreTypeChips({
  value,
  hrefFor,
}: {
  value: CatalogStoreTypeFilter;
  hrefFor: (type: CatalogStoreTypeFilter) => string;
}) {
  return (
    <nav aria-label="Store type" className="flex flex-wrap gap-2">
      {OPTIONS.map((opt) => (
        <Link
          key={opt.value}
          href={hrefFor(opt.value)}
          scroll={false}
          aria-current={value === opt.value ? "page" : undefined}
          className="app-chip"
        >
          {opt.label}
        </Link>
      ))}
    </nav>
  );
}
