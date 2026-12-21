/**
 * Meta (Facebook) Pixel for the website. The pixel ID is public (it is visible
 * in the page source). It runs in production only, unless
 * NEXT_PUBLIC_META_PIXEL_ID is set.
 *
 * Never pass names, phone numbers, emails or addresses to these events.
 */
export const META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID ??
  (process.env.NODE_ENV === "production" ? "1718062086616452" : "");

/** Pages whose URL carries personal data (the email in unsubscribe links). */
const EXCLUDED_PATHS = ["/unsubscribe"];

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState?: boolean;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

/**
 * Meta's base snippet, run on demand: calls are queued until fbevents.js
 * arrives, so an event fired before the script loads is not lost.
 */
function getFbq(): Fbq | null {
  if (typeof window === "undefined" || !META_PIXEL_ID) return null;
  if (EXCLUDED_PATHS.includes(window.location.pathname)) return null;
  if (window.fbq) return window.fbq;

  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  // We send PageView ourselves on route changes; Meta's own would double it.
  fbq.disablePushState = true;
  window.fbq = fbq;
  window._fbq ??= fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  // No automatic collection of button clicks and page metadata.
  fbq("set", "autoConfig", false, META_PIXEL_ID);
  fbq("init", META_PIXEL_ID);
  return fbq;
}

export function trackPixel(
  event:
    | "PageView"
    | "ViewContent"
    | "InitiateCheckout"
    | "Purchase"
    | "CompleteRegistration"
    | "Contact",
  params?: Record<string, unknown>,
  /** Lets Meta drop a repeat of the same event (e.g. a replayed order). */
  eventID?: string
) {
  getFbq()?.("track", event, params ?? {}, eventID ? { eventID } : {});
}
