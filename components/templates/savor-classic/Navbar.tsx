"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, Utensils, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/lib/cart-context";
import { buildThemeStyle, buildTenantPath } from "@/lib/theme";
import type { PublicRestaurantConfig } from "@/lib/types";

export default function SavorNavbar({
  restaurant,
}: {
  restaurant: PublicRestaurantConfig;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { itemCount } = useCart();
  const basePath = buildTenantPath(restaurant.slug);

  const navLinks = (restaurant.navbar?.links || [
    { label: "Home", path: "" },
    { label: "Menu", path: "/menu" },
    { label: "My Order", path: "/my-order" },
  ]).map((l) => ({
    name: l.label,
    href: buildTenantPath(restaurant.slug, l.path),
    isMyOrder: l.path === "/my-order",
  }));

  return (
    <header
      style={buildThemeStyle(restaurant.theme)}
      className="sticky top-0 z-50 w-full border-b border-border-soft bg-surface-warm/95 backdrop-blur-xl"
    >
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link href={basePath} className="flex items-center gap-3">
          {restaurant.logoUrl ? (
            <img
              src={restaurant.logoUrl}
              alt={restaurant.name}
              className="h-11 w-11 rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-primary text-accent-gold">
              <Utensils size={21} strokeWidth={1.8} />
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold tracking-[0.15em] text-brand-primary">
              {restaurant.shortName}
              <span className="text-accent-gold">.</span>
            </h1>
            {restaurant.navbar?.showTagline !== false && restaurant.tagline && (
              <p className="text-[9px] tracking-[0.25em] text-brand-muted uppercase">
                {restaurant.tagline}
              </p>
            )}
          </div>
        </Link>

        <div className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-brand-muted transition-colors duration-200 hover:text-accent-hover"
            >
              {link.isMyOrder ? (
                <span className="flex items-center gap-1.5">
                  <span>{link.name}</span>
                  {itemCount > 0 && (
                    <span
                      data-testid="navbar-order-badge"
                      className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-gold/20 px-1.5 text-xs font-bold text-brand-primary"
                    >
                      ({itemCount})
                    </span>
                  )}
                </span>
              ) : (
                link.name
              )}
            </Link>
          ))}
        </div>

        <Link
          href={buildTenantPath(restaurant.slug, restaurant.navbar?.ctaPath || "/menu")}
          className="hidden items-center gap-2 rounded-full bg-brand-primary px-6 py-2.5 text-sm font-medium text-white transition-all duration-300 hover:bg-accent-hover md:inline-flex"
        >
          {restaurant.navbar?.ctaLabel || "Explore Menu"}
          <ArrowUpRight size={16} />
        </Link>

        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-soft text-brand-primary transition-colors hover:bg-surface-cream md:hidden"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-border-soft bg-surface-warm md:hidden"
          >
            <div className="flex flex-col gap-1 px-5 py-5">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium text-brand-primary transition-colors hover:bg-surface-cream"
                >
                  <span>{link.name}</span>
                  {link.isMyOrder && itemCount > 0 && (
                    <span className="rounded-full bg-accent-gold/20 px-2 py-0.5 text-xs font-bold text-brand-primary">
                      ({itemCount})
                    </span>
                  )}
                </Link>
              ))}
              <Link
                href={buildTenantPath(restaurant.slug, restaurant.navbar?.ctaPath || "/menu")}
                onClick={() => setIsOpen(false)}
                className="mt-3 flex items-center justify-center gap-2 rounded-full bg-brand-primary px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                {restaurant.navbar?.ctaLabel || "Explore Menu"}
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
