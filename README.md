# NUTB – Complete Full-Stack eCommerce Platform

Production-ready Next.js App Router eCommerce platform for **NUTB** (*Go nuts. Stay golden.*), built to match the NUTB Figma design with a direct **TiDB Cloud / MySQL (`mysql2`)** database layer (no Prisma / no ORM), **Razorpay** online payments, **WhatsApp** ordering & Business Cloud API notifications, **Brevo** transactional emails, and a full **Admin Dashboard**.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React
- **Backend:** Next.js Route Handlers & Server Components, Zod validation, `bcryptjs`, HMAC-signed HTTP-only sessions
- **Database:** TiDB Cloud (MySQL-compatible) via `mysql2/promise` connection pool & parameterized SQL queries (**No Prisma / No ORM**)
- **Payments:** Razorpay Checkout + Server-side Signature & Webhook Verification + Refunds
- **Messaging & Email:** Brevo Transactional Email API + WhatsApp Business Cloud API

---

## 1. Installation

```bash
npm install
```

---

## 2. Environment Configuration (`.env.local`)

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

### Required Variables

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | Base URL of your app (e.g. `http://localhost:3000`) |
| `DATABASE_URL` | TiDB Cloud MySQL connection string (`mysql://user:pass@host:4000/nutb_store?ssl={"rejectUnauthorized":true}`) |
| `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, `TIDB_DATABASE`, `TIDB_SSL` | Alternative individual TiDB connection settings if `DATABASE_URL` is omitted |
| `AUTH_SECRET` | Random 32+ character secret for signing customer and admin session cookies |
| `ADMIN_BOOTSTRAP_EMAIL` | Initial Super Admin email created during `npm run db:seed` |
| `ADMIN_BOOTSTRAP_PASSWORD` | Initial Super Admin password created during `npm run db:seed` |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay API and webhook credentials |
| `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` | Brevo transactional email API key and verified sender |
| `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_NUMBER`, `WHATSAPP_ADMIN_NOTIFY_NUMBER` | Meta WhatsApp Business Cloud API credentials and business/admin numbers |

---

## 3. TiDB Cloud Setup & SQL Migrations

1. Create a **TiDB Cloud Serverless** cluster and create a database (e.g. `nutb_store`).
2. Set `DATABASE_URL` (or `TIDB_*` variables) in `.env.local`.
3. Run the native SQL migrations:

```bash
npm run db:migrate
```

4. Seed initial roles, permissions, categories, NUTB products, shipping methods, pages, and email templates, and bootstrap the initial Super Admin:

```bash
npm run db:seed
```

5. Check migration & table status anytime:

```bash
npm run db:status
```

---

## 4. Development & Production Commands

```bash
# Start development server
npm run dev

# Typecheck
npm run typecheck

# Lint
npm run lint

# Production build & start
npm run build
npm run start
```

---

## 5. Integrations Setup

### Razorpay
1. Add `RAZORPAY_KEY_ID`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET` to `.env.local`.
2. In Razorpay Dashboard → **Webhooks**, add endpoint:
   `https://<your-domain>/api/payments/razorpay/webhook`
3. Subscribe to `payment.captured` and `payment.failed` and set `RAZORPAY_WEBHOOK_SECRET`.

### Brevo Transactional Emails
1. Create an API key in Brevo and verify your sender email (`orders@nutb.in`).
2. Set `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, and `BREVO_SENDER_NAME` in `.env.local`.
3. Manage email templates in **Admin → Email Templates**.

### WhatsApp Ordering & Admin Notifications
1. Set `NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER` and `WHATSAPP_BUSINESS_NUMBER` (digits with country code, e.g. `919000000000`) for customer WhatsApp checkout.
2. For automated admin notifications via WhatsApp Business Cloud API, set `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and `WHATSAPP_ADMIN_NOTIFY_NUMBER`.
3. View all notification logs in **Admin → WhatsApp Logs**.

---

## 6. Key Routes

- **Storefront:** `/`, `/shop`, `/shop/[category]`, `/product/[slug]`, `/story`, `/faq`, `/cart`, `/checkout`, `/wishlist`, `/track-order`
- **Customer Account:** `/login`, `/register`, `/forgot-password`, `/reset-password`, `/my-account`, `/my-account/orders/[reference]`
- **Admin Portal:** `/admin/login`, `/admin/dashboard`, `/admin/products`, `/admin/categories`, `/admin/orders`, `/admin/customers`, `/admin/inventory`, `/admin/coupons`, `/admin/payments`, `/admin/shipping`, `/admin/banners`, `/admin/pages`, `/admin/navigation`, `/admin/reviews`, `/admin/email-templates`, `/admin/whatsapp`, `/admin/reports`, `/admin/settings`, `/admin/users`, `/admin/roles`, `/admin/audit-logs`
