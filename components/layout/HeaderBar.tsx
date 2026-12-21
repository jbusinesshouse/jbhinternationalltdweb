"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense } from "react";
import type { User } from "@supabase/supabase-js";
import { AccountMenu } from "@/components/layout/AccountMenu";
import { AppSearchBox } from "@/components/layout/AppSearchBox";
import { ModeTabs } from "@/components/layout/ModeTabs";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { BackArrowIcon, TabMessageIcon, TabOrdersIcon, TabWalletIcon } from "@/components/ui/appIcons";
import { isSellerAccount } from "@/lib/accountType";
import type { Category } from "@/lib/categories";
import type { UserProfile } from "@/lib/profile";

type HeaderBarProps = {
  user: User | null;
  profile: UserProfile | null;
  /** Kept for callers; categories now live on the home page, as in the app. */
  categories?: Category[];
};

/** Catalogue pages get the app's black home header on phones. */
const CATALOGUE_PATHS = new Set(["/", "/products", "/search"]);

/** Bottom-tab destinations: no back arrow, as in the app. */
const TAB_ROOTS = new Set(["/messages", "/orders", "/earnings", "/profile", "/my-orders"]);

/** Phone screen titles (the app shows a plain title bar on inner screens). */
const SCREEN_TITLES: [prefix: string, title: string][] = [
  ["/products/", "পণ্যের বিবরণ"],
  ["/store/", "স্টোর"],
  ["/messages", "মেসেজ"],
  ["/notifications", "নোটিফিকেশন"],
  ["/orders", "অর্ডার"],
  ["/my-orders", "আমার অর্ডার"],
  ["/sales", "বিক্রি"],
  ["/earnings", "আয়"],
  ["/profile", "প্রোফাইল"],
  ["/account", "আমার অ্যাকাউন্ট"],
  ["/checkout", "চেকআউট"],
  ["/payment-methods", "পেমেন্ট মাধ্যম"],
  ["/pickup-address", "কুরিয়ার পিকআপ"],
  ["/product-upload", "নতুন পণ্য"],
  ["/edit-product", "পণ্য এডিট"],
  ["/advertise-product", "পণ্যের বিজ্ঞাপন"],
  ["/featured-request", "ফিচার্ড স্টোর"],
  ["/content-creator-referral", "ক্রিয়েটর রেফারেল"],
  ["/support", "সাহায্য"],
  ["/review", "রিভিউ দিন"],
  ["/sign-in", "সাইন ইন"],
  ["/sign-up", "অ্যাকাউন্ট খুলুন"],
  ["/forgot-password", "পাসওয়ার্ড রিসেট"],
  ["/about", "আমাদের সম্পর্কে"],
  ["/privacy-policy", "প্রাইভেসি পলিসি"],
  ["/terms", "শর্তাবলী"],
  ["/download", "অ্যাপ ডাউনলোড"],
  ["/unsubscribe", "ইমেইল বন্ধ করুন"],
];

function screenTitle(pathname: string) {
  return SCREEN_TITLES.find(([prefix]) => pathname === prefix || pathname.startsWith(prefix.endsWith("/") ? prefix : `${prefix}/`))?.[1] ?? null;
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="JBH International Limited — হোম">
      <Image src="/favicon.png" alt="" width={40} height={40} className="h-10 w-10 rounded-xl" priority />
      <span className={`hidden flex-col leading-tight xl:flex ${light ? "text-white" : "text-foreground"}`}>
        <strong className="text-lg font-extrabold tracking-tight">JBH</strong>
        <span className={`text-[11px] ${light ? "text-white/60" : "text-muted"}`}>International Limited</span>
      </span>
    </Link>
  );
}

function DesktopAction({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex min-w-[60px] flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold text-white/75 hover:bg-white/10 hover:text-white"
    >
      {children}
      {label}
    </Link>
  );
}

/** Back arrow: the previous page when there is one, otherwise home. */
function BackButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label="ফিরে যান"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className="-ml-2 grid h-10 w-10 shrink-0 place-items-center rounded-full text-[#111827] hover:bg-surface"
    >
      <BackArrowIcon size={24} />
    </button>
  );
}

export function HeaderBar({ user, profile }: HeaderBarProps) {
  const pathname = usePathname();
  const signedIn = Boolean(user);
  const isCatalogue = CATALOGUE_PATHS.has(pathname);
  const title = screenTitle(pathname);
  const isSeller = isSellerAccount(profile?.store_type);

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Desktop: one black bar, the wide version of the app's top bar. */}
      <div className="hidden bg-black lg:block">
        <div className="mx-auto flex max-w-[1320px] items-center gap-6 px-6 py-3">
          <Logo light />
          <Suspense fallback={<div className="w-40" />}>
            <ModeTabs />
          </Suspense>
          <div className="min-w-0 max-w-[620px] flex-1">
            <Suspense fallback={<div className="h-12 rounded-xl bg-white" />}>
              <AppSearchBox />
            </Suspense>
          </div>
          <nav aria-label="অ্যাকাউন্ট" className="ml-auto flex items-center gap-1">
            {signedIn && (
              <>
                <DesktopAction href="/messages" label="মেসেজ"><TabMessageIcon size={22} /></DesktopAction>
                <DesktopAction href="/orders" label="অর্ডার"><TabOrdersIcon size={22} /></DesktopAction>
                {isSeller && (
                  <DesktopAction href="/earnings" label="আয়"><TabWalletIcon size={22} /></DesktopAction>
                )}
              </>
            )}
            <NotificationBell signedIn={signedIn} />
            <AccountMenu user={user} profile={profile} tone="dark" />
          </nav>
        </div>
      </div>

      {/* Phone, catalogue pages: the app's black home header. */}
      {isCatalogue ? (
        <div className="bg-black px-[15px] pb-3.5 pt-3 lg:hidden">
          <div className="mb-3.5 flex items-end justify-between gap-2">
            <Suspense fallback={<div className="h-8" />}>
              <ModeTabs />
            </Suspense>
            <NotificationBell signedIn={signedIn} />
          </div>
          <Suspense fallback={<div className="h-12 rounded-xl bg-white" />}>
            <AppSearchBox />
          </Suspense>
        </div>
      ) : (
        /* Phone, inner pages: the app's plain white title bar. */
        <div className="flex h-14 items-center gap-2 border-b border-[#F3F4F6] bg-white px-[15px] lg:hidden">
          {!TAB_ROOTS.has(pathname) && <BackButton />}
          {title ? (
            <p className="min-w-0 flex-1 truncate text-xl font-semibold text-[#111827]">{title}</p>
          ) : (
            <div className="flex-1">
              <Logo />
            </div>
          )}
        </div>
      )}
    </header>
  );
}
