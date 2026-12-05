import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/**
 * Next.js 16 Proxy (formerly "middleware"): refreshes the Supabase session
 * cookie on each request and guards signed-in-only pages.
 * Runs on the Node.js runtime; don't set `runtime` here (Next rejects it).
 */
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/unsubscribe|.*\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
