"use client";

import Link from "next/link";
import { Leaf, ShoppingBag, ArrowRight, Sparkles, Clock } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { buildTenantPath, buildThemeStyle } from "@/lib/theme";
import type { MenuItem, PublicRestaurantConfig } from "@/lib/types";

export function JuiceNavbar({
  restaurant,
}: {
  restaurant: PublicRestaurantConfig;
}) {
  const { itemCount } = useCart();
  const basePath = buildTenantPath(restaurant.slug);

  return (
    <div style={buildThemeStyle(restaurant.theme)} className="sticky top-0 z-50 px-4 pt-3 pb-2">
      <nav className="mx-auto flex h-[66px] max-w-6xl items-center justify-between rounded-full border border-border-soft bg-surface-white/90 px-5 shadow-lg shadow-emerald-950/5 backdrop-blur-xl">
        <Link href={basePath} className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-primary text-[#fde68a]">
            <Leaf size={18} />
          </div>
          <span className="text-base font-black tracking-tight text-brand-primary">
            {restaurant.shortName}
          </span>
        </Link>

        <div className="hidden items-center gap-2 rounded-full bg-surface-cream p-1 md:flex">
          {(restaurant.navbar?.links || []).map((link) => (
            <Link
              key={link.path}
              href={buildTenantPath(restaurant.slug, link.path)}
              className="rounded-full px-4 py-1.5 text-xs font-bold text-brand-primary transition hover:bg-surface-white"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Link
          href={`${basePath}/my-order`}
          className="inline-flex items-center gap-2 rounded-full bg-accent-gold px-4 py-2 text-xs font-black text-brand-primary shadow-sm transition hover:bg-accent-hover hover:text-white"
        >
          <ShoppingBag size={14} />
          <span>Bag ({itemCount})</span>
        </Link>
      </nav>
    </div>
  );
}

export function JuiceFooter({
  restaurant,
}: {
  restaurant: PublicRestaurantConfig;
}) {
  const basePath = buildTenantPath(restaurant.slug);
  return (
    <footer
      style={buildThemeStyle(restaurant.theme)}
      className="border-t border-border-soft bg-surface-cream text-text-main"
    >
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-md">
            <div className="flex items-center gap-2 text-brand-primary">
              <Leaf size={20} className="text-accent-gold" />
              <span className="text-lg font-black">{restaurant.name}</span>
            </div>
            <p className="mt-2 text-sm text-brand-muted">{restaurant.footer?.description}</p>
          </div>
          <div className="text-sm text-brand-muted space-y-1 md:text-right">
            <p className="font-bold text-brand-primary">{restaurant.contact?.address}</p>
            <p>{restaurant.contact?.phone}</p>
            <Link
              href={`${basePath}/manager/overview`}
              className="inline-block pt-2 text-xs font-bold text-brand-primary underline"
            >
              Manager Portal
            </Link>
          </div>
        </div>
        <div className="mt-8 border-t border-border-soft pt-5 flex flex-col sm:flex-row justify-between gap-2 text-xs text-brand-muted">
          <span>© {new Date().getFullYear()} {restaurant.footer?.copyrightName}.</span>
          <span>{restaurant.footer?.bottomNote}</span>
        </div>
      </div>
    </footer>
  );
}

export function JuiceHomePage({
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
      {/* Bright Airy Botanical Hero */}
      <section className="mx-auto max-w-6xl px-5 pt-8 pb-16">
        <div className="grid grid-cols-1 items-center gap-10 rounded-[2.5rem] border border-border-soft bg-gradient-to-br from-[#e7f7ee] via-white to-[#fef3c7]/60 p-8 sm:p-12 lg:grid-cols-2">
          <div>
            {restaurant.hero?.badge && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-white px-4 py-1.5 text-xs font-black text-brand-primary shadow-xs">
                <Sparkles size={13} className="text-accent-gold" /> {restaurant.hero.badge}
              </span>
            )}
            <h1 className="mt-5 text-4xl font-black tracking-tight text-brand-primary sm:text-5xl leading-[1.08]">
              {restaurant.hero?.headline}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-brand-muted">
              {restaurant.hero?.subheadline}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`${basePath}/menu`}
                className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-7 py-3.5 text-sm font-black text-white shadow-lg shadow-emerald-950/15 transition hover:bg-brand-dark"
              >
                {restaurant.hero?.primaryCtaLabel || "Explore Juices"}
                <ArrowRight size={16} />
              </Link>
              <Link
                href={`${basePath}/my-order`}
                className="inline-flex items-center gap-2 rounded-full bg-surface-white px-6 py-3.5 text-sm font-bold text-brand-primary border border-border-soft hover:bg-surface-cream"
              >
                My Order
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {(restaurant.hero?.highlights || []).map((h) => (
                <div
                  key={h.title}
                  className="rounded-2xl border border-border-soft bg-surface-white/80 px-4 py-2.5"
                >
                  <p className="text-xs font-black text-brand-primary">{h.title}</p>
                  <p className="text-[10px] text-brand-muted">{h.subtitle}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-center">
            <img
              src={restaurant.hero?.imageUrl || "/images/juice-bar/hero-juice.svg"}
              alt={restaurant.name}
              className="w-full max-w-[390px]"
            />
          </div>
        </div>
      </section>

      {/* Featured Cold-Pressed Bottles */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-accent-hover">
              Freshly Pressed Today
            </p>
            <h2 className="mt-1 text-3xl font-black text-brand-primary">Customer Favorites</h2>
          </div>
          <Link href={`${basePath}/menu`} className="text-sm font-black text-brand-primary hover:underline">
            Full Menu →
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-brand-muted">Blending menu favorites...</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredItems.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between rounded-[2rem] border border-border-soft bg-surface-white p-5 shadow-xs transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div>
                  <div className="mb-4 flex h-32 items-center justify-center rounded-3xl bg-gradient-to-br from-surface-cream to-[#fef3c7]/50 text-brand-primary">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="h-full w-full rounded-3xl object-cover" />
                    ) : (
                      <Leaf size={36} className="text-brand-primary/70" />
                    )}
                  </div>
                  <span className="rounded-full bg-surface-cream px-2.5 py-0.5 text-[10px] font-black text-brand-primary">
                    {item.foodType}
                  </span>
                  <h3 className="mt-2 text-base font-black text-brand-primary">{item.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-brand-muted">{item.description}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border-soft pt-3">
                  <div>
                    <span className="text-lg font-black text-brand-primary">
                      {currency}
                      {item.discountPrice ?? item.price}
                    </span>
                    {item.preparationTime && (
                      <span className="ml-2 inline-flex items-center gap-0.5 text-[10px] text-brand-muted">
                        <Clock size={10} /> {item.preparationTime}m
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => onQuickAdd(item)}
                    className="rounded-full bg-accent-gold px-3.5 py-1.5 text-xs font-black text-brand-primary hover:bg-accent-hover hover:text-white cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
