"use client";

import { getTemplate } from "@/components/templates/registry";
import type { PublicRestaurantConfig } from "@/lib/types";

export default function TemplatePageClient({
  restaurant,
  mode,
}: {
  restaurant: PublicRestaurantConfig;
  mode: "home" | "menu";
}) {
  const template = getTemplate(restaurant.templateKey);
  const PageComponent = mode === "home" ? template.HomePage : template.MenuPage;
  return <PageComponent restaurant={restaurant} />;
}
