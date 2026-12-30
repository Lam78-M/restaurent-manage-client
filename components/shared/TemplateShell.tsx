"use client";

import { RestaurantProvider } from "@/lib/restaurant-context";
import { CartProvider } from "@/lib/cart-context";
import { buildThemeStyle } from "@/lib/theme";
import { getTemplate } from "@/components/templates/registry";
import type { PublicRestaurantConfig } from "@/lib/types";

export default function TemplateShell({
  restaurant,
  children,
}: {
  restaurant: PublicRestaurantConfig;
  children: React.ReactNode;
}) {
  const template = getTemplate(restaurant.templateKey);
  const { Navbar, Footer, FloatingCart } = template;

  return (
    <RestaurantProvider restaurant={restaurant}>
      <CartProvider slug={restaurant.slug}>
        <div
          style={buildThemeStyle(restaurant.theme)}
          className="flex min-h-screen flex-col bg-surface-warm text-text-main"
        >
          <Navbar restaurant={restaurant} />
          <main className="flex-1">{children}</main>
          <FloatingCart restaurant={restaurant} />
          <Footer restaurant={restaurant} />
        </div>
      </CartProvider>
    </RestaurantProvider>
  );
}
