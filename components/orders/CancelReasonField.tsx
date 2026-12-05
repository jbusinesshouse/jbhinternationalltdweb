"use client";

import { useState } from "react";

const OTHER = "অন্য কারণ";

const REASONS: Record<"buyer" | "seller", string[]> = {
  buyer: ["ভুল করে অর্ডার করেছি", "আর প্রয়োজন নেই", "ডেলিভারি দেরি হচ্ছে", OTHER],
  seller: ["স্টক নেই", "ক্রেতার সাথে যোগাযোগ করা যাচ্ছে না", "ক্রেতা পার্সেল নেননি", OTHER],
};

/** Combine a preset reason and free text into the string sent to the API. */
export function buildCancelReason(selected: string | null, note: string): string | undefined {
  const extra = note.trim();
  if (selected && selected !== OTHER) return extra ? `${selected} — ${extra}` : selected;
  return extra || undefined;
}

/** Optional cancel reason (preset chips + text). Controlled by the parent. */
export function CancelReasonField({
  role,
  selected,
  note,
  onSelect,
  onNote,
  disabled,
}: {
  role: "buyer" | "seller";
  selected: string | null;
  note: string;
  onSelect: (value: string | null) => void;
  onNote: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="mt-4 text-left">
      <p className="mb-2 text-sm font-semibold text-foreground">কারণ (ঐচ্ছিক)</p>
      <div className="flex flex-wrap gap-2">
        {REASONS[role].map((r) => {
          const active = selected === r;
          return (
            <button
              key={r}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(active ? null : r)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? "border-[#B42318] bg-[#FEECEC] text-[#B42318]"
                  : "border-border text-foreground hover:bg-surface"
              }`}
            >
              {r}
            </button>
          );
        })}
      </div>
      <textarea
        value={note}
        onChange={(e) => onNote(e.target.value)}
        maxLength={200}
        rows={2}
        disabled={disabled}
        placeholder="বিস্তারিত লিখুন (ঐচ্ছিক)"
        className="mt-3 w-full rounded-xl border-[1.5px] border-[#D1D5DB] bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none"
      />
    </div>
  );
}

/** Local state helper for the field. */
export function useCancelReason() {
  const [selected, setSelected] = useState<string | null>(null);
  const [note, setNote] = useState("");
  return {
    selected,
    note,
    setSelected,
    setNote,
    reason: () => buildCancelReason(selected, note),
    reset: () => {
      setSelected(null);
      setNote("");
    },
  };
}

export const CANCELLED_BY_LABEL: Record<string, string> = {
  buyer: "ক্রেতা",
  seller: "সেলার",
  admin: "JBH",
};
