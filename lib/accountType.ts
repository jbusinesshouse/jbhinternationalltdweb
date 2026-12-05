/**
 * Account types (profiles.store_type). NULL = profile incomplete.
 *  - general:   buyer only — can order, chat, review, refer; cannot list products
 *  - retail:    retail seller
 *  - wholesale: wholesale seller (restricted until an admin approves)
 * Mirrors backend/src/services/accountType.ts and the app's lib/accountType.ts.
 */
import { isProductListingAccount } from "@/lib/moqRules";

export type AccountType = "general" | "retail" | "wholesale";

export const ACCOUNT_TYPE_LABEL: Record<AccountType, string> = {
  general: "সাধারণ ব্যবহারকারী",
  retail: "খুচরা বিক্রেতা",
  wholesale: "পাইকারি বিক্রেতা",
};

/** Signup / profile-completion choices, in display order. */
export const ACCOUNT_TYPE_OPTIONS: {
  value: AccountType;
  title: string;
  desc: string;
}[] = [
  { value: "general", title: "সাধারণ ব্যবহারকারী", desc: "পণ্য কিনুন, সেলারদের সাথে চ্যাট করুন" },
  { value: "retail", title: "খুচরা বিক্রেতা", desc: "নিজের পণ্য খুচরা বিক্রি করুন" },
  { value: "wholesale", title: "পাইকারি বিক্রেতা", desc: "পাইকারি বিক্রি করুন — অ্যাডমিন অনুমোদন লাগবে" },
];

/** Backend error code for seller-only actions attempted by a general user. */
export const GENERAL_ACCOUNT_CODE = "GENERAL_ACCOUNT";

export function isAccountType(v: unknown): v is AccountType {
  return v === "general" || v === "retail" || v === "wholesale";
}

export function accountTypeLabel(t: string | null | undefined): string {
  return isAccountType(t) ? ACCOUNT_TYPE_LABEL[t] : "প্রোফাইল অসম্পূর্ণ";
}

export function isGeneralAccount(t: string | null | undefined): boolean {
  return t === "general";
}

/** Can list products and receive orders. */
export function isSellerAccount(t: string | null | undefined): boolean {
  return isProductListingAccount(t);
}

/** Sellers must give a store name and address; general users don't. */
export function requiresStoreDetails(t: string | null | undefined): boolean {
  return isSellerAccount(t);
}

/** Prefilled support request for "become a seller". */
export function becomeSellerSupportParams(target: "retail" | "wholesale") {
  const label = ACCOUNT_TYPE_LABEL[target];
  return {
    subject: `${label} হতে চাই`,
    message: `আমি আমার সাধারণ ব্যবহারকারী অ্যাকাউন্টটি ${label} অ্যাকাউন্টে পরিবর্তন করতে চাই।\n\nদোকানের নাম:\nজেলা / উপজেলা:\nকী ধরনের পণ্য বিক্রি করবো:`,
  };
}
