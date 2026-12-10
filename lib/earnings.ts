import { apiRequest } from "@/lib/api";

/** Seller earnings, payment methods and withdrawals (API: /earnings). */

export type PayoutMethodKind = "bkash" | "nagad" | "bank";

export const PAYOUT_METHOD_LABEL: Record<PayoutMethodKind, string> = {
  bkash: "বিকাশ",
  nagad: "নগদ",
  bank: "ব্যাংক",
};

export type PayoutMethod = {
  method: PayoutMethodKind;
  account_name: string;
  account_number_masked: string;
  bank_name: string | null;
  branch_name: string | null;
  routing_number: string | null;
  is_default: boolean;
  usable_from: string;
  ready: boolean;
  updated_at: string;
};

export type WithdrawalStatus = "requested" | "processing" | "paid" | "rejected" | "cancelled";

export const WITHDRAWAL_STATUS_LABEL: Record<WithdrawalStatus, string> = {
  requested: "অনুরোধ করা হয়েছে",
  processing: "পাঠানো হচ্ছে",
  paid: "পাঠানো হয়েছে",
  rejected: "বাতিল (JBH)",
  cancelled: "আপনি বাতিল করেছেন",
};

export type Withdrawal = {
  id: string;
  amount: number;
  method: PayoutMethodKind;
  account_name: string;
  account_number_masked: string;
  bank_name: string | null;
  status: WithdrawalStatus;
  reference: string | null;
  reject_reason: string | null;
  requested_at: string;
  paid_at: string | null;
  can_cancel: boolean;
};

export type EarningsSummary = {
  balance: {
    withdrawable: number;
    awaiting_settlement: number;
    paid_out: number;
    pending_withdrawal: number;
  };
  sales: {
    delivered_orders: number;
    total_sold: number;
    /** Sold before Pathao: paid to the seller directly, not withdrawable. */
    direct_total?: number;
    this_month: { delivered_orders: number; total_sold: number };
  };
  open_withdrawal: Withdrawal | null;
  rules: { min_amount: number; payout_hours: number; method_hold_hours: number };
};

export type EarningsEntry = {
  id: string;
  order_id: string | null;
  entry_type: "sale" | "payout" | "adjustment";
  amount: number;
  status: "awaiting_settlement" | "available";
  reference: string | null;
  created_at: string;
  product_name: string | null;
  quantity: number | null;
};

export const fetchEarningsSummary = () => apiRequest<EarningsSummary>("/earnings/summary", { auth: true });

export const fetchEarningsEntries = (offset = 0, limit = 20) =>
  apiRequest<{ entries: EarningsEntry[]; total: number }>(`/earnings/entries?limit=${limit}&offset=${offset}`, {
    auth: true,
  });

export const fetchWithdrawals = (offset = 0, limit = 20) =>
  apiRequest<{ withdrawals: Withdrawal[]; total: number }>(`/earnings/withdrawals?limit=${limit}&offset=${offset}`, {
    auth: true,
  });

export const requestWithdrawal = (amount: number, method: PayoutMethodKind) =>
  apiRequest<{ withdrawal: Withdrawal }>("/earnings/withdrawals", { auth: true, body: { amount, method } });

export const cancelWithdrawal = (id: string) =>
  apiRequest<{ withdrawal: Withdrawal }>(`/earnings/withdrawals/${id}/cancel`, { auth: true, method: "POST" });

export const fetchPayoutMethods = () =>
  apiRequest<{ methods: PayoutMethod[]; code_phone: string | null }>("/earnings/payout-methods", { auth: true });

export const sendPayoutMethodCode = () =>
  apiRequest<{ phone: string; resendAfterSeconds: number; debugOtp?: string }>("/earnings/payout-methods/code", {
    auth: true,
    method: "POST",
  });

export type PayoutMethodForm = {
  method: PayoutMethodKind;
  account_name: string;
  account_number: string;
  bank_name?: string;
  branch_name?: string;
  routing_number?: string;
};

export const savePayoutMethod = (form: PayoutMethodForm, otp: string, makeDefault: boolean) =>
  apiRequest<{ method: PayoutMethod }>("/earnings/payout-methods", {
    auth: true,
    method: "PUT",
    body: { ...form, otp, make_default: makeDefault },
  });

export const deletePayoutMethod = (method: PayoutMethodKind) =>
  apiRequest<{ ok: true }>(`/earnings/payout-methods/${method}`, { auth: true, method: "DELETE" });

export const setDefaultPayoutMethod = (method: PayoutMethodKind) =>
  apiRequest<{ ok: true }>(`/earnings/payout-methods/${method}/default`, { auth: true, method: "POST" });

/** "আজ ৩:১৫ PM"-style time for when a held method becomes usable. */
export function formatDateTimeBn(iso: string): string {
  return new Date(iso).toLocaleString("bn-BD", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}
