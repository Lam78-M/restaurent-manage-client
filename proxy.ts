import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js 16 Proxy:
 * Preserves legacy SAVOR URLs & old QR code routes while keeping `/` rendering SAVOR directly.
 * Note: Real authentication & tenant authorization are enforced in server layouts & Express API.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/menu") {
    return NextResponse.redirect(new URL(`/savor/menu${search}`, request.url));
  }
  if (pathname === "/customers-order") {
    return NextResponse.redirect(new URL(`/savor/my-order${search}`, request.url));
  }
  if (
    pathname === "/restaurant/dashboard/admin" ||
    pathname === "/restaurant-dashboard/admin"
  ) {
    return NextResponse.redirect(new URL(`/savor/manager/login${search}`, request.url));
  }
  if (pathname === "/restaurant/dashboard/admin/overview") {
    return NextResponse.redirect(new URL(`/savor/manager/overview${search}`, request.url));
  }
  if (pathname === "/restaurant-dashboard" || pathname === "/restaurant-dashboard/manager") {
    return NextResponse.redirect(new URL(`/savor/manager/overview${search}`, request.url));
  }
  if (pathname.startsWith("/restaurant-dashboard/manager/")) {
    const rest = pathname.replace("/restaurant-dashboard/manager/", "");
    return NextResponse.redirect(new URL(`/savor/manager/${rest}${search}`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/menu",
    "/customers-order",
    "/restaurant/dashboard/:path*",
    "/restaurant-dashboard/:path*",
  ],
};
