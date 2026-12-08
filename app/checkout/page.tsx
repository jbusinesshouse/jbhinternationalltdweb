import Link from "next/link";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { Button } from "@/components/ui/Button";
import { getAuthSession } from "@/lib/auth";
import { fetchGuestCheckoutEnabled } from "@/lib/guestCheckout";

export const dynamic = "force-dynamic";

type CheckoutPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

/**
 * Signed-in buyers check out with their account. Signed-out visitors check out
 * as guests (SMS-verified phone) when the API has guest checkout switched on;
 * otherwise they are asked to sign in.
 */
export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const [{ user, profile }, sp] = await Promise.all([getAuthSession(), searchParams]);
  const signedIn = Boolean(user && profile);
  const guestEnabled = signedIn ? false : await fetchGuestCheckoutEnabled();

  if (!signedIn && guestEnabled) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Suspense fallback={<p>চেকআউট লোড হচ্ছে...</p>}>
          <CheckoutForm profile={null} />
        </Suspense>
      </div>
    );
  }

  if (!user || !profile) {
    // Bring the buyer straight back to this checkout after signing in.
    const data = Array.isArray(sp.data) ? sp.data[0] : sp.data;
    const back = data ? `/checkout?data=${encodeURIComponent(data)}` : "/products";
    const next = encodeURIComponent(back);
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-extrabold">অর্ডার করতে সাইন ইন করুন</h1>
        <p className="mt-3 text-muted">
          অর্ডার সম্পন্ন করতে বিনামূল্যে অ্যাকাউন্ট খুলুন বা সাইন ইন করুন।
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href={`/sign-in?next=${next}`} size="lg">
            সাইন ইন
          </Button>
          <Button href="/sign-up" variant="outline" size="lg">
            অ্যাকাউন্ট খুলুন
          </Button>
        </div>
        <p className="mt-6 text-sm text-muted">
          <Link href="/products" className="text-primary-strong hover:underline">
            পণ্য দেখা চালিয়ে যান
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<p>চেকআউট লোড হচ্ছে...</p>}>
        <CheckoutForm profile={profile} />
      </Suspense>
    </div>
  );
}
