import Link from "next/link";
import type { ComponentType } from "react";
import {
  FeatherBriefcase,
  FeatherHelpCircle,
  FeatherMessageCircle,
  FeatherPackage,
  FeatherShoppingBag,
} from "@/components/ui/appIcons";
import { LINKS } from "@/lib/constants";

type Action = { href: string; label: string; Icon: ComponentType<{ size?: number }> };

function actionsFor(isSeller: boolean): Action[] {
  return [
    { href: "/?mode=manufacturers", label: "সেলার খুঁজুন", Icon: FeatherBriefcase },
    { href: "/messages", label: "মেসেজ", Icon: FeatherMessageCircle },
    { href: "/orders", label: "আমার অর্ডার", Icon: FeatherPackage },
    isSeller
      ? { href: "/sales", label: "আমার বিক্রি", Icon: FeatherShoppingBag }
      : { href: "/support", label: "সাহায্য", Icon: FeatherHelpCircle },
  ];
}

/** The app's quick actions row (phones). */
export function QuickActionsRow({ isSeller }: { isSeller: boolean }) {
  return (
    <nav aria-label="শর্টকাট" className="flex justify-between rounded-[14px] border border-card-border bg-white px-2 py-3">
      {actionsFor(isSeller).map(({ href, label, Icon }) => (
        <Link key={href} href={href} className="flex flex-1 flex-col items-center gap-1.5">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[#FFF7ED] text-primary">
            <Icon size={20} />
          </span>
          <span className="text-center text-[11px] font-semibold leading-[14px] text-[#374151]">{label}</span>
        </Link>
      ))}
    </nav>
  );
}

const LEGAL = [
  { href: "/about", label: "আমাদের সম্পর্কে" },
  { href: LINKS.termsAndConditions, label: "শর্তাবলী" },
  { href: LINKS.privacyPolicy, label: "প্রাইভেসি পলিসি" },
];

/** Desktop: the same shortcuts as a sticky left rail, with the links the footer would carry. */
export function QuickActionsRail({ isSeller, signedIn }: { isSeller: boolean; signedIn: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="শর্টকাট" className="app-card flex flex-col p-2">
        {actionsFor(isSeller).map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-3 rounded-xl px-2 py-2 text-sm font-semibold text-[#374151] hover:bg-[#F3F4F6]"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FFF7ED] text-primary">
              <Icon size={19} />
            </span>
            {label}
          </Link>
        ))}
      </nav>
      {!signedIn && (
        <div className="app-card flex flex-col gap-2 p-4">
          <p className="text-sm font-bold text-[#111827]">সেলার হতে চান?</p>
          <p className="text-xs leading-relaxed text-[#6B7280]">পণ্য আপলোড করুন, অর্ডার নিন — অ্যাপ আর ওয়েবসাইট দুটো থেকেই।</p>
          <Link href="/sign-up" className="mt-1 text-sm font-bold text-primary-strong hover:underline">
            অ্যাকাউন্ট খুলুন →
          </Link>
        </div>
      )}
      <div className="flex flex-wrap gap-x-3 gap-y-1 px-2 text-xs text-[#9CA3AF]">
        {LEGAL.map((l) => (
          <Link key={l.href} href={l.href} className="hover:text-[#374151]">
            {l.label}
          </Link>
        ))}
        <a href={LINKS.playStore} target="_blank" rel="noopener noreferrer" className="hover:text-[#374151]">
          অ্যাপ ডাউনলোড
        </a>
        <span className="w-full pt-1">© {new Date().getFullYear()} JBH International Limited</span>
      </div>
    </div>
  );
}
