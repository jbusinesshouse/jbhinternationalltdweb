"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageHeader } from "@/components/ui/PageElements";
import { errorBoxClass, inputClass, labelClass } from "@/components/ui/form";
import {
  deletePayoutMethod,
  fetchPayoutMethods,
  formatDateTimeBn,
  PAYOUT_METHOD_LABEL,
  type PayoutMethod,
  type PayoutMethodForm,
  type PayoutMethodKind,
  savePayoutMethod,
  sendPayoutMethodCode,
  setDefaultPayoutMethod,
} from "@/lib/earnings";

const KINDS: PayoutMethodKind[] = ["bkash", "nagad", "bank"];

const HINT: Record<PayoutMethodKind, string> = {
  bkash: "পার্সোনাল বিকাশ নম্বর",
  nagad: "পার্সোনাল নগদ নম্বর",
  bank: "আপনার নামের ব্যাংক অ্যাকাউন্ট",
};

const message = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

function emptyForm(method: PayoutMethodKind, current?: PayoutMethod): PayoutMethodForm {
  return {
    method,
    account_name: current?.account_name ?? "",
    // The full number is never sent back to the browser: the seller types it again.
    account_number: "",
    bank_name: current?.bank_name ?? "",
    branch_name: current?.branch_name ?? "",
    routing_number: current?.routing_number ?? "",
  };
}

