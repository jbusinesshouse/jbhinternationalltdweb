"use client";

import Link from "next/link";
import { useCategoriesExpanded } from "@/components/catalog/catalogPrefs";
import { catalogUrl } from "@/components/catalog/catalogUrl";
import { FeatherChevronDown, FeatherChevronUp } from "@/components/ui/appIcons";
import type { Category, Subcategory } from "@/lib/categories";
import { categoryLabel } from "@/lib/labels";
import type { CatalogStoreTypeFilter } from "@/lib/products";

/** The app's category tile colours, by position. */
const ACCENTS = ["#f5832b", "#0f766e", "#1d4ed8", "#b45309", "#be123c", "#4338ca"];

type Props = {
  categories: Category[];
  subcategories: Subcategory[];
  selectedCategoryId?: string;
  selectedSubcategoryId?: string;
  storeType: CatalogStoreTypeFilter;
  basePath: string;
};

/** The app's "Browse categories" card: letter tiles, expand chevron, subcategory chips. */
export function HomeCategories({
  categories,
  subcategories,
  selectedCategoryId,
  selectedSubcategoryId,
  storeType,
  basePath,
}: Props) {
  const [expanded, toggleExpanded] = useCategoriesExpanded();
  if (categories.length === 0) return null;

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);
  const subs = selectedCategoryId ? subcategories.filter((s) => s.category_id === selectedCategoryId) : [];
  const clearHref = catalogUrl(basePath, { type: storeType });

  const tile = (key: string, href: string, label: string, active: boolean, accent: string, isAll = false) => (
    <Link
      key={key}
      href={href}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className="flex w-[72px] shrink-0 flex-col items-center"
    >
      <span
        className="mb-1.5 grid h-[54px] w-[54px] place-items-center rounded-2xl font-bold"
        style={
          isAll
            ? { background: active ? "#f5832b" : "#F3F4F6", color: active ? "#fff" : "#374151", fontSize: active ? 12 : 16 }
            : { background: active ? "#f5832b" : `${accent}18`, color: active ? "#fff" : accent, fontSize: 16 }
        }
      >
        {isAll ? "সব" : label.trim().charAt(0).toUpperCase() || "?"}
      </span>
      <span
        className={`line-clamp-2 text-center text-[11px] capitalize leading-[14px] ${
          active ? "font-bold text-[#111827]" : "font-medium text-[#6B7280]"
        }`}
      >
        {label}
      </span>
    </Link>
  );

  const tiles = (
    <>
      {tile("all", clearHref, "সব", !selectedCategoryId, "#f5832b", true)}
      {categories.map((cat, i) => {
        const active = selectedCategoryId === cat.id;
        return tile(
          cat.id,
          active ? clearHref : catalogUrl(basePath, { cat: cat.id, type: storeType }),
          categoryLabel(cat.name),
          active,
          ACCENTS[i % ACCENTS.length]
        );
      })}
    </>
  );

  return (
    <section aria-label="ক্যাটাগরি" className="app-card pb-3 pt-3.5">
      <div className="mb-3 flex items-center px-3">
        <h2 className="app-section-title flex-1 !text-[15px] tracking-[0.2px]">ক্যাটাগরি দেখুন</h2>
        {selectedCategoryId && (
          <Link href={clearHref} scroll={false} className="px-2 py-1 text-[13px] font-semibold text-primary-strong">
            মুছুন
          </Link>
        )}
      </div>

      <div className="flex items-start">
        <div className="min-w-0 flex-1">
          {expanded ? (
            <div className="flex flex-wrap gap-2.5 px-2.5">{tiles}</div>
          ) : (
            <div className="scrollbar-hide flex gap-2.5 overflow-x-auto px-2.5">{tiles}</div>
          )}
        </div>
        <button
          type="button"
          onClick={toggleExpanded}
          aria-expanded={expanded}
          aria-label={expanded ? "ক্যাটাগরি ছোট করুন" : "সব ক্যাটাগরি দেখুন"}
          className="flex h-[54px] w-10 shrink-0 items-center justify-center text-[#374151]"
        >
          <span aria-hidden className="mr-2 h-7 w-px bg-[#D1D5DB]" />
          {expanded ? <FeatherChevronUp size={18} /> : <FeatherChevronDown size={18} />}
        </button>
      </div>

      {selectedCategoryId && subs.length > 0 && (
        <div className="mt-3.5 border-t border-[#E5E7EB] pt-3">
          <p className="mb-2.5 px-3 text-xs font-semibold uppercase tracking-[0.6px] text-[#9CA3AF]">
            {selectedCategory ? `${categoryLabel(selectedCategory.name)} · উপধরন` : "উপধরন"}
          </p>
          <nav aria-label="উপধরন" className="scrollbar-hide flex gap-2 overflow-x-auto px-3">
            <Link
              href={catalogUrl(basePath, { cat: selectedCategoryId, type: storeType })}
              scroll={false}
              aria-current={!selectedSubcategoryId ? "page" : undefined}
              className="app-chip app-chip-dark"
            >
              সব
            </Link>
            {subs.map((sub) => {
              const active = selectedSubcategoryId === sub.id;
              return (
                <Link
                  key={sub.id}
                  href={catalogUrl(basePath, { cat: selectedCategoryId, sub: active ? null : sub.id, type: storeType })}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className="app-chip app-chip-dark !text-[#4B5563] aria-[current=page]:!text-white"
                >
                  {sub.name}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </section>
  );
}
