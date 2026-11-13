"use client";

import { useSession } from "@/lib/auth-client";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChefHat, Loader2, Lock } from "lucide-react";

export default function ManagerAuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isAuthPage =
    pathname === "/restaurant/dashboard/admin" ||
    pathname === "/restaurant-dashboard/admin";

  useEffect(() => {
    if (!mounted || isPending) return;

    if (!session?.user && !isAuthPage) {
      const redirectUrl = `/restaurant/dashboard/admin?redirect=${encodeURIComponent(
        pathname
      )}`;
      router.replace(redirectUrl);
    }
  }, [mounted, session, isPending, pathname, router, isAuthPage]);

  // If on login/auth page, render immediately
  if (isAuthPage) {
    return <>{children}</>;
  }

  // During initial mount or session verification
  if (!mounted || isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-warm p-6">
        <div className="flex flex-col items-center gap-4 bg-surface-white p-8 rounded-3xl border border-border-soft shadow-xl max-w-sm w-full text-center">
          <div className="relative">
            <div className="h-16 w-16 rounded-2xl bg-brand-primary flex items-center justify-center text-accent-gold shadow-md">
              <ChefHat size={32} />
            </div>
            <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-accent-gold flex items-center justify-center text-brand-primary border-2 border-white">
              <Lock size={12} />
            </div>
          </div>
          <div>
            <h3 className="font-bold text-lg text-text-main">DineFlow Manager</h3>
            <p className="text-xs text-brand-secondary mt-1">
              Verifying authorized manager session...
            </p>
          </div>
          <Loader2 className="animate-spin text-accent-gold mt-2" size={26} />
        </div>
      </div>
    );
  }

  // If unauthenticated on a protected route, hold rendering until redirect fires
  if (!session?.user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-warm p-6">
        <div className="flex flex-col items-center gap-3 bg-surface-white p-8 rounded-3xl border border-border-soft shadow-xl max-w-sm w-full text-center">
          <div className="h-14 w-14 rounded-2xl bg-status-danger-bg border border-status-danger-border flex items-center justify-center text-status-danger-text">
            <Lock size={26} />
          </div>
          <h3 className="font-bold text-base text-text-main">
            Authentication Required
          </h3>
          <p className="text-xs text-brand-secondary">
            Redirecting to Manager Login...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

