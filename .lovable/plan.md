## Overview

Redesign the customer storefront and the admin dashboard of altiryaq-pharma.com, with Teryaq Flow as the only catalog authority. Lovable keeps customer accounts, approvals and the current order workflow; it does not gain a second product, price or inventory system. Nothing is implemented, migrated, deleted or published until you approve this plan, and nothing goes to the live domain without a separate explicit approval.

## What I verified in the current project

- Database: 1 category ("لاروش بوسي"), 6 products (4 in that category, 2 uncategorised), 6 orders, 8 customer profiles (6 approved, 2 pending).
- Phase 1 security is live in the database: only approved customers and admins can read `products` or insert orders; the `validate_store_order` trigger re-prices and stock-checks every order on the server; the `protect_profile_fields` trigger stops customers changing their own approval status.
- Mismatch to be aware of: those Phase 1 objects exist in the database, but the 8 migration files in this project (and the 8 recorded migration entries) do not contain them. They were applied outside this project's migration history.
- The Phase 2 category migration is not in this project, so I could not review it. No `status`, `is_demo` or `is_published` columns exist today.
- Storefront (`Store.tsx`) and cart read directly from the `products` table. Admin (`Admin.tsx`, 670 lines) has tabs for products, categories, users and orders.

## 1. How demo products are excluded safely

- The redesigned storefront no longer reads the `products` or `categories` tables at all. It reads from a single catalog source interface (section 4). Until Flow is connected, that source reports "not connected" and returns no products, so every product area shows an Arabic empty state.
- No sample products, placeholder prices or replacement data are created.
- Cart items saved earlier in a customer's browser that point to demo products are removed on load, with a short notice.
- The 6 product rows and the "لاروش بوسي" category stay in the database untouched, and are not copied into any new structure.
- Remaining gap, stated plainly: an approved customer who bypasses the site and calls the database directly could still read or order the demo rows, because the current access rules allow it. Closing that needs the one optional database change in section 6.

## 2. Customer storefront

```text
Header:      logo | search | account menu | cart
Banners:     designed promotional panels in brand green (informational, no product claims)
Categories:  available   -> الكوزمتك | مستلزمات الأطفال | الفيتامينات والمكملات
             coming soon -> dimmed cards with gold "قريبًا" badge, not openable for purchase
Category page:   product grid, or empty state "سيتم عرض منتجات هذا القسم قريبًا"
Product page:    /store/product/:id — image, name, description, unit, price, availability, quantity
Cart:            existing slide-over restyled; empty state when nothing can be added
Mobile:          bottom bar (المتجر / الأقسام / السلة / حسابي)
```

- Categories are a presentation list in code (name, icon, available / coming soon) until Flow supplies store categories; they are not written to the database. Proposed coming-soon entries: الأدوية، العناية الشخصية، المستلزمات الطبية، العناية بالشعر — tell me the real list if it differs.
- Sign-in requirement, pending-approval messaging and the 24-hour session are unchanged. Saved look is kept: Cairo, green/white/gray, gold only for "قريبًا".
- Product cards, product page and price display are fully built against the Flow product shape, but will only render once Flow returns products.

## 3. Admin dashboard

| Section | Behaviour |
|---|---|
| الطلبات | Unchanged logic: list, details, status changes, delete, Excel export, pagination |
| موافقات العملاء | Unchanged logic: pending / approved / rejected, map link, Excel export, pagination |
| كتالوج Teryaq Flow | Clearly labelled integration section: connection state "غير متصل", what Flow will manage (selection by Item_No, names, descriptions, images, categories, approved prices, publication, availability). No editing controls |
| بيانات تجريبية (قديمة) | The existing product and category tools (add, edit, reorder, delete, image upload) keep working as they do today, moved under a section clearly labelled as legacy test data that is not shown to customers and is not the store catalog |

No working admin function is removed. The legacy tools only affect the old test rows; publication and authoritative prices belong to Flow.

## 4. Flow integration boundary (prepared, not connected)

- `src/lib/flow/types.ts`: published product (Flow id, customer-facing name, description, image, category, approved price, unit, availability) and category. No cost, supplier, accounting or raw inventory fields exist in these types.
- `src/lib/flow/catalogSource.ts`: the interface the storefront uses (list categories, list products, get product) plus a connection status.
- `src/lib/flow/notConnectedSource.ts`: the only implementation for now. It makes no network call and returns "not connected" with empty results.
- No endpoint paths are written under `/api/store/v1` until you send the Flow specification.
- When Flow is ready: a backend function in Lovable Cloud calls Flow using a secret stored server-side, checks the signed-in customer's approval, and removes prices for unapproved customers before answering. The browser never holds Flow credentials and never contacts Flow, SQL Connector or Almohaseb3.

## 5. Orders: keep now, one system later

