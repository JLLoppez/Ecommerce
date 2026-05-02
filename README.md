# LUXE — Full-Stack Ecommerce Platform

A production-ready ecommerce platform built with **React + Node/Express + PostgreSQL/Prisma**, featuring dual payment integration (Stripe + PayFast) and a luxury South African boutique aesthetic.

---

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Frontend  | React 18 · Vite · TypeScript · Tailwind CSS     |
| Backend   | Node.js · Express · TypeScript                  |
| Database  | PostgreSQL · Prisma ORM                         |
| Auth      | JWT (access + refresh token rotation)           |
| Payments  | Stripe (international) · PayFast (South Africa) |
| Fonts     | Playfair Display + DM Sans                      |

---

## Features

- **Auth** — Register, Login, JWT access/refresh rotation, role-based guards (USER / ADMIN)
- **Products** — Full CRUD, physical & digital types, categories, featured flags
- **Search & Filters** — Full-text search, category, type, price range, featured, sort
- **Cart** — DB-persisted, real-time drawer, quantity management
- **Checkout** — Address form (SA provinces), dual payment selection
- **Stripe** — PaymentIntent flow, webhook for order status updates
- **PayFast** — MD5 signature generation, ITN (Instant Transaction Notification) verification
- **Orders** — Full lifecycle: PENDING → PAID → PROCESSING → SHIPPED → DELIVERED
- **Admin Dashboard** — Stats overview, product CRUD, order status updates, user management
- **Seeded Data** — 8 demo products across 4 categories, admin + user accounts

---

## Quick Start

### 1. Prerequisites

- Node.js 18+
- PostgreSQL 14+ (or Docker)
- Stripe account
- PayFast account (sandbox available at https://sandbox.payfast.co.za)

### 2. Start Database

```bash
# Option A: Docker (recommended)
docker-compose up -d

# Option B: Use existing PostgreSQL — update DATABASE_URL in backend/.env
```

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
# → Edit .env with your DB URL, JWT secrets, Stripe keys, PayFast credentials

# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Seed demo data
npm run db:seed

# Start dev server
npm run dev
# → http://localhost:5000
```

### 4. Frontend Setup

```bash
cd frontend

npm install
npm run dev
# → http://localhost:5173
```

---

## Environment Variables

### Backend (`backend/.env`)

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/ecommerce_db"

JWT_ACCESS_SECRET="min-32-char-random-string"
JWT_REFRESH_SECRET="different-min-32-char-random-string"
JWT_ACCESS_EXPIRES="15m"
JWT_REFRESH_EXPIRES="7d"

STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

PAYFAST_MERCHANT_ID="10000100"        # sandbox ID
PAYFAST_MERCHANT_KEY="46f0cd694581a"  # sandbox key
PAYFAST_PASSPHRASE="your-passphrase"
PAYFAST_SANDBOX="true"

PORT=5000
CLIENT_URL="http://localhost:5173"
NODE_ENV="development"
```

---

## Demo Accounts (after seed)

| Role  | Email             | Password  |
|-------|-------------------|-----------|
| Admin | admin@store.com   | admin123  |
| User  | user@store.com    | user123   |

---

## API Reference

### Auth
| Method | Endpoint              | Auth     |
|--------|-----------------------|----------|
| POST   | /api/auth/register    | Public   |
| POST   | /api/auth/login       | Public   |
| POST   | /api/auth/refresh     | Public   |
| POST   | /api/auth/logout      | Public   |
| GET    | /api/auth/me          | Bearer   |

### Products
| Method | Endpoint                  | Auth     |
|--------|---------------------------|----------|
| GET    | /api/products             | Public   |
| GET    | /api/products/categories  | Public   |
| GET    | /api/products/:slug       | Public   |

**Query params:** `q`, `category`, `type`, `minPrice`, `maxPrice`, `featured`, `page`, `limit`, `sort`, `order`

### Cart
| Method | Endpoint                      | Auth   |
|--------|-------------------------------|--------|
| GET    | /api/cart                     | Bearer |
| POST   | /api/cart/items               | Bearer |
| PATCH  | /api/cart/items/:productId    | Bearer |
| DELETE | /api/cart/items/:productId    | Bearer |
| DELETE | /api/cart                     | Bearer |

### Orders
| Method | Endpoint        | Auth   |
|--------|-----------------|--------|
| POST   | /api/orders     | Bearer |
| GET    | /api/orders     | Bearer |
| GET    | /api/orders/:id | Bearer |

### Payments
| Method | Endpoint                         | Auth   |
|--------|----------------------------------|--------|
| POST   | /api/payments/stripe-intent      | Bearer |
| POST   | /api/payments/stripe-webhook     | None   |
| POST   | /api/payments/payfast-init       | Bearer |
| POST   | /api/payments/payfast-itn        | None   |

### Admin (ADMIN role required)
| Method | Endpoint                         |
|--------|----------------------------------|
| GET    | /api/admin/stats                 |
| GET/POST | /api/admin/products            |
| PATCH/DELETE | /api/admin/products/:id  |
| GET    | /api/admin/orders                |
| PATCH  | /api/admin/orders/:id/status     |
| GET    | /api/admin/users                 |

---

## PayFast Integration Notes

PayFast is South Africa's leading payment gateway. This integration uses:

- **MD5 signature** — sorted, URL-encoded params + passphrase hash
- **ITN (Instant Transaction Notification)** — server-to-server callback to verify payment
- **Sandbox mode** — set `PAYFAST_SANDBOX=true` for testing
- **Sandbox credentials**: Merchant ID `10000100`, Key `46f0cd694581a`

For production, replace with real credentials from [payfast.co.za](https://www.payfast.co.za).

---

## Stripe Webhook Setup

For local development, use the Stripe CLI to forward webhooks:

```bash
stripe listen --forward-to localhost:5000/api/payments/stripe-webhook
```

Copy the webhook secret printed by the CLI into `STRIPE_WEBHOOK_SECRET`.

---

## Project Structure

```
ecommerce/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.ts             # Demo data seeder
│   ├── src/
│   │   ├── controllers/        # Business logic
│   │   ├── middleware/         # Auth guards
│   │   ├── routes/             # Express routers
│   │   ├── utils/              # JWT + PayFast helpers
│   │   └── index.ts            # Server entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/                # Axios client + interceptors
│   │   ├── components/         # Navbar, Footer, CartDrawer, ProductCard, Filters
│   │   ├── context/            # AuthContext, CartContext
│   │   ├── pages/              # Home, Products, Detail, Auth, Checkout, Orders, Admin
│   │   └── types/              # TypeScript interfaces
│   └── package.json
├── docker-compose.yml
└── package.json
```

---

## Deployment Notes

- **Backend** → Render, Railway, or any Node.js host. Set all env vars.
- **Frontend** → Vercel or Netlify. Set `VITE_API_URL` if not using the proxy.
- **Database** → Neon, Supabase, or Railway PostgreSQL.
- **PayFast ITN** requires a publicly accessible URL — use ngrok for local testing.
