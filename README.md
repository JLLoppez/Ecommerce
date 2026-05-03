# Luxe Store — Merged Platform

Full-stack e-commerce platform combining the best of **Ecommerce-main** and **luxe2026**.

## What's merged

| Feature | From |
|---|---|
| 2026 vivid design system (void/volt/lime/coral) | luxe2026 |
| WCAG 2.1 AA accessibility (skip link, focus rings, aria) | luxe2026 |
| Rate limiting (200/15min general, 10/15min auth) | luxe2026 |
| Full CSP headers via Helmet | luxe2026 |
| Zod validation on all routes | luxe2026 |
| Code splitting with React.lazy + Suspense | luxe2026 |
| AdminRoute guard (separate from ProtectedRoute) | luxe2026 |
| ScrollToTop + screen reader focus management | luxe2026 |
| AccessibilityPage | luxe2026 |
| Cookie parser + Bearer token auth | luxe2026 |
| Full Stripe integration (PaymentIntent + Webhook) | Ecommerce-main |
| Full PayFast integration (ITN + signature verify) | Ecommerce-main |
| Docker Compose (postgres:16-alpine) | Ecommerce-main |
| Prisma seed file | Ecommerce-main |
| REFUNDED + PROCESSING order statuses | Ecommerce-main |
| PayFast ITN signature verification utility | Ecommerce-main |
| Stock decrement in DB transaction | luxe2026 |
| DB indexes on all foreign keys + slug + status | luxe2026 |
| Standalone /api/categories route | Both |
| Dedicated /api/payments route (Stripe webhook) | Ecommerce-main |

## Stack

**Backend**: Node.js · Express · TypeScript · Prisma · PostgreSQL · Zod · Stripe · PayFast  
**Frontend**: React 18 · TypeScript · Vite · Tailwind CSS · React Router v6 · Axios

## Quick Start

### 1. Start the database
```bash
docker compose up -d
```

### 2. Backend setup
```bash
cd backend
cp .env.example .env   # fill in your secrets
npm install
npm run db:migrate
npm run db:seed
npm run dev
# → http://localhost:4000
```

### 3. Frontend setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
# → http://localhost:5173
```

### Or run everything at once from root
```bash
npm run install:all
npm run db:up
npm run dev
```

## Seed accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@luxestore.com | Admin123! |
| User  | demo@luxestore.com  | User1234! |

## API Routes

| Method | Route | Auth |
|---|---|---|
| POST | /api/auth/register | — |
| POST | /api/auth/login | — |
| POST | /api/auth/logout | — |
| GET  | /api/auth/me | Bearer |
| GET  | /api/products | — |
| GET  | /api/products/:slug | — |
| POST | /api/products | Admin |
| PATCH | /api/products/:id | Admin |
| DELETE | /api/products/:id | Admin |
| GET  | /api/categories | — |
| POST | /api/categories | Admin |
| DELETE | /api/categories/:id | Admin |
| GET  | /api/cart | Bearer |
| POST | /api/cart/items | Bearer |
| PATCH | /api/cart/items/:id | Bearer |
| DELETE | /api/cart/items/:id | Bearer |
| DELETE | /api/cart | Bearer |
| POST | /api/orders | Bearer |
| GET  | /api/orders/my | Bearer |
| GET  | /api/orders | Admin |
| POST | /api/payments/stripe-webhook | Stripe sig |
| POST | /api/payments/payfast-itn | PayFast sig |
| GET  | /api/admin/stats | Admin |
| GET  | /api/admin/products | Admin |
| GET  | /api/admin/orders | Admin |
| PATCH | /api/admin/orders/:id/status | Admin |
| GET  | /api/admin/users | Admin |

## Payment flow

**PayFast** (primary, ZAR):  
`POST /api/orders` → returns `{ order, paymentUrl, payload }` → redirect user to PayFast → ITN hits `/api/payments/payfast-itn` → order marked PAID

**Stripe** (international):  
`POST /api/orders` → returns `{ order, clientSecret }` → frontend completes with Stripe.js → webhook hits `/api/payments/stripe-webhook` → order marked PAID
