"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";

/**
 * The app's search box: white field (radius 12) with the orange search button
 * sitting inside its right edge. Submits to /search?q=… and keeps the current
 * store-type filter when searching again from the results page.
 */
export function AppSearchBox({ placeholder = "Search For Products" }: { placeholder?: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    const next = new URLSearchParams({ q });
    const storeType = params.get("storeType");
    if (storeType === "wholesale" || storeType === "retail") next.set("storeType", storeType);
    router.push(`/search?${next.toString()}`);
  };

  return (
    <form role="search" onSubmit={submit} className="relative w-full">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        aria-label="Search for products"
        enterKeyHint="search"
        className="h-12 w-full rounded-xl bg-white pl-4 pr-[72px] text-[15px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-primary [&::-webkit-search-cancel-button]:hidden"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-[5px] top-[5px] grid h-[38px] w-[52px] place-items-center rounded-[10px] bg-primary transition-colors hover:bg-primary-dark"
      >
        <Image src="/icons/search.png" alt="" width={22} height={22} className="h-[22px] w-[22px] invert" />
      </button>
    </form>
  );
}
