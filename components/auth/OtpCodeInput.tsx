"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/form";
import { formatCountdown, onlyAsciiDigits } from "@/lib/phoneOtp";

/** Seconds-left countdown. Start it from an event handler (e.g. after a code is sent). */
export function useCountdown(): [number, (seconds: number) => void] {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return [left, setLeft];
}

/**
 * "Enter the 6-digit code we texted to …" box with verify + resend.
 * The parent owns the code, the requests and the resend countdown.
 */
export function OtpCodeInput({
  phone,
  code,
  onCodeChange,
  onVerify,
  onResend,
  resendIn,
  verifying,
  resending,
  verifyLabel = "যাচাই করুন",
  debugOtp,
}: {
  phone: string;
  code: string;
  onCodeChange: (code: string) => void;
  onVerify: () => void;
  onResend: () => void;
  resendIn: number;
  verifying: boolean;
  resending: boolean;
  verifyLabel?: string;
  debugOtp?: string | null;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">
        <span className="font-semibold text-foreground">{phone}</span> নম্বরে একটি ৬ সংখ্যার
        কোড পাঠানো হয়েছে। কোডটি নিচে লিখুন।
      </p>
      <input
        id="otp-code"
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="SMS কোড"
        maxLength={6}
        placeholder="৬ সংখ্যার কোড"
        value={code}
        autoFocus
        onChange={(e) => onCodeChange(onlyAsciiDigits(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (code.length === 6 && !verifying) onVerify();
          }
        }}
        className={`${inputClass} text-center font-mono text-xl tracking-[0.4em]`}
      />
      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={verifying || code.length !== 6}
        onClick={onVerify}
      >
        {verifying ? "যাচাই হচ্ছে…" : verifyLabel}
      </Button>
      <p className="text-center text-sm text-muted">
        কোড পাননি?{" "}
        {resendIn > 0 ? (
          <span>{formatCountdown(resendIn)} পরে আবার চাইতে পারবেন</span>
        ) : (
          <button
            type="button"
            disabled={resending}
            onClick={onResend}
            className="font-semibold text-primary-strong hover:underline disabled:opacity-60"
          >
            {resending ? "পাঠানো হচ্ছে…" : "আবার কোড পাঠান"}
          </button>
        )}
      </p>
      {debugOtp && (
        <p className="text-center text-xs text-[#8A4B00]">
          টেস্ট কোড (SMS পাঠানো হয়নি):{" "}
          <span className="font-mono font-semibold">{debugOtp}</span>
        </p>
      )}
    </div>
  );
}
