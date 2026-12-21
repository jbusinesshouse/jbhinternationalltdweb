"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

const POLL_MS = 30_000;

/** Unread notifications for the signed-in user (0 when signed out). */
function useUnreadCount(signedIn: boolean) {
  const pathname = usePathname();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    const load = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await apiRequest<{ count: number }>("/notifications/unread-count", { auth: true });
        if (!cancelled) setCount(res.count ?? 0);
      } catch {
        // Keep the last value; the next poll retries.
      }
    };
    void load();
    const timer = window.setInterval(load, POLL_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
    // Re-check after navigation (e.g. leaving the notifications page).
  }, [signedIn, pathname]);

  return signedIn ? count : 0;
}

/** The app's bell (white on the black header) with its orange unread badge. */
export function NotificationBell({ signedIn }: { signedIn: boolean }) {
  const count = useUnreadCount(signedIn);
  const href = signedIn ? "/notifications" : `/sign-in?next=${encodeURIComponent("/notifications")}`;
  return (
    <Link
      href={href}
      aria-label={count > 0 ? `Notifications, ${count} unread` : "Notifications"}
      className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-white/10"
    >
      <Image src="/icons/bell.png" alt="" width={22} height={22} className="h-[22px] w-[22px] invert" />
      {count > 0 && (
        <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full border-[1.5px] border-black bg-primary px-1 text-[10px] font-bold leading-none text-white">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
