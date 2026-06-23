# 🔧🍕 Pizza Mechanic

A full-stack premium pizza ordering platform — built by merging the backend
(auth/menu/orders), real-time cart & payment layer, and the polished
admin/mobile UI into one cohesive, production-ready codebase.

## Structure

```
pizza-mechanic/
├── backend/   Node.js + Express + Prisma (PostgreSQL) + Socket.io + Stripe
├── admin/     React (Vite) + Tailwind admin dashboard — "God Mode" menu & order control
└── mobile/    Expo / React Native app — swipe-to-cart, AI assistant, live order tracking
```

## Features

- **Auth** — JWT-based register/login, ADMIN vs USER roles
- **Menu** — Admin can create items, toggle availability ("God Mode" — instantly reflects in the app)
- **Cart** — Swipe-right-to-add cart system, backed by a real Cart/CartItem DB model
- **Payments** — Stripe Checkout, with webhook to confirm orders
- **Live Order Tracking** — Socket.io pushes order status changes to the customer in real time
- **AI Assistant** — Mood + budget based meal recommendation (OpenAI, with graceful mock fallback if no API key is set)
- **Admin AI Insights** — Demand-prediction style insight card on the dashboard

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env   # fill in DATABASE_URL, JWT_SECRET, STRIPE keys, OPENAI_API_KEY
npx prisma migrate dev --name init
npm run dev             # starts on http://localhost:5000
```

To create your first ADMIN user: register normally via `POST /api/auth/register`,
then manually update that user's `role` to `ADMIN` in the database (or via Prisma Studio:
`npm run prisma:studio`).

## 2. Admin dashboard setup

```bash
cd admin
npm install
npm run dev              # starts on http://localhost:3000
```

Login with your ADMIN account's email/password.

## 3. Mobile app setup

```bash
cd mobile
npm install
```

Before running, open `mobile/api.js` and `mobile/screens/OrderTrackingScreen.js`
and replace `YOUR_COMPUTER_IP` with your computer's LAN IP (localhost doesn't
work from a physical device/emulator).

```bash
npx expo start
```

Scan the QR code with the Expo Go app, or run on an emulator.

## Notes on production deployment

- Set `NODE_ENV=production` on the backend.
- Point `FRONTEND_URL` to your deployed admin/mobile domain (used for CORS + Stripe redirect URLs).
- Use a managed Postgres instance (e.g. Neon, Supabase, RDS) for `DATABASE_URL`.
- Configure real Stripe keys and a webhook endpoint pointing to `/api/payment/webhook`.
- Build the admin app with `npm run build` (outputs to `admin/dist`) and serve via any static host.
- Build the mobile app for production using `eas build` (Expo Application Services).
