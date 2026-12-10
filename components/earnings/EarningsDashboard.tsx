"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Card, PageHeader } from "@/components/ui/PageElements";
import { errorBoxClass, inputClass, labelClass } from "@/components/ui/form";
import { ApiError } from "@/lib/api";
import {
  cancelWithdrawal,
  type EarningsEntry,
  type EarningsSummary,
  fetchEarningsEntries,
  fetchEarningsSummary,
  fetchPayoutMethods,
  fetchWithdrawals,
  formatDateTimeBn,
  PAYOUT_METHOD_LABEL,
  type PayoutMethod,
  type PayoutMethodKind,
  requestWithdrawal,
  type Withdrawal,
  WITHDRAWAL_STATUS_LABEL,
} from "@/lib/earnings";
import { formatBdt, formatDate } from "@/lib/utils";

const PAGE = 20;
const bn = (n: number) => n.toLocaleString("bn-BD");

const WITHDRAWAL_TONE: Record<Withdrawal["status"], string> = {
  requested: "bg-primary-soft text-moq",
  processing: "bg-navy-soft text-navy",
  paid: "bg-teal-soft text-teal",
  rejected: "bg-[#FEECEC] text-[#B42318]",
  cancelled: "bg-[#F3F4F6] text-[#374151]",
};

