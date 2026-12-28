import { AppDownloadStrip } from "@/components/layout/AppDownloadStrip";
import { HeaderBar } from "@/components/layout/HeaderBar";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { getAuthSession } from "@/lib/auth";
import { isSellerAccount } from "@/lib/accountType";

/** Site header plus the phone bottom tabs (both need the signed-in profile). */
export async function Header() {
  const { user, profile } = await getAuthSession();
  return (
    <>
      <AppDownloadStrip />
      <HeaderBar user={user} profile={profile} />
      <MobileTabBar isSeller={isSellerAccount(profile?.store_type)} />
    </>
  );
}
