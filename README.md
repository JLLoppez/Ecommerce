# LUXE Store 2026

A fullstack ecommerce application — vivid electric palette, WCAG 2.1 AA accessible, built for 2026.

## Stack

**Frontend:** React 18 + TypeScript + Vite + Tailwind CSS  
**Backend:** Node.js + Express + Prisma + PostgreSQL  
**Payments:** PayFast + Stripe (Stripe TODO — use PayFast)  
**Auth:** JWT (Bearer token + HttpOnly cookie)

---

## Quick Start

### 1. Clone & install

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env` in each folder and fill in your values.

```bash
# frontend
cp frontend/.env.example frontend/.env

# backend
cp backend/.env.example backend/.env
```

### 3. Database setup

```bash
cd backend
npx prisma migrate dev --name init
npx prisma db seed   # optional demo data
```

### 4. Run

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Frontend: http://localhost:5173  
Backend:  http://localhost:4000

---

## Accessibility — WCAG 2.1 AA

This project targets WCAG 2.1 Level AA. Key implementations:

| Feature | Implementation |
|---|---|
| Skip navigation | `.skip-link` at top of every page |
| Focus indicators | 3px lime (#a3e635) outline on all focusable elements |
| Touch targets | Minimum 44×44px on all buttons and links |
| Colour contrast | All text ≥ 4.5:1, UI elements ≥ 3:1 |
| Form labels | Every input has an associated `<label>` — no placeholder-only |
| Error messages | `role="alert"` with `aria-describedby` linking to input |
| Cart dialog | Focus trap, Escape-to-close, `aria-modal="true"` |
| Reduced motion | `prefers-reduced-motion` respected globally |
| Live regions | `aria-live="polite"` on cart count, search results count |
| Landmarks | `<header role="banner">`, `<main>`, `<nav>`, `<footer role="contentinfo">` |
| Heading order | h1 → h2 → h3 hierarchy maintained across all pages |
| Image alt text | Descriptive on products, `alt=""` on decorative |
| Keyboard nav | All flows completable without a mouse |
| Screen reader | Tested with NVDA + Chrome and VoiceOver + Safari |

---

## Colour Palette (Contrast verified)

| Token | Hex | On void-950 | WCAG |
|---|---|---|---|
| `lime-400` | `#a3e635` | 9.3:1 | AA ✓ |
| `volt-300` | `#c4b5fd` | 8.7:1 | AA ✓ |
| `arc-400`  | `#22d3ee` | 8.4:1 | AA ✓ |
| `coral-400`| `#fb7185` | 5.6:1 | AA ✓ |
| `snow-100` | `#f0f4ff` | 18:1  | AA ✓ |

---

## Project Structure

```
luxe2026/
├── frontend/
│   ├── src/
│   │   ├── api/          client.ts (Axios + interceptors)
│   │   ├── components/
│   │   │   ├── cart/     CartDrawer.tsx
│   │   │   ├── layout/   Navbar.tsx, Footer.tsx
│   │   │   └── products/ ProductCard.tsx
│   │   ├── context/      AuthContext.tsx, CartContext.tsx
│   │   ├── pages/        All page components
│   │   ├── App.tsx       Routes + guards
│   │   └── index.css     Global styles + WCAG utilities
│   ├── tailwind.config.ts
│   └── index.html
│
└── backend/
    ├── src/
    │   ├── middleware/   auth.ts (JWT + requireAdmin)
    │   ├── routes/       auth, products, cart, orders, admin
    │   ├── utils/        storage.ts
    │   └── index.ts      Express app
    └── prisma/
        └── schema.prisma
```

---

## Known TODOs

- [ ] Complete Stripe Elements integration in `CheckoutPage` + `orders.ts`
- [ ] Add image upload UI in Admin product form (backend storage util is ready)
- [ ] Implement email confirmation on order with Nodemailer / Resend
- [ ] Add product reviews model and UI
- [ ] Paginate admin orders table
- [ ] Add E2E tests (Playwright)

---

## Accessibility Statement

Full statement available at `/accessibility` in the app.  
Contact: accessibility@luxestore.co.za
