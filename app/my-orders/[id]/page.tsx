import type { Metadata } from "next";
import { GuestOrderDetail } from "@/components/guest/GuestOrderDetail";

export const metadata: Metadata = {
  title: "অর্ডারের বিবরণ",
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

/** One guest (no-account) order. Public: the order is read with the guest session cookie. */
export default async function MyOrderDetailPage({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <GuestOrderDetail orderId={id} isNew={sp.new === "1"} />
    </div>
  );
}
