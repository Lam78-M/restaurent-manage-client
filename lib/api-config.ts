// Centralized API configuration for multi-tenant QR Code Menu SaaS
// All tenant & protected manager/admin calls go through the same-origin BFF proxy (/api/saas/*)
// so HttpOnly Better Auth session cookies stay secure and Express receives a short-lived signed token.

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

const publicApiCache = new Map<string, ReturnType<typeof createPublicTenantApi>>();
const managerApiCache = new Map<string, ReturnType<typeof createManagerTenantApi>>();

function createPublicTenantApi(slug: string) {
  const s = encodeURIComponent(slug.trim().toLowerCase());
  const base = `/api/saas/r/${s}`;
  return {
    CONFIG: `${base}/config`,
    CATEGORIES: `${base}/categories`,
    MENU_ITEMS: `${base}/menu-items`,
    ORDERS: `${base}/orders`,
    ORDER_BY_ID: (id: string) => `${base}/orders/${id}`,
    BILL_REQUESTS: `${base}/bill-requests`,
    ACTIVE_BILL_REQUEST: `${base}/bill-requests/active`,
    INVOICE_BY_SESSION: (sessionId: string) =>
      `${base}/invoices/session/${encodeURIComponent(sessionId)}`,
  };
}

function createManagerTenantApi(slug: string) {
  const s = encodeURIComponent(slug.trim().toLowerCase());
  const base = `/api/saas/r/${s}/manager`;
  return {
    SETTINGS: `${base}/settings`,
    STATS: `${base}/stats`,
    CATEGORIES: `${base}/categories`,
    CATEGORY_BY_ID: (id: string) => `${base}/categories/${id}`,
    MENU_ITEMS: `${base}/menu-items`,
    MENU_ITEM_BY_ID: (id: string) => `${base}/menu-items/${id}`,
    ORDERS: `${base}/orders`,
    ORDER_STATUS: (id: string) => `${base}/orders/${id}/status`,
    KITCHEN_ORDERS: `${base}/kitchen-orders`,
    COMPLETED_ORDERS: `${base}/completed-orders`,
    BILL_REQUESTS: `${base}/bill-requests`,
    BILL_REQUEST_STATUS: (id: string) => `${base}/bill-requests/${id}/status`,
    INVOICES: `${base}/invoices`,
    GENERATE_INVOICE: `${base}/invoices/generate`,
    CONFIRM_PAYMENT: (id: string) => `${base}/invoices/${id}/confirm-payment`,
    TABLES: `${base}/tables`,
    BULK_ADD_TABLES: `${base}/tables/bulk-add`,
    TABLE_STATUS: (tableNo: string | number) =>
      `${base}/tables/${encodeURIComponent(String(tableNo))}/status`,
  };
}

export function getPublicTenantApi(slug: string) {
  const key = slug.trim().toLowerCase();
  const cached = publicApiCache.get(key);
  if (cached) return cached;
  const created = createPublicTenantApi(key);
  publicApiCache.set(key, created);
  return created;
}

export function getManagerTenantApi(slug: string) {
  const key = slug.trim().toLowerCase();
  const cached = managerApiCache.get(key);
  if (cached) return cached;
  const created = createManagerTenantApi(key);
  managerApiCache.set(key, created);
  return created;
}

export const PLATFORM_API = {
  MY_RESTAURANTS: `/api/saas/my-restaurants`,
  ADMIN_OVERVIEW: `/api/saas/admin/overview`,
  ADMIN_RESTAURANTS: `/api/saas/admin/restaurants`,
  ADMIN_RESTAURANT_BY_ID: (id: string) => `/api/saas/admin/restaurants/${id}`,
  ADMIN_MEMBERSHIPS: `/api/saas/admin/memberships`,
  ADMIN_MEMBERSHIP_BY_ID: (id: string) => `/api/saas/admin/memberships/${id}`,
  ADMIN_INVITATIONS: `/api/saas/admin/invitations`,
  ADMIN_REVOKE_INVITATION: (id: string) => `/api/saas/admin/invitations/${id}/revoke`,
  VERIFY_INVITATION: (token: string) =>
    `/api/saas/invitations/verify?token=${encodeURIComponent(token)}`,
  ACCEPT_INVITATION: `/api/saas/invitations/accept`,
  REGISTER_WITH_INVITE: `/api/invitations/register`,
};

// Backwards-compatible default exports scoped to SAVOR
const savorPublic = getPublicTenantApi("savor");
const savorManager = getManagerTenantApi("savor");

export const API_ROUTES = {
  MENU_ITEMS: savorPublic.MENU_ITEMS,
  MENU_ITEM_BY_ID: savorManager.MENU_ITEM_BY_ID,
  CONFIRMED_ITEMS: savorPublic.ORDERS,
  CONFIRMED_ITEM_BY_ID: savorPublic.ORDER_BY_ID,
  ORDER_STATUS: savorManager.ORDER_STATUS,
  MANAGER_ORDERS: savorManager.ORDERS,
  COMPLETED_ORDERS: savorManager.COMPLETED_ORDERS,
  KITCHEN_ORDERS: savorManager.KITCHEN_ORDERS,
  BILL_REQUESTS: savorPublic.BILL_REQUESTS,
  ACTIVE_BILL_REQUEST: savorPublic.ACTIVE_BILL_REQUEST,
  BILL_REQUEST_STATUS: savorManager.BILL_REQUEST_STATUS,
  INVOICES: savorManager.INVOICES,
  GENERATE_INVOICE: savorManager.GENERATE_INVOICE,
  INVOICE_BY_SESSION: savorPublic.INVOICE_BY_SESSION,
  CONFIRM_PAYMENT: savorManager.CONFIRM_PAYMENT,
  TABLES: savorManager.TABLES,
  BULK_ADD_TABLES: savorManager.BULK_ADD_TABLES,
  TABLE_STATUS: savorManager.TABLE_STATUS,
  MANAGER_STATS: savorManager.STATS,
};