function MethodEditor({
  form,
  setForm,
  codePhone,
  isFirst,
  onDone,
  onCancel,
}: {
  form: PayoutMethodForm;
  setForm: (f: PayoutMethodForm) => void;
  codePhone: string | null;
  isFirst: boolean;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [makeDefault, setMakeDefault] = useState(isFirst);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const isBank = form.method === "bank";
  const set = (key: keyof PayoutMethodForm, value: string) => setForm({ ...form, [key]: value });

  const filled =
    form.account_name.trim().length >= 2 &&
    form.account_number.trim().length >= (isBank ? 6 : 11) &&
    (!isBank || (form.bank_name?.trim() && form.branch_name?.trim()));

  const sendCode = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await sendPayoutMethodCode();
      setCodeSent(true);
      setInfo(`${res.phone} নম্বরে একটি যাচাই কোড পাঠানো হয়েছে।${res.debugOtp ? ` (টেস্ট কোড: ${res.debugOtp})` : ""}`);
    } catch (err) {
      setError(message(err, "কোড পাঠানো যায়নি।"));
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const body: PayoutMethodForm = isBank
        ? form
        : { method: form.method, account_name: form.account_name, account_number: form.account_number };
      await savePayoutMethod(body, code.trim(), makeDefault);
      onDone();
    } catch (err) {
      setError(message(err, "সেভ করা যায়নি।"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
      <div>
        <label className={labelClass}>অ্যাকাউন্টধারীর নাম</label>
        <input className={inputClass} value={form.account_name} onChange={(e) => set("account_name", e.target.value)} />
      </div>
      <div>
        <label className={labelClass}>{isBank ? "অ্যাকাউন্ট নম্বর" : `${PAYOUT_METHOD_LABEL[form.method]} নম্বর`}</label>
        <input
          className={inputClass}
          inputMode="numeric"
          placeholder={isBank ? "" : "01XXXXXXXXX"}
          value={form.account_number}
          onChange={(e) => set("account_number", e.target.value)}
        />
      </div>
      {isBank && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={labelClass}>ব্যাংকের নাম</label>
            <input className={inputClass} value={form.bank_name} onChange={(e) => set("bank_name", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>শাখা</label>
            <input className={inputClass} value={form.branch_name} onChange={(e) => set("branch_name", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>রাউটিং নম্বর (ঐচ্ছিক)</label>
            <input
              className={inputClass}
              inputMode="numeric"
              value={form.routing_number}
              onChange={(e) => set("routing_number", e.target.value)}
            />
          </div>
        </div>
      )}
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" checked={makeDefault} onChange={(e) => setMakeDefault(e.target.checked)} className="h-4 w-4" />
        এটি আমার ডিফল্ট মাধ্যম
      </label>

      {codeSent && (
        <div>
          <label className={labelClass}>যাচাই কোড</label>
          <input
            className={inputClass}
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
        </div>
      )}
      {info && <p className="text-sm text-muted">{info}</p>}
      {error && <p className={errorBoxClass}>{error}</p>}

      <div className="flex flex-wrap gap-2">
        {!codeSent ? (
          <Button disabled={!filled || busy} onClick={() => void sendCode()}>
            {busy ? "পাঠানো হচ্ছে…" : "যাচাই কোড পাঠান"}
          </Button>
        ) : (
          <>
            <Button disabled={!filled || code.length < 4 || busy} onClick={() => void save()}>
              {busy ? "সেভ হচ্ছে…" : "সেভ করুন"}
            </Button>
            <Button variant="ghost" disabled={busy} onClick={() => void sendCode()}>
              আবার কোড পাঠান
            </Button>
          </>
        )}
        <Button variant="outline" disabled={busy} onClick={onCancel}>
          বাতিল
        </Button>
      </div>
      {!codeSent && (
        <p className="text-xs text-muted">
          নিরাপত্তার জন্য কোডটি আপনার অ্যাকাউন্টের মোবাইল নম্বরে{codePhone ? ` (${codePhone})` : ""} যাবে।
        </p>
      )}
    </div>
  );
}

export function PaymentMethods() {
  const [methods, setMethods] = useState<PayoutMethod[] | null>(null);
  const [codePhone, setCodePhone] = useState<string | null>(null);
  const [editing, setEditing] = useState<PayoutMethodForm | null>(null);
  const [removing, setRemoving] = useState<PayoutMethodKind | null>(null);
  const [error, setError] = useState<string | null>(null);

  const apply = useCallback((res: Awaited<ReturnType<typeof fetchPayoutMethods>>) => {
    setMethods(res.methods);
    setCodePhone(res.code_phone);
  }, []);
  const fail = useCallback((err: unknown) => setError(message(err, "তথ্য লোড করা যায়নি।")), []);
  const load = useCallback(() => fetchPayoutMethods().then(apply, fail), [apply, fail]);

  useEffect(() => {
    let cancelled = false;
    fetchPayoutMethods().then(
      (res) => !cancelled && apply(res),
      (err) => !cancelled && fail(err)
    );
    return () => {
      cancelled = true;
    };
  }, [apply, fail]);

  const run = async (fn: () => Promise<unknown>) => {
    setError(null);
    try {
      await fn();
      await load();
    } catch (err) {
      setError(message(err, "কাজটি করা যায়নি।"));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="পেমেন্ট মাধ্যম"
        description="বিক্রির টাকা কোথায় নেবেন: বিকাশ, নগদ বা ব্যাংক। প্রতিটির একটি করে যোগ করা যাবে।"
        action={
          <Button href="/earnings" variant="outline" size="sm">
            আয় ও টাকা তোলা
          </Button>
        }
      />
      {!codePhone && methods && (
        <p className={errorBoxClass}>
          প্রোফাইলে সঠিক মোবাইল নম্বর নেই, তাই যাচাই কোড পাঠানো যাবে না। আগে প্রোফাইল থেকে মোবাইল নম্বর ঠিক করুন।
        </p>
      )}
      {error && <p className={errorBoxClass}>{error}</p>}

      {!methods
        ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface" />)
        : KINDS.map((kind) => {
            const saved = methods.find((m) => m.method === kind);
            const isEditing = editing?.method === kind;
            return (
              <div key={kind} className="rounded-2xl border border-border bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-lg font-extrabold">
                      {PAYOUT_METHOD_LABEL[kind]}
                      {saved?.is_default && (
                        <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-moq">ডিফল্ট</span>
                      )}
                    </p>
                    {saved ? (
                      <>
                        <p className="mt-1 font-semibold">
                          {saved.account_number_masked} · {saved.account_name}
                        </p>
                        {kind === "bank" && (
                          <p className="text-sm text-muted">
                            {saved.bank_name}, {saved.branch_name}
                            {saved.routing_number ? ` · রাউটিং ${saved.routing_number}` : ""}
                          </p>
                        )}
                        {!saved.ready && (
                          <p className="mt-1 text-sm text-[#8A4B00]">
                            নিরাপত্তার জন্য {formatDateTimeBn(saved.usable_from)} থেকে এই মাধ্যমে টাকা নেওয়া যাবে।
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="mt-1 text-sm text-muted">{HINT[kind]} যোগ করা নেই।</p>
                    )}
                  </div>
                  {!isEditing && (
                    <div className="flex flex-wrap gap-2">
                      {saved && !saved.is_default && (
                        <Button size="sm" variant="ghost" onClick={() => void run(() => setDefaultPayoutMethod(kind))}>
                          ডিফল্ট করুন
                        </Button>
                      )}
                      {saved && (
                        <Button size="sm" variant="ghost" onClick={() => setRemoving(kind)}>
                          মুছুন
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant={saved ? "outline" : "primary"}
                        disabled={!codePhone}
                        onClick={() => setEditing(emptyForm(kind, saved))}
                      >
                        {saved ? "পরিবর্তন" : "যোগ করুন"}
                      </Button>
                    </div>
                  )}
                </div>
                {isEditing && editing && (
                  <MethodEditor
                    form={editing}
                    setForm={setEditing}
                    codePhone={codePhone}
                    isFirst={methods.length === 0 || Boolean(saved?.is_default)}
                    onCancel={() => setEditing(null)}
                    onDone={() => {
                      setEditing(null);
                      void load();
                    }}
                  />
                )}
              </div>
            );
          })}

      <p className="text-xs leading-relaxed text-muted">
        সঠিক নম্বর ও নাম দেওয়া আপনার দায়িত্ব; ভুল তথ্যে পাঠানো টাকা ফেরত আনা সম্ভব নাও হতে পারে। নতুন বা পরিবর্তিত মাধ্যমে
        নিরাপত্তার জন্য কিছু সময় পর টাকা পাঠানো হয়, এবং প্রতিটি পরিবর্তনের SMS আপনার মোবাইলে যায়।
      </p>

      <ConfirmDialog
        open={removing !== null}
        title="মাধ্যমটি মুছবেন?"
        description={removing ? `${PAYOUT_METHOD_LABEL[removing]}-এর তথ্য মুছে যাবে।` : ""}
        confirmLabel="মুছুন"
        variant="danger"
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          const kind = removing;
          setRemoving(null);
          if (kind) void run(() => deletePayoutMethod(kind));
        }}
      />
    </div>
  );
}
