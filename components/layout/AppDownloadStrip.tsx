import { LINKS } from "@/lib/constants";

/** Thin link to the Play Store above the header. Not sticky: it scrolls away with the page. */
export function AppDownloadStrip() {
  return (
    <a
      href={LINKS.playStore}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-primary px-4 py-2.5 text-center text-sm font-bold leading-snug text-white hover:brightness-95"
    >
      JBH Android অ্যাপ — <span className="underline underline-offset-2">ডাউনলোড করুন</span>
    </a>
  );
}
