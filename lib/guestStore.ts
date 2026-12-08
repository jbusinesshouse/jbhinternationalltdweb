import { useMemo, useSyncExternalStore } from "react";

/**
 * What a guest (no-account) buyer keeps on this device, in localStorage:
 * order summaries (for the "আমার অর্ডার" page) and the last address (to prefill
 * checkout). No session token lives here: the session is an HttpOnly cookie.
 *
 * Every function is safe on the server and when storage is unavailable
 * (Safari private mode, storage full): reads return empty, writes are skipped.
 */

const ORDERS_KEY = "jbh.guest.orders.v1";
const ADDRESS_KEY = "jbh.guest.address.v1";
const MAX_ORDERS = 50;
/** Fired on window when the stored guest data changes (same tab). */
export const GUEST_STORE_EVENT = "jbh-guest-store";

export type GuestOrderRecord = {
  orderId: string;
  placedAt: string;
  productId: string;
  productName: string;
  imageUrl?: string | null;
  totalQty: number;
  itemsTotal: number;
  deliveryFee?: number | null;
  status: string;
  address: {
    full_name: string;
    phone: string;
    district: string;
    upazila: string;
    address: string;
  };
};

export type GuestAddressRecord = {
  full_name: string;
  phone: string;
  email: string;
  district: string;
  upazila: string;
  address: string;
};

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readJson<T>(key: string): T | null {
  const s = storage();
  if (!s) return null;
  try {
    const raw = s.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  const s = storage();
  if (!s) return;
  try {
    s.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(GUEST_STORE_EVENT));
  } catch {
    // Storage full or blocked: the order still exists on the server.
  }
}

export function getGuestOrders(): GuestOrderRecord[] {
  const rows = readJson<unknown>(ORDERS_KEY);
  if (!Array.isArray(rows)) return [];
  return rows.filter(
    (r): r is GuestOrderRecord =>
      !!r && typeof r === "object" && typeof (r as GuestOrderRecord).orderId === "string"
  );
}

/** Add (or replace) an order, newest first. */
export function saveGuestOrder(record: GuestOrderRecord) {
  const rest = getGuestOrders().filter((o) => o.orderId !== record.orderId);
  writeJson(ORDERS_KEY, [record, ...rest].slice(0, MAX_ORDERS));
}

/** Update the stored status of orders the server reported. */
export function updateGuestOrderStatuses(statuses: Record<string, string>) {
  const rows = getGuestOrders();
  let changed = false;
  const next = rows.map((o) => {
    const status = statuses[o.orderId];
    if (status && status !== o.status) {
      changed = true;
      return { ...o, status };
    }
    return o;
  });
  if (changed) writeJson(ORDERS_KEY, next);
}

export function getGuestAddress(): GuestAddressRecord | null {
  const r = readJson<Partial<GuestAddressRecord>>(ADDRESS_KEY);
  if (!r || typeof r !== "object") return null;
  return {
    full_name: String(r.full_name ?? ""),
    phone: String(r.phone ?? ""),
    email: String(r.email ?? ""),
    district: String(r.district ?? ""),
    upazila: String(r.upazila ?? ""),
    address: String(r.address ?? ""),
  };
}

export function saveGuestAddress(record: GuestAddressRecord) {
  writeJson(ADDRESS_KEY, record);
}

/** "Remove from this device": forget orders and address here (server data stays). */
export function clearGuestData() {
  const s = storage();
  if (!s) return;
  try {
    s.removeItem(ORDERS_KEY);
    s.removeItem(ADDRESS_KEY);
    window.dispatchEvent(new Event(GUEST_STORE_EVENT));
  } catch {
    // ignore
  }
}

// --- React bindings (no setState-in-effect; server render sees "not loaded") ---

const NOT_LOADED = "\u0000not-loaded";

function subscribe(onChange: () => void) {
  window.addEventListener(GUEST_STORE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(GUEST_STORE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function rawSnapshot(key: string): string {
  const s = storage();
  if (!s) return "";
  try {
    return s.getItem(key) ?? "";
  } catch {
    return "";
  }
}

/** Guest orders saved on this device; null until read on the client. */
export function useGuestOrders(): GuestOrderRecord[] | null {
  const raw = useSyncExternalStore(
    subscribe,
    () => rawSnapshot(ORDERS_KEY),
    () => NOT_LOADED
  );
  // Parsing depends only on the raw string, which getGuestOrders re-reads.
  return useMemo(() => (raw === NOT_LOADED ? null : getGuestOrders()), [raw]);
}

/** Last guest address saved on this device; null when none or not yet read. */
export function useGuestAddress(): GuestAddressRecord | null {
  const raw = useSyncExternalStore(
    subscribe,
    () => rawSnapshot(ADDRESS_KEY),
    () => NOT_LOADED
  );
  return useMemo(() => (raw === NOT_LOADED || !raw ? null : getGuestAddress()), [raw]);
}
