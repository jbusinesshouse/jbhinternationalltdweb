"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";

/**
 * The app's search box: white field (radius 12) with the orange search button
 * sitting inside its right edge. Submits to /search?q=… and keeps the current
 * store-type filter when searching again from the results page.
 */
type AppSearchBoxProps = {
  placeholder?: string;
  /** "box": the home header field. "pill": the search screen field (height 40, fully rounded). */
  variant?: "box" | "pill";
};

export function AppSearchBox(props: AppSearchBoxProps) {
  const q = useSearchParams().get("q") ?? "";
  // Re-mount when the URL query changes so the field shows the current search.
  return <SearchField key={q} {...props} />;
}

function SearchField({ placeholder = "Search For Products", variant = "box" }: AppSearchBoxProps) {
  const pill = variant === "pill";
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
        className={`w-full pr-[72px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-primary [&::-webkit-search-cancel-button]:hidden ${
          pill ? "h-10 rounded-full bg-surface pl-[15px] text-sm" : "h-12 rounded-xl bg-white pl-4 text-[15px]"
        }`}
      />
      <button
        type="submit"
        aria-label="Search"
        className={`absolute right-[5px] top-[5px] grid place-items-center bg-primary transition-colors hover:bg-primary-dark ${
          pill ? "h-[30px] w-[55px] rounded-full" : "h-[38px] w-[52px] rounded-[10px]"
        }`}
      >
        <Image
          src="/icons/search.png"
          alt=""
          width={22}
          height={22}
          className={`invert ${pill ? "h-[18px] w-[18px]" : "h-[22px] w-[22px]"}`}
        />
      </button>
    </form>
  );
}
