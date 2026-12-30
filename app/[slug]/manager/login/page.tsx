import { Suspense } from "react";
import Link from "next/link";
import { ChefHat, Loader2 } from "lucide-react";
import ManagerLoginForm from "@/components/shared/ManagerLoginForm";

async function ManagerLoginInner({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const label = slug.replace(/-/g, " ").toUpperCase();

  return (
    <div className="flex min-h-screen flex-col justify-between bg-gradient-to-br from-brand-primary via-[#1c2e25] to-[#121c17] p-4 sm:p-8">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between py-2 text-white/80">
        <Link href={`/${slug}`} className="flex items-center gap-2.5 text-white hover:text-accent-gold">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-gold text-brand-primary shadow-md">
            <ChefHat size={20} />
          </div>
          <span className="text-lg font-bold tracking-tight">{label}</span>
        </Link>
        <Link href={`/${slug}`} className="text-xs text-brand-secondary hover:text-white">
          ← Back to Public Site
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center py-8">
        <Suspense
          fallback={<Loader2 className="animate-spin text-accent-gold" size={32} />}
        >
          <ManagerLoginForm
            title={`${label} Manager`}
            subtitle="Authorized manager access only. Cross-tenant access is blocked server-side."
            defaultRedirect={`/${slug}/manager/overview`}
          />
        </Suspense>
      </main>

      <footer className="mx-auto w-full max-w-5xl py-3 text-center text-xs text-brand-secondary/60">
        © {new Date().getFullYear()} DineFlow Multi-Restaurant SaaS Platform
      </footer>
    </div>
  );
}

export default function TenantManagerLoginPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-brand-primary text-white">
          <Loader2 className="animate-spin text-accent-gold" size={32} />
        </div>
      }
    >
      <ManagerLoginInner params={params} />
    </Suspense>
  );
}
