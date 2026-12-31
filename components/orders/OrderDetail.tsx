"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  CANCELLED_BY_LABEL,
  CancelReasonField,
  useCancelReason,
} from "@/components/orders/CancelReasonField";
import { CallButtons } from "@/components/calls/CallButtons";
import { SupportHelp } from "@/components/orders/SupportHelp";
import { Card, PageHeader, StatusBadge } from "@/components/ui/PageElements";
import { ApiError, apiRequest } from "@/lib/api";
import { updateGuestOrderStatuses } from "@/lib/guestStore";
import { calcOrderItemCount, calcOrderTotal, formatBdt, formatDate } from "@/lib/utils";
import { PublicShipment, SHIPMENT_STATUS_LABEL } from "@/lib/courier";

/**
 * One order for its buyer.
 * variant "guest": a no-account buyer on /my-orders (cookie session, no reviews);
 * onSessionLost fires when that session has ended so the page can re-verify.
 */
export function OrderDetail({
  orderId,
  variant = "account",
  onSessionLost,
}: {
  orderId: string;
  variant?: "account" | "guest";
  onSessionLost?: () => void;
}) {
  const isGuest = variant === "guest";
  const basePath = isGuest ? "/guest/orders" : "/orders";
  const listHref = isGuest ? "/my-orders" : "/orders";
  const requestAuth = isGuest
    ? ({ auth: false, withCredentials: true } as const)
    : ({ auth: true } as const);
  const [order, setOrder] = useState<any>(null);
  const [seller, setSeller] = useState<any>(null);
  const [shipment, setShipment] = useState<PublicShipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [canCancel, setCanCancel] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const cancelReason = useCancelReason();

  const load = useCallback(async () => {
    try {
      const res = await apiRequest<{
        order: any;
        seller: any;
        shipment?: PublicShipment | null;
        can_cancel?: boolean;
      }>(`${basePath}/${orderId}`, requestAuth);
      setOrder(res.order);
      if (isGuest && res.order?.status) {
        updateGuestOrderStatuses({ [orderId]: String(res.order.status) });
      }
      setSeller(res.seller);
      setShipment(res.shipment ?? null);
      setCanCancel(Boolean(res.can_cancel));
    } catch (err) {
      if (isGuest && err instanceof ApiError && err.code === "GUEST_SESSION_INVALID") {
        onSessionLost?.();
      }
      setOrder(null);
    }
    setLoading(false);
    // requestAuth is derived from isGuest; onSessionLost is a callback prop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, basePath, isGuest]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmCancel = async () => {
    setCancelling(true);
    try {
      const reason = cancelReason.reason();
      await apiRequest(`${basePath}/${orderId}/cancel`, {
        ...requestAuth,
        method: "POST",
        body: reason ? { reason } : {},
      });
      setMessage({ type: "success", text: "আপনার অর্ডার বাতিল করা হয়েছে। সেলারকে জানানো হয়েছে।" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "অর্ডার বাতিল করা যায়নি। আবার চেষ্টা করুন।",
      });
    }
    setCancelling(false);
    setCancelOpen(false);
    cancelReason.reset();
    void load();
  };

  if (loading) return <p className="text-muted">লোড হচ্ছে...</p>;
  if (!order) return <div className="rounded-2xl border border-dashed border-[#D1D5DB] bg-white px-6 py-14 text-center">
      <p className="text-lg font-bold">অর্ডারটি পাওয়া যায়নি</p>
      <div className="mt-4"><Button href={listHref} variant="outline">আমার অর্ডার</Button></div>
    </div>;

  const product = Array.isArray(order.products)
    ? order.products[0]
    : order.products;
  const mainImage =
    product?.product_images?.find((i: any) => i.is_main)?.image_url ??
    product?.product_images?.[0]?.image_url;

  const status = order.status?.toLowerCase();

  return (
    <div>
      {message && (
        <div
          role="status"
          className={`mb-4 rounded-xl px-4 py-3 text-sm font-semibold ${
            message.type === "success" ? "bg-teal-soft text-teal" : "bg-[#FEECEC] text-[#B42318]"
          }`}
        >
          {message.text}
        </div>
      )}
      <PageHeader
        title="অর্ডারের বিবরণ"
        action={
          <Button href={listHref} variant="outline" size="sm">
            ফিরে যান
          </Button>
        }
      />
      <div className="flex flex-col gap-4">
        <Card>
          <div className="flex gap-4">
            {mainImage && (
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                <Image src={mainImage} alt="" fill className="object-cover" sizes="80px" />
              </div>
            )}
            <div>
              <p className="font-semibold">
                {order.order_items?.[0]?.product_name_snapshot}
              </p>
              <div className="mt-2">
                <StatusBadge status={order.status} />
              </div>
              <p className="mt-2 text-lg font-bold">
                {formatBdt(calcOrderTotal(order.order_items))}
              </p>
              <p className="text-sm text-muted">
                {calcOrderItemCount(order.order_items).toLocaleString("bn-BD")} পিস ·{" "}
                {formatDate(order.created_at)}
              </p>
              {status === "cancelled" && order.cancelled_by && (
                <p className="mt-2 text-sm text-[#B42318]">
                  বাতিল করেছেন: {CANCELLED_BY_LABEL[order.cancelled_by] ?? order.cancelled_by}
                  {order.cancel_reason && (
                    <span className="block text-muted">কারণ: {order.cancel_reason}</span>
                  )}
                </p>
              )}
              {status === "shipped" && !canCancel && (
                <p className="mt-2 text-sm text-muted">
                  পার্সেল পাঠানো হয়েছে। কোনো সমস্যা হলে JBH সাপোর্টে যোগাযোগ করুন।
                </p>
              )}
              {canCancel && (
                <button
                  type="button"
                  onClick={() => setCancelOpen(true)}
                  className="mt-3 rounded-xl border-2 border-[#B42318] px-4 py-2 text-sm font-bold text-[#B42318] transition-colors hover:bg-[#FEECEC]"
                >
                  অর্ডার বাতিল করুন
                </button>
              )}
            </div>
          </div>
        </Card>

        {seller && (
          <Card>
            <h3 className="font-extrabold">বিক্রেতা</h3>
            <p className="mt-1">{seller.store_name}</p>
            <p className="text-sm text-muted">{seller.full_name}</p>
            {!isGuest && <CallButtons />}
          </Card>
        )}

        <Card>
          <h3 className="font-extrabold">পণ্য</h3>
          <div className="mt-3 flex flex-col gap-2">
            {order.order_items?.map((item: any, i: number) => (
              <div key={i} className="flex justify-between text-sm">
                <span>
                  {item.product_name_snapshot}
                  {item.product_variants?.color
                    ? ` · ${item.product_variants.color}`
                    : ""}
                  {item.product_sizes?.size
                    ? ` · ${item.product_sizes.size}`
                    : ""}{" "}
                  × {item.quantity}
                </span>
                <span>
                  {formatBdt(item.price_snapshot * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="font-extrabold">ডেলিভারি</h3>
          <p className="mt-2 text-sm">{order.full_name}</p>
          <p className="text-sm text-muted">{order.phone}</p>
          <p className="text-sm text-muted">
            {order.delivery_address}, {order.city}
          </p>
          {order.delivery_method === "pathao" && (
            <div className="mt-3 border-t border-border pt-3 text-sm">
              <p className="font-semibold">Pathao হোম ডেলিভারি</p>
              <p className="text-muted">
                ডেলিভারি চার্জ: {formatBdt(Number(order.delivery_fee) || 0)} · ডেলিভারির সময় পরিশোধ:{" "}
                {formatBdt(Number(order.cod_amount) || 0)}
              </p>
              {shipment && (
                <p className="mt-1 text-muted">
                  অবস্থা: {SHIPMENT_STATUS_LABEL[shipment.status] ?? shipment.status}
                  {shipment.consignment_id ? ` · কনসাইনমেন্ট: ${shipment.consignment_id}` : ""}
                </p>
              )}
            </div>
          )}
        </Card>

        <SupportHelp signedIn={!isGuest} />

        {!isGuest && order.status?.toLowerCase() === "completed" && (
          <Button href={`/review/${order.id}`} size="lg">রিভিউ দিন</Button>
        )}
      </div>

      <ConfirmDialog
        open={cancelOpen}
        title="অর্ডার বাতিল করবেন?"
        description="অর্ডারটি সাথে সাথে বাতিল হবে এবং সেলারকে জানানো হবে।"
        confirmLabel="বাতিল করুন"
        cancelLabel="ফিরে যান"
        variant="danger"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => {
          if (cancelling) return;
          setCancelOpen(false);
          cancelReason.reset();
        }}
      >
        <CancelReasonField
          role="buyer"
          selected={cancelReason.selected}
          note={cancelReason.note}
          onSelect={cancelReason.setSelected}
          onNote={cancelReason.setNote}
          disabled={cancelling}
        />
      </ConfirmDialog>
    </div>
  );
}
