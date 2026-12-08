"use client";

import { useEffect, useState } from "react";
import { PhoneVerification } from "@/components/checkout/PhoneVerification";
import { OrderDetail } from "@/components/orders/OrderDetail";
import { Button } from "@/components/ui/Button";
import { Card, PageHeader, StatusBadge } from "@/components/ui/PageElements";
import { fetchGuestSession, type GuestSessionInfo } from "@/lib/guestCheckout";
import { useGuestOrders } from "@/lib/guestStore";
import { formatBdt, formatDate } from "@/lib/utils";

/**
 * One guest order. With a verified session: live detail + cancel (OrderDetail).
 * Without one: the summary saved on this device, plus phone verification.
 */
export function GuestOrderDetail({ orderId, isNew }: { orderId: string; isNew: boolean }) {
  // undefined = still asking the API.
  const [session, setSession] = useState<GuestSessionInfo | null | undefined>(undefined);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const localOrders = useGuestOrders();
  const local = localOrders?.find((o) => o.orderId === orderId) ?? null;
  const phone = phoneInput ?? local?.address.phone ?? "";

  useEffect(() => {
    let cancelled = false;
    void fetchGuestSession().then((s) => {
      if (!cancelled) setSession(s);
    });
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const banner = isNew ? (
    <div role="status" className="mb-4 rounded-xl bg-teal-soft px-4 py-3 text-sm font-semibold text-teal">
      অর্ডার সম্পন্ন হয়েছে! অর্ডার আইডি: <span className="font-mono">{orderId.slice(0, 8)}</span>। অর্ডারটি এই
      ডিভাইসে সেভ আছে, &quot;আমার অর্ডার&quot; পেজে পরে দেখতে পারবেন। বিক্রেতা আপনার নম্বরে যোগাযোগ করবেন।
    </div>
  ) : null;

  if (session === undefined || localOrders === null) {
    return (
      <div>
        {banner}
        <p className="text-muted">লোড হচ্ছে...</p>
      </div>
    );
  }

  if (session) {
    return (
      <div>
        {banner}
        <OrderDetail orderId={orderId} variant="guest" onSessionLost={() => setSession(null)} />
      </div>
    );
  }

  return (
    <div>
      {banner}
      <PageHeader
        title="অর্ডারের বিবরণ"
        action={
          <Button href="/my-orders" variant="outline" size="sm">
            ফিরে যান
          </Button>
        }
      />
      <div className="flex flex-col gap-4">
        {local ? (
          <Card>
            <p className="font-semibold">{local.productName}</p>
            <div className="mt-2">
              <StatusBadge status={local.status} />
            </div>
            <p className="mt-2 text-lg font-bold">
              {formatBdt(local.itemsTotal + (local.deliveryFee ?? 0))}
            </p>
            <p className="text-sm text-muted">
              {local.totalQty.toLocaleString("bn-BD")} পিস · {formatDate(local.placedAt)}
            </p>
            <p className="mt-3 text-sm">{local.address.full_name}</p>
            <p className="text-sm text-muted">{local.address.phone}</p>
            <p className="text-sm text-muted">
              {[local.address.address, local.address.upazila, local.address.district]
                .filter(Boolean)
                .join(", ")}
            </p>
            <p className="mt-3 text-xs text-muted">
              এটি এই ডিভাইসে সেভ করা তথ্য। সর্বশেষ অবস্থা দেখতে বা বাতিল করতে নম্বর যাচাই করুন।
            </p>
          </Card>
        ) : (
          <p className="text-sm text-muted">
            এই অর্ডারটি দেখতে যে নম্বর দিয়ে অর্ডার করেছিলেন সেটি যাচাই করুন।
          </p>
        )}
        <PhoneVerification
          phone={phone}
          onPhoneChange={setPhoneInput}
          showPhoneInput
          onSessionChange={(s) => {
            if (s) setSession(s);
          }}
        />
      </div>
    </div>
  );
}
