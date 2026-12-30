# Frontend Guide (`qrcode-menu-client`)

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS 4**.

## Folder Structure

```text
app/
├── layout.tsx                        # Minimal root shell (html, body, globals.css, Toaster)
├── page.tsx                          # Renders SAVOR directly at `/`
├── proxy.ts (at repo root)           # Next.js 16 legacy URL redirects (keeps ?table=XX)
├── api/
│   ├── auth/[...all]/route.ts        # Better Auth session handler (public signup disabled)
│   ├── invitations/register/route.ts # Invite-only account creation
│   └── saas/[...path]/route.ts       # Same-origin BFF proxy to Express with signed bridge token
├── admin/                            # Super Admin platform portal (server-side guarded)
├── invite/                           # One-time manager invite onboarding page
└── [slug]/
    ├── (public)/                     # Public customer website (TemplateShell wraps Navbar/Footer/Cart)
    │   ├── layout.tsx                # Loads restaurant config & handles 404/suspended states
    │   ├── page.tsx                  # Template.HomePage
    │   ├── menu/page.tsx             # Template.MenuPage
    │   └── my-order/page.tsx         # Shared cart review, order tracking, bill request & invoice
    └── manager/
        ├── login/page.tsx            # Tenant-aware login page (no public signup)
        └── (dashboard)/              # Server-side auth + membership check in layout.tsx
            ├── layout.tsx
            ├── overview/page.tsx
            ├── orders/page.tsx
            ├── kitchen/page.tsx
            ├── billing/page.tsx
            ├── tables/page.tsx
            ├── categories/page.tsx
            ├── manage-items/page.tsx
            ├── add-new-items/page.tsx
            ├── completed-orders/page.tsx
            ├── analytics/page.tsx
            ├── qr-codes/page.tsx
            └── settings/page.tsx

components/
├── shared/
│   ├── useMenuData.ts                # Shared menu fetching, search, category filter & cart hook
│   ├── TemplateShell.tsx             # Injects RestaurantProvider + CartProvider(slug) + CSS theme
│   ├── TemplatePageClient.tsx        # Renders selected template's HomePage or MenuPage
│   ├── MyOrderView.tsx               # Shared order confirmation, tracking & invoice UI
│   ├── ManagerDashboardShell.tsx     # Shared tenant-branded sidebar shell
│   └── ManagerLoginForm.tsx          # Secure login form (no signup tab, no demo creds)
└── templates/
    ├── types.ts                      # TemplateComponentSet interface
    ├── registry.ts                   # Maps templateKey -> template components
    ├── savor-classic/                # Original SAVOR Navbar, Footer, MenuView, FloatingCart
    ├── pizza-modern/                 # Dark brick-oven editorial layout
    └── juice-fresh/                  # Bright floating-pill botanical layout

lib/
├── api-config.ts                     # getPublicTenantApi(slug), getManagerTenantApi(slug), PLATFORM_API
├── auth.ts                           # Better Auth config (disableSignUp: true, platformRole field)
├── auth-client.ts                    # React auth client
├── cart-context.tsx                  # Slug-scoped sessionStorage cart (`restaurant_cart:{slug}`)
├── guest-session.tsx                 # Slug-scoped guest/table/session IDs
├── internal-token.ts                 # Short-lived HS256 JWT signer for Next.js -> Express bridge
├── restaurant-context.tsx            # React context exposing restaurant branding, currency, VAT
├── server-restaurant.ts              # Server-only MongoDB lookups & manager access verification
├── theme.ts                          # buildThemeStyle() CSS variable mapper
└── types.ts                          # Shared TypeScript interfaces
```

## How Multi-Template Theming Works

1. Every restaurant document in MongoDB has a `templateKey` (`"savor-classic" | "pizza-modern" | "juice-fresh"`) and a `theme` object of hex colors.
2. `buildThemeStyle(restaurant.theme)` converts those colors into CSS custom properties (`--brand-forest-green`, `--brand-accent-gold`, etc.).
3. Tailwind CSS utility classes like `bg-brand-primary` and `text-accent-gold` automatically reflect that restaurant's colors without changing any component CSS.
4. `getTemplate(templateKey)` selects the matching Navbar, Footer, HomePage, and MenuPage while keeping **all** cart, guest session, ordering, billing, and dashboard logic shared!

## Browser State Isolation

- Cart key: `restaurant_cart:{slug}`
- Guest ID key: `restaurant_guest_id:{slug}`
- Table key: `restaurant_table_no:{slug}`
- Session ID key: `restaurant_session_id:{slug}`

Visiting `/savor` and `/pizza` in the same browser never mixes carts or table sessions.
