"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Utensils,
  Tags,
  QrCode,
  ChartNoAxesCombined,
  Settings,
  Receipt,
  Table2,
  ChefHat,
  Menu,
  X,
  LogOut,
  Plus,
  Loader2,
  ExternalLink,
  Shield,
} from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSession, signOut } from "@/lib/auth-client";
import { RestaurantProvider } from "@/lib/restaurant-context";
import { buildThemeStyle, buildTenantPath } from "@/lib/theme";
import type { PublicRestaurantConfig } from "@/lib/types";

export default function ManagerDashboardShell({
  restaurant,
  role,
  children,
}: {
  restaurant: PublicRestaurantConfig;
  role: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { data: session } = useSession();

  const base = buildTenantPath(restaurant.slug, "/manager");
  const menuItems = [
    { label: "Overview", href: `${base}/overview`, icon: LayoutDashboard },
    { label: "Live Orders", href: `${base}/orders`, icon: ShoppingBag },
    { label: "Kitchen Display (KDS)", href: `${base}/kitchen`, icon: ChefHat },
    { label: "Billing & Invoices", href: `${base}/billing`, icon: Receipt },
    { label: "Table Management", href: `${base}/tables`, icon: Table2 },
    { label: "Categories", href: `${base}/categories`, icon: Tags },
    { label: "Menu Management", href: `${base}/manage-items`, icon: Utensils },
    { label: "Add New Item", href: `${base}/add-new-items`, icon: Plus },
    { label: "Completed Orders", href: `${base}/completed-orders`, icon: ChartNoAxesCombined },
    { label: "Sales Analytics", href: `${base}/analytics`, icon: ChartNoAxesCombined },
    { label: "Table QR Codes", href: `${base}/qr-codes`, icon: QrCode },
    { label: "Settings & Branding", href: `${base}/settings`, icon: Settings },
  ];

  const managerName = session?.user?.name || "Manager";
  const managerEmail = session?.user?.email || "";
  const initials =
    managerName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "RM";

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await signOut();
    } finally {
      window.location.href = `${base}/login`;
    }
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="mb-6 flex items-center gap-3 px-2 pt-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-gold text-brand-primary shadow-md">
          <ChefHat size={24} />
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold text-white">{restaurant.shortName}</h2>
          <p className="truncate text-[11px] text-brand-secondary">Manager Portal</p>
        </div>
      </div>

      <div className="mb-5 rounded-xl border border-white/10 bg-white/5 p-3">
        <p className="text-[10px] uppercase tracking-wider text-brand-secondary">Tenant</p>
        <p className="mt-0.5 truncate text-sm font-semibold text-white">{restaurant.name}</p>
        <p className="text-[10px] text-accent-gold uppercase mt-0.5">Role: {role}</p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-accent-gold font-bold text-brand-primary shadow-lg shadow-black/10"
                  : "text-brand-secondary hover:bg-brand-dark hover:text-white"
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
        {role === "super_admin" && (
          <Link
            href="/admin"
            className="mt-3 flex items-center gap-3 rounded-xl border border-accent-gold/30 px-3 py-2.5 text-sm font-bold text-accent-gold hover:bg-white/10"
          >
            <Shield size={18} />
            Super Admin Panel
          </Link>
        )}
      </nav>

      <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
        <Link
          href={buildTenantPath(restaurant.slug)}
          target="_blank"
          className="flex items-center justify-center gap-2 rounded-xl border border-white/15 py-2 text-xs font-semibold text-white/85 hover:bg-white/10"
        >
          <ExternalLink size={14} /> Open Public Site
        </Link>
        <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/5 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-gold text-xs font-bold text-brand-primary">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{managerName}</p>
            <p className="truncate text-[10px] text-brand-secondary">{managerEmail}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            title="Log Out"
            className="shrink-0 rounded-lg p-1.5 text-brand-secondary hover:bg-white/10 hover:text-white"
          >
            {isLoggingOut ? (
              <Loader2 size={16} className="animate-spin text-accent-gold" />
            ) : (
              <LogOut size={16} />
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <RestaurantProvider restaurant={restaurant}>
      <div style={buildThemeStyle(restaurant.theme)} className="min-h-screen bg-surface-warm text-text-main">
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-[268px] bg-brand-primary p-5 shadow-xl lg:block">
          {sidebar}
        </aside>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              className="fixed inset-0 z-50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setMobileOpen(false)}
              />
              <motion.aside
                className="absolute inset-y-0 left-0 w-[275px] bg-brand-primary p-5 shadow-2xl"
                initial={{ x: -275 }}
                animate={{ x: 0 }}
                exit={{ x: -275 }}
              >
                <div className="mb-3 flex justify-end">
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg p-1.5 text-white/80 hover:bg-white/10"
                  >
                    <X size={20} />
                  </button>
                </div>
                {sidebar}
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="lg:ml-[268px]">
          <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between border-b border-border-soft bg-surface-warm/95 px-5 backdrop-blur-xl md:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="rounded-lg p-2 text-brand-primary hover:bg-surface-cream lg:hidden"
                aria-label="Toggle Navigation Menu"
              >
                <Menu size={22} />
              </button>
              <div>
                <p className="font-bold text-text-main">{restaurant.name} Workspace</p>
                <p className="text-xs text-brand-muted">
                  Isolated tenant dashboard • /{restaurant.slug}
                </p>
              </div>
            </div>
          </header>

          <motion.div
            key={pathname}
            className="p-4 md:p-8"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </RestaurantProvider>
  );
}
