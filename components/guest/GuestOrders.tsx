"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PhoneVerification } from "@/components/checkout/PhoneVerification";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Card, EmptyState, PageHeader, StatusBadge } from "@/components/ui/PageElements";
import {
  fetchGuestOrders,
  guestErrorMessage,
  guestLogout,
  guestLogoutAll,
  type GuestOrderSummary,
  type GuestSessionInfo,
} from "@/lib/guestCheckout";
import {
  clearGuestData,
  updateGuestOrderStatuses,
  useGuestOrders,
  type GuestOrderRecord,
} from "@/lib/guestStore";
import { calcOrderItemCount, calcOrderTotal, formatBdt, formatDate } from "@/lib/utils";

type Row = {
  id: string;
  status: string;
  createdAt: string;
  title: string;
  qty: number;
  total: number;
};

function fromLocal(o: GuestOrderRecord): Row {
  return {
    id: o.orderId,
    status: o.status,
    createdAt: o.placedAt,
    title: o.productName,
    qty: o.totalQty,
    total: o.itemsTotal + (o.deliveryFee ?? 0),
  };
}

function fromServer(o: GuestOrderSummary): Row {
  const items = (o.order_items ?? []).map((i) => ({
    quantity: i.quantity,
    price_snapshot: Number(i.price_snapshot),
  }));
  const first = o.order_items?.[0]?.product_name_snapshot || "অর্ডার";
  const more = (o.order_items?.length ?? 0) > 1;
  return {
    id: o.id,
    status: o.status,
    createdAt: o.created_at,
    title: more ? `${first} +আরও ${((o.order_items?.length ?? 1) - 1).toLocaleString("bn-BD")}টি` : first,
    qty: calcOrderItemCount(items),
    total: calcOrderTotal(items),
  };
}

