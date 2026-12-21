import type { SVGProps } from "react";

/**
 * Filled icons used by the mobile app's bottom tabs (Material Icons, plus the
 * FontAwesome "user" for Profile), so the website's tabs look the same.
 */
type Props = SVGProps<SVGSVGElement> & { size?: number };

function Filled({ size = 28, viewBox = "0 0 24 24", children, ...props }: Props & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox={viewBox} fill="currentColor" aria-hidden {...props}>
      {children}
    </svg>
  );
}

export const TabHomeIcon = (p: Props) => (
  <Filled {...p}>
    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
  </Filled>
);

export const TabMessageIcon = (p: Props) => (
  <Filled {...p}>
    <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
  </Filled>
);

export const TabOrdersIcon = (p: Props) => (
  <Filled {...p}>
    <path d="M19.5 3.5 18 2l-1.5 1.5L15 2l-1.5 1.5L12 2l-1.5 1.5L9 2 7.5 3.5 6 2v14H3v3c0 1.66 1.34 3 3 3h12c1.66 0 3-1.34 3-3V2l-1.5 1.5zM19 19c0 .55-.45 1-1 1s-1-.45-1-1v-3H8V5h11v14z" />
    <path d="M9 7h6v2H9zm7 0h2v2h-2zm-7 3h6v2H9zm7 0h2v2h-2z" />
  </Filled>
);

export const TabWalletIcon = (p: Props) => (
  <Filled {...p}>
    <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
  </Filled>
);

export const TabUserIcon = (p: Props) => (
  <Filled viewBox="0 0 1280 1792" {...p}>
    <path d="M1280 1399q0 109-62.5 187t-150.5 78h-854q-88 0-150.5-78t-62.5-187q0-85 8.5-160.5t31.5-152 58.5-131 94-89 134.5-34.5q131 128 313 128t313-128q76 0 134.5 34.5t94 89 58.5 131 31.5 152 8.5 160.5zm-256-887q0 159-112.5 271.5t-271.5 112.5-271.5-112.5-112.5-271.5 112.5-271.5 271.5-112.5 271.5 112.5 112.5 271.5z" />
  </Filled>
);

export const BackArrowIcon = (p: Props) => (
  <Filled {...p}>
    <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
  </Filled>
);
