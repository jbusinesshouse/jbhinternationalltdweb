"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { apiRequest } from "@/lib/api";
import { LINKS } from "@/lib/constants";

type Config = { video: boolean; web: boolean };

let configRequest: Promise<Config> | null = null;

function loadConfig(): Promise<Config> {
  configRequest ??= apiRequest<Config>("/calls/config", { auth: false }).catch(() => {
    configRequest = null;
    return { video: false, web: false };
  });
  return configRequest;
}

/**
 * Call buttons for signed-in users. Calls work only in the Android app, so
 * pressing one explains that and links to Google Play.
 */
export function CallButtons({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [config, setConfig] = useState<Config | null>(null);
  const [open, setOpen] = useState(false);
  const [isIphone, setIsIphone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void loadConfig().then((value) => {
      if (cancelled) return;
      setIsIphone(/iPhone|iPad|iPod/.test(navigator.userAgent));
      setConfig(value);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!config?.web) return null;

  const buttonClass = `rounded-xl border-[1.5px] border-primary bg-white text-sm font-bold text-primary-strong transition-colors hover:bg-surface ${
    compact ? "px-3 py-1.5" : "flex-1 px-4 py-2.5"
  }`;

  return (
    <>
      <div className={compact ? "flex gap-2" : "mt-3 flex gap-2"}>
        <button type="button" className={buttonClass} onClick={() => setOpen(true)}>
          📞 অডিও কল
        </button>
        {config.video && (
          <button type="button" className={buttonClass} onClick={() => setOpen(true)}>
            🎥 ভিডিও কল
          </button>
        )}
      </div>
      <ConfirmDialog
        open={open}
        title="কল করা যায় শুধু JBH অ্যাপে"
        description={
          isIphone
            ? "অডিও ও ভিডিও কল আপাতত শুধু অ্যান্ড্রয়েড ফোনের JBH অ্যাপে করা যায়। এখান থেকে চ্যাটে মেসেজ পাঠাতে পারেন।"
            : "অডিও ও ভিডিও কল করতে Google Play থেকে JBH অ্যাপটি ডাউনলোড করুন এবং আপনার অ্যাকাউন্টে সাইন ইন করুন।"
        }
        confirmLabel={isIphone ? "চ্যাট করুন" : "Google Play থেকে ডাউনলোড করুন"}
        cancelLabel="এখন না"
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          if (!isIphone) window.open(LINKS.playStore, "_blank", "noopener,noreferrer");
          else if (!window.location.pathname.startsWith("/messages/")) router.push("/messages");
        }}
      />
    </>
  );
}
