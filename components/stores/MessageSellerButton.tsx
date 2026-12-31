"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { findOrCreateChatRoom } from "@/lib/chat";
import { supabase } from "@/lib/supabase/browser";

/** Start (or reopen) a chat with a seller from their store page. */
export function MessageSellerButton({ sellerId }: { sellerId: string }) {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id ?? null));
  }, []);

  // No messaging yourself on your own store.
  if (userId === sellerId) return null;

  const open = async () => {
    setError(null);
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      router.push(`/sign-in?next=${encodeURIComponent(`/store/${sellerId}`)}`);
      return;
    }
    setBusy(true);
    const result = await findOrCreateChatRoom(sellerId);
    if ("roomId" in result) {
      router.push(`/messages/${result.roomId}`);
      return;
    }
    setBusy(false);
    setError(result.error);
  };

  return (
    <div className="mb-2">
      <Button className="w-full" onClick={() => void open()} disabled={busy}>
        {busy ? "অপেক্ষা করুন…" : "মেসেজ পাঠান"}
      </Button>
      {error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-[#B42318]">
          {error}
        </p>
      )}
    </div>
  );
}
