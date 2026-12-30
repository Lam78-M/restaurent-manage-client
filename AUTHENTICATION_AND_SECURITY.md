# Authentication & Security Model

## Core Security Principles

1. **Public manager registration is DISABLED** (`disableSignUp: true` in `lib/auth.ts`).
2. **Only Super Admin can create restaurants** and **generate one-time manager invitations**.
3. **Only SHA-256 hashes of invite tokens** are stored in MongoDB; the raw token is shown once.
4. **No hardcoded credentials or demo buttons** anywhere in production login forms.
5. **Frontend route guards are NOT trusted alone** — authorization is enforced on:
   - Next.js Server Component layouts (`app/[slug]/manager/(dashboard)/layout.tsx` and `app/admin/layout.tsx`)
   - Next.js BFF Proxy (`app/api/saas/[...path]/route.ts`)
   - Express backend middleware (`middlewares/authMiddleware.ts`)
   - Every MongoDB query/update/delete filter (`{ _id, restaurantId }`)

## How Next.js + Express Authentication Works

1. User signs in via Better Auth (`/api/auth/...`). Better Auth sets an **HttpOnly session cookie** (`useSecureCookies: true` in production) and disables cookie caching so revocations apply immediately.
2. When the dashboard calls `/api/saas/r/pizza/manager/orders`:
   - Browser sends the HttpOnly session cookie (same-origin).
   - Next.js BFF proxy calls `auth.api.getSession()` on the server.
   - Any client-supplied `Authorization` header is **ignored/overwritten**.
   - Next.js signs a short-lived (**60 second**) HS256 JWT using `INTERNAL_API_SECRET` (or `BETTER_AUTH_SECRET`).
   - Express verifies signature (constant-time `timingSafeEqual`) + expiration.
   - Express fetches the user **fresh from MongoDB** to verify `banned !== true` and current `platformRole`.
   - Express resolves `restaurant` from the URL `:slug` (never from `req.body.restaurantId`).
   - Express verifies an **active** record in `restaurant-memberships` for `(userId, restaurant._id)` (unless `platformRole === "super_admin"`).

## Threat Mitigations Verified by Automated Tests (`test:phase2`)

| Attack Vector | Protection | Verified |
| :--- | :--- | :--- |
| Unauthenticated API call | Returns `401` | PASS |
| Tampered / expired token | Constant-time HS256 verify + exp check → `401` | PASS |
| Pizza manager visits/calls SAVOR | Missing active membership → `403` | PASS |
| Regular manager calls Super Admin API | `platformRole !== "super_admin"` → `403` | PASS |
| Spoofed `restaurantId` in request body | Ignored; always uses verified `req.restaurant._id` | PASS |
| Cross-tenant IDOR delete/edit by ID | Mongo filter includes `{ _id, restaurantId }` → `404` | PASS |
| Client price tampering (`price: 1`) | Server re-fetches real price from `add-menu` | PASS |
| Ordering another tenant's menu item | Item lookup scoped to `restaurantId` → `400` | PASS |
| Illegal order jump (`Pending` → `Completed`) | Transition state machine → `400` | PASS |
| Wrong email accepting invite | Email must match invite → `403` | PASS |
| Suspended manager using old token | Fresh DB membership check → `403` immediately | PASS |

## Required Environment Variables

### Frontend (`qrcode-menu-client/.env`)
- `MONGODB_URI`
- `MONGODB_DB_NAME` (`qr_menu_db` prod / `qr_menu_db_dev` dev)
- `BETTER_AUTH_SECRET` (strong random secret — rotate old committed secret!)
- `BETTER_AUTH_URL`
- `NEXT_PUBLIC_API_URL` (Express backend URL)
- `INTERNAL_API_SECRET` (recommended: shared random secret with Express)

### Backend (`qrcode-menu-server/.env`)
- `MONGODB_URI`
- `MONGODB_DB_NAME` (`qr_menu_db` prod / `qr_menu_db_dev` dev)
- `INTERNAL_API_SECRET` (matches frontend)
- `ALLOWED_ORIGINS` (comma-separated frontend URLs for CORS)
- `PORT` (defaults to `5000`)

> **Action Reminder:** Both Git repositories previously had secrets committed in older commits (`main` history). Rotate your MongoDB Atlas password and `BETTER_AUTH_SECRET` before going live in production.
