import { Suspense } from "react";
import ManagerAuthForm from "@/components/Dashboard-admin/ManagerAuthForm";
import { ChefHat, Loader2 } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Manager Portal | DineFlow Restaurant Management",
  description: "Secure login and registration for restaurant managers",
};

export default function ManagerAdminAuthPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-primary via-[#1c2e25] to-[#121c17] flex flex-col justify-between p-4 sm:p-6 md:p-8">
      {/* Top bar with home link */}
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between py-2 text-white/80">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-white hover:text-accent-gold transition"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-gold text-brand-primary shadow-md">
            <ChefHat size={20} />
          </div>
          <span className="font-bold text-lg tracking-tight">DineFlow</span>
        </Link>

        <div className="text-xs text-brand-secondary hidden sm:block">
          Restaurant Management System
        </div>
      </header>

      {/* Main card */}
      <main className="flex-1 flex items-center justify-center py-8">
        <Suspense
          fallback={
            <div className="flex flex-col items-center justify-center p-12 text-white">
              <Loader2 className="animate-spin text-accent-gold" size={32} />
              <p className="mt-3 text-sm text-brand-secondary">
                Loading Manager Portal...
              </p>
            </div>
          }
        >
          <ManagerAuthForm />
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-5xl mx-auto text-center py-3 text-xs text-brand-secondary/60">
        &copy; 2026 DineFlow SaaS. All restaurant manager rights reserved.
      </footer>
    </div>
  );
}
