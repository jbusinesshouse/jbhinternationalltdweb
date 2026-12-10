import { redirect } from "next/navigation";
import { EarningsDashboard } from "@/components/earnings/EarningsDashboard";
import { isSellerAccount } from "@/lib/accountType";
import { getAuthSession } from "@/lib/auth";

export default async function EarningsPage() {
  const { profile } = await getAuthSession();
  if (!isSellerAccount(profile?.store_type)) redirect("/orders");
  return <EarningsDashboard />;
}
