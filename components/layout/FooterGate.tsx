"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Pages that are long product lists: the footer is hidden there so the grid
 * is the whole page. /products loads more as you scroll (the footer would
 * keep jumping away); /search shows up to 50 results in one long grid.
 */
const NO_FOOTER_PATHS = new Set(["/", "/products", "/search"]);

/** Renders the site footer except on product-list pages. */
export function FooterGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (NO_FOOTER_PATHS.has(pathname)) return null;
  return <>{children}</>;
}
