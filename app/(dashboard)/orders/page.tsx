import Link from "next/link";
import { OrdersList } from "@/components/orders/OrdersList";
import { PageHeader } from "@/components/ui/PageElements";
import { SalesList } from "@/components/sales/SalesList";
import { isSellerAccount } from "@/lib/accountType";
import { getAuthSession } from "@/lib/auth";

/**
 * One Orders section. Buyers see their purchases; sellers get two tabs,
 * opening on Sales (the orders that need their action).
 */
export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { profile } = await getAuthSession();
  if (!isSellerAccount(profile?.store_type)) return <OrdersList />;

  const sp = await searchParams;
  const tab = (Array.isArray(sp.tab) ? sp.tab[0] : sp.tab) === "purchases" ? "purchases" : "sales";
  const tabClass = (active: boolean) =>
    `rounded-full border px-5 py-2.5 text-sm font-bold transition-colors ${
      active ? "border-primary bg-primary-soft text-moq" : "border-border bg-white text-foreground hover:border-primary"
    }`;

  return (
    <div>
      <PageHeader title="অর্ডার" description="ক্রেতাদের অর্ডার ও আপনার নিজের কেনা, এক জায়গায়" />
      <nav aria-label="অর্ডারের ধরন" className="mb-5 flex gap-2">
        <Link href="/orders?tab=sales" aria-current={tab === "sales" ? "page" : undefined} className={tabClass(tab === "sales")}>
          বিক্রি
        </Link>
        <Link
          href="/orders?tab=purchases"
          aria-current={tab === "purchases" ? "page" : undefined}
          className={tabClass(tab === "purchases")}
        >
          আমার কেনা
        </Link>
      </nav>
      {tab === "sales" ? <SalesList embedded /> : <OrdersList embedded />}
    </div>
  );
}
