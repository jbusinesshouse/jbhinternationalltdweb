import { redirect } from "next/navigation";

/** Sales now live under Orders. Detail pages (/sales/[id]) are unchanged. */
export default function SalesPage() {
  redirect("/orders?tab=sales");
}
