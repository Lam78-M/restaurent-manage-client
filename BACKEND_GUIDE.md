# Backend Guide (`qrcode-menu-server`)

Built with **Express 5**, **TypeScript**, and the **native MongoDB driver**.

## Folder Structure

```text
index.ts                           # Express app factory (`createApp`) + server bootstrap
tsconfig.json                      # TypeScript compiler configuration
config/
└── database.ts                    # MongoClient singleton, getDbName(), ensureIndexes()
types/
└── tenant.ts                      # Tenant, membership, invitation, menu, order & invoice types
models/
└── collections.ts                 # Typed MongoDB collection accessors
middlewares/
├── configureMiddleware.ts         # Allowlisted CORS + 25MB JSON parser
└── authMiddleware.ts              # requireAuth, requireSuperAdmin, resolveRestaurant, requireRestaurantMember
utils/
├── internalAuth.ts                # HS256 bridge token verify, SHA-256 invite token hashing, order codes
├── ensureTablesInitialized.ts     # Scoped per-restaurant table initialization
└── seedData.ts                    # SAVOR, Pizza, and Juice Bar seed bundles
routes/
├── restaurantRoutes.ts            # Public config & manager settings/branding PATCH
├── categoryRoutes.ts              # Public & manager category CRUD
├── menuRoutes.ts                  # Public & manager menu CRUD (IDOR protected)
├── orderRoutes.ts                 # Authoritative pricing, state machine, KDS queue
├── billRequestRoutes.ts           # Bill requests using DB tax/service charge rates
├── invoiceRoutes.ts               # Dynamic invoice headers & payment settlement
├── historyRoutes.ts               # Completed orders archive
├── tableRoutes.ts                 # Independent tables & live dashboard stats
├── adminRoutes.ts                 # Super Admin restaurant CRUD, invites & membership suspension
└── invitationPublicRoutes.ts      # Verify & accept one-time manager invitations
scripts/
├── migrate-savor.ts               # Safe dry-run / backup / idempotent migration script
├── test-phase1-db.ts              # Isolated DB foundation tests
└── test-phase2-security.ts        # 12 automated security & cross-tenant isolation tests
```

## API Conventions

### Public Customer API (scoped by URL `:slug`)
- `GET /api/r/:slug/config`
- `GET /api/r/:slug/categories`
- `GET /api/r/:slug/menu-items`
- `POST /api/r/:slug/orders` (re-reads prices from DB — never trusts client price!)
- `GET /api/r/:slug/orders?sessionId=...`
- `DELETE /api/r/:slug/orders/:id?guestId=...` (only if `Pending`)
- `POST /api/r/:slug/bill-requests`
- `GET /api/r/:slug/bill-requests/active?sessionId=...`
- `GET /api/r/:slug/invoices/session/:sessionId`

### Protected Manager API (requires valid auth token + active restaurant membership)
- `GET / PATCH /api/r/:slug/manager/settings`
- `GET /api/r/:slug/manager/stats`
- `GET / POST /api/r/:slug/manager/categories`
- `PUT / DELETE /api/r/:slug/manager/categories/:id`
- `GET / POST /api/r/:slug/manager/menu-items`
- `PUT / DELETE /api/r/:slug/manager/menu-items/:id`
- `GET /api/r/:slug/manager/orders`
- `PATCH /api/r/:slug/manager/orders/:id/status` (enforces valid state transitions)
- `GET /api/r/:slug/manager/kitchen-orders`
- `GET /api/r/:slug/manager/completed-orders`
- `GET /api/r/:slug/manager/bill-requests`
- `PATCH /api/r/:slug/manager/bill-requests/:id/status`
- `GET /api/r/:slug/manager/invoices`
- `POST /api/r/:slug/manager/invoices/generate`
- `POST /api/r/:slug/manager/invoices/:id/confirm-payment`
- `GET / POST /api/r/:slug/manager/tables`
- `POST /api/r/:slug/manager/tables/bulk-add`
- `PATCH /api/r/:slug/manager/tables/:tableNo/status`

### Super Admin API (`platformRole === "super_admin"` only)
- `GET /api/admin/overview`
- `GET / POST /api/admin/restaurants`
- `PATCH /api/admin/restaurants/:id`
- `GET /api/admin/memberships`
- `PATCH /api/admin/memberships/:id` (suspend / revoke / restore / change role)
- `GET / POST /api/admin/invitations`
- `PATCH /api/admin/invitations/:id/revoke`

## Commands

```bash
npm run dev          # Run Express dev server
npm run typecheck    # TypeScript check (tsc --noEmit)
npm run test:phase1  # Phase 1 DB migration & index tests (dev DB only!)
npm run test:phase2  # Phase 2 12-case security & tenant isolation tests (dev DB only!)
```
