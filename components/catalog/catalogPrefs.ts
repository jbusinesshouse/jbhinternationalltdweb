"use client";

import { useSyncExternalStore } from "react";

/**
 * Catalogue preferences kept in this browser, like the app's catalog prefs:
 * product grid columns (2/3/4, default 4) and whether the category bar is expanded.
 */
export type GridColumns = 2 | 3 | 4;

const COLUMNS_KEY = "jbh_grid_columns";
const EXPANDED_KEY = "jbh_categories_expanded";
const EVENT = "jbh-catalog-prefs";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  window.dispatchEvent(new Event(EVENT));
}

function parseColumns(raw: string | null): GridColumns {
  return raw === "2" ? 2 : raw === "3" ? 3 : 4;
}

export function useGridColumns(): [GridColumns, (c: GridColumns) => void] {
  const raw = useSyncExternalStore(subscribe, () => read(COLUMNS_KEY), () => null);
  return [parseColumns(raw), (c) => write(COLUMNS_KEY, String(c))];
}

export function useCategoriesExpanded(): [boolean, () => void] {
  const raw = useSyncExternalStore(subscribe, () => read(EXPANDED_KEY), () => null);
  const expanded = raw === "1";
  return [expanded, () => write(EXPANDED_KEY, expanded ? "0" : "1")];
}
