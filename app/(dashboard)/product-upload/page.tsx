import { redirect } from "next/navigation";
import { BecomeSellerCard } from "@/components/account/BecomeSellerCard";
import { ProductUploadForm } from "@/components/products/ProductUploadForm";
import { Card, PageHeader } from "@/components/ui/PageElements";
import { isGeneralAccount } from "@/lib/accountType";
import { getAuthSession } from "@/lib/auth";
import { isProductListingAccount } from "@/lib/moqRules";

export default async function ProductUploadPage() {
  const { profile } = await getAuthSession();
  if (!profile) return null;
  if (isGeneralAccount(profile.store_type)) {
    // Explain instead of silently redirecting, and offer the seller request.
    return (
      <div className="flex flex-col gap-5">
        <PageHeader title="নতুন পণ্য" />
        <Card>
          <p className="font-semibold">সাধারণ ব্যবহারকারী অ্যাকাউন্ট দিয়ে পণ্য আপলোড করা যায় না।</p>
        </Card>
        <BecomeSellerCard />
      </div>
    );
  }
  if (!isProductListingAccount(profile.store_type)) redirect("/profile");
  if (profile.status !== "active") redirect("/profile");
  return <ProductUploadForm sellerId={profile.id} profile={profile} />;
}
