/**
 * Where a notification links to, decided by its TYPE (who it was sent to),
 * never by the account's store type: one account can be both a buyer and a seller.
 * Mirrors the app's lib/notificationRoutes.ts.
 */

/** Sent to the seller of the order → seller's order page. */
const SELLER_ORDER_TYPES = new Set([
  "order_received",
  "order_cancelled_by_buyer",
  "sale_cancelled_by_admin",
  "order_cancel_response", // legacy
  "product_review",
  "sale_delivered",
  "missed_call_seller",
]);

/** Sent to the buyer of the order → buyer's order page. */
const BUYER_ORDER_TYPES = new Set([
  "order_placed",
  "missed_call_buyer",
  "order_processing",
  "order_shipped",
  "order_courier_booked",
  "order_cancelled_by_seller",
  "order_cancelled_by_admin",
  "order_cancel_request", // legacy
]);

export function notificationHref(item: {
  type?: string | null;
  order_id?: string | null;
  chat_room_id?: string | null;
}): { href: string; label: string } | null {
  const { type, order_id: orderId, chat_room_id: roomId } = item;

  if (type === "chat_message" || type === "missed_call") {
    return { href: roomId ? `/messages/${roomId}` : "/messages", label: "মেসেজ দেখুন →" };
  }
  // Admin switched the account type → profile, which shows the new menus.
  if (type === "account_type_changed") {
    return { href: "/profile", label: "প্রোফাইল দেখুন →" };
  }
  if (!orderId || !type) return null;

  if (type === "order_review_request") {
    return { href: `/review/${orderId}`, label: "রিভিউ দিন →" };
  }
  if (SELLER_ORDER_TYPES.has(type) || type.startsWith("sale_parcel_")) {
    return { href: `/sales/${orderId}`, label: "অর্ডার দেখুন →" };
  }
  if (BUYER_ORDER_TYPES.has(type)) {
    return { href: `/orders/${orderId}`, label: "অর্ডার দেখুন →" };
  }
  return null;
}
