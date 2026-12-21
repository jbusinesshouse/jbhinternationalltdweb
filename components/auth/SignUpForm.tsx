"use client";

import Link from "next/link";
import Image from "next/image";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { errorBoxClass, inputClass, labelClass } from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { DISTRICTS, getUpazilasForDistrict } from "@/lib/bdLocations";
import { LINKS } from "@/lib/constants";
import { apiRequest } from "@/lib/api";
import { ACCOUNT_TYPE_OPTIONS, requiresStoreDetails, type AccountType } from "@/lib/accountType";
import { uploadAvatarFile } from "@/lib/productMedia";
import { createClient } from "@/lib/supabase/client";
import {
  completeSignup,
  normalizeBdPhone,
  otpErrorMessage,
  requestSignupOtp,
} from "@/lib/phoneOtp";
import { trackPixel } from "@/lib/metaPixel";
import { OtpCodeInput, useCountdown } from "@/components/auth/OtpCodeInput";

export function SignUpForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // "form" → (SMS code sent) → "code" → account created → redirect.
  const [step, setStep] = useState<"form" | "code">("form");
  const [otp, setOtp] = useState("");
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [resendIn, startResendCountdown] = useCountdown();
  /** Exactly what the code was sent for; the account is created from this. */
  const [pending, setPending] = useState<{
    email: string;
    phone: string;
    fullName: string;
    storeName: string | null;
    address: string | null;
    referralCreatorId: string | null;
  } | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [storeName, setStoreName] = useState("");
  const [storeType, setStoreType] = useState<AccountType>("general");
  // Sellers must give store name and full address; general users may skip them.
  const isSeller = requiresStoreDetails(storeType);
  const req = isSeller ? " *" : " (ঐচ্ছিক)";
  const [address, setAddress] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const availableUpazilas = useMemo(
    () => getUpazilasForDistrict(district),
    [district]
  );

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(null);
      return;
    }
    const url = URL.createObjectURL(avatarFile);
    setAvatarPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  const handleAvatarChange = (file: File | null) => {
    if (!file || !file.type.startsWith("image/")) return;
    setAvatarFile(file);
  };

  const handleDistrictChange = (value: string) => {
    setDistrict(value);
    setUpazila("");
  };

  /** Step 1: check the form, then text a code to the phone. */
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!acceptedTerms) {
      setError("চালিয়ে যেতে শর্তাবলী ও প্রাইভেসি পলিসিতে টিক দিন।");
      return;
    }

    const trimmedFullName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();
    const trimmedStoreName = storeName.trim();
    const trimmedAddress = address.trim();

    if (
      !trimmedFullName ||
      !trimmedEmail ||
      !trimmedPhone ||
      !password ||
      (isSeller && (!trimmedStoreName || !trimmedAddress || !district || !upazila))
    ) {
      setError("* চিহ্নিত সব ঘর পূরণ করুন।");
      return;
    }

    const normalizedPhone = normalizeBdPhone(trimmedPhone);
    if (!normalizedPhone) {
      setError("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)।");
      return;
    }

    if (password.length < 6) {
      setError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }

    if (password !== confirmPassword) {
      setError("দুটি পাসওয়ার্ড মিলছে না।");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let referralCreatorId: string | null = null;
      const trimmedReferralCode = referralCode.trim();
      if (trimmedReferralCode) {
        const referral = await apiRequest<{ valid: boolean; creatorId: string | null }>(
          `/referral/validate/${encodeURIComponent(trimmedReferralCode)}`,
          { auth: false }
        );
        if (!referral.valid || !referral.creatorId) {
          setError("রেফারেল কোডটি সঠিক নয়।");
          setLoading(false);
          return;
        }

        referralCreatorId = referral.creatorId;
      }

      const details = {
        email: trimmedEmail,
        phone: normalizedPhone,
        fullName: trimmedFullName,
        storeName: isSeller ? trimmedStoreName : null,
        address: trimmedAddress || null,
        referralCreatorId,
      };
      // Came back only to fix other fields: the code already sent still works.
      if (pending && pending.phone === normalizedPhone && pending.email === trimmedEmail) {
        setPending(details);
        setStep("code");
        return;
      }

      const sent = await requestSignupOtp(trimmedEmail, normalizedPhone);
      setPending(details);
      setOtp("");
      setDebugOtp(sent.debugOtp ?? null);
      startResendCountdown(sent.resendAfterSeconds ?? 120);
      setStep("code");
    } catch (err: unknown) {
      setError(otpErrorMessage(err, "কোড পাঠানো যায়নি। আবার চেষ্টা করুন।"));
    } finally {
      setLoading(false);
    }
  };

  const resendCode = async () => {
    if (!pending) return;
    setResending(true);
    setError(null);
    try {
      const sent = await requestSignupOtp(pending.email, pending.phone);
      setOtp("");
      setDebugOtp(sent.debugOtp ?? null);
      startResendCountdown(sent.resendAfterSeconds ?? 120);
    } catch (err: unknown) {
      setError(otpErrorMessage(err, "কোড পাঠানো যায়নি। আবার চেষ্টা করুন।"));
    } finally {
      setResending(false);
    }
  };

  /** Step 2: the API checks the code and only then creates the account. */
  const verifyAndCreate = async () => {
    if (!pending) return;
    setLoading(true);
    setError(null);

    try {
      // The API sets status (new accounts of every type start active).
      await completeSignup({
        email: pending.email,
        password,
        otp,
        full_name: pending.fullName,
        phone: pending.phone,
        store_name: pending.storeName,
        store_type: storeType,
        address: pending.address,
        district: district || null,
        upazila: upazila || null,
        referral_creator_id: pending.referralCreatorId,
      });
    } catch (err: unknown) {
      const code = (err as { code?: string } | null)?.code;
      setError(otpErrorMessage(err, "অ্যাকাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।"));
      // Fixing these needs the form, not a new code.
      if (code === "EMAIL_IN_USE" || code === "PHONE_IN_USE" || code === "WEAK_PASSWORD") {
        setStep("form");
      }
      setLoading(false);
      return;
    }

    trackPixel("CompleteRegistration");

    // The account exists from here on; anything below failing must not look like a signup failure.
    const supabase = createClient();
    const { data: signIn, error: signInError } = await supabase.auth.signInWithPassword({
      email: pending.email,
      password,
    });
    const accessToken = signIn.session?.access_token ?? null;
    if (signInError || !accessToken) {
      window.location.href = "/sign-in";
      return;
    }

    if (avatarFile) {
      try {
        const avatarUrl = await uploadAvatarFile(avatarFile, accessToken);
        await apiRequest("/profiles/me", {
          method: "PATCH",
          auth: true,
          accessToken,
          body: { avatar_url: avatarUrl },
        });
      } catch {
        // Continue without avatar, matching mobile behavior
      }
    }

    window.location.href = "/products";
  };

  if (step === "code" && pending) {
    return (
      <div className="flex flex-col gap-4">
        {error && (
          <div role="alert" className={errorBoxClass}>
            {error}
          </div>
        )}
        <h2 className="text-lg font-extrabold">মোবাইল নম্বর যাচাই</h2>
        <OtpCodeInput
          phone={pending.phone}
          code={otp}
          onCodeChange={setOtp}
          onVerify={() => void verifyAndCreate()}
          onResend={() => void resendCode()}
          resendIn={resendIn}
          verifying={loading}
          resending={resending}
          verifyLabel="যাচাই করে অ্যাকাউন্ট খুলুন"
          debugOtp={debugOtp}
        />
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            setError(null);
            setStep("form");
          }}
          className="text-center text-sm font-semibold text-primary-strong hover:underline disabled:opacity-60"
        >
          ← তথ্য বা নম্বর পরিবর্তন করুন
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && (
        <div role="alert" className={errorBoxClass}>
          {error}
        </div>
      )}

      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="relative grid h-24 w-24 place-items-center overflow-hidden rounded-full border-2 border-dashed border-[#D1D5DB] bg-surface px-2 text-center text-xs font-semibold text-muted hover:border-primary"
        >
          {avatarPreview ? (
            <Image src={avatarPreview} alt="প্রোফাইল ছবির প্রিভিউ" fill className="object-cover" unoptimized />
          ) : (
            "ছবি দিন"
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleAvatarChange(e.target.files?.[0] ?? null)}
        />
        <p className="mt-2 text-xs text-muted">ঐচ্ছিক</p>
      </div>

      <div>
        <label htmlFor="su-name" className={labelClass}>পুরো নাম *</label>
        <input id="su-name" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputClass} autoComplete="name" required />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="su-email" className={labelClass}>ইমেইল *</label>
          <input id="su-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} autoCapitalize="none" autoComplete="email" required />
        </div>
        <div>
          <label htmlFor="su-phone" className={labelClass}>মোবাইল নম্বর *</label>
          <input id="su-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} placeholder="01XXXXXXXXX" autoComplete="tel" required />
        </div>
      </div>

      <div>
        <label className={labelClass}>অ্যাকাউন্টের ধরন *</label>
        <div className="grid gap-3 sm:grid-cols-3">
          {ACCOUNT_TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={storeType === opt.value}
              onClick={() => setStoreType(opt.value)}
              className={`flex flex-col gap-0.5 rounded-xl border-2 px-4 py-3 text-left transition-colors ${
                storeType === opt.value ? "border-primary bg-primary-soft" : "border-border bg-white hover:border-primary/60"
              }`}
            >
              <span className="text-[15px] font-bold">{opt.title}</span>
              <span className="text-xs text-muted">{opt.desc}</span>
            </button>
          ))}
        </div>
        {!isSeller && (
          <p className="mt-2 text-xs text-muted">
            পরে বিক্রেতা হতে চাইলে সাপোর্টে আবেদন করতে পারবেন।
          </p>
        )}
      </div>

      {isSeller && (
        <div>
          <label htmlFor="su-store" className={labelClass}>দোকান / গুদামের নাম *</label>
          <input id="su-store" type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} className={inputClass} required />
        </div>
      )}

      <div>
        <label htmlFor="su-address" className={labelClass}>ঠিকানা{req}</label>
        <input id="su-address" type="text" value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} autoComplete="street-address" required={isSeller} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="su-district" className={labelClass}>জেলা{req}</label>
          <select id="su-district" value={district} onChange={(e) => handleDistrictChange(e.target.value)} className={inputClass} required={isSeller}>
            <option value="">জেলা বাছাই করুন</option>
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="su-upazila" className={labelClass}>উপজেলা{req}</label>
          <select id="su-upazila" value={upazila} onChange={(e) => setUpazila(e.target.value)} className={inputClass} disabled={!district} required={isSeller}>
            <option value="">উপজেলা বাছাই করুন</option>
            {availableUpazilas.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="su-pass" className={labelClass}>পাসওয়ার্ড *</label>
          <PasswordInput id="su-pass" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required minLength={6} />
        </div>
        <div>
          <label htmlFor="su-pass2" className={labelClass}>পাসওয়ার্ড আবার *</label>
          <PasswordInput id="su-pass2" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" required minLength={6} />
        </div>
      </div>

      <div>
        <label htmlFor="su-ref" className={labelClass}>রেফারেল কোড (ঐচ্ছিক)</label>
        <input id="su-ref" type="text" value={referralCode} onChange={(e) => setReferralCode(e.target.value)} className={inputClass} autoCapitalize="none" />
      </div>

      <label className="flex items-start gap-3 text-sm leading-relaxed text-muted">
        <input
          type="checkbox"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-1 h-4 w-4 accent-[#F5832B]"
        />
        <span>
          আমি{" "}
          <Link href={LINKS.termsAndConditions} className="font-semibold text-primary-strong hover:underline">শর্তাবলী</Link>{" "}
          ও{" "}
          <Link href={LINKS.privacyPolicy} className="font-semibold text-primary-strong hover:underline">প্রাইভেসি পলিসি</Link>{" "}
          মেনে নিচ্ছি।
        </span>
      </label>

      <p className="text-xs text-muted">
        মোবাইল নম্বর যাচাই করতে একটি SMS কোড পাঠানো হবে।
      </p>

      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading ? "কোড পাঠানো হচ্ছে..." : "অ্যাকাউন্ট খুলুন"}
      </Button>

      <p className="text-center text-sm text-muted">
        আগেই অ্যাকাউন্ট আছে?{" "}
        <Link href="/sign-in" className="font-bold text-primary-strong hover:underline">সাইন ইন</Link>
      </p>
    </form>
  );
}
