/**
 * Guest (no-account) website checkout: API calls + phone helpers.
 *
 * The guest session is an HttpOnly cookie set by the API (`jbh_guest`), so it is
 * never visible to page scripts. These calls send it with credentials: "include"
 * and never attach a Supabase token (auth: false).
 */
import { apiRequest } from "./api";

/** True when the API has guest checkout switched on. Safe on the server; false on any error. */
export async function fetchGuestCheckoutEnabled(): Promise<boolean> {
  try {
    const res = await apiRequest<{ enabled?: boolean }>("/guest/orders/config", {
      auth: false,
      next: { revalidate: 60 },
    });
    return Boolean(res?.enabled);
  } catch {
    return false;
  }
}

/** Normalise a Bangladesh mobile number to 01XXXXXXXXX, or null when invalid. */
export function normalizeBdPhone(raw: string): string | null {
  const ascii = String(raw ?? "").replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
  let digits = ascii.replace(/\D/g, "");
  if (digits.startsWith("880")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  if (!/^1[3-9]\d{8}$/.test(digits)) return null;
  return `0${digits}`;
}

export type GuestSessionInfo = { phone: string; expiresAt: string };

const guestCall = { auth: false as const, withCredentials: true };

export async function fetchGuestSession(): Promise<GuestSessionInfo | null> {
  try {
    const res = await apiRequest<{ phone: string | null; expiresAt: string | null }>(
      "/guest/orders/session",
      guestCall
    );
    return res?.phone && res.expiresAt ? { phone: res.phone, expiresAt: res.expiresAt } : null;
  } catch {
    return null;
  }
}

export function requestGuestOtp(phone: string) {
  return apiRequest<{
    phone: string;
    expiresInSeconds: number;
    resendAfterSeconds: number;
    debugOtp?: string;
  }>("/guest/orders/otp", { ...guestCall, method: "POST", body: { phone } });
}

export function verifyGuestOtp(phone: string, otp: string) {
  return apiRequest<GuestSessionInfo>("/guest/orders/verify", {
    ...guestCall,
    method: "POST",
    body: { phone, otp },
  });
}

export function guestLogout() {
  return apiRequest<{ ok: boolean }>("/guest/orders/logout", {
    ...guestCall,
    method: "POST",
    body: {},
  });
}

export function guestLogoutAll() {
  return apiRequest<{ ok: boolean; revoked: number }>("/guest/orders/logout-all", {
    ...guestCall,
    method: "POST",
    body: {},
  });
}

export type GuestOrderBody = {
  full_name: string;
  email: string | null;
  city: string;
  address: string;
  product_id: string;
  items: Array<{ variant_id: string; size_id: string; quantity: number }>;
  delivery?: {
    method: "pathao";
    city_id: number;
    zone_id: number;
    area_id: number | null;
    expected_fee: number;
  };
};

export function placeGuestOrder(body: GuestOrderBody, idempotencyKey: string) {
  return apiRequest<{
    orderId: string;
    delivery?: { method: "pathao"; delivery_fee: number; items_total: number; cod_amount: number };
  }>("/guest/orders", { ...guestCall, method: "POST", body, idempotencyKey });
}

export type GuestOrderSummary = {
  id: string;
  status: string;
  created_at: string;
  full_name: string | null;
  order_items: Array<{
    quantity: number;
    price_snapshot: number | string;
    product_name_snapshot: string | null;
  }>;
};

export async function fetchGuestOrders(): Promise<GuestOrderSummary[]> {
  const res = await apiRequest<{ orders: GuestOrderSummary[] }>("/guest/orders", guestCall);
  return res.orders ?? [];
}

/** Bangla text for the guest API's error codes; falls back to the API message. */
export function guestErrorMessage(err: unknown, fallback: string): string {
  const code = (err as { code?: string } | null)?.code;
  switch (code) {
    case "OTP_MISMATCH":
      return "কোডটি সঠিক নয়। আবার দেখে দিন।";
    case "OTP_EXPIRED":
      return "কোডের মেয়াদ শেষ। নতুন কোড চান।";
    case "OTP_LOCKED":
      return "অনেকবার ভুল কোড দেওয়া হয়েছে। নতুন কোড চান।";
    case "OTP_NOT_FOUND":
    case "OTP_USED":
      return "এই কোডটি আর কাজ করবে না। নতুন কোড চান।";
    case "SMS_FAILED":
      return "SMS পাঠানো যায়নি। কিছুক্ষণ পরে আবার চেষ্টা করুন।";
    case "INVALID_PHONE":
      return "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)।";
    case "GUEST_SESSION_INVALID":
      return "আপনার নম্বর আবার যাচাই করুন।";
    case "GUEST_CHECKOUT_DISABLED":
      return "অ্যাকাউন্ট ছাড়া অর্ডার এখন বন্ধ আছে। সাইন ইন করে অর্ডার করুন।";
  }
  // OTP_COOLDOWN, OTP_HOURLY_LIMIT, GUEST_ORDER_LIMIT, rate limits: the API text is already Bangla.
  return err instanceof Error && err.message ? err.message : fallback;
}
