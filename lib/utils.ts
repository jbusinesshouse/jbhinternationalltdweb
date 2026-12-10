import { isAccountType, requiresStoreDetails } from "@/lib/accountType";

export function isProfileComplete(profile: {
  full_name?: string | null;
  phone?: string | null;
  store_name?: string | null;
  store_type?: string | null;
  address?: string | null;
  district?: string | null;
  upazila?: string | null;
} | null): boolean {
  // Everyone needs name, phone and an account type; sellers also need store details.
  if (!profile || !profile.full_name || !profile.phone) return false;
  if (!isAccountType(profile.store_type)) return false;
  if (!requiresStoreDetails(profile.store_type)) return true;
  return !!(
    profile.store_name &&
    profile.address &&
    profile.district &&
    profile.upazila
  );
}

export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("bn-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

/** 1375 → "৳১,৩৭৫" */
export function formatBdt(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("bn-BD")}`;
}

export function calcOrderTotal(
  items: { quantity: number; price_snapshot: number }[] = []
): number {
  return items.reduce(
    (sum, item) => sum + item.quantity * Number(item.price_snapshot),
    0
  );
}

export function calcOrderItemCount(
  items: { quantity: number }[] = []
): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/** The seller's own unit price (without the JBH service charge): what they sold for and are paid. */
export function sellerUnitPrice(item: { price_snapshot: number | string; base_price_snapshot?: number | string | null }): number {
  const base = Number(item.base_price_snapshot);
  // Orders from before the service charge have no separate base price.
  return base > 0 ? base : Number(item.price_snapshot) || 0;
}

export function calcSellerTotal(
  items: { quantity: number; price_snapshot: number | string; base_price_snapshot?: number | string | null }[] = []
): number {
  return items.reduce((sum, i) => sum + sellerUnitPrice(i) * i.quantity, 0);
}