- Now: the existing flow stays as is — order saved in Lovable Cloud with server-side price and stock checks, then WhatsApp handoff, managed in the admin. Checkout is moved behind one small order-submission interface with this as its only implementation.
- Consequence to confirm: with demo products hidden and Flow not connected, customers have nothing to add to the cart, so no new orders arrive until Flow products are live. Existing orders remain manageable.
- Later: when a verified Flow order API exists, a second implementation sends orders to Flow through the backend. A single switch selects which one is active, so both never run together. The Lovable `orders` table then becomes a read-only archive of past orders in admin.
- Open point for Flow: today's server check prices orders from the Lovable `products` table. Orders for Flow products need Flow to confirm price and availability server-side; that depends on the Flow order or price-verification endpoint.

## 6. Database changes

- Required for this phase: none. No tables, columns or rows are added, changed or deleted.
- Optional, held for your decision and not included by default: one small change making the legacy `products` table readable by admins only and making the order check reject legacy products, which closes the gap in section 1. I will not propose its final form until I can read your local Phase 2 migration, to avoid duplicating or contradicting it.
- Please share the Phase 2 file, and the Phase 1 file if available, so this project's migration history can be reconciled before any future change.

## 7. How customer security and orders are preserved

- No change to sign-in, registration, password reset, approval statuses, admin roles, or any access rule or trigger.
- `profiles`, `orders`, `user_roles`, `products`, `categories` rows are not modified.
- Price protection stays server-side; the new design only adds a stricter path (prices come from the backend function after an approval check).
- Admin order and approval code is moved into separate files without changing its queries.

## 8. Exact files

New:
- `src/lib/flow/types.ts`, `catalogSource.ts`, `notConnectedSource.ts`
- `src/lib/store/categories.ts` (available / coming-soon list), `src/lib/store/rules.ts` (who sees prices, what can be added to cart), `src/lib/store/orderSubmission.ts`
- `src/components/store/StoreHeader.tsx`, `PromoBanner.tsx`, `CategoryCard.tsx`, `ProductCard.tsx`, `EmptyState.tsx`, `MobileBottomNav.tsx`
- `src/pages/ProductDetails.tsx`, `src/pages/StoreCategory.tsx`
- `src/components/admin/AdminLayout.tsx`, `OrdersSection.tsx`, `CustomersSection.tsx`, `FlowCatalogSection.tsx`, `LegacyCatalogSection.tsx` (existing product/category tools, moved as is)
- `src/test/storeRules.test.ts`

Changed:
- `src/pages/Store.tsx` (rebuilt on the catalog source), `src/pages/Admin.tsx` (reduced to layout + sections)
- `src/components/CartSheet.tsx` (restyle, order-submission interface, empty state), `src/contexts/CartContext.tsx` (drop items not in the catalog)
- `src/App.tsx` (two new routes), `src/index.css`, `tailwind.config.ts` (design tokens)
- `src/components/ComingSoonSection.tsx`, `src/components/Header.tsx` (wording and links only)

Not touched: `Auth.tsx`, `AdminAuth.tsx`, `ResetPassword.tsx`, `useAuth.ts`, all backend settings, migrations, Teryaq Flow, SQL Connector.

## 9. Works immediately vs awaiting Flow

| Feature | Status after this phase |
|---|---|
| Registration, approval, sign-in, password reset, session limit | Works (unchanged) |
| New storefront layout, search bar, banners, category cards, coming-soon states, mobile navigation | Works, with empty states |
| Admin: orders and customer approvals, exports | Works (unchanged logic) |
| Admin: legacy test product/category tools | Works (unchanged, labelled as test data) |
| Product listing, product page content, prices | Awaiting Flow |
| Catalog selection, names, images, categories, approved prices, publication | Awaiting Flow (managed there) |
| Availability via SQL Connector | Awaiting Flow |
| New customer orders | Awaiting Flow products; workflow kept ready |
| Sending orders to Flow | Awaiting verified Flow order API |

## 10. Delivery constraints

- Built and checked in the development preview only; no publish or deploy to the live domain.
- No database migrations and no changes to existing records. The optional change in section 6 is not part of this work.
- Flow stays marked "غير متصل" everywhere until a real API is implemented.
- No demo products, invented prices or fake stock in the storefront.
- No unrelated changes.
- Completion report will list: files changed, preview status, test results, unfinished integration work.

## 11. Scope and risks

- Scope: about 20 new files and 9 changed files, frontend only; no database or backend changes; small tests for the price-visibility and cart rules; checked in the preview as an approved customer, a pending customer and an admin on a phone-size screen.
- Risk: the live store will show no products and take no new orders once this is published, until Flow is connected. Publishing should be timed with that in mind.
- Risk: Flow field names and endpoints are unknown, so the types may need adjusting when the specification arrives.
- Risk: migration history in this project does not reflect Phase 1; applying further migrations before reconciling could conflict.
- Risk: demo rows remain reachable by direct database calls from approved customers unless the optional change in section 6 is approved.
- Risk: splitting the large admin file could regress orders or approvals; mitigated by moving the code without changing its queries and re-checking each section.
