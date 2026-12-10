import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "পাসওয়ার্ড ভুলে গেছেন",
  description: "মোবাইল নম্বরে কোড নিয়ে JBH অ্যাকাউন্টের নতুন পাসওয়ার্ড সেট করুন।",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-[calc(100vh-260px)] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-[22px] border border-border bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight">পাসওয়ার্ড ভুলে গেছেন?</h1>
        <div className="mt-5">
          <ForgotPasswordForm />
        </div>
      </div>
    </div>
  );
}
