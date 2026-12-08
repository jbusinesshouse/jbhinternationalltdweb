"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/PageElements";
import { errorBoxClass, inputClass, labelClass } from "@/components/ui/form";
import { OtpCodeInput, useCountdown } from "@/components/auth/OtpCodeInput";
import {
  confirmPhoneChange,
  fetchPhoneStatus,
  normalizeBdPhone,
  otpErrorMessage,
  requestPhoneChangeOtp,
  type PhoneStatus,
} from "@/lib/phoneOtp";

function formatBnDate(iso: string): string {
  return new Date(iso).toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
}

/**
 * Mobile number on the account. Changing it needs an SMS code to the new
 * number, and is allowed once every 15 days (the API enforces both).
 * Older accounts can verify the number they already have.
 */
export function ChangePhoneCard() {
  const router = useRouter();
  const [status, setStatus] = useState<PhoneStatus | null>(null);
  const [mode, setMode] = useState<"idle" | "enter" | "code">("idle");
  const [newPhone, setNewPhone] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resendIn, startResendCountdown] = useCountdown();

  useEffect(() => {
    let cancelled = false;
    fetchPhoneStatus()
      .then((s) => {
        if (!cancelled) setStatus(s);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (!status) return null;

  const sendCode = async (rawPhone: string) => {
    setError(null);
    setDone(null);
    const phone = normalizeBdPhone(rawPhone);
    if (!phone) {
      setError("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)।");
      return;
    }
    setBusy(true);
    try {
      const sent = await requestPhoneChangeOtp(phone);
      setSentTo(phone);
      setOtp("");
      setDebugOtp(sent.debugOtp ?? null);
      startResendCountdown(sent.resendAfterSeconds ?? 120);
      setMode("code");
    } catch (err) {
      setError(otpErrorMessage(err, "কোড পাঠানো যায়নি। আবার চেষ্টা করুন।"));
    } finally {
      setBusy(false);
    }
  };

  const confirm = async () => {
    if (!sentTo) return;
    setError(null);
    setBusy(true);
    try {
      await confirmPhoneChange(sentTo, otp);
      const changed = sentTo !== status.phone;
      setStatus(await fetchPhoneStatus().catch(() => ({ ...status, phone: sentTo, verified: true })));
      setDone(changed ? "মোবাইল নম্বর পরিবর্তন হয়েছে।" : "মোবাইল নম্বর যাচাই হয়েছে।");
      setMode("idle");
      setSentTo(null);
      setNewPhone("");
      router.refresh();
    } catch (err) {
      setError(otpErrorMessage(err, "যাচাই করা যায়নি। আবার চেষ্টা করুন।"));
    } finally {
      setBusy(false);
    }
  };

  const cancel = () => {
    setMode("idle");
    setError(null);
    setSentTo(null);
    setOtp("");
  };

  return (
    <Card>
      <h2 className="text-lg font-extrabold">মোবাইল নম্বর</h2>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="font-semibold">{status.phone || "—"}</span>
        {status.verified ? (
          <span className="rounded-full bg-teal-soft px-2.5 py-0.5 text-xs font-bold text-teal">
            ✓ যাচাই করা
          </span>
        ) : (
          <span className="rounded-full bg-[#FFF4E5] px-2.5 py-0.5 text-xs font-bold text-[#8A4B00]">
            যাচাই করা হয়নি
          </span>
        )}
      </div>

      {done && <p className="mt-3 text-sm font-semibold text-teal">{done}</p>}
      {error && (
        <div role="alert" className={`${errorBoxClass} mt-3`}>
          {error}
        </div>
      )}

      {mode === "idle" && (
        <div className="mt-4 flex flex-wrap gap-2">
          {!status.verified && status.phone && (
            <Button
              type="button"
              variant="outline"
              disabled={busy || !status.smsAvailable}
              onClick={() => void sendCode(status.phone ?? "")}
            >
              {busy ? "পাঠানো হচ্ছে…" : "এই নম্বর যাচাই করুন"}
            </Button>
          )}
          {status.canChangeAt ? (
            <p className="text-sm text-muted">
              নম্বর ১৫ দিনে একবার পরিবর্তন করা যায়। {formatBnDate(status.canChangeAt)} থেকে
              আবার পরিবর্তন করতে পারবেন।
            </p>
          ) : (
            <Button
              type="button"
              variant="outline"
              disabled={busy || !status.smsAvailable}
              onClick={() => {
                setError(null);
                setDone(null);
                setMode("enter");
              }}
            >
              নম্বর পরিবর্তন
            </Button>
          )}
          {!status.smsAvailable && (
            <p className="w-full text-xs text-muted">
              এই মুহূর্তে SMS পাঠানো যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।
            </p>
          )}
        </div>
      )}

      {mode === "enter" && (
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void sendCode(newPhone);
          }}
        >
          <div>
            <label htmlFor="new-phone" className={labelClass}>নতুন মোবাইল নম্বর</label>
            <input
              id="new-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="01XXXXXXXXX"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className={inputClass}
              autoFocus
            />
            <p className="mt-1.5 text-xs text-muted">
              নতুন নম্বরে একটি SMS কোড যাবে। পরিবর্তনের পর ১৫ দিন আবার পরিবর্তন করা যাবে না।
            </p>
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={busy || !newPhone.trim()}>
              {busy ? "পাঠানো হচ্ছে…" : "কোড পাঠান"}
            </Button>
            <Button type="button" variant="outline" onClick={cancel} disabled={busy}>
              বাতিল
            </Button>
          </div>
        </form>
      )}

      {mode === "code" && sentTo && (
        <div className="mt-4 flex flex-col gap-3">
          <OtpCodeInput
            phone={sentTo}
            code={otp}
            onCodeChange={setOtp}
            onVerify={() => void confirm()}
            onResend={() => void sendCode(sentTo)}
            resendIn={resendIn}
            verifying={busy}
            resending={busy}
            verifyLabel={sentTo === status.phone ? "যাচাই করুন" : "নম্বর পরিবর্তন করুন"}
            debugOtp={debugOtp}
          />
          <button
            type="button"
            onClick={cancel}
            disabled={busy}
            className="text-center text-sm font-semibold text-primary-strong hover:underline disabled:opacity-60"
          >
            বাতিল
          </button>
        </div>
      )}
    </Card>
  );
}
