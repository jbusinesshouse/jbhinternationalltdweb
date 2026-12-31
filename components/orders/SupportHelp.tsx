import Link from "next/link";
import { Card } from "@/components/ui/PageElements";
import { SUPPORT_EMAIL, SUPPORT_PHONE } from "@/lib/support";

/** "Contact us" card on order pages. The support form needs an account, so guests get call / email only. */
export function SupportHelp({ signedIn = true }: { signedIn?: boolean }) {
  const linkClass = "font-bold text-primary-strong hover:underline";
  return (
    <Card className="bg-surface">
      <p className="text-sm text-muted">এই অর্ডার নিয়ে কোনো সমস্যা হলে আমাদের সাথে যোগাযোগ করুন।</p>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm">
        <a href={`tel:${SUPPORT_PHONE}`} className={linkClass}>
          কল করুন: {SUPPORT_PHONE}
        </a>
        {signedIn ? (
          <Link href="/support" className={linkClass}>
            সাপোর্টে লিখুন
          </Link>
        ) : (
          <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>
            ইমেইল করুন
          </a>
        )}
      </div>
    </Card>
  );
}
