# Cartify

A full-stack e-commerce app: product catalog, cart, checkout, order tracking,
and an admin dashboard for managing products.

## Stack

- **Frontend:** React 19, React Router, TanStack Query, Zustand, Tailwind + DaisyUI
- **Backend:** Express 5 + TypeScript, Drizzle ORM, PostgreSQL
- **Auth:** JWT (bcrypt password hashing, 7-day tokens)

## Features

- Product catalog with category filtering, **search, and pagination**
- Cart (persisted client-side) → checkout creates an order directly
- **Order status workflow**: `pending → paid → shipped → delivered`, with
  cancellation from `pending`/`paid`. Staff/admin accounts can advance an
  order's status from the order detail page; the backend enforces which
  transitions are legal (`ORDER_STATUS_TRANSITIONS` in `db/schema.ts`).
- Role-based access: `customer` / `support` / `admin`. Staff can see all
  orders and update status; customers only see their own.
- Admin dashboard: create/edit/deactivate/delete products.

## Setup

### Backend

```
cd backend
cp .env.example .env   # fill in DATABASE_URL and JWT_SECRET
npm install
npm run db:push        # push the Drizzle schema to your database
npm run db:seed        # seed sample products + a default admin account
npm run dev
```

The seed script prints the admin login it creates (defaults to
`admin@example.com` / `ChangeMe123!` unless overridden via
`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`).

### Frontend

```
cd frontend
cp .env.example .env   # set VITE_API_URL to your backend URL
npm install
npm run dev
```

## Notes

This started from a PERN e-commerce template that used Clerk (auth), Polar
(payments), Stream (chat/video), ImageKit (image hosting), and Sentry
(monitoring). Those were replaced with:

- Custom JWT auth (`backend/src/lib/auth.ts`, `middleware/auth.ts`,
  `controllers/authController.ts`)
- Direct order creation on checkout instead of a hosted payment redirect
  (`backend/src/controllers/checkoutController.ts`)
- Product images are plain URLs — no upload pipeline

Product listing pagination/search and the order status workflow were added
on top of the base CRUD.
