# How to Add a New Restaurant (4th, 5th, or 50th Client)

You do **not** need to copy code, create a new Vercel project, or create a new database.

## Step 1 — Create the Restaurant in Super Admin Panel
1. Sign in as a **Super Admin** and open `/admin`.
2. In **Create New Restaurant**, fill in:
   - **Slug** (e.g., `burger-lab` — lowercase, letters/numbers/hyphens only; reserved names like `admin`, `api`, `menu` are blocked)
   - **Restaurant Name** (e.g., `Burger Lab`)
   - **Template** (`savor-classic`, `pizza-modern`, or `juice-fresh`)
   - **Plan** (`trial`, `starter`, or `pro`)
   - **Tables** (default tables like `01`..`08` are auto-created under that restaurant's `restaurantId`)
   - **VAT %** and **Initial Categories** (comma separated)
3. Click **Create Restaurant Tenant**.

Its public URL immediately works at **`/burger-lab`**, and its manager portal works at **`/burger-lab/manager`**.

## Step 2 — Invite the Restaurant's Manager
1. Still in `/admin`, use **Invite Restaurant Manager**.
2. Enter the manager's email, name, pick the restaurant (`Burger Lab (/burger-lab)`), and choose role (`owner`, `manager`, or `kitchen`).
3. Click **Generate One-Time Invite Link**.
4. Copy the link (`/invite?token=...`) and send it privately to the manager. *(Only its SHA-256 hash is saved in MongoDB, so it is shown once.)*
5. When the manager opens the link, sets a password (min 8 chars), and submits, their account is created and linked strictly to `burger-lab`.

## Step 3 — Manager Configures Branding, Categories, Menu & QR Codes
The new manager signs in at `/burger-lab/manager/login` and can manage:
- **Settings & Branding** — name, tagline, address, phone, currency, VAT, service charge, brand colors
- **Categories** — restaurant-specific menu categories
- **Menu Management / Add New Item** — dishes, prices, discounts, images, availability
- **Tables & Table QR Codes** — printable QR cards pointing to `/burger-lab?table=01`, etc.

## Optional: Creating a Brand-New Visual Template
If a future client needs a completely unique Navbar, Footer, Homepage, or Menu layout:
1. Create a folder `components/templates/<new-template-key>/` implementing `Navbar`, `Footer`, `HomePage`, `MenuPage`, and `FloatingCart` (you can reuse `useMenuData` and `SavorFloatingCart`).
2. Add the new key to `TemplateKey` in `qrcode-menu-client/lib/types.ts` and `qrcode-menu-server/types/tenant.ts`.
3. Register it in `components/templates/registry.ts` and `VALID_TEMPLATES` in `routes/adminRoutes.ts`.
4. Select that template key in `/admin`!

## Suspending a Restaurant or Manager
- To suspend an entire restaurant (blocks public site & manager dashboard): click **Suspend** on the restaurant row in `/admin`.
- To revoke a manager immediately (zero delay): click **Suspend** or **Revoke** on their row in **Manager Memberships** in `/admin`.
