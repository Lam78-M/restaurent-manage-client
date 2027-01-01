import { Suspense } from "react";
import Link from "next/link";
import { Shield, Loader2 } from "lucide-react";
import ManagerLoginForm from "@/components/shared/ManagerLoginForm";

export const metadata = {
  title: "Super Admin Sign In | DineFlow SaaS",
  description: "Platform owner login for managing restaurants, subscriptions, and managers.",
};

export default function SuperAdminLoginPage() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-gradient-to-br from-[#0f172a] via-[#17251e] to-[#0b1116] p-4 sm:p-8">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between py-2 text-white/80">
        <Link href="/" className="flex items-center gap-2.5 text-white hover:text-accent-gold">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-gold text-brand-primary shadow-md">
            <Shield size={20} />
          </div>
          <span className="text-lg font-bold tracking-tight">DineFlow Admin</span>
        </Link>
        <Link href="/" className="text-xs text-brand-secondary hover:text-white">
          ← Back to Home
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center py-8">
        <Suspense
          fallback={<Loader2 className="animate-spin text-accent-gold" size={32} />}
        >
          <ManagerLoginForm
            title="Super Admin Portal"
            subtitle="Platform owner access only. Create restaurants, invite managers, and suspend or activate accounts."
            defaultRedirect="/admin"
          />
        </Suspense>
      </main>

      <footer className="mx-auto w-full max-w-5xl py-3 text-center text-xs text-brand-secondary/60">
        © 2026 DineFlow Multi-Restaurant SaaS Platform
      </footer>
    </div>
  );
}
