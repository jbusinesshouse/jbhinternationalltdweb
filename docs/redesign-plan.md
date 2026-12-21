# Website redesign: match the mobile app

Branch: `redesign-app-look`. Nothing reaches the live site until this branch is merged to `main`.

## Goal

- **Phone widths (< 1024px):** the website looks like the Android app, screen by screen.
- **Desktop (≥ 1024px):** same colours, cards, chips and components as the app, laid out for a wide screen.
- **Behaviour does not change.** Every page keeps its data, forms, URLs, redirects, SEO metadata, JSON-LD, guest checkout, Pathao delivery, Meta Pixel events and sign-in rules.

## Rules that keep the site working

1. **Change markup and classes only.** Leave `lib/`, `app/api/`, `proxy.ts`, server data fetching and form handlers alone. If a page needs new data (for example the Manufacturers tab), add a new read-only helper. Don't change existing ones.
2. **Keep every URL.** `/products?category=…&subcategory=…&storeType=…`, `/search?q=…`, `/store/[id]`, `/products/[id]` and all dashboard routes stay as they are, because they're linked from emails, the app, Google and ads.
3. **Use the app's words.** Each screen uses the same text as the matching app screen: mostly English, Bangla where the app is Bangla (earnings, payment methods, pickup address, forgot password, order tabs). The user asked for this on 2026-12-21. User content such as product names stays as entered.
4. **Check after every phase:**
   - `npx tsc --noEmit` stays clean.
   - `npx eslint .` reports no more than the baseline of 62 problems (40 errors, 22 warnings, all from before this work).
   - `npm run build` passes.
   - In a browser, check pages at 390px (phone) and 1440px (desktop): click through the flows the phase touched. Place no real orders.
5. **Commit once per phase** on the branch, so any phase can be reverted on its own.

## The app's look (source: `j-business-house`)

| Token | App value | Used for |
|---|---|---|
| Screen background | `#F3F4F6` | page background |
| Card | white, radius 12–14, border `#ECEFF3` / `#EEF0F3`, shadow `0 3px 8px rgba(15,23,42,.06)` | every panel |
| Primary | `#f5832b` | buttons, active chips, badges, section bars |
| Primary soft | `#FFF7ED` | icon circles |
| Text | `#111827`, secondary `#374151` / `#6B7280`, faint `#9CA3AF` | |
| Chip | `#F3F4F6` fill, `#E5E7EB` border, radius 20; active = primary fill + white text | store-type and subcategory chips |
| Section title | 3×16 orange bar + 17px bold title | "All Products" and similar |
| Home header | black `#000`: Products / Manufacturers tabs with an orange 3px underline, bell with an orange badge, white search box (radius 12) with an orange search button inside | home only |
| Inner screen header | white, 20px semibold title | Messages, Orders and other screens |
| Bottom tabs | white bar, top border `rgb(216,216,216)`; Home · Messages · Orders · (Earnings for sellers) · Profile; active `rgb(0,122,255)` (React Navigation default), inactive grey | phone only |

Where the website needs contrast the app doesn't provide, use `--primary-strong` (`#c2560c`) for orange text on white, as now.

## Desktop decisions

- **Header:** one black bar, the desktop version of the app's top bar. Logo, Products / Manufacturers tabs, a wide search box, then Messages, Orders, Earnings (sellers), the notification bell and the account menu. No bottom tabs.
- **Width:** content centred, at most 1320px wide, on the grey background.
- **Product grid:** the app's 2/3/4 column switcher sets 2/3/4 columns on phones and 4/5/6 on desktop.
- **Home:** categories, quick actions and featured stores sit above the feed as in the app. Featured stores show one row on desktop.
- **Footer:** shown on desktop on pages that aren't product feeds. On phones, as in the app, there's no footer. The legal and help links move into the Profile screen, as in the app.
- **Detail pages** (product, order, checkout): the app's single column becomes two columns on desktop, for example images beside details and the form beside the summary.

## Phases

