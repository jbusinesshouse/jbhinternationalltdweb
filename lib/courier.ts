/**
 * Pathao courier delivery (via the Express API). Everything here is a no-op
 * for the UI when the API reports `enabled: false`.
 */
import { apiRequest } from "./api";

export type CourierCity = { city_id: number; city_name: string };
export type CourierZone = { zone_id: number; zone_name: string };
export type CourierArea = {
  area_id: number;
  area_name: string;
  home_delivery_available: boolean;
  pickup_available: boolean;
};

export type CourierLocation = {
  city_id: number | null;
  zone_id: number | null;
  area_id: number | null;
};

export const emptyCourierLocation = (): CourierLocation => ({ city_id: null, zone_id: null, area_id: null });

export type CourierQuote =
  | { available: true; delivery_fee: number; parcel_weight_kg: number }
  | { available: false; reason: string; message: string };

export async function fetchCourierEnabled(): Promise<boolean> {
  try {
    const res = await apiRequest<{ enabled: boolean }>("/delivery/config", { auth: false });
    return Boolean(res.enabled);
  } catch {
    return false;
  }
}

export type CourierAvailability = {
  /** Pathao can deliver this product (its seller's pickup store is active). */
  available: boolean;
  /** Pathao is on, so every order must use it: not available = cannot be ordered yet. */
  required: boolean;
  message?: string;
};

export const SELLER_NOT_READY_TEXT =
  "এই বিক্রেতার Pathao ডেলিভারি এখনো চালু হয়নি, তাই পণ্যটি এখন অর্ডার করা যাবে না। কিছুদিন পর আবার দেখুন।";

/** Courier status for a product, or null when it could not be checked (the API still enforces the rule). */
export async function fetchCourierAvailability(
  productId: string,
  next?: { revalidate?: number | false }
): Promise<CourierAvailability | null> {
  try {
    const res = await apiRequest<Partial<CourierAvailability>>(
      `/delivery/availability/${encodeURIComponent(productId)}`,
      { auth: false, ...(next ? { next } : {}) }
    );
    return {
      available: Boolean(res.available),
      required: Boolean(res.required),
      message: res.message,
    };
  } catch {
    return null;
  }
}

/** Message to show when a product cannot be ordered because of delivery, else null. */
export function orderingBlockedMessage(a: CourierAvailability | null): string | null {
  if (!a || !a.required || a.available) return null;
  return a.message || SELLER_NOT_READY_TEXT;
}

export async function fetchCourierCities(): Promise<CourierCity[]> {
  const res = await apiRequest<{ cities: CourierCity[] }>("/delivery/cities", { auth: false });
  return res.cities ?? [];
}

export async function fetchCourierZones(cityId: number): Promise<CourierZone[]> {
  const res = await apiRequest<{ zones: CourierZone[] }>(`/delivery/cities/${cityId}/zones`, { auth: false });
  return res.zones ?? [];
}

export async function fetchCourierAreas(zoneId: number): Promise<CourierArea[]> {
  const res = await apiRequest<{ areas: CourierArea[] }>(`/delivery/zones/${zoneId}/areas`, { auth: false });
  return res.areas ?? [];
}

export async function fetchCourierQuote(input: {
  product_id: string;
  quantity: number;
  city_id: number;
  zone_id: number;
  area_id?: number | null;
}): Promise<CourierQuote> {
  return apiRequest<CourierQuote>("/delivery/quote", { method: "POST", body: input });
}

// --- Seller pickup store ---

export type PickupStore = {
  id: string;
  contact_name: string;
  contact_number: string;
  secondary_contact: string | null;
  address: string;
  city_id: number;
  zone_id: number;
  area_id: number;
  status:
    | "pending_review"
    | "rejected"
    | "approved"
    | "awaiting_pathao"
    | "active"
    | "failed"
    | "disabled";
  admin_note: string | null;
  last_error: string | null;
  updated_at: string;
};

export async function fetchPickupStore() {
  return apiRequest<{ enabled: boolean; eligible: boolean; store: PickupStore | null }>(
    "/delivery/pickup-store",
    { auth: true }
  );
}

export async function savePickupStore(body: {
  contact_name: string;
  contact_number: string;
  secondary_contact?: string | null;
  address: string;
  city_id: number;
  zone_id: number;
  area_id: number;
}) {
  return apiRequest<{ store: PickupStore }>("/delivery/pickup-store", {
    method: "PUT",
    auth: true,
    body,
  });
}

export const PICKUP_STATUS_LABEL: Record<PickupStore["status"], string> = {
  pending_review: "যাচাই চলছে",
  rejected: "সংশোধন প্রয়োজন",
  approved: "অনুমোদিত — Pathao-তে পাঠানো হচ্ছে",
  awaiting_pathao: "Pathao-র অনুমোদনের অপেক্ষায়",
  active: "চালু আছে",
  failed: "সমস্যা হয়েছে — সাপোর্টে যোগাযোগ করুন",
  disabled: "বন্ধ",
};

export type PublicShipment = {
  id: string;
  status: string;
  pathao_status: string | null;
  merchant_order_id: string;
  consignment_id: string | null;
  amount_to_collect: number;
  updated_at: string;
};

export const SHIPMENT_STATUS_LABEL: Record<string, string> = {
  queued: "কুরিয়ার বুকিং হচ্ছে",
  submitting: "কুরিয়ার বুকিং হচ্ছে",
  unknown: "কুরিয়ার বুকিং যাচাই হচ্ছে",
  booked: "কুরিয়ার বুক হয়েছে",
  pickup: "পিকআপের অপেক্ষায়",
  in_transit: "পথে আছে",
  delivered: "ডেলিভারি সম্পন্ন",
  partial_delivered: "আংশিক ডেলিভারি",
  returned: "ফেরত এসেছে",
  failed: "কুরিয়ার বুকিং ব্যর্থ — আমাদের টিম দেখছে",
  cancelled: "কুরিয়ার বাতিল",
};
