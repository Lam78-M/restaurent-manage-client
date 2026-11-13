"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Utensils,
  QrCode,
  Users,
  ChartNoAxesCombined,
  Settings,
  Store,
  CreditCard,
  Receipt,
  Table2,
  ChefHat,
  Menu,
  X,
  Bell,
  LogOut,
  Plus,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSession, signOut } from "@/lib/auth-client";

type Role = "manager" | "admin";

const managerMenu = [
  { label: "Overview", href: "/restaurant-dashboard/manager/overview", icon: LayoutDashboard },
  { label: "Live Orders", href: "/restaurant-dashboard/manager/orders", icon: ShoppingBag },
  { label: "Kitchen Display (KDS)", href: "/restaurant-dashboard/manager/kitchen", icon: ChefHat },
  { label: "Billing & Invoices", href: "/restaurant-dashboard/manager/billing", icon: Receipt },
  { label: "Table Management", href: "/restaurant-dashboard/manager/tables", icon: Table2 },
  { label: "Menu Management", href: "/restaurant-dashboard/manager/manage-items", icon: Utensils },
  { label: "Add New Item", href: "/restaurant-dashboard/manager/add-new-items", icon: Plus },
  { label: "Completed Orders", href: "/restaurant-dashboard/manager/completed-orders", icon: ChartNoAxesCombined },
  { label: "Sales Analytics", href: "/restaurant-dashboard/manager/analytics", icon: ChartNoAxesCombined },
  { label: "Table QR Codes", href: "/restaurant-dashboard/manager/qr-codes", icon: QrCode },
  { label: "Settings", href: "/restaurant-dashboard/manager/settings", icon: Settings },
];

const adminMenu = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { label: "Restaurants", href: "/dashboard/admin/restaurants", icon: Store },
  { label: "Managers", href: "/dashboard/admin/managers", icon: Users },
  { label: "Subscriptions", href: "/dashboard/admin/subscriptions", icon: CreditCard },
  { label: "Payments", href: "/dashboard/admin/payments", icon: Receipt },
  { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
  { label: "Analytics", href: "/dashboard/admin/analytics", icon: ChartNoAxesCombined },
  { label: "Settings", href: "/dashboard/admin/settings", icon: Settings },
];

interface DashboardShellProps {
  role: Role;
  children: React.ReactNode;
}

export default function DashboardShell({
  role,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { data: session } = useSession();

  // If on login/registration route, render without dashboard shell
  const isAuthPage =
    pathname === "/restaurant-dashboard/admin" ||
    pathname === "/restaurant/dashboard/admin";

  if (isAuthPage) {
    return <>{children}</>;
  }

  const isManager = role === "manager";
  const menuItems = isManager ? managerMenu : adminMenu;

  const managerName = session?.user?.name || (isManager ? "Restaurant Manager" : "Super Admin");
  const managerEmail = session?.user?.email || (isManager ? "manager@dineflow.com" : "admin@dineflow.com");
  const initials = managerName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || (isManager ? "RM" : "SA");

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await signOut();
    } catch (err) {
      console.error("SignOut error:", err);
    } finally {
      window.location.href = "/restaurant/dashboard/admin";
    }
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="mb-10 flex items-center gap-3 px-2 pt-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-gold text-brand-primary shadow-md">
          <ChefHat size={25} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">DineFlow</h2>
          <p className="text-xs text-brand-secondary">
            Restaurant SaaS Platform
          </p>
        </div>
      </div>

      {/* Role */}
      <div className="mb-6 rounded-xl border border-white/10 bg-white/5 p-3">
        <p className="text-xs text-brand-secondary">CURRENT WORKSPACE</p>
        <p className="mt-1 font-semibold capitalize text-white">
          {isManager ? "Restaurant Manager" : "Platform Admin"}
        </p>
      </div>

      {/* Navigation */}
      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-brand-secondary">
        Main Menu
      </p>

      <nav className="flex-1 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== (isManager ? "/restaurant-dashboard" : "/dashboard/admin") &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                active
                  ? "bg-accent-gold text-brand-primary shadow-lg shadow-black/10 font-bold"
                  : "text-brand-secondary hover:bg-brand-dark hover:text-white"
              }`}
            >
              <Icon size={19} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Profile & Logout */}
      <div className="mt-6 border-t border-white/10 pt-5">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3 border border-white/5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-gold font-bold text-brand-primary text-sm shadow-sm">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {managerName}
            </p>
            <p className="truncate text-xs text-brand-secondary">
              {managerEmail}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            title="Log Out"
            className="p-1.5 rounded-lg text-brand-secondary hover:text-status-danger-text hover:bg-white/10 transition shrink-0 disabled:opacity-50"
          >
            {isLoggingOut ? (
              <Loader2 size={18} className="animate-spin text-accent-gold" />
            ) : (
              <LogOut size={18} />
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-warm">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-[270px] bg-brand-primary p-5 lg:block shadow-xl z-20">
        {sidebar}
      </aside>

      {/* Mobile Sidebar */}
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
              className="absolute inset-y-0 left-0 w-[280px] bg-brand-primary p-5 shadow-2xl"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <div className="mb-5 flex justify-end">
                <button
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                >
                  <X size={22} />
                </button>
              </div>
              {sidebar}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="lg:ml-[270px]">
        <header className="sticky top-0 z-30 flex h-[75px] items-center justify-between border-b border-border-soft bg-surface-warm/95 px-5 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-brand-primary hover:bg-surface-cream lg:hidden"
              aria-label="Toggle Navigation Menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <p className="font-bold text-text-main">
                {isManager ? "Restaurant Workspace" : "Admin Workspace"}
              </p>
              <p className="text-xs text-brand-muted">
                Welcome back! Here&apos;s your live operations overview.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="relative rounded-xl border border-border-soft p-2.5 text-brand-primary transition-colors hover:bg-surface-cream"
              title="Notifications"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent-gold" />
            </button>
          </div>
        </header>

        <motion.div
          key={pathname}
          className="p-5 md:p-8"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