/** "আমার অর্ডার" for guest (no-account) buyers: this device's orders + the server's. */
export function GuestOrders({ signedIn }: { signedIn: boolean }) {
  const localOrders = useGuestOrders();
  const local = useMemo(() => localOrders ?? [], [localOrders]);
  const [phone, setPhone] = useState("");
  const [session, setSession] = useState<GuestSessionInfo | null>(null);
  // Server orders, tagged with the session phone they were fetched for.
  const [serverResult, setServerResult] = useState<{
    phone: string;
    orders: GuestOrderSummary[] | null;
  } | null>(null);
  const server =
    session && serverResult?.phone === session.phone ? serverResult.orders : null;
  const loadingServer = Boolean(session) && serverResult?.phone !== session?.phone;
  const [message, setMessage] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session) return;
    const sessionPhone = session.phone;
    let cancelled = false;
    fetchGuestOrders()
      .then((orders) => {
        if (cancelled) return;
        setServerResult({ phone: sessionPhone, orders });
        updateGuestOrderStatuses(Object.fromEntries(orders.map((o) => [o.id, o.status])));
      })
      .catch((err) => {
        if (cancelled) return;
        setServerResult({ phone: sessionPhone, orders: null });
        if ((err as { code?: string })?.code === "GUEST_SESSION_INVALID") setSession(null);
        setMessage(guestErrorMessage(err, "অর্ডারের সর্বশেষ অবস্থা আনা যায়নি।"));
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  const rows = useMemo(() => {
    const byId = new Map<string, Row>();
    for (const o of local) byId.set(o.orderId, fromLocal(o));
    for (const o of server ?? []) {
      const existing = byId.get(o.id);
      // Server status wins; local keeps the nicer title/total (it knows the delivery fee).
      byId.set(o.id, existing ? { ...existing, status: o.status } : fromServer(o));
    }
    return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [local, server]);

  const signOut = async (everywhere: boolean) => {
    setBusy(true);
    setMessage(null);
    try {
      if (everywhere) {
        const res = await guestLogoutAll();
        setMessage(`সব ডিভাইস থেকে বের হয়েছেন (${res.revoked.toLocaleString("bn-BD")}টি)।`);
      } else {
        await guestLogout();
        setMessage("এই ডিভাইস থেকে বের হয়েছেন।");
      }
      setSession(null);
      setPhone("");
    } catch (err) {
      setMessage(guestErrorMessage(err, "বের হওয়া যায়নি। আবার চেষ্টা করুন।"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="আমার অর্ডার"
        description="অ্যাকাউন্ট ছাড়া করা অর্ডারগুলো এখানে দেখুন ও ট্র্যাক করুন"
      />

      {signedIn && (
        <p className="mb-4 rounded-xl bg-primary-soft px-4 py-3 text-sm text-[#3A2410]">
          আপনার অ্যাকাউন্টের অর্ডার দেখতে{" "}
          <Link href="/orders" className="font-bold text-primary-strong underline">
            অ্যাকাউন্টের অর্ডার
          </Link>{" "}
          পেজে যান। এখানে শুধু অ্যাকাউন্ট ছাড়া করা অর্ডার দেখা যায়।
        </p>
      )}

      {message && (
        <p role="status" className="mb-4 rounded-xl bg-surface px-4 py-3 text-sm font-semibold">
          {message}
        </p>
      )}

      <div className="mb-6">
        {session ? (
          <Card>
            <p className="text-sm">
              <span className="font-bold">{session.phone}</span> নম্বর দিয়ে যাচাই করা আছে।
              সর্বশেষ অবস্থা দেখা ও অর্ডার বাতিল করা যাবে।
            </p>
          </Card>
        ) : (
          <>
            <p className="mb-3 text-sm text-muted">
              অর্ডারের সর্বশেষ অবস্থা দেখতে ও বাতিল করতে যে নম্বর দিয়ে অর্ডার করেছিলেন সেটি যাচাই করুন।
            </p>
            <PhoneVerification
              phone={phone}
              onPhoneChange={setPhone}
              showPhoneInput
              onSessionChange={setSession}
            />
          </>
        )}
      </div>

      {localOrders === null || loadingServer ? (
        <p className="text-muted">লোড হচ্ছে...</p>
      ) : rows.length === 0 ? (
        <EmptyState
          title="এখনো কোনো অর্ডার নেই"
          description="অ্যাকাউন্ট ছাড়া অর্ডার করলে সেগুলো এখানে দেখা যাবে।"
        />
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((row) => (
            <Link key={row.id} href={`/my-orders/${row.id}`}>
              <Card className="transition-colors hover:border-primary">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{row.title}</p>
                    <p className="text-sm text-muted">
                      {formatDate(row.createdAt)} · {row.qty.toLocaleString("bn-BD")} পিস
                    </p>
                    <p className="mt-1 font-mono text-xs text-muted">#{row.id.slice(0, 8)}</p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={row.status} />
                    <p className="mt-2 font-bold">{formatBdt(row.total)}</p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-3 border-t border-border pt-6">
        {session && (
          <>
            <Button variant="outline" size="sm" disabled={busy} onClick={() => void signOut(false)}>
              এই ডিভাইস থেকে বের হন
            </Button>
            <Button variant="outline" size="sm" disabled={busy} onClick={() => void signOut(true)}>
              সব ডিভাইস থেকে বের হন
            </Button>
          </>
        )}
        {local.length > 0 && (
          <Button variant="outline" size="sm" disabled={busy} onClick={() => setConfirmClear(true)}>
            এই ডিভাইস থেকে অর্ডারের তথ্য মুছুন
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="এই ডিভাইস থেকে তথ্য মুছবেন?"
        description="এই ব্রাউজারে সেভ করা অর্ডারের তালিকা ও ঠিকানা মুছে যাবে। অর্ডারগুলো বাতিল হবে না; নম্বর যাচাই করে আবার দেখতে পারবেন।"
        confirmLabel="মুছে ফেলুন"
        cancelLabel="ফিরে যান"
        variant="danger"
        onConfirm={() => {
          clearGuestData();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
