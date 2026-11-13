"use client";

const GUEST_ID_KEY = "restaurant_guest_id";
const TABLE_NO_KEY = "restaurant_table_no";
const SESSION_ID_KEY = "restaurant_session_id";

export interface GuestSessionInfo {
  guestId: string;
  tableNo: string;
  sessionId: string;
}

/**
 * URL থেকে Demo Guest ID ও Table Number সংগ্রহ করে
 * sessionStorage-এ সংরক্ষণ করে এবং পরিষ্কার করে।
 */
export function initializeGuestSession(): GuestSessionInfo | null {
  if (typeof window === "undefined") return null;

  const params = new URLSearchParams(window.location.search);
  const demoGuest = params.get("demoGuest") || params.get("guest") || params.get("guestId");
  const tableParam = params.get("table") || params.get("tableNo") || params.get("tableId");

  let modified = false;

  // Table handling
  if (tableParam) {
    sessionStorage.setItem(TABLE_NO_KEY, tableParam);
    params.delete("table");
    params.delete("tableNo");
    params.delete("tableId");
    modified = true;
  }

  // Guest handling
  if (demoGuest) {
    sessionStorage.setItem(GUEST_ID_KEY, demoGuest);
    params.delete("demoGuest");
    params.delete("guest");
    params.delete("guestId");
    modified = true;
  }

  // Ensure default table if absent
  if (!sessionStorage.getItem(TABLE_NO_KEY)) {
    sessionStorage.setItem(TABLE_NO_KEY, "01");
  }

  // Ensure guest ID exists
  let currentGuest = sessionStorage.getItem(GUEST_ID_KEY);
  if (!currentGuest) {
    const randomGuest = `Guest-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    sessionStorage.setItem(GUEST_ID_KEY, randomGuest);
    currentGuest = randomGuest;
  }

  const currentTable = sessionStorage.getItem(TABLE_NO_KEY) || "01";

  // Ensure unique session ID exists for this table visit
  let currentSession = sessionStorage.getItem(SESSION_ID_KEY);
  if (!currentSession) {
    currentSession = `SES-T${currentTable}-${Date.now().toString(36).toUpperCase()}`;
    sessionStorage.setItem(SESSION_ID_KEY, currentSession);
  }

  // Clean URL parameters cleanly without reloading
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

/**
 * বর্তমানে সংরক্ষিত Guest ID পাওয়া (Preserving original contract)
 */
export function getGuestId(): string | null {
  if (typeof window === "undefined") return null;
  let guestId = sessionStorage.getItem(GUEST_ID_KEY);
  if (!guestId) {
    const session = initializeGuestSession();
    return session ? session.guestId : null;
  }
  return guestId;
}

/**
 * বর্তমানে সংরক্ষিত Table Number পাওয়া
 */
export function getTableNo(): string {
  if (typeof window === "undefined") return "01";
  let tableNo = sessionStorage.getItem(TABLE_NO_KEY);
  if (!tableNo) {
    initializeGuestSession();
    tableNo = sessionStorage.getItem(TABLE_NO_KEY);
  }
  return tableNo || "01";
}

/**
 * বর্তমানে সংরক্ষিত Session ID পাওয়া
 */
export function getSessionId(): string {
  if (typeof window === "undefined") return "SES-DEFAULT";
  let sessionId = sessionStorage.getItem(SESSION_ID_KEY);
  if (!sessionId) {
    const session = initializeGuestSession();
    return session ? session.sessionId : "SES-DEFAULT";
  }
  return sessionId;
}

/**
 * সমগ্র Guest Session ডাটা একসাথে পাওয়া
 */
export function getGuestSessionData(): GuestSessionInfo {
  return {
    guestId: getGuestId() || "Guest-Default",
    tableNo: getTableNo(),
    sessionId: getSessionId(),
  };
}

/**
 * Guest Session মুছে ফেলা (Preserving original contract)
 */
export function clearGuestSession(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(GUEST_ID_KEY);
  sessionStorage.removeItem(TABLE_NO_KEY);
  sessionStorage.removeItem(SESSION_ID_KEY);
}

/**
 * নতুন সেশন তৈরি করা (যেমন বিল পরিশোধের পর)
 */
export function startNewSession(tableNo?: string): GuestSessionInfo {
  if (typeof window === "undefined") {
    return { guestId: "Guest", tableNo: "01", sessionId: "SES-NEW" };
  }
  const table = tableNo || sessionStorage.getItem(TABLE_NO_KEY) || "01";
  const newGuest = `Guest-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
  const newSession = `SES-T${table}-${Date.now().toString(36).toUpperCase()}`;

  sessionStorage.setItem(TABLE_NO_KEY, table);
  sessionStorage.setItem(GUEST_ID_KEY, newGuest);
  sessionStorage.setItem(SESSION_ID_KEY, newSession);

  return {
    guestId: newGuest,
    tableNo: table,
    sessionId: newSession,
  };
}
