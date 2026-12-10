import { redirect } from "next/navigation";
import { PaymentMethods } from "@/components/earnings/PaymentMethods";
import { isSellerAccount } from "@/lib/accountType";
import { getAuthSession } from "@/lib/auth";

export default async function PaymentMethodsPage() {
  const { profile } = await getAuthSession();
  if (!isSellerAccount(profile?.store_type)) redirect("/orders");
  return <PaymentMethods />;
}
