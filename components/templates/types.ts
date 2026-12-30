import type { ComponentType } from "react";
import type { PublicRestaurantConfig } from "@/lib/types";

export interface TemplateComponentSet {
  Navbar: ComponentType<{ restaurant: PublicRestaurantConfig }>;
  Footer: ComponentType<{ restaurant: PublicRestaurantConfig }>;
  HomePage: ComponentType<{ restaurant: PublicRestaurantConfig }>;
  MenuPage: ComponentType<{ restaurant: PublicRestaurantConfig }>;
  FloatingCart: ComponentType<{ restaurant: PublicRestaurantConfig }>;
}
