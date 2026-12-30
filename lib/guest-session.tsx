"use client";

export interface GuestSessionInfo {
  guestId: string;
  tableNo: string;
  sessionId: string;
}

function getKeys(slug = "savor") {
  const clean = (slug || "savor").trim().toLowerCase();
  return {
    guestKey: `restaurant_guest_id:${clean}`,
    tableKey: `restaurant_table_no:${clean}`,
    sessionKey: `restaurant_session_id:${clean}`,
    prefix: clean.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6) || "RES",
  };
}

/**
 * Reads table & optional guest params from URL query string, saves them scoped to
 * the current restaurant slug in sessionStorage, and keeps old SAVOR QR codes working.
 */
export function initializeGuestSession(slug = "savor"): GuestSessionInfo | null {
  if (typeof window === "undefined") return null;

  const { guestKey, tableKey, sessionKey, prefix } = getKeys(slug);
  const params = new URLSearchParams(window.location.search);
  const demoGuest = params.get("demoGuest") || params.get("guest") || params.get("guestId");
  const tableParam = params.get("table") || params.get("tableNo") || params.get("tableId");

  let modified = false;

  if (tableParam) {
    const cleanTable = /^\d+$/.test(tableParam)
      ? tableParam.padStart(2, "0")
      : tableParam.trim().toUpperCase();
    sessionStorage.setItem(tableKey, cleanTable);
    params.delete("table");
    params.delete("tableNo");
    params.delete("tableId");
    modified = true;
  }

  if (demoGuest) {
    sessionStorage.setItem(guestKey, demoGuest);
    params.delete("demoGuest");
    params.delete("guest");
    params.delete("guestId");
    modified = true;
  }

  if (!sessionStorage.getItem(tableKey)) {
    sessionStorage.setItem(tableKey, "01");
  }

  let currentGuest = sessionStorage.getItem(guestKey);
  if (!currentGuest) {
    const randomGuest = `Guest-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    sessionStorage.setItem(guestKey, randomGuest);
    currentGuest = randomGuest;
  }

  const currentTable = sessionStorage.getItem(tableKey) || "01";

  let currentSession = sessionStorage.getItem(sessionKey);
  if (!currentSession) {
    currentSession = `SES-${prefix}-T${currentTable}-${Date.now().toString(36).toUpperCase()}`;
    sessionStorage.setItem(sessionKey, currentSession);
  }

  if (modified) {
    const newQuery = params.toString();
    const newUrl = newQuery
      ? `${window.location.pathname}?${newQuery}`
      : window.location.pathname;
    window.history.replaceState({}, "", newUrl);
  }

  return {
    guestId: currentGuest,
    tableNo: currentTable,
    sessionId: currentSession,
  };
}

export function getGuestId(slug = "savor"): string | null {
  if (typeof window === "undefined") return null;
  const { guestKey } = getKeys(slug);
  const existing = sessionStorage.getItem(guestKey);
  if (existing) return existing;
  const session = initializeGuestSession(slug);
  return session ? session.guestId : null;
}

export function getTableNo(slug = "savor"): string {
  if (typeof window === "undefined") return "01";
  const { tableKey } = getKeys(slug);
  const existing = sessionStorage.getItem(tableKey);
  if (existing) return existing;
  initializeGuestSession(slug);
  return sessionStorage.getItem(tableKey) || "01";
}

export function getSessionId(slug = "savor"): string {
  if (typeof window === "undefined") return "SES-DEFAULT";
  const { sessionKey } = getKeys(slug);
  const existing = sessionStorage.getItem(sessionKey);
  if (existing) return existing;
  const session = initializeGuestSession(slug);
  return session ? session.sessionId : "SES-DEFAULT";
}

export function getGuestSessionData(slug = "savor"): GuestSessionInfo {
  return {
    guestId: getGuestId(slug) || "Guest-Default",
    tableNo: getTableNo(slug),
    sessionId: getSessionId(slug),
  };
}

export function clearGuestSession(slug = "savor"): void {
  if (typeof window === "undefined") return;
  const { guestKey, tableKey, sessionKey } = getKeys(slug);
  sessionStorage.removeItem(guestKey);
  sessionStorage.removeItem(tableKey);
  sessionStorage.removeItem(sessionKey);
}

export function startNewSession(slug = "savor", tableNo?: string): GuestSessionInfo {
  if (typeof window === "undefined") {
    return { guestId: "Guest", tableNo: "01", sessionId: "SES-NEW" };
  }
  const { guestKey, tableKey, sessionKey, prefix } = getKeys(slug);
  const table = tableNo || sessionStorage.getItem(tableKey) || "01";
  const newGuest = `Guest-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
  const newSession = `SES-${prefix}-T${table}-${Date.now().toString(36).toUpperCase()}`;

  sessionStorage.setItem(tableKey, table);
  sessionStorage.setItem(guestKey, newGuest);
  sessionStorage.setItem(sessionKey, newSession);

  return {
    guestId: newGuest,
    tableNo: table,
    sessionId: newSession,
  };
}