function Stat({ label, value, hint, strong }: { label: string; value: string; hint?: string; strong?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 sm:p-5 ${strong ? "border-primary bg-primary-soft" : "border-border bg-white"}`}>
      <p className="text-sm text-muted">{label}</p>
      <p className={`mt-1.5 text-2xl font-extrabold sm:text-[28px] ${strong ? "text-moq" : ""}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function WithdrawalBadge({ status }: { status: Withdrawal["status"] }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-[13px] font-bold ${WITHDRAWAL_TONE[status]}`}>
      {WITHDRAWAL_STATUS_LABEL[status]}
    </span>
  );
}

const fetchAll = () =>
  Promise.all([fetchEarningsSummary(), fetchPayoutMethods(), fetchWithdrawals(0, 10), fetchEarningsEntries(0, PAGE)]);

function methodLine(w: { method: PayoutMethodKind; account_number_masked: string; bank_name?: string | null }) {
  const name = w.method === "bank" && w.bank_name ? w.bank_name : PAYOUT_METHOD_LABEL[w.method];
  return `${name} · ${w.account_number_masked}`;
}

export function EarningsDashboard() {
  const [summary, setSummary] = useState<EarningsSummary | null>(null);
  const [methods, setMethods] = useState<PayoutMethod[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [entries, setEntries] = useState<EarningsEntry[]>([]);
  const [entriesTotal, setEntriesTotal] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PayoutMethodKind | "">("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const apply = useCallback((data: Awaited<ReturnType<typeof fetchAll>>) => {
    const [s, m, w, e] = data;
    setSummary(s);
    setMethods(m.methods);
    setWithdrawals(w.withdrawals);
    setEntries(e.entries);
    setEntriesTotal(e.total);
    setLoadError(null);
    // Preselect the default method if it can receive money now.
    setMethod((prev) => prev || (m.methods.find((x) => x.is_default && x.ready) ?? m.methods.find((x) => x.ready))?.method || "");
  }, []);

  const showLoadError = useCallback((err: unknown) => {
    setLoadError(err instanceof Error ? err.message : "তথ্য লোড করা যায়নি।");
  }, []);

  const load = useCallback(() => fetchAll().then(apply, showLoadError), [apply, showLoadError]);

  useEffect(() => {
    let cancelled = false;
    fetchAll().then(
      (data) => !cancelled && apply(data),
      (err) => !cancelled && showLoadError(err)
    );
    return () => {
      cancelled = true;
    };
  }, [apply, showLoadError]);

  const loadMoreEntries = async () => {
    const more = await fetchEarningsEntries(entries.length, PAGE);
    setEntries((prev) => [...prev, ...more.entries]);
    setEntriesTotal(more.total);
  };

  if (loadError && !summary) {
    return (
      <div>
        <PageHeader title="আয় ও টাকা তোলা" />
        <p className={errorBoxClass}>{loadError}</p>
        <Button className="mt-4" variant="outline" onClick={() => void load()}>
          আবার চেষ্টা করুন
        </Button>
      </div>
    );
  }
  if (!summary) {
    return (
      <div>
        <PageHeader title="আয় ও টাকা তোলা" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-surface" />
          ))}
        </div>
      </div>
    );
  }

  const { balance, sales, rules, open_withdrawal: open } = summary;
  const amountNum = Number(amount);
  const readyMethods = methods.filter((m) => m.ready);
  const canWithdraw = balance.withdrawable >= rules.min_amount;

  const validate = (): string | null => {
    if (!method) return "কোন মাধ্যমে টাকা নেবেন বাছাই করুন।";
    if (!Number.isFinite(amountNum) || amountNum <= 0) return "কত টাকা তুলবেন লিখুন।";
    if (amountNum < rules.min_amount) return `সর্বনিম্ন ${formatBdt(rules.min_amount)} তোলা যাবে।`;
    if (amountNum > balance.withdrawable) return `সর্বোচ্চ ${formatBdt(balance.withdrawable)} তোলা যাবে।`;
    return null;
  };

  const submit = async () => {
    setConfirming(false);
    setSubmitting(true);
    setFormError(null);
    try {
      await requestWithdrawal(Math.floor(amountNum), method as PayoutMethodKind);
      setAmount("");
      await load();
    } catch (err) {
      setFormError(err instanceof ApiError || err instanceof Error ? err.message : "অনুরোধ পাঠানো যায়নি।");
    } finally {
      setSubmitting(false);
    }
  };

  const cancelOpen = async () => {
    if (!open) return;
    setCancelling(true);
    try {
      await cancelWithdrawal(open.id);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "বাতিল করা যায়নি।");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="আয় ও টাকা তোলা"
        description="ডেলিভারি হওয়া অর্ডারের টাকা Pathao থেকে JBH-এ এলে এখান থেকে তুলতে পারবেন।"
        action={
          <Button href="/payment-methods" variant="outline" size="sm">
            পেমেন্ট মাধ্যম
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="তোলা যাবে" value={formatBdt(balance.withdrawable)} strong />
        <Stat label="Pathao থেকে আসছে" value={formatBdt(balance.awaiting_settlement)} hint="ডেলিভারি হয়েছে, Pathao এখনো JBH-কে দেয়নি" />
        <Stat label="তোলার প্রক্রিয়ায়" value={formatBdt(balance.pending_withdrawal)} />
        <Stat label="মোট তোলা হয়েছে" value={formatBdt(balance.paid_out)} />
      </div>

      <Card>
        <h2 className="text-lg font-extrabold">বিক্রির হিসাব</h2>
        <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-sm text-muted">ডেলিভারি হওয়া অর্ডার</p>
            <p className="mt-1 text-xl font-extrabold">{bn(sales.delivered_orders)}</p>
          </div>
          <div>
            <p className="text-sm text-muted">মোট বিক্রি</p>
            <p className="mt-1 text-xl font-extrabold">{formatBdt(sales.total_sold)}</p>
          </div>
          <div>
            <p className="text-sm text-muted">এই মাসের অর্ডার</p>
            <p className="mt-1 text-xl font-extrabold">{bn(sales.this_month.delivered_orders)}</p>
          </div>
          <div>
            <p className="text-sm text-muted">এই মাসের বিক্রি</p>
            <p className="mt-1 text-xl font-extrabold">{formatBdt(sales.this_month.total_sold)}</p>
          </div>
        </div>
        {(sales.direct_total ?? 0) > 0 && (
          <p className="mt-3 rounded-xl bg-surface px-4 py-3 text-sm">
            মোট বিক্রির মধ্যে <strong>{formatBdt(sales.direct_total ?? 0)}</strong> আগের অর্ডারের, যার টাকা আপনি ক্রেতার কাছ থেকে
            সরাসরি পেয়েছেন। এটি তোলা যাবে না।
          </p>
        )}
        <p className="mt-3 text-xs text-muted">
          শুধু ডেলিভারি হওয়া অর্ডার গোনা হয়। টাকার হিসাব আপনার পণ্যের দামে, JBH সার্ভিস চার্জ ও ডেলিভারি চার্জ ছাড়া।
        </p>
      </Card>

      <Card>
        <h2 className="text-lg font-extrabold">টাকা তুলুন</h2>
        {open ? (
          <div className="mt-3 rounded-2xl border border-border bg-surface p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xl font-extrabold">{formatBdt(open.amount)}</p>
                <p className="text-sm text-muted">{methodLine(open)}</p>
              </div>
              <WithdrawalBadge status={open.status} />
            </div>
            <p className="mt-3 text-sm">
              অনুরোধ করা হয়েছে {formatDate(open.requested_at)}। সাধারণত {bn(rules.payout_hours)} ঘণ্টার মধ্যে টাকা পাঠানো হয়।
            </p>
            {open.can_cancel && (
              <Button className="mt-3" size="sm" variant="outline" disabled={cancelling} onClick={() => void cancelOpen()}>
                {cancelling ? "বাতিল হচ্ছে…" : "অনুরোধ বাতিল করুন"}
              </Button>
            )}
          </div>
        ) : methods.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-[#D1D5DB] p-5">
            <p className="font-semibold">টাকা তুলতে আগে বিকাশ, নগদ বা ব্যাংকের তথ্য যোগ করুন।</p>
            <Button className="mt-3" href="/payment-methods" size="sm">
              পেমেন্ট মাধ্যম যোগ করুন
            </Button>
          </div>
        ) : (
          <div className="mt-3 flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="wd-amount" className={labelClass}>
                  টাকার পরিমাণ
                </label>
                <div className="flex gap-2">
                  <input
                    id="wd-amount"
                    inputMode="numeric"
                    className={inputClass}
                    placeholder={`কমপক্ষে ${formatBdt(rules.min_amount)}`}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))}
                    disabled={!canWithdraw}
                  />
                  <Button
                    variant="outline"
                    disabled={!canWithdraw}
                    onClick={() => setAmount(String(Math.floor(balance.withdrawable)))}
                  >
                    সব
                  </Button>
                </div>
              </div>
              <div>
                <label htmlFor="wd-method" className={labelClass}>
                  কোথায় নেবেন
                </label>
                <select
                  id="wd-method"
                  className={inputClass}
                  value={method}
                  onChange={(e) => setMethod(e.target.value as PayoutMethodKind)}
                  disabled={!canWithdraw}
                >
                  <option value="">বাছাই করুন</option>
                  {methods.map((m) => (
                    <option key={m.method} value={m.method} disabled={!m.ready}>
                      {methodLine(m)}
                      {m.ready ? "" : ` (${formatDateTimeBn(m.usable_from)} থেকে)`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {!canWithdraw && (
              <p className="text-sm text-muted">
                তুলতে কমপক্ষে {formatBdt(rules.min_amount)} ব্যালেন্স লাগবে।
              </p>
            )}
            {canWithdraw && readyMethods.length === 0 && (
              <p className="text-sm text-[#8A4B00]">
                নিরাপত্তার জন্য নতুন বা পরিবর্তিত মাধ্যমে {bn(rules.method_hold_hours)} ঘণ্টা পর টাকা পাঠানো যায়।
              </p>
            )}
            {formError && <p className={errorBoxClass}>{formError}</p>}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                disabled={!canWithdraw || submitting}
                onClick={() => {
                  const problem = validate();
                  setFormError(problem);
                  if (!problem) setConfirming(true);
                }}
              >
                {submitting ? "পাঠানো হচ্ছে…" : "টাকা তোলার অনুরোধ করুন"}
              </Button>
              <p className="text-xs text-muted">
                {bn(rules.payout_hours)} ঘণ্টার মধ্যে পাঠানো হয়। পাঠানোর খরচ JBH দেয়, আপনি পুরো টাকা পাবেন।
              </p>
            </div>
          </div>
        )}
      </Card>

      {withdrawals.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-border bg-white">
          <h2 className="border-b border-border px-5 py-4 text-lg font-extrabold">টাকা তোলার ইতিহাস</h2>
          <ul className="divide-y divide-[#F0F1F4]">
            {withdrawals.map((w) => (
              <li key={w.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="font-bold">{formatBdt(w.amount)}</p>
                  <p className="text-sm text-muted">
                    {methodLine(w)} · {formatDate(w.requested_at)}
                  </p>
                  {w.reference && <p className="text-xs text-muted">রেফারেন্স: {w.reference}</p>}
                  {w.reject_reason && <p className="text-xs text-[#B42318]">কারণ: {w.reject_reason}</p>}
                </div>
                <WithdrawalBadge status={w.status} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-white">
        <h2 className="border-b border-border px-5 py-4 text-lg font-extrabold">লেনদেন</h2>
        {entries.length === 0 ? (
          <p className="px-5 py-10 text-center text-muted">
            অর্ডার ডেলিভারি হলে এখানে আপনার আয় দেখা যাবে।
          </p>
        ) : (
          <>
            <ul className="divide-y divide-[#F0F1F4]">
              {entries.map((e) => {
                const isSale = e.entry_type === "sale";
                const body = (
                  <>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">
                        {isSale
                          ? `${e.product_name ?? "অর্ডার"}${e.quantity ? ` × ${bn(e.quantity)}` : ""}`
                          : e.entry_type === "payout"
                            ? "টাকা তোলা হয়েছে"
                            : "সমন্বয়"}
                      </p>
                      <p className="text-sm text-muted">
                        {formatDate(e.created_at)}
                        {isSale && e.status === "awaiting_settlement" ? " · Pathao থেকে আসছে" : ""}
                      </p>
                    </div>
                    <p className={`shrink-0 font-extrabold ${e.amount < 0 ? "text-foreground" : "text-teal"}`}>
                      {e.amount < 0 ? `−${formatBdt(-e.amount)}` : `+${formatBdt(e.amount)}`}
                    </p>
                  </>
                );
                return (
                  <li key={e.id}>
                    {isSale && e.order_id ? (
                      <Link href={`/sales/${e.order_id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-surface">
                        {body}
                      </Link>
                    ) : (
                      <div className="flex items-center justify-between gap-3 px-5 py-3.5">{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
            {entries.length < entriesTotal && (
              <div className="border-t border-border p-3 text-center">
                <Button variant="ghost" size="sm" onClick={() => void loadMoreEntries()}>
                  আরও দেখুন
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      <ConfirmDialog
        open={confirming}
        title="টাকা তোলার অনুরোধ"
        description={
          method
            ? `${formatBdt(Math.floor(amountNum) || 0)} পাঠানো হবে: ${methodLine(methods.find((m) => m.method === method)!)}`
            : ""
        }
        confirmLabel="নিশ্চিত করুন"
        onCancel={() => setConfirming(false)}
        onConfirm={() => void submit()}
      />
    </div>
  );
}
