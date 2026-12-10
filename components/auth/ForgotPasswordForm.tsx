"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { OtpCodeInput, useCountdown } from "@/components/auth/OtpCodeInput";
import { Button } from "@/components/ui/Button";
import { errorBoxClass, inputClass, labelClass } from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/PasswordInput";
import {
  normalizeBdPhone,
  otpErrorMessage,
  requestPasswordResetOtp,
  resetPasswordWithOtp,
  verifyPasswordResetOtp,
} from "@/lib/phoneOtp";
import { createClient } from "@/lib/supabase/client";

/** Phone number → SMS code → new password, then signed in. */
export function ForgotPasswordForm() {
  const [step, setStep] = useState<"phone" | "code" | "password">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [resendIn, startResendCountdown] = useCountdown();

  const sendCode = async () => {
    const normalized = normalizeBdPhone(phone);
    if (!normalized) {
      setError("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)।");
      return;
    }
    setError(null);
    try {
      const sent = await requestPasswordResetOtp(normalized);
      setPhone(normalized);
      setCode("");
      setDebugOtp(sent.debugOtp ?? null);
      startResendCountdown(sent.resendAfterSeconds ?? 120);
      setStep("code");
    } catch (err) {
      setError(otpErrorMessage(err, "কোড পাঠানো যায়নি। আবার চেষ্টা করুন।"));
    }
  };

  const submitPhone = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    await sendCode();
    setBusy(false);
  };

  const resend = async () => {
    setResending(true);
    await sendCode();
    setResending(false);
  };

  const verify = async () => {
    setBusy(true);
    setError(null);
    try {
      await verifyPasswordResetOtp(phone, code);
      setStep("password");
    } catch (err) {
      setError(otpErrorMessage(err, "যাচাই করা যায়নি।"));
    } finally {
      setBusy(false);
    }
  };

  const submitPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return setError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
    if (password !== confirm) return setError("দুটি পাসওয়ার্ড মিলছে না।");
    setBusy(true);
    setError(null);
    let email: string;
    try {
      ({ email } = await resetPasswordWithOtp(phone, code, password));
    } catch (err) {
      setError(otpErrorMessage(err, "পাসওয়ার্ড পরিবর্তন করা যায়নি।"));
      // The code ran out while typing: start again from the number.
      const errorCode = (err as { code?: string } | null)?.code;
      if (errorCode === "OTP_EXPIRED" || errorCode === "OTP_NOT_FOUND" || errorCode === "OTP_USED") {
        setStep("phone");
      }
      setBusy(false);
      return;
    }
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      window.location.href = "/sign-in";
      return;
    }
    // Sign out anyone else who was using the old password.
    await supabase.auth.signOut({ scope: "others" }).catch(() => undefined);
    window.location.href = "/";
  };

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <div role="alert" className={errorBoxClass}>
          {error}
        </div>
      )}

      {step === "phone" && (
        <form onSubmit={submitPhone} className="flex flex-col gap-4">
          <p className="text-sm text-muted">
            যে মোবাইল নম্বর দিয়ে অ্যাকাউন্ট খুলেছিলেন সেটি দিন। আমরা SMS-এ একটি কোড পাঠাব।
          </p>
          <div>
            <label htmlFor="fp-phone" className={labelClass}>মোবাইল নম্বর</label>
            <input
              id="fp-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
              placeholder="01XXXXXXXXX"
            />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? "পাঠানো হচ্ছে…" : "কোড পাঠান"}
          </Button>
        </form>
      )}

      {step === "code" && (
        <>
          <OtpCodeInput
            phone={phone}
            code={code}
            onCodeChange={setCode}
            onVerify={verify}
            onResend={resend}
            resendIn={resendIn}
            verifying={busy}
            resending={resending}
            debugOtp={debugOtp}
          />
          <button
            type="button"
            onClick={() => {
              setStep("phone");
              setError(null);
            }}
            className="text-sm font-semibold text-muted hover:underline"
          >
            নম্বর পরিবর্তন করুন
          </button>
        </>
      )}

      {step === "password" && (
        <form onSubmit={submitPassword} className="flex flex-col gap-4">
          <div>
            <label htmlFor="fp-pass" className={labelClass}>নতুন পাসওয়ার্ড</label>
            <PasswordInput
              id="fp-pass"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="কমপক্ষে ৬ অক্ষর"
            />
          </div>
          <div>
            <label htmlFor="fp-pass2" className={labelClass}>নতুন পাসওয়ার্ড আবার</label>
            <PasswordInput
              id="fp-pass2"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? "সংরক্ষণ হচ্ছে…" : "পাসওয়ার্ড সেট করুন"}
          </Button>
        </form>
      )}

      <p className="text-center text-sm text-muted">
        <Link href="/sign-in" className="font-bold text-primary-strong hover:underline">
          সাইন ইন পেজে ফিরে যান
        </Link>
      </p>
    </div>
  );
}
