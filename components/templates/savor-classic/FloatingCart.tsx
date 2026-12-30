"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/lib/cart-context";
import { buildTenantPath } from "@/lib/theme";
import type { PublicRestaurantConfig } from "@/lib/types";

export default function SavorFloatingCart({
  restaurant,
}: {
  restaurant: PublicRestaurantConfig;
}) {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const myOrderPath = buildTenantPath(restaurant.slug, "/my-order");

  if (!pathname || pathname.endsWith("/my-order") || pathname === "/customers-order") {
    return null;
  }

  return (
    <aside
      aria-label="Floating My Order Navigation"
      className="fixed bottom-6 right-6 z-40 sm:bottom-8 sm:right-8"
    >
      <Link
        href={myOrderPath}
        data-testid="floating-order-button"
        className="group relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-accent-gold/40 bg-brand-primary text-accent-gold shadow-2xl transition-all duration-300 hover:scale-105 hover:bg-accent-hover active:scale-95 sm:h-16 sm:w-16"
        aria-label={`View My Order with ${itemCount} items`}
      >
        <ShoppingBag size={24} className="sm:hidden" />
        <ShoppingBag size={26} className="hidden sm:block" />
        <AnimatePresence>
          {itemCount > 0 && (
            <motion.span
              key={itemCount}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
              data-testid="floating-order-badge"
              className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-surface-white bg-accent-gold px-1.5 text-xs font-black text-brand-primary shadow-lg"
            >
              {itemCount > 99 ? "99+" : itemCount}
            </motion.span>
          )}
        </AnimatePresence>
      </Link>
    </aside>
  );
}
