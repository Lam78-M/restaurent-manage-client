import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ShieldAlert, Loader2 } from "lucide-react";
import { auth } from "@/lib/auth";
import { checkServerManagerAccess } from "@/lib/server-restaurant";
import ManagerDashboardShell from "@/components/shared/ManagerDashboardShell";

async function ManagerAuthLayoutInner({
  params,
  children,
}: {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
}) {
  const { slug } = await params;
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect(`/${slug}/manager/login?redirect=${encodeURIComponent(`/${slug}/manager/overview`)}`);
  }

  const access = await checkServerManagerAccess({
    userId: session.user.id,
    email: session.user.email,
    slug,
  });

  if (!access.allowed || !access.restaurant) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-warm p-6 text-center">
        <div className="w-full max-w-md rounded-3xl border border-status-danger-border bg-surface-white p-8 shadow-xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-status-danger-bg text-status-danger-text">
            <ShieldAlert size={28} />
          </div>
          <h1 className="text-xl font-black text-text-main">
            {access.reason === "not_found"
              ? "Restaurant Not Found"
              : access.reason === "suspended"
              ? "Restaurant Account Suspended"
              : "403 — Access Denied"}
          </h1>
          <p className="mt-2 text-xs text-brand-muted">
            {access.reason === "not_found"
              ? `No restaurant exists for '/${slug}'.`
              : access.reason === "suspended"
              ? "This restaurant is currently suspended. Please contact your Super Admin."
              : `Your account (${session.user.email}) does not have active manager permission for '${slug}'. Cross-tenant access is blocked.`}
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <Link
              href={`/${slug}/manager/login`}
              className="rounded-xl bg-brand-primary px-4 py-2.5 text-xs font-bold text-white"
            >
              Sign In with Authorized Account
            </Link>
            <Link
              href={`/${slug}`}
              className="rounded-xl border border-border-soft px-4 py-2.5 text-xs font-semibold text-brand-muted"
            >
              Go to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ManagerDashboardShell restaurant={access.restaurant} role={access.role || "manager"}>
      {children}
    </ManagerDashboardShell>
  );
}

export default function TenantManagerDashboardLayout({
  params,
  children,
}: {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-surface-warm">
          <Loader2 className="animate-spin text-accent-gold" size={28} />
        </div>
      }
    >
      <ManagerAuthLayoutInner params={params}>{children}</ManagerAuthLayoutInner>
    </Suspense>
  );
}
