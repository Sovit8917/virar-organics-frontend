# Virar Organics Customer Website – Progress

Stack: Next.js 16.4.6 (App Router, Turbopack), React 19, TypeScript (strict + `noUncheckedIndexedAccess`), Tailwind CSS v4, Axios, React Context, Lucide React, React Hot Toast.
Scope: **Customer website only.** Admin / Sales Executive use the separate Staff Dashboard.
Backend: `virar-organics-backend-main` – inspected, **not modified**. Every endpoint used below exists in its routes.

## Status

| Phase | Scope | Status |
|-------|-------|--------|
| 0 | Backend ZIP inspection (routes, validators, services, schema, RBAC) | DONE |
| 1 | Project setup, types, Axios client, API service modules | DONE |
| 2 | Auth + Cart contexts, providers, design tokens, UI primitives, app shell | DONE |
| 3 | Home, catalogue, search, categories, filters, product detail, SEO | DONE |
| 4 | Registration, login, route guard | DONE |
| 5 | Cart (guest + server), account, addresses | DONE |
| 6 | Checkout (Razorpay + COD), payment verification | DONE |
| 7 | My Orders, order details, cancellation, post-payment polling | DONE |
| 8 | Bulk order enquiry | DONE |
| 9 | Build, typecheck, smoke tests, docs | DONE (see limitations) |

## Backend findings that shaped the frontend

- Responses: `{ success, data, meta? }` / `{ success:false, error:{ message, details[] } }` → one Axios interceptor normalises errors; `details` map to inline field errors.
- Auth returns a JWT in JSON (no cookies). Role/permissions come from `/auth/me`; `Customer` has `store:access, cart:own, addresses:own, orders:own`.
- **The cart is server-side and requires login.** For guests I keep a local cart and merge it through the real `POST /cart/items` after login.
- No profile-update endpoint exists → Account page shows details read-only and offers change-password (which returns a fresh token; the old one is invalidated).
- Customers may cancel **only `PENDING`** orders (backend rule) → the Cancel button is shown only then.
- `/orders/checkout` returns `{ order, razorpay:{orderId, amount, currency, keyId} }` for Razorpay – the key id is taken from there, no frontend key needed.
- Seed products have **no image URLs** → category-tinted visual fallback; real `imageUrl`s are used automatically.
- Staff accounts lack `cart:own`/`orders:own` → the customer site refuses them with a pointer to the Staff Dashboard.

## Endpoints used

| Feature | Endpoint |
|---------|----------|
| Catalogue | `GET /products`, `GET /products/:slug`, `GET /categories`, `GET /categories/:slug` |
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/change-password` |
| Addresses | `GET/POST /addresses`, `PATCH/DELETE /addresses/:id` |
| Cart | `GET/DELETE /cart` (read only in UI), `POST /cart/items`, `PATCH/DELETE /cart/items/:productId` |
| Orders | `POST /orders/checkout`, `GET /orders`, `GET /orders/:id`, `POST /orders/:id/cancel` |
| Payment | `POST /payments/razorpay/verify` (webhook is server-to-server; frontend never calls it) |
| Bulk enquiry | `POST /enquiries/bulk` |

## Decisions

- **Server Components by default** for all catalogue pages (SEO, metadata, JSON-LD); Client Components only for interaction (header, cart, filters, forms, checkout, orders).
- Catalogue pages are `force-dynamic`: stock shown must never be a stale cached snapshot.
- Token in `localStorage` (the API issues bearer tokens, no cookie flow). Trade-off: readable by injected scripts; mitigated by no `dangerouslySetInnerHTML` of user content, and server-side revocation via `tokenVersion`. A BFF with httpOnly cookies is the upgrade path.
- System font stacks (display serif + sans) so builds work offline; swap to `next/font/google` in `layout.tsx` if desired.
- Root `loading.tsx` intentionally absent: it made Next stream a 200 before `notFound()`, producing soft-404s.

## Known limitations / not verified

- **Not run against the real backend.** The sandbox could not download Prisma engines, so the API could not start. Contracts were taken from the backend source; smoke tests ran against a throwaway mock built from those same shapes. Please run once against your real API.
- **Razorpay checkout was not exercised** (needs test keys + network). Code follows Razorpay Standard Checkout and the backend verify contract.
- "Complete payment" on an unpaid Razorpay order needs the Razorpay key id, which the backend only returns at checkout; it is cached in localStorage from that response. On a new device the button is hidden and the order page explains that a paid order will update automatically.
- No automated browser (E2E) tests were run.
