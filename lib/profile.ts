import type { User } from "@supabase/supabase-js";

export type UserProfile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  store_name: string | null;
  avatar_url: string | null;
  store_type: "general" | "wholesale" | "retail" | null;
  address: string | null;
  district: string | null;
  upazila: string | null;
  status: "active" | "freeze" | "restricted" | null;
  default_delivery_address_id: string | null;
};

export function normalizeProfile(
  data: Record<string, unknown>,
  user?: User | null
): UserProfile {
  return {
    id: String(data.id),
    full_name: (data.full_name as string | null) ?? null,
    email: (data.email as string | null) ?? user?.email ?? null,
    phone: (data.phone as string | null) ?? null,
    store_name: (data.store_name as string | null) ?? null,
    avatar_url: (data.avatar_url as string | null) ?? null,
    store_type: (data.store_type as UserProfile["store_type"]) ?? null,
    address: (data.address as string | null) ?? null,
    district: (data.district as string | null) ?? null,
    upazila: (data.upazila as string | null) ?? null,
    status: (data.status as UserProfile["status"]) ?? null,
    default_delivery_address_id:
      (data.default_delivery_address_id as string | null) ?? null,
  };
}

export function buildShellProfile(user: User): UserProfile {
  const fullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null;

  return {
    id: user.id,
    full_name: fullName,
    email: user.email ?? null,
    phone: null,
    // No profile row yet: unknown type, so no seller menus until it is completed.
    store_name: null,
    avatar_url: null,
    store_type: null,
    address: null,
    district: null,
    upazila: null,
    status: "active",
    default_delivery_address_id: null,
  };
}

/**
 * Ordering needs a signed-in account (no guest checkout): any account type
 * may order unless frozen.
 */
export function canPlaceOrders(
  profile: Pick<UserProfile, "store_type" | "status"> | null
): boolean {
  if (!profile) return false;
  if (profile.status === "freeze") return false;
  return true;
}

export function getOrderBlockReason(
  profile: Pick<UserProfile, "store_type" | "status"> | null
): string | null {
  if (!profile) return "অর্ডার করতে সাইন ইন করুন।";
  if (profile.status === "freeze") {
    return "আপনার অ্যাকাউন্ট ফ্রিজ করা আছে, এখন অর্ডার করা যাবে না।";
  }
  return null;
}
