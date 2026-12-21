"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

/** Home mode, from the URL: "/?mode=manufacturers" shows sellers, anything else products. */
export function useHomeMode(): "products" | "manufacturers" {
  const pathname = usePathname();
  const params = useSearchParams();
  return pathname === "/" && params.get("mode") === "manufacturers" ? "manufacturers" : "products";
}

const TABS = [
  { mode: "products", label: "Products", href: "/" },
  { mode: "manufacturers", label: "Manufacturers", href: "/?mode=manufacturers" },
] as const;

/** The app's Products / Manufacturers tabs: white labels with an orange 3px underline. */
export function ModeTabs() {
  const mode = useHomeMode();
  return (
    <nav aria-label="Home" className="flex items-end gap-4">
      {TABS.map((tab) => {
        const active = mode === tab.mode;
        return (
          <Link
            key={tab.mode}
            href={tab.href}
            scroll={false}
            aria-current={active ? "page" : undefined}
            className={`relative shrink-0 pb-2 text-[15px] transition-colors ${
              active ? "font-extrabold text-white" : "font-medium text-white/65 hover:text-white"
            }`}
          >
            {tab.label}
            <span
              aria-hidden
              className={`absolute inset-x-0 bottom-0 h-[3px] rounded-sm bg-primary transition-opacity duration-200 ${
                active ? "opacity-100" : "opacity-0"
              }`}
            />
          </Link>
        );
      })}
    </nav>
  );
}
