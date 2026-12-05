import Link from "next/link";
import { becomeSellerSupportParams } from "@/lib/accountType";

function supportHref(target: "retail" | "wholesale") {
  return `/support?${new URLSearchParams(becomeSellerSupportParams(target)).toString()}`;
}

/**
 * General users can't list products. This opens a prefilled support request;
 * an admin switches the account type from the admin panel.
 */
export function BecomeSellerCard({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-2xl border border-[#FED7AA] bg-[#FFF7ED] p-5 ${className}`}>
      <p className="text-[15px] font-bold text-[#9A3412]">বিক্রেতা হতে চান?</p>
      <p className="mt-1 text-sm leading-relaxed text-[#7C2D12]">
        নিজের পণ্য বিক্রি করতে চাইলে বিক্রেতা অ্যাকাউন্টের জন্য আবেদন করুন। অ্যাডমিন যাচাই করে আপনার অ্যাকাউন্ট আপডেট করবেন।
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={supportHref("retail")}
          className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-ink hover:opacity-90"
        >
          খুচরা বিক্রেতা
        </Link>
        <Link
          href={supportHref("wholesale")}
          className="rounded-xl border border-primary bg-white px-4 py-2 text-sm font-bold text-primary-strong hover:bg-primary-soft"
        >
          পাইকারি বিক্রেতা
        </Link>
      </div>
    </div>
  );
}
