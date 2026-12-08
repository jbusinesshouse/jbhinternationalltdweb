"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getGuestOrders, GUEST_STORE_EVENT } from "@/lib/guestStore";
import { createClient } from "@/lib/supabase/client";
import { BagIcon, ChatIcon, GridIcon, HomeIcon, UserIcon } from "@/components/ui/icons";

const tabs = [
  { href: "/", label: "হোম", Icon: HomeIcon, match: (p: string) => p === "/" },
  { href: "/products", label: "ক্যাটাগরি", Icon: GridIcon, match: (p: string) => p.startsWith("/products") || p.startsWith("/search") },
  { href: "/messages", label: "মেসেজ", Icon: ChatIcon, match: (p: string) => p.startsWith("/messages") },
  { href: "/orders", label: "অর্ডার", Icon: BagIcon, match: (p: string) => p.startsWith("/orders") || p.startsWith("/my-orders") },
  { href: "/profile", label: "প্রোফাইল", Icon: UserIcon, match: (p: string) => p.startsWith("/profile") || p.startsWith("/account") },
];

/** Phone/tablet bottom navigation (hidden from lg up, where the header has everything). */
export function MobileTabBar() {
  const pathname = usePathname();
  // Signed-out visitors with guest orders on this device go to /my-orders
  // instead of the sign-in wall.
  const [guestOrdersHref, setGuestOrdersHref] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();
    const check = async () => {
      if (getGuestOrders().length === 0) {
        if (!cancelled) setGuestOrdersHref(false);
        return;
      }
      const { data } = await supabase.auth.getSession();
      if (!cancelled) setGuestOrdersHref(!data.session);
    };
    void check();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => void check());
    window.addEventListener(GUEST_STORE_EVENT, check);
    return () => {
      cancelled = true;
      subscription.unsubscribe();
      window.removeEventListener(GUEST_STORE_EVENT, check);
    };
  }, []);

  return (
    <nav
      aria-label="প্রধান মেনু"
      className="fixed inset-x-0 bottom-0 z-50 grid h-[72px] grid-cols-5 border-t border-border bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {tabs.map(({ href: tabHref, label, Icon, match }) => {
        const href = tabHref === "/orders" && guestOrdersHref ? "/my-orders" : tabHref;
        const active = match(pathname);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] ${
              active ? "font-bold text-primary-strong" : "font-semibold text-muted"
            }`}
          >
            <Icon size={22} strokeWidth={active ? 2.2 : 1.8} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
