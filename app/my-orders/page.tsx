import type { Metadata } from "next";
import { GuestOrders } from "@/components/guest/GuestOrders";
import { getAuthSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "আমার অর্ডার",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** Orders placed without an account (guest checkout). Public: no sign-in needed. */
export default async function MyOrdersPage() {
  const { user } = await getAuthSession();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <GuestOrders signedIn={Boolean(user)} />
    </div>
  );
}
