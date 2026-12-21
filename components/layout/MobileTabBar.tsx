"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import { TabHomeIcon, TabMessageIcon, TabOrdersIcon, TabUserIcon, TabWalletIcon } from "@/components/ui/appIcons";
import { getGuestOrders, GUEST_STORE_EVENT } from "@/lib/guestStore";
import { createClient } from "@/lib/supabase/client";

type Tab = {
  href: string;
  label: string;
  Icon: ComponentType<{ size?: number }>;
  match: (p: string) => boolean;
  sellerOnly?: boolean;
};

/** The app's bottom tabs: Home · Messages · Orders · Earnings (sellers) · Profile. */
const TABS: Tab[] = [
  { href: "/", label: "Home", Icon: TabHomeIcon, match: (p) => p === "/" || p.startsWith("/products") || p.startsWith("/search") || p.startsWith("/store") },
  { href: "/messages", label: "Messages", Icon: TabMessageIcon, match: (p) => p.startsWith("/messages") },
  { href: "/orders", label: "Orders", Icon: TabOrdersIcon, match: (p) => p.startsWith("/orders") || p.startsWith("/my-orders") || p.startsWith("/sales") },
  { href: "/earnings", label: "Earnings", Icon: TabWalletIcon, match: (p) => p.startsWith("/earnings") || p.startsWith("/payment-methods"), sellerOnly: true },
  { href: "/profile", label: "Profile", Icon: TabUserIcon, match: (p) => p.startsWith("/profile") || p.startsWith("/account") },
];

/** Signed-out visitors with guest orders on this device go to /my-orders instead of the sign-in wall. */
function useGuestOrdersHref() {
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
  return guestOrdersHref;
}

/** Phone/tablet bottom navigation (hidden from lg up, where the header has everything). */
export function MobileTabBar({ isSeller = false }: { isSeller?: boolean }) {
  const pathname = usePathname();
  const guestOrdersHref = useGuestOrdersHref();
  const tabs = TABS.filter((t) => !t.sellerOnly || isSeller);

  // The product screen sits above the tabs in the app and has its own action bar.
  if (pathname.startsWith("/products/")) return null;

  return (
    <nav
      aria-label="Main menu"
      className="fixed inset-x-0 bottom-0 z-50 flex border-t border-[rgb(216,216,216)] bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {tabs.map(({ href: tabHref, label, Icon, match }) => {
        const href = tabHref === "/orders" && guestOrdersHref ? "/my-orders" : tabHref;
        const active = match(pathname);
        return (
          <Link
            key={tabHref}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex h-[58px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              active ? "text-tab-active" : "text-tab-inactive"
            }`}
          >
            <Icon size={26} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
