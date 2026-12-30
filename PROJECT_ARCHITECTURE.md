# Project Architecture — DineFlow Multi-Restaurant SaaS

This platform turns the original **SAVOR** QR Digital Menu app into a **single shared multi-tenant SaaS** serving multiple independent restaurants (SAVOR, Pizza, Juice Bar, and future clients) from:

- **1 Next.js 16 frontend** (`qrcode-menu-client`)
- **1 Express 5 backend** (`qrcode-menu-server`)
- **1 MongoDB database** (`qr_menu_db` in production, `qr_menu_db_dev` for testing)
- **1 Vercel deployment**

## High-Level Request Flow

```text
Browser (Customer or Manager)
   │
   ├─► Public Page: /, /savor, /pizza, /juice-bar, /{slug}/menu, /{slug}/my-order
   │      └─► Next.js Server Component reads restaurant branding from MongoDB
   │      └─► Browser calls same-origin /api/saas/r/{slug}/...
   │             └─► Next.js BFF Proxy forwards to Express API
   │                    └─► Express filters EVERY query by restaurantId from :slug
   │
   └─► Protected Page: /{slug}/manager/* or /admin
          └─► Next.js Server Layout verifies Better Auth HttpOnly session cookie
          └─► Checks restaurant-memberships (or platformRole === "super_admin")
          └─► Browser calls same-origin /api/saas/r/{slug}/manager/...
                 └─► Next.js BFF Proxy signs a 60s HS256 Bearer token (server-only)
                        └─► Express verifies token + fresh DB user + membership
                               └─► MongoDB returns strictly scoped tenant records
```

## URL Structure

| URL | Who Uses It | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Preserves SAVOR directly (including old `?table=XX` QR codes) |
| `/savor`, `/savor/menu`, `/savor/my-order` | Public | SAVOR restaurant website |
| `/pizza`, `/pizza/menu`, `/pizza/my-order` | Public | Forno Rosso Pizza (distinct dark brick-oven template) |
| `/juice-bar`, `/juice-bar/menu`, `/juice-bar/my-order` | Public | Lush Press Juice Bar (distinct airy botanical template) |
| `/{slug}/manager/login` | Manager | Restaurant manager sign-in (public signup disabled) |
| `/{slug}/manager/{overview,orders,kitchen,billing,tables,categories,manage-items,add-new-items,completed-orders,analytics,qr-codes,settings}` | Manager | Isolated restaurant workspace |
| `/admin` | Super Admin | Create restaurants, assign templates, invite/suspend managers |
| `/invite?token=...` | Invited Manager | One-time invitation acceptance & account creation |

Legacy URLs (`/menu`, `/customers-order`, `/restaurant-dashboard/manager/*`, `/restaurant/dashboard/admin`) automatically redirect to `/savor/...` via `proxy.ts`, preserving query parameters such as `?table=03`.

## Key Documentation
- [FRONTEND_GUIDE.md](./FRONTEND_GUIDE.md)
- [BACKEND_GUIDE.md](./BACKEND_GUIDE.md)
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)
- [AUTHENTICATION_AND_SECURITY.md](./AUTHENTICATION_AND_SECURITY.md)
- [HOW_TO_ADD_RESTAURANT.md](./HOW_TO_ADD_RESTAURANT.md)
