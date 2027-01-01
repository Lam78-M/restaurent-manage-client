import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { signInternalBridgeToken } from "@/lib/internal-token";

const BACKEND_BASE_URL = (
  process.env.API_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000"
).replace(/\/$/, "");

function requiresAuthentication(pathSegments: string[]): boolean {
  const joined = pathSegments.join("/");
  if (joined === "my-restaurants") return true;
  if (joined === "invitations/accept") return true;
  if (pathSegments[0] === "admin") return true;
  if (pathSegments[0] === "r" && pathSegments[2] === "manager") return true;
  return false;
}

async function handleProxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await context.params;
    const apiPath = path.join("/");
    const search = req.nextUrl.search || "";
    const targetUrl = `${BACKEND_BASE_URL}/api/${apiPath}${search}`;

    const needsAuth = requiresAuthentication(path);
    const forwardHeaders = new Headers();
    const contentType = req.headers.get("content-type");
    if (contentType) forwardHeaders.set("content-type", contentType);

    // Only hit MongoDB/Better Auth session store for protected endpoints!
    // Keeps public customer menu & order endpoints fast and avoids double DB load.
    if (needsAuth) {
      // NEVER trust any client-supplied Authorization header!
      const session = await auth.api.getSession({ headers: await headers() });

      if (!session?.user) {
        return NextResponse.json(
          { success: false, code: "UNAUTHORIZED", message: "Please sign in to continue." },
          { status: 401 }
        );
      }

      const userWithRole = session.user as typeof session.user & { platformRole?: string };
      const bridgeToken = signInternalBridgeToken({
        sub: session.user.id,
        email: session.user.email,
        name: session.user.name || "User",
        platformRole: userWithRole.platformRole || "user",
      });
      forwardHeaders.set("authorization", `Bearer ${bridgeToken}`);
    }

    const method = req.method.toUpperCase();
    const hasBody = !["GET", "HEAD", "OPTIONS"].includes(method);
    const body = hasBody ? await req.arrayBuffer() : undefined;

    const upstream = await fetch(targetUrl, {
      method,
      headers: forwardHeaders,
      body: hasBody ? body : undefined,
      cache: "no-store",
    });

    const responseText = await upstream.text();
    return new NextResponse(responseText, {
      status: upstream.status,
      headers: {
        "content-type": upstream.headers.get("content-type") || "application/json",
      },
    });
  } catch (error) {
    console.error("BFF proxy error:", error);
    return NextResponse.json(
      { success: false, message: "Could not reach backend API server." },
      { status: 502 }
    );
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
