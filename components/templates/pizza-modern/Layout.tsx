"use client";

import Link from "next/link";
import { Flame, ShoppingBag, ArrowRight, Sparkles, Clock } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { buildTenantPath, buildThemeStyle } from "@/lib/theme";
import type { MenuItem, PublicRestaurantConfig } from "@/lib/types";

export function PizzaNavbar({
  restaurant,
}: {
  restaurant: PublicRestaurantConfig;
}) {
  const { itemCount, cartTotal } = useCart();
  const basePath = buildTenantPath(restaurant.slug);
  const currency = restaurant.settings?.currency || "৳";

  return (
    <header
      style={buildThemeStyle(restaurant.theme)}
      className="sticky top-0 z-50 border-b border-white/10 bg-[#1b110f]/95 text-white backdrop-blur-xl"
    >
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href={basePath} className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-gold text-white shadow-lg shadow-[#d94b2b]/40">
            <Flame size={20} />
          </div>
          <div className="leading-none">
            <span className="block text-lg font-black tracking-wider text-white">
              {restaurant.shortName}
            </span>
            <span className="block text-[9px] font-semibold tracking-[0.22em] text-brand-secondary uppercase mt-0.5">
              {restaurant.tagline}
            </span>
          </div>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {(restaurant.navbar?.links || []).map((link) => (
            <Link
              key={link.path}
              href={buildTenantPath(restaurant.slug, link.path)}
              className="text-xs font-bold uppercase tracking-[0.16em] text-white/80 transition hover:text-accent-gold"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Link
          href={`${basePath}/my-order`}
          className="inline-flex items-center gap-2 rounded-full bg-accent-gold px-4 py-2 text-xs font-black text-white shadow-md transition hover:bg-accent-hover"
        >
          <ShoppingBag size={15} />
          <span>{itemCount}</span>
          {cartTotal > 0 && (
            <span className="hidden border-l border-white/30 pl-2 sm:inline">
              {currency}
              {cartTotal.toFixed(0)}
            </span>
          )}
        </Link>
      </nav>
    </header>
  );
}

export function PizzaFooter({
  restaurant,
}: {
  restaurant: PublicRestaurantConfig;
}) {
  const basePath = buildTenantPath(restaurant.slug);
  return (
    <footer
      style={buildThemeStyle(restaurant.theme)}
      className="bg-[#1b110f] text-white/80 border-t border-white/10"
    >
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5 text-white">
              <Flame className="text-accent-gold" size={22} />
              <span className="text-xl font-black tracking-wider">{restaurant.name}</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-brand-secondary">
              {restaurant.footer?.description}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <h4 className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-accent-gold">
              <Clock size={14} /> Oven Hours
            </h4>
            <div className="mt-3 space-y-2 text-sm">
              {(restaurant.openingHours || []).map((entry) => (
                <div key={entry.day} className="flex justify-between gap-4">
                  <span className="text-brand-secondary">{entry.day}</span>
                  <span className="font-bold text-white">{entry.hours}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col justify-between gap-4">
            <div className="text-sm space-y-1">
              <p className="font-bold text-white">{restaurant.contact?.address}</p>
              <p className="text-brand-secondary">{restaurant.contact?.phone}</p>
              <p className="text-brand-secondary">{restaurant.contact?.email}</p>
            </div>
            <Link
              href={`${basePath}/manager/overview`}
              className="text-xs font-bold uppercase tracking-widest text-white/50 hover:text-accent-gold"
            >
              Staff / Manager Portal →
            </Link>
          </div>
        </div>
        <div className="mt-10 border-t border-white/10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/40">
          <span>© {new Date().getFullYear()} {restaurant.footer?.copyrightName}.</span>
          <span>{restaurant.footer?.bottomNote}</span>
        </div>
      </div>
    </footer>
  );
}

export function PizzaHomePage({
  restaurant,
  featuredItems,
  loading,
  onQuickAdd,
}: {
  restaurant: PublicRestaurantConfig;
  featuredItems: MenuItem[];
  loading: boolean;
  onQuickAdd: (item: MenuItem) => void;
}) {
  const basePath = buildTenantPath(restaurant.slug);
  const currency = restaurant.settings?.currency || "৳";

  return (
    <div className="bg-surface-warm text-text-main">
      {/* Bold Dark Editorial Brick-Oven Hero */}
      <section className="relative overflow-hidden bg-[#1b110f] text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-20">
          <div>
            {restaurant.hero?.badge && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d94b2b]/40 bg-[#d94b2b]/15 px-3.5 py-1 text-xs font-bold text-[#ff8b6b]">
                <Flame size={13} /> {restaurant.hero.badge}
              </span>
            )}
            <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl leading-[1.05]">
              {restaurant.hero?.headline || restaurant.name}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-secondary">
              {restaurant.hero?.subheadline}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`${basePath}/menu`}
                className="inline-flex items-center gap-2 rounded-full bg-accent-gold px-7 py-3.5 text-sm font-black text-white shadow-xl shadow-[#d94b2b]/30 transition hover:bg-accent-hover"
              >
                {restaurant.hero?.primaryCtaLabel || "View Pizza Menu"}
                <ArrowRight size={17} />
              </Link>
              <Link
                href={`${basePath}/my-order`}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
              >
                {restaurant.hero?.secondaryCtaLabel || "My Order"}
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {(restaurant.hero?.highlights || []).map((h) => (
                <div key={h.title}>
                  <p className="text-sm font-black text-accent-gold">{h.title}</p>
                  <p className="mt-0.5 text-[11px] text-white/60">{h.subtitle}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center">
            <img
              src={restaurant.hero?.imageUrl || "/images/pizza/hero-pizza.svg"}
              alt={restaurant.name}
              className="w-full max-w-[440px] drop-shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Featured Pies Strip */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-black uppercase tracking-widest text-accent-gold">
              <Sparkles size={13} /> Straight From The Oven
            </span>
            <h2 className="mt-1 text-3xl font-black text-brand-primary">
              House Signature Pies
            </h2>
          </div>
          <Link
            href={`${basePath}/menu`}
            className="text-sm font-black text-accent-gold hover:underline"
          >
            Explore Full Menu →
          </Link>
        </div>

        {loading ? (
          <p className="py-10 text-sm text-brand-muted">Loading wood-fired specials...</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {featuredItems.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-border-soft bg-surface-white p-5 shadow-sm transition hover:border-accent-gold"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        item.foodType === "Non-Veg" ? "bg-red-600" : "bg-emerald-600"
                      }`}
                    />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                      {item.category}
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-black text-brand-primary">{item.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-brand-muted">
                    {item.description}
                  </p>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-lg font-black text-accent-gold">
                      {currency}
                      {item.discountPrice ?? item.price}
                    </span>
                    {item.discountPrice != null && (
                      <span className="text-xs text-brand-muted line-through">
                        {currency}
                        {item.price}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => onQuickAdd(item)}
                  className="shrink-0 rounded-full bg-brand-primary px-4 py-2.5 text-xs font-black text-white transition hover:bg-accent-gold cursor-pointer"
                >
                  + Add
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
