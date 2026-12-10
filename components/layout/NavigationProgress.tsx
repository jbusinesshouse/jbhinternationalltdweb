"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { LoadingBar } from "@/components/ui/LoadingBar";

function Bar() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const current = search ? `${pathname}?${search}` : pathname;
  // The page a navigation started from; the bar hides once the URL moves on.
  const [from, setFrom] = useState<string | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const here = window.location.pathname + window.location.search;
      if (url.pathname + url.search === here) return;
      const params = new URLSearchParams(window.location.search).toString();
      setFrom(params ? `${window.location.pathname}?${params}` : window.location.pathname);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!from) return;
    // Never leave the bar running if the navigation does not happen.
    const t = setTimeout(() => setFrom(null), from === current ? 15000 : 0);
    return () => clearTimeout(t);
  }, [from, current]);

  if (from !== current) return null;
  return (
    <div className="fixed inset-x-0 top-0 z-[100]">
      <LoadingBar label="পেজ লোড হচ্ছে" />
    </div>
  );
}

/** Progress bar at the top of the screen while the next page loads. */
export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}
