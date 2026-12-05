import { SupportForm } from "@/components/support/SupportForm";

function first(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // ?subject=&message= prefill (e.g. the "become a seller" request).
  const sp = await searchParams;
  return (
    <SupportForm
      initialSubject={first(sp.subject).slice(0, 200)}
      initialMessage={first(sp.message).slice(0, 2000)}
    />
  );
}
