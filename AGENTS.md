# Architecture rules

- Storefront pages read catalog data only through `catalogSource` in `src/lib/flow/catalogSource.ts`, never from the `products`/`categories` tables — Teryaq Flow is the catalog authority and those tables hold legacy test data.
- Calls to Teryaq Flow go through a Lovable Cloud backend function that holds the secret and checks customer approval, never from browser code — keeps Flow credentials and prices server-side.
- Checkout submits orders through `activeOrderSubmission` in `src/lib/store/orderSubmission.ts` — a single switch so only one order system is active.
- Purchase and price-visibility rules live in `src/lib/store/rules.ts` with tests in `src/test/storeRules.test.ts` — one place for the rules the UI applies.
- Admin sections are separate files under `src/components/admin/`; `src/pages/Admin.tsx` only gates access and picks the section.
