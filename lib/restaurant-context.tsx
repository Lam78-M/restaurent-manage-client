"use client";

import React, { createContext, useContext } from "react";
import type { PublicRestaurantConfig } from "./types";

interface RestaurantContextValue {
  restaurant: PublicRestaurantConfig;
  slug: string;
  currency: string;
  vatRate: number;
  serviceChargeRate: number;
}

const RestaurantContext = createContext<RestaurantContextValue | undefined>(undefined);

export function RestaurantProvider({
  restaurant,
  children,
}: {
  restaurant: PublicRestaurantConfig;
  children: React.ReactNode;
}) {
  const value: RestaurantContextValue = {
    restaurant,
    slug: restaurant.slug,
    currency: restaurant.settings?.currency || "৳",
    vatRate: restaurant.settings?.vatRate ?? 5,
    serviceChargeRate: restaurant.settings?.serviceChargeRate ?? 0,
  };

  return (
    <RestaurantContext.Provider value={value}>
      {children}
    </RestaurantContext.Provider>
  );
}

export function useRestaurant() {
  const ctx = useContext(RestaurantContext);
  if (!ctx) {
    throw new Error("useRestaurant must be used within a RestaurantProvider");
  }
  return ctx;
}
