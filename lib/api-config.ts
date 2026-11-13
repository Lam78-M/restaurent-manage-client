// Centralized API configuration for QR Code Menu system

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const API_ROUTES = {
  // Menu
  MENU_ITEMS: `${API_BASE_URL}/api/menu-items`,
  MENU_ITEM_BY_ID: (id: string) => `${API_BASE_URL}/api/menu-items/${id}`,

  // Orders
  CONFIRMED_ITEMS: `${API_BASE_URL}/api/confirmed-items`,
  CONFIRMED_ITEM_BY_ID: (id: string) => `${API_BASE_URL}/api/confirmed-items/${id}`,
  ORDER_STATUS: (id: string) => `${API_BASE_URL}/api/confirmed-items/${id}/status`,
  MANAGER_ORDERS: `${API_BASE_URL}/api/manager/confirmed-items`,
  COMPLETED_ORDERS: `${API_BASE_URL}/api/manager/completed-orders`,

  // Kitchen
  KITCHEN_ORDERS: `${API_BASE_URL}/api/kitchen/orders`,

  // Billing & Invoices
  BILL_REQUESTS: `${API_BASE_URL}/api/bill-requests`,
  ACTIVE_BILL_REQUEST: `${API_BASE_URL}/api/bill-requests/active`,
  BILL_REQUEST_STATUS: (id: string) => `${API_BASE_URL}/api/bill-requests/${id}/status`,
  INVOICES: `${API_BASE_URL}/api/invoices`,
  GENERATE_INVOICE: `${API_BASE_URL}/api/invoices/generate`,
  INVOICE_BY_SESSION: (sessionId: string) => `${API_BASE_URL}/api/invoices/session/${sessionId}`,
  CONFIRM_PAYMENT: (id: string) => `${API_BASE_URL}/api/invoices/${id}/confirm-payment`,

  // Tables
  TABLES: `${API_BASE_URL}/api/tables`,
  BULK_ADD_TABLES: `${API_BASE_URL}/api/tables/bulk-add`,
  TABLE_STATUS: (tableNo: string | number) => `${API_BASE_URL}/api/tables/${tableNo}/status`,
  COMPLETE_SESSION: `${API_BASE_URL}/api/sessions/complete`,

  // Overview Stats
  MANAGER_STATS: `${API_BASE_URL}/api/manager/stats`,
};

