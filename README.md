# Virar Organics – Customer Website

Next.js 16 (App Router) storefront for the Virar Organics API.

## Run

```bash
# 1. Start the backend (see virar-organics-backend-main/README.md) on http://localhost:5000
# 2. Frontend
cd frontend
cp .env.example .env.local     # set NEXT_PUBLIC_API_URL if your API is elsewhere
npm install
npm run dev                    # http://localhost:3000
```

Backend `CORS_ORIGINS` must include `http://localhost:3000` (it does by default).
Demo customer: `customer@virarorganics.test` / `Customer@12345`. Razorpay needs `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (test mode) and `RAZORPAY_WEBHOOK_SECRET` in the **backend** `.env`.

Scripts: `npm run dev | build | start | typecheck`.

## Environment

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_URL` | API base URL incl. `/api` (browser + server) |
| `API_URL` | Optional server-side override (e.g. Docker network name) |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, Open Graph |

## Routes

`/` · `/products` · `/products/[slug]` · `/categories` · `/categories/[slug]` · `/login` · `/register` · `/cart` · `/checkout` · `/account` · `/account/addresses` · `/orders` · `/orders/[id]` · `/bulk-enquiry` · `/sitemap.xml` · `/robots.txt`

## Structure

```
src/app            routes (Server Components unless noted)
src/components     UI; client components marked 'use client'
src/context        AuthContext, CartContext
src/lib            axios client, services/* (one per API resource), types, helpers
```

## How the frontend supports the two real-world problems

The guarantees live in the backend (see its README); the frontend is built not to undermine them.

**Last item in stock.** The backend decrements stock with an atomic conditional update, so only one buyer wins the last unit. The frontend: never trusts its own stock numbers (catalogue is rendered dynamically, cart lines re-read from the API); shows a clear 409 message and refreshes the cart if checkout loses the race; blocks checkout when a line exceeds stock; and a ref-guard prevents a double-click from submitting checkout twice.

**Paid, but the browser closed.** The frontend never marks anything Paid. After Razorpay returns, it only forwards the signature to `POST /payments/razorpay/verify`. If the tab is closed or that call fails, Razorpay's webhook reaches the backend, which marks the order Paid; duplicate deliveries and the verify/webhook race are made idempotent there (unique event id + `WHERE status='PENDING'` atomic update). If the customer returns, the order page polls every 3 s (up to 30 s) until Paid appears, and "Complete payment" is available for still-unpaid orders.

## Security notes

- JWT stored in `localStorage`; any 401 clears the session. Route guards are UX only – authorisation is enforced by the API.
- Redirect targets (`?next=`) are restricted to same-site paths.
- Staff accounts are rejected on this site.
