"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  fetchGuestSession,
  guestErrorMessage,
  guestLogout,
  normalizeBdPhone,
  requestGuestOtp,
  verifyGuestOtp,
  type GuestSessionInfo,
} from "@/lib/guestCheckout";

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** 125 → "২:০৫" */
function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return `${m.toLocaleString("bn-BD")}:${s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)])}`;
}

const inputClass =
  "w-full rounded-xl border-[1.5px] border-[#D1D5DB] bg-white px-4 py-2.5 text-[15px] text-foreground placeholder:text-muted/80 transition-colors focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/20 disabled:bg-surface disabled:text-muted";

/**
 * SMS phone verification for guest (no-account) buyers.
 *
 * - On mount it asks the API whether this browser already has a guest session.
 * - The phone is verified when that session's phone equals `phone`.
 * - `showPhoneInput` renders its own phone box (the My Orders page); on checkout
 *   the parent's phone field is used instead.
 */
export function PhoneVerification({
  phone,
  onPhoneChange,
  showPhoneInput = false,
  onSessionChange,
}: {
  phone: string;
  onPhoneChange?: (phone: string) => void;
  showPhoneInput?: boolean;
  onSessionChange: (session: GuestSessionInfo | null) => void;
}) {
  const [session, setSession] = useState<GuestSessionInfo | null>(null);
  const [checking, setChecking] = useState(true);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const normalized = normalizeBdPhone(phone);
  const verified = Boolean(session && normalized && normalizeBdPhone(session.phone) === normalized);
  // A code sent to another number no longer applies.
  const codeSent = sentTo !== null && sentTo === normalized;

  const applySession = (next: GuestSessionInfo | null) => {
    setSession(next);
    onSessionChange(next);
  };

  useEffect(() => {
    let cancelled = false;
    void fetchGuestSession().then((s) => {
      if (cancelled) return;
      setChecking(false);
      setSession(s);
      onSessionChange(s);
      // Pre-fill the phone box with the verified number when it's empty.
      if (s && !phone.trim()) onPhoneChange?.(s.phone);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const sendCode = async () => {
    setError(null);
    if (!normalized) {
      setError("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)।");
      return;
    }
    setSending(true);
    try {
      const res = await requestGuestOtp(normalized);
      setSentTo(normalized);
      setCode("");
      setDebugOtp(res.debugOtp ?? null);
      setResendIn(res.resendAfterSeconds ?? 120);
    } catch (err) {
      setError(guestErrorMessage(err, "কোড পাঠানো যায়নি।"));
    } finally {
      setSending(false);
    }
  };

  const verify = async () => {
    setError(null);
    if (!normalized || !/^\d{6}$/.test(code.trim())) {
      setError("SMS-এ পাওয়া ৬ সংখ্যার কোডটি দিন।");
      return;
    }
    setVerifying(true);
    try {
      const s = await verifyGuestOtp(normalized, code.trim());
      setSentTo(null);
      setCode("");
      setDebugOtp(null);
      applySession(s);
    } catch (err) {
      setError(guestErrorMessage(err, "যাচাই করা যায়নি।"));
    } finally {
      setVerifying(false);
    }
  };

  const changeNumber = async () => {
    setError(null);
    await guestLogout().catch(() => undefined);
    applySession(null);
    setSentTo(null);
    onPhoneChange?.("");
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border p-4">
      <h3 className="font-extrabold">মোবাইল নম্বর যাচাই</h3>

      {showPhoneInput && !verified && (
        <input
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="মোবাইল নম্বর (01XXXXXXXXX)"
          value={phone}
          onChange={(e) => onPhoneChange?.(e.target.value)}
          className={inputClass}
        />
      )}

      {checking ? (
        <div className="h-10 animate-pulse rounded-xl bg-surface" />
      ) : verified ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-teal-soft px-4 py-3">
          <p className="text-sm font-bold text-teal">✓ {normalized} যাচাই করা হয়েছে</p>
          <button
            type="button"
            onClick={() => void changeNumber()}
            className="text-sm font-semibold text-primary-strong hover:underline"
          >
            নম্বর পরিবর্তন
          </button>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted">
            আপনার নম্বরে একটি SMS কোড পাঠানো হবে। যাচাইয়ের পর ১৫ দিন আর কোড লাগবে না।
          </p>
          <Button
            type="button"
            variant="outline"
            disabled={sending || !normalized || (codeSent && resendIn > 0)}
            onClick={() => void sendCode()}
          >
            {sending
              ? "পাঠানো হচ্ছে…"
              : codeSent
                ? resendIn > 0
                  ? `আবার কোড পাঠান (${formatCountdown(resendIn)})`
                  : "আবার কোড পাঠান"
                : "কোড পাঠান"}
          </Button>

          {codeSent && (
            <div className="flex gap-2">
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="৬ সংখ্যার কোড"
                value={code}
                onChange={(e) =>
                  setCode(
                    e.target.value
                      .replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)))
                      .replace(/\D/g, "")
                      .slice(0, 6)
                  )
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void verify();
                  }
                }}
                className={inputClass}
              />
              <Button
                type="button"
                disabled={verifying || code.length !== 6}
                onClick={() => void verify()}
              >
                {verifying ? "যাচাই হচ্ছে…" : "যাচাই করুন"}
              </Button>
            </div>
          )}

          {debugOtp && (
            <p className="text-xs text-[#8A4B00]">
              টেস্ট কোড (SMS পাঠানো হয়নি):{" "}
              <span className="font-mono font-semibold">{debugOtp}</span>
            </p>
          )}
        </>
      )}

      {error && (
        <p role="alert" className="text-sm font-semibold text-[#B42318]">
          {error}
        </p>
      )}
    </div>
  );
}
