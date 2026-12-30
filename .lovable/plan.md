## Overview

Rebuild the customer store at `/store` into a modern, mobile-first Arabic RTL pharmacy shop, restructure the admin panel into clearly separated areas, and add a typed (not yet connected) integration layer for Teryaq Flow. Sign-in, customer approval, existing accounts, orders and records stay as they are. Nothing is published to altiryaq-pharma.com until you approve it.

## What I found in the project today

- Store page requires sign-in; only approved customers (and admins) can read prices. Prices are protected in the database, not just hidden on screen.
- Orders are saved to the database, re-priced and stock-checked on the server, then handed off to WhatsApp.
- Database currently holds 1 category ("لاروش بوسي") with 4 products, 2 uncategorised products, 6 orders, 8 customer profiles (6 approved, 2 pending).
- Admin panel: one page with four tabs (products, categories, users, orders), pagination and Excel export.
- No product details page, no category cards, no banners, no unit field, no publish/unpublish state, no "coming soon" state for categories.

## 1. Storefront redesign (`/store`)

```text
Header:   logo | search | account menu | cart (count)
Banner:   promotional slides (designed panels in brand green, no stock photos)
Categories:
  available   -> الكوزمتك | مستلزمات الأطفال | الفيتامينات والمكملات
  coming soon -> shown dimmed with gold "قريبًا" badge, not clickable for purchase
Products: featured row, then grid with category filter + search + offers
Product page: /store/product/:id  (image, name, description, unit, price, availability, quantity, add to cart)
Cart:     existing slide-over, restyled; order flow unchanged
Mobile:   bottom bar (المتجر / الأقسام / السلة / حسابي)
```

- Keeps the saved look: Cairo font, green/white/gray, gold only for "قريبًا" badges, full RTL.
- Customers awaiting approval keep seeing products without prices and the "حسابك قيد المراجعة" state.
- Proposed coming-soon categories (editable later in admin): الأدوية، العناية الشخصية، المستلزمات الطبية، العناية بالشعر.
- The landing page at `/` stays; only its links into the store are aligned.

## 2. Database changes (additive only, nothing deleted)

- `categories`: add `status` (available / coming_soon), `description`, `icon`, `is_demo`.
- `products`: add `unit`, `is_published`, `is_demo`, `flow_product_id` (empty until Flow is connected).
- Insert the three available categories and the coming-soon ones.
- Mark the existing category and all 6 existing products as demo. They stay visible in the store so it is not empty, and are labelled "تجريبي" in admin only.
- Rules enforced on the server, not just on screen:
  - customers only see published products;
  - an order is rejected if any item is unpublished or belongs to a coming-soon category.
- Existing orders, profiles, roles and access rules are untouched.

## 3. Admin redesign (`/admin`)

Sidebar layout, split into two labelled groups:

| Group | Section | State |
|---|---|---|
| يعمل الآن | الطلبات (status changes, details, Excel export) | Operational |
| يعمل الآن | موافقات العملاء (pending / approved / rejected, map link, export) | Operational |
| يعمل الآن | النشر في المتجر (publish / unpublish, customer-facing name, description, image, category, unit, availability, order) | Operational, manual |
| يعمل الآن | الأقسام (available / coming soon, order) | Operational |
| Teryaq Flow | حالة الربط | Shows "غير متصل" — no fake data |
| Teryaq Flow | كتالوج Flow والأسعار المعتمدة | Disabled placeholder explaining it awaits Flow |

Until Flow is connected, price stays editable manually in Lovable and is labelled as a temporary manual price. Demo items carry a "تجريبي" badge.

## 4. Flow integration layer (prepared, not connected)

- New folder `src/lib/flow/` with:
  - types for a published product (Flow id, customer-facing name, description, image, category, approved price, unit, availability) and category;
  - a client interface for `/api/store/v1` with a single "not configured" implementation that reports the connection as unavailable — it makes no network calls and returns no made-up data;
  - a mapper from the Flow product shape to the store's product row.
- The store never talks to SQL Connector or Almohaseb3; only Flow would be called, and only from the backend once you provide the real endpoint list and credentials.
- Exact endpoint paths under `/api/store/v1` are left unset because I have no Flow specification. Send it when available and I will fill them in.

## 5. Checks

- Small automated tests for: coming-soon categories cannot be bought from; unapproved customers get no price and cannot order.
- Walk through the store as an approved customer and as a pending one in the preview, on a phone-size screen, and open each admin section.

## Operational vs awaiting Flow (after this work)

| Feature | Status |
|---|---|
| Registration, approval, sign-in, password reset, 24h session | Operational (unchanged) |
| Browsing, search, categories, product page, cart | Operational |
| Orders saved + WhatsApp handoff, admin order management | Operational |
| Manual product publishing and pricing in admin | Operational (temporary source) |
| Catalog selection and approved prices from Teryaq Flow | Awaiting Flow API |
| Stock/availability sync from Flow | Awaiting Flow API |
| Sending store orders to Flow | Awaiting Flow API |

## Out of scope

- No changes to Teryaq Flow or SQL Connector.
- No deletion of existing products, categories, customers or orders.
- No publishing to the live domain without your explicit approval.

## Technical details

- New files: `src/pages/ProductDetails.tsx`, `src/components/store/*` (header, banner, category cards, product card, mobile bar), `src/components/admin/*` (sidebar layout and one file per section, split out of the 670-line `Admin.tsx`), `src/lib/flow/{types,client,mapper}.ts`, `src/lib/store/rules.ts` plus tests.
- Route added: `/store/product/:id`.
- One migration: new columns with defaults, seed categories, demo flags, updated `products` read policy (published only for customers, all for admins), updated `get_public_products()` and `validate_store_order()` to add the published / coming-soon checks.
- Design tokens extended in `src/index.css` and `tailwind.config.ts`; no hard-coded colours in components.
