"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Card, PageHeader, StatusBadge } from "@/components/ui/PageElements";
import { apiRequest } from "@/lib/api";
import { calcOrderItemCount, calcOrderTotal, calcSellerTotal, formatBdt, formatDate, sellerUnitPrice } from "@/lib/utils";
import { PublicShipment, SHIPMENT_STATUS_LABEL } from "@/lib/courier";
import {
  CANCELLED_BY_LABEL,
  CancelReasonField,
  useCancelReason,
} from "@/components/orders/CancelReasonField";

const STATUS_FLOW = ["pending", "processing", "shipped", "completed"] as const;

const STEP_LABEL: Record<string, string> = {
  pending: "নতুন",
  processing: "প্রসেসিং",
  shipped: "শিপড",
  completed: "সম্পন্ন",
};

/** Next step the seller can take (matches the backend's SELLER_TRANSITIONS). */
const NEXT_STEP: Record<string, { status: string; label: string; desc: string }> = {
  pending: { status: "processing", label: "অর্ডার গ্রহণ করুন", desc: "ক্রেতাকে জানানো হবে যে আপনি অর্ডার প্রস্তুত করছেন।" },
  hold: { status: "processing", label: "অর্ডার গ্রহণ করুন", desc: "ক্রেতাকে জানানো হবে যে আপনি অর্ডার প্রস্তুত করছেন।" },
  processing: { status: "shipped", label: "পার্সেল পাঠিয়েছি", desc: "ক্রেতাকে জানানো হবে যে পার্সেল পথে আছে।" },
  shipped: { status: "completed", label: "ডেলিভারি সম্পন্ন ও টাকা পেয়েছি", desc: "ক্রেতা পার্সেল পেয়েছেন এবং টাকা পরিশোধ করেছেন।" },
};

/** Bangladesh number → digits for wa.me (e.g. 01712… → 8801712…). */
function whatsappNumber(phone: string): string | null {
  const digits = (phone || "").replace(/\D/g, "");
  if (/^8801\d{9}$/.test(digits)) return digits;
  if (/^01\d{9}$/.test(digits)) return `88${digits}`;
  if (/^1\d{9}$/.test(digits)) return `880${digits}`;
  return digits.length >= 10 ? digits : null;
}

type OrderItem = {
  quantity: number;
  price_snapshot: number;
  base_price_snapshot?: number | null;
  product_name_snapshot: string;
  product_variants?: { color?: string } | null;
  product_sizes?: { size?: string } | null;
};

type Order = {
  id: string;
  status: string;
  created_at: string;
  full_name: string;
  phone: string;
  email: string;
  city: string;
  delivery_address: string;
  user_id: string;
  order_items: OrderItem[];
  /** Present after the delivery migration; "pathao" = courier order. */
  delivery_method?: string | null;
  delivery_fee?: number | string | null;
  cod_amount?: number | string | null;
  cancelled_by?: string | null;
  cancel_reason?: string | null;
};

/** Courier owns shipped/completed while its parcel is active or delivered. */
const COURIER_CONTROLLED = new Set([
  "queued",
  "submitting",
  "unknown",
  "booked",
  "pickup",
  "in_transit",
  "delivered",
  "partial_delivered",
]);

function BackIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}

function MapIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function StatusTimeline({
  status,
  cancelledBy,
  cancelReason,
}: {
  status: string;
  cancelledBy?: string | null;
  cancelReason?: string | null;
}) {
  const current = status?.toLowerCase();
  const isCancelled = current === "cancelled";
  const isHold = current === "hold";

  if (isCancelled || isHold) {
    return (
      <div
        className={`rounded-xl px-4 py-3 text-sm font-semibold ${
          isHold
            ? "bg-[#FFF1D6] text-[#8A4B00]"
            : "bg-[#FEECEC] text-[#B42318]"
        }`}
      >
        {isHold ? (
          "অর্ডারটি হোল্ডে আছে। অর্ডার গ্রহণ করে আবার চালু করতে পারেন, অথবা বাতিল করতে পারেন।"
        ) : (
          <>
            অর্ডারটি বাতিল করা হয়েছে
            {cancelledBy ? ` — ${CANCELLED_BY_LABEL[cancelledBy] ?? cancelledBy}` : ""}।
            {cancelReason && (
              <span className="mt-1 block font-normal">কারণ: {cancelReason}</span>
            )}
          </>
        )}
      </div>
    );
  }

  const currentIdx = STATUS_FLOW.indexOf(
    current as typeof STATUS_FLOW[number]
  );

  return (
    <div className="flex items-center gap-1">
      {STATUS_FLOW.map((step, idx) => {
        const isPast = idx <= currentIdx;
        const isCurrent = step === current;
        return (
          <div key={step} className="flex flex-1 items-center">
            <div className="flex flex-col items-center flex-1">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                  isPast
                    ? isCurrent
                      ? "bg-primary text-primary-ink ring-4 ring-primary/20"
                      : "bg-primary-soft text-primary-strong"
                    : "bg-surface text-muted"
                }`}
              >
                {idx + 1}
              </div>
              <span
                className={`mt-1.5 text-center text-xs font-semibold leading-tight ${
                  isPast ? "text-foreground" : "text-muted"
                }`}
              >
                {STEP_LABEL[step]}
              </span>
            </div>
            {idx < STATUS_FLOW.length - 1 && (
              <div
                className={`h-0.5 flex-1 -mt-5 ${
                  idx < currentIdx ? "bg-primary" : "bg-border"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-border bg-white p-5"
        >
          <div className="h-4 w-32 animate-pulse rounded bg-surface" />
          <div className="mt-4 space-y-3">
            <div className="h-3 w-full animate-pulse rounded bg-surface" />
            <div className="h-3 w-3/4 animate-pulse rounded bg-surface" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SalesDetail({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [shipment, setShipment] = useState<PublicShipment | null>(null);
  const [canCancel, setCanCancel] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const cancelReason = useCancelReason();

  const load = async () => {
    try {
      const res = await apiRequest<{
        order: Order;
        shipment?: PublicShipment | null;
        can_cancel?: boolean;
      }>(`/sales/${orderId}`, { auth: true });
      setOrder(res.order);
      setShipment(res.shipment ?? null);
      setCanCancel(Boolean(res.can_cancel));
    } catch {
      setOrder(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [orderId]);

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const confirmUpdate = async () => {
    if (!order || !pendingStatus) return;
    const oldStatus = order.status;
    const next = pendingStatus;
    setUpdating(true);
    setOrder((prev) => (prev ? { ...prev, status: next } : prev));

    try {
      // The API handles side effects (buyer notice, review request on completed).
      await apiRequest(`/sales/${order.id}/status`, {
        method: "PATCH",
        auth: true,
        body: { status: next },
      });
      showMessage("success", `স্ট্যাটাস আপডেট হয়েছে: ${STEP_LABEL[next] ?? next}।`);
    } catch (err) {
      setOrder((prev) => (prev ? { ...prev, status: oldStatus } : prev));
      showMessage(
        "error",
        err instanceof Error ? err.message : "স্ট্যাটাস আপডেট করা যায়নি। আবার চেষ্টা করুন।"
      );
    }

    setUpdating(false);
    setPendingStatus(null);
    void load();
  };

  const confirmCancel = async () => {
    if (!order) return;
    setUpdating(true);
    try {
      const reason = cancelReason.reason();
      await apiRequest(`/sales/${order.id}/status`, {
        method: "PATCH",
        auth: true,
        body: reason ? { status: "cancelled", reason } : { status: "cancelled" },
      });
      showMessage("success", "অর্ডারটি বাতিল হয়েছে। ক্রেতাকে জানানো হয়েছে।");
    } catch (err) {
      showMessage(
        "error",
        err instanceof Error ? err.message : "অর্ডার বাতিল করা যায়নি। আবার চেষ্টা করুন।"
      );
    }
    setUpdating(false);
    setCancelOpen(false);
    cancelReason.reset();
    void load();
  };

  if (loading) return <DetailSkeleton />;
  if (!order) {
    return (
      <div className="rounded-2xl border border-border bg-white p-8 text-center">
        <p className="font-bold">অর্ডারটি পাওয়া যায়নি</p>
        <Button href="/orders?tab=sales" variant="outline" size="sm" className="mt-4">
          বিক্রির তালিকায় ফিরুন
        </Button>
      </div>
    );
  }

  const status = order.status?.toLowerCase();
  const isOpen = status !== "cancelled" && status !== "completed";
  // The seller sees their own price; the buyer pays it plus the JBH service charge.
  const total = calcSellerTotal(order.order_items);
  const buyerTotal = calcOrderTotal(order.order_items);
  const itemCount = calcOrderItemCount(order.order_items);
  const shortId = order.id.slice(0, 8).toUpperCase();

  const isCourierOrder = order.delivery_method === "pathao";
  const courierControlled = isCourierOrder && !!shipment && COURIER_CONTROLLED.has(shipment.status);
  // Courier-controlled orders get shipped/completed from Pathao, not the seller.
  const nextStep =
    NEXT_STEP[status] && !(courierControlled && NEXT_STEP[status].status !== "processing")
      ? NEXT_STEP[status]
      : null;
  const pendingStep = nextStep && nextStep.status === pendingStatus ? nextStep : null;
  const deliveryFee = Number(order.delivery_fee) || 0;
  const amountToCollect = buyerTotal + deliveryFee;
  const waNumber = whatsappNumber(order.phone);

  return (
    <div>
      {message && (
        <div
          role="status"
          className={`mb-4 rounded-xl px-4 py-3 text-sm font-semibold ${
            message.type === "success"
              ? "bg-teal-soft text-teal"
              : "bg-[#FEECEC] text-[#B42318]"
          }`}
        >
          {message.text}
        </div>
      )}

      <PageHeader
        title="অর্ডারের বিবরণ"
        description={`অর্ডার #${shortId}`}
        action={
          <Button href="/orders?tab=sales" variant="outline" size="sm">
            <span className="flex items-center gap-1.5">
              <BackIcon />
              ফিরে যান
            </span>
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          {/* Summary */}
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm text-muted">ক্রেতা</p>
                <p className="text-xl font-extrabold text-foreground">
                  {order.full_name}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {formatDate(order.created_at)}
                </p>
              </div>
              <div className="text-right">
                <StatusBadge status={order.status} />
                <p className="mt-2 text-2xl font-extrabold text-foreground">
                  {formatBdt(total)}
                </p>
                <p className="text-sm text-muted">{itemCount.toLocaleString("bn-BD")} পিস</p>
              </div>
            </div>
          </Card>

          {/* Items */}
          <Card>
            <h3 className="font-extrabold text-foreground">অর্ডারের পণ্য</h3>
            <div className="mt-4 divide-y divide-border">
              {order.order_items?.map((item, i) => (
                <div
                  key={i}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">
                      {item.product_name_snapshot}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {item.product_variants?.color && (
                        <span className="rounded-md bg-surface px-2 py-0.5 text-xs font-medium text-foreground">
                          {item.product_variants.color}
                        </span>
                      )}
                      {item.product_sizes?.size && (
                        <span className="rounded-md bg-surface px-2 py-0.5 text-xs font-medium text-foreground">
                          সাইজ {item.product_sizes.size}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {formatBdt(sellerUnitPrice(item))} × {item.quantity.toLocaleString("bn-BD")}
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold text-foreground">
                    {formatBdt(sellerUnitPrice(item) * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-between border-t border-border pt-4">
              <span className="font-bold text-foreground">মোট</span>
              <span className="text-lg font-extrabold text-foreground">
                {formatBdt(total)}
              </span>
            </div>
          </Card>

          {/* Status */}
          <Card>
            <h3 className="font-extrabold text-foreground">অর্ডারের অবস্থা</h3>
            <div className="mt-4">
              <StatusTimeline
                status={order.status}
                cancelledBy={order.cancelled_by}
                cancelReason={order.cancel_reason}
              />
            </div>

            {isCourierOrder && (
              <div className="mt-5 rounded-2xl border border-border bg-surface p-4 text-sm">
                <p className="font-bold text-foreground">Pathao কুরিয়ার ডেলিভারি</p>
                {shipment ? (
                  <>
                    <p className="mt-1 text-foreground">
                      অবস্থা: {SHIPMENT_STATUS_LABEL[shipment.status] ?? shipment.status}
                    </p>
                    <p className="mt-2 text-muted">
                      পার্সেলের গায়ে লিখুন:{" "}
                      <span className="font-mono font-bold text-foreground">{shipment.merchant_order_id}</span>
                    </p>
                    {shipment.consignment_id && (
                      <p className="mt-1 text-muted">
                        কনসাইনমেন্ট আইডি:{" "}
                        <span className="font-mono font-semibold text-foreground">{shipment.consignment_id}</span>
                      </p>
                    )}
                    <p className="mt-1 text-muted">
                      ক্রেতার কাছ থেকে আদায়: {formatBdt(Number(shipment.amount_to_collect))}
                    </p>
                  </>
                ) : (
                  <p className="mt-1 text-muted">
                    &quot;প্রসেসিং&quot; করলে Pathao পিকআপ বুক হবে। শিপড/সম্পন্ন স্ট্যাটাস কুরিয়ার থেকে স্বয়ংক্রিয়ভাবে আসবে।
                  </p>
                )}
              </div>
            )}

            {isOpen && (nextStep || canCancel) && (
              <div className="mt-6">
                <p className="mb-3 text-sm text-muted">পরের ধাপ</p>
                <div className="flex flex-wrap gap-2">
                  {nextStep && (
                    <Button
                      type="button"
                      disabled={updating}
                      onClick={() => setPendingStatus(nextStep.status)}
                    >
                      {nextStep.label}
                    </Button>
                  )}
                  {canCancel && (
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => setCancelOpen(true)}
                      className="rounded-xl border-2 border-[#B42318] px-4 py-2 text-sm font-bold text-[#B42318] transition-colors hover:bg-[#FEECEC] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      অর্ডার বাতিল
                    </button>
                  )}
                </div>
              </div>
            )}

            {isOpen && !isCourierOrder && (
              <div className="mt-6 rounded-2xl border border-border bg-surface p-4 text-sm">
                <p className="font-bold text-foreground">ডেলিভারি আপনি নিজেই করবেন</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted">
                  <li>ক্রেতাকে কল করে অর্ডার ও ঠিকানা নিশ্চিত করুন, তারপর &quot;অর্ডার গ্রহণ করুন&quot; চাপুন।</li>
                  <li>নিজে বা আপনার পছন্দের কুরিয়ারে পার্সেল পাঠিয়ে &quot;পার্সেল পাঠিয়েছি&quot; চাপুন।</li>
                  <li>ক্রেতা পার্সেল পেয়ে টাকা দিলে &quot;ডেলিভারি সম্পন্ন&quot; চাপুন।</li>
                </ol>
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4">
          <Card>
            <h3 className="font-extrabold text-foreground">ক্রেতা</h3>
            <div className="mt-4 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-strong">
                  {(order.full_name || "C")
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <p className="font-medium text-foreground">{order.full_name}</p>
              </div>
              {order.phone && (
                <a
                  href={`tel:${order.phone}`}
                  className="flex items-center gap-2 text-sm text-primary-strong hover:underline"
                >
                  <PhoneIcon />
                  {order.phone}
                </a>
              )}
              {order.phone && waNumber && (
                <a
                  href={`https://wa.me/${waNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-primary-strong hover:underline"
                >
                  <PhoneIcon />
                  WhatsApp
                </a>
              )}
              {order.email && (
                <a
                  href={`mailto:${order.email}`}
                  className="flex items-center gap-2 text-sm text-primary-strong hover:underline"
                >
                  <MailIcon />
                  {order.email}
                </a>
              )}
            </div>
          </Card>

          <Card>
            <h3 className="font-extrabold text-foreground">ডেলিভারি ঠিকানা</h3>
            <div className="mt-4 flex gap-2">
              <MapIcon />
              <div className="text-sm">
                <p className="font-medium text-foreground">{order.city}</p>
                <p className="mt-1 text-muted">{order.delivery_address}</p>
              </div>
            </div>
            {!isCourierOrder && isOpen && (
              <div className="mt-4 rounded-xl bg-[#FFF7ED] p-3">
                <p className="text-xs text-muted">ডেলিভারির সময় আদায় করুন</p>
                <p className="text-xl font-extrabold text-[#C2410C]">{formatBdt(amountToCollect)}</p>
                {deliveryFee > 0 && (
                  <p className="text-xs text-muted">
                    পণ্য {formatBdt(buyerTotal)} + ডেলিভারি {formatBdt(deliveryFee)}
                  </p>
                )}
              </div>
            )}
          </Card>

          <Card className="bg-surface">
            <p className="text-sm text-muted">
              এই অর্ডার নিয়ে সাহায্য লাগবে?{" "}
              <Link href="/support" className="font-bold text-primary-strong hover:underline">
                সাপোর্টে জানান
              </Link>
            </p>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={pendingStatus !== null}
        title={`${pendingStep?.label ?? STEP_LABEL[pendingStatus ?? ""] ?? pendingStatus}?`}
        description={pendingStep?.desc}
        confirmLabel="নিশ্চিত করুন"
        loading={updating}
        onConfirm={confirmUpdate}
        onCancel={() => !updating && setPendingStatus(null)}
      />

      <ConfirmDialog
        open={cancelOpen}
        title="অর্ডার বাতিল করবেন?"
        description="অর্ডারটি সাথে সাথে বাতিল হবে এবং ক্রেতাকে জানানো হবে।"
        confirmLabel="বাতিল করুন"
        cancelLabel="ফিরে যান"
        variant="danger"
        loading={updating}
        onConfirm={confirmCancel}
        onCancel={() => {
          if (updating) return;
          setCancelOpen(false);
          cancelReason.reset();
        }}
      >
        <CancelReasonField
          role="seller"
          selected={cancelReason.selected}
          note={cancelReason.note}
          onSelect={cancelReason.setSelected}
          onNote={cancelReason.setNote}
          disabled={updating}
        />
      </ConfirmDialog>
    </div>
  );
}
