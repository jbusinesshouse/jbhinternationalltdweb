import { redirect } from "next/navigation";
import { isSellerAccount } from "@/lib/accountType";
import { getAuthSession } from "@/lib/auth";

/** The Hub was retired: sellers land on Earnings, everyone else on Orders. */
export default async function HubPage() {
  const { profile } = await getAuthSession();
  redirect(isSellerAccount(profile?.store_type) ? "/earnings" : "/orders");
}
