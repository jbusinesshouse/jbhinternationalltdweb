import Image from "next/image";
import { LINKS } from "@/lib/constants";

/** App banner above the header. Not sticky: it scrolls away with the page. */
export function AppDownloadStrip() {
  return (
    <a
      href={LINKS.playStore}
      className="group block border-b border-border bg-white"
    >
      <span className="mx-auto flex max-w-[1320px] items-center gap-3 px-[15px] py-2 lg:justify-center lg:gap-4 lg:px-6">
        <Image src="/favicon.png" alt="" width={36} height={36} className="h-9 w-9 shrink-0 rounded-[10px] border border-border" />
        <span className="flex min-w-0 flex-1 flex-col leading-tight lg:flex-none">
          <span className="truncate text-sm font-bold text-foreground">JBH অ্যাপ</span>
          <span className="truncate text-xs text-muted">Google Play থেকে ফ্রি ডাউনলোড</span>
        </span>
        <span className="shrink-0 rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-white group-hover:brightness-95">
          ডাউনলোড
        </span>
      </span>
    </a>
  );
}
