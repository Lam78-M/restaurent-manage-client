# Database Schema (Shared MongoDB)

All restaurants share **one MongoDB database** (`qr_menu_db` in production, `qr_menu_db_dev` during testing). Data is logically isolated using `restaurantId: ObjectId` on every tenant-owned document.

## New SaaS Collections

### `restaurants`
Master tenant record.
- `_id`: `ObjectId`
- `slug`: `string` (**UNIQUE index**) — e.g. `"savor"`, `"pizza"`, `"juice-bar"`
- `name`, `shortName`, `tagline`, `logoUrl`: branding identity
- `templateKey`: `"savor-classic" | "pizza-modern" | "juice-fresh"`
- `theme`: color tokens mapped to CSS variables
- `navbar`, `footer`, `hero`: configurable UI content
- `contact`: address, phone, email, socialLinks
- `openingHours`: array of `{ day, hours }`
- `subscription`: `{ plan, status, trialEndsAt, currentPeriodEnd }`
- `isActive`: `boolean`

### `restaurant-settings`
Per-restaurant operational configuration.
- `restaurantId`: `ObjectId` (**UNIQUE index**)
- `restaurantName`, `address`, `phone`, `email`
- `currency` (e.g. `"৳"`, `"$"`), `vatRate` (%), `serviceChargeRate` (%)
- `defaultPrepTime`, `audioAlerts`, `orderPrefix`, `invoicePrefix`

### `restaurant-memberships`
Links Better Auth users to authorized restaurants.
- `userId`: `string`
- `restaurantId`: `ObjectId`
- `role`: `"owner" | "manager" | "kitchen"`
- `status`: `"active" | "suspended" | "revoked"`
- **Compound UNIQUE index:** `{ userId: 1, restaurantId: 1 }`

### `manager-invitations`
One-time invitations (raw token is NEVER stored — only SHA-256 hash).
- `restaurantId`: `ObjectId`
- `email`, `name`, `role`
- `tokenHash`: `string` (**UNIQUE index**)
- `status`: `"pending" | "accepted" | "revoked" | "expired"`
- `invitedBy`, `expiresAt`, `acceptedAt`, `acceptedByUserId`

### `menu-categories`
- `restaurantId`: `ObjectId`
- `name`, `slug`, `description`, `sortOrder`, `isActive`
- **Compound UNIQUE index:** `{ restaurantId: 1, slug: 1 }`

## Existing SAVOR Collections (Preserved & Extended with `restaurantId`)

| Collection | Purpose | Key Unique / Query Index |
| :--- | :--- | :--- |
| `add-menu` | Menu items (linked via `restaurantId` & `categoryId`) | `{ restaurantId, availability, createdAt }` |
| `confirmed-item` | Orders (includes `restaurantId` & `category` snapshot) | `{ restaurantId, status, createdAt }`, `{ restaurantId, orderNumber }` (unique) |
| `bill-requests` | Customer bill requests | `{ restaurantId, sessionId, status }` |
| `invoices` | Official invoices (dynamic restaurant header & currency) | `{ restaurantId, invoiceNo }` (unique), `{ restaurantId, sessionId }` (unique) |
| `restaurant-tables` | Dining tables (`01` exists independently per restaurant!) | `{ restaurantId, tableNo }` (unique) |
| `dining-sessions` | Closed dining session archive | `{ restaurantId, closedAt }` |

## Better Auth Collections
- `user` (extended with `platformRole: "super_admin" | "user"`, `input: false`)
- `session`, `account`, `verification`

## Safe Migration Strategy
Use `qrcode-menu-server/scripts/migrate-savor.ts`:
1. Always test on `qr_menu_db_dev` first (`--dry-run`, then `--apply --seed-demo-tenants`).
2. The script automatically creates a timestamped JSON backup in `qrcode-menu-server/backups/` (gitignored) before writing.
3. Refuses to apply against production `qr_menu_db` unless `--confirm-production` is explicitly passed after approval.
4. Rollback: restore the JSON snapshot or unset `restaurantId` (existing documents are never deleted).
