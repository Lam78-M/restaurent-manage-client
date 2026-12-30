import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerRestaurantConfig } from "@/lib/server-restaurant";
import TemplateShell from "@/components/shared/TemplateShell";

async function PublicTenantLayoutInner({
  params,
  children,
}: {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
}) {
  const { slug } = await params;
  const result = await getServerRestaurantConfig(slug);

  if (result.status === "not_found") {
    notFound();
  }

  if (result.status === "suspended") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-warm p-6 text-center">
        <div className="max-w-md rounded-3xl border border-border-soft bg-surface-white p-8 shadow-md">
          <h1 className="text-2xl font-black text-brand-primary">{result.name}</h1>
          <p className="mt-3 text-sm text-brand-muted">{result.message}</p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full bg-brand-primary px-6 py-2.5 text-xs font-bold text-white"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return <TemplateShell restaurant={result.data}>{children}</TemplateShell>;
}

export default function PublicTenantLayout({
  params,
  children,
}: {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-surface-warm text-sm text-brand-muted">
          Loading restaurant...
        </div>
      }
    >
      <PublicTenantLayoutInner params={params}>{children}</PublicTenantLayoutInner>
    </Suspense>
  );
}