| # | Scope | App reference | Website files |
|---|---|---|---|
| 0 | Plan, branch, lint baseline | | this file |
| 1 | **Tokens and page frame:** colours, card and chip classes, the black home header, white inner header, app-style bottom tabs, desktop header, footer rules | `(tabs)/_layout`, `home/TopBar`, `messages` header | `globals.css`, `layout.tsx`, `layout/*` |
| 2 | **Home = the app's home:** categories card (letter tiles, expand, subcategories), quick actions, featured stores (two-row scroll), "All Products" with the column switcher and store-type chips, endless feed with promoted products first; Manufacturers tab (seller strip and seller feed) | `(tabs)/index`, `home/*`, `SingleProduct` | `app/page.tsx`, `components/home/*`, `products/*` |
| 3 | **Product card, /products, /search, /store/[id]** reuse the phase 2 catalogue pieces | `SingleProduct`, `search/[query]`, `publicProfile/[id]` | `products/*`, `search/*`, `store/*` |
| 4 | **Product page** | `product/[id]` | `app/products/[id]`, `ProductOrderActions`, `ProductImageGallery` |
| 5 | **Checkout** (signed-in and guest) | `checkout/index` | `CheckoutForm`, `PhoneVerification`, `delivery/*` |
| 6 | **Orders, sales, messages, notifications, guest orders** | `ordersTab`, `orders/*`, `sales/*`, `messages`, `notifications` | `(dashboard)/orders`, `sales`, `messages`, `notifications`, `my-orders` |
| 7 | **Profile and account:** profile hub, account, earnings, payment methods, pickup address, product upload/edit, promo forms, support, review | `(tabs)/profile`, `account`, `earnings`, … | `(dashboard)/*`, `components/account`, `profile`, … |
| 8 | **Sign in, sign up, forgot password** | `(auth)/*` | `sign-in`, `sign-up`, `forgot-password`, `components/auth` |
| 9 | **Static pages:** about, download, privacy, terms, unsubscribe, 404, plus a final sweep for leftover old styles | | remaining pages |

After each phase: run the checks, commit, and give a short note on what changed and what to look at.

## Decisions log

- Product page on phones: no bottom tabs (the app opens it above the tabs); a fixed Text Seller / Order Now bar instead. Order Now checks the selection on tap and shows the app's message, as the app does with an alert.
- Text matches the app screen by screen (rule 3, user request 2026-12-21). The app's banners and elements are kept too: the wholesale market banner, Promoted badges and the quick actions.
- The active bottom tab is blue `rgb(0,122,255)` because that's what the app shows, and the user asked to keep it (React Navigation's default, since the app sets no theme). To switch to brand orange, change `--tab-active` in `globals.css`.
- Filters stay in the URL, unlike the app's in-memory state, so filtered pages can be shared and indexed.
- The website's old home hero, trust strip and seller band aren't in the app and are removed from the home page. The "become a seller" and app download links move to Profile and the desktop footer.

## Progress

| Phase | Status | Commit |
|---|---|---|
| 0 Plan, branch, baseline | done | `13f75a0` |
| 1 Page frame | done | `13f75a0` |
| 2 Home and /products catalogue | done | `b289f7d` |
| 2b App language on frame and home | done | `f3f669d` |
| 3 Search, store page (product card already done in 2) | done | phase 3 commit |
| 4 Product page | done | phase 4 commit |
| 5 Checkout | next | |
| 6–9 | to do | |

Notes from phases 1–2:
- To preview locally with real data, run `NEXT_PUBLIC_API_URL=https://api.jbhinternationallimited.com/api/v1 npx next dev -p 3005`. Read-only browsing only: place no orders and send no messages. The local `.env.local` points at `localhost:4000`, which isn't running.
- The header and rails weren't sticky before because `html, body { overflow-x: hidden }` breaks sticky positioning. It's now `overflow-x: clip`.
- Some sellers enter huge MOQ values (for example 1,84,24,88,662); that's data, not a display bug.
