import type { CSSProperties } from "react";
import type { RestaurantTheme } from "./types";

export const DEFAULT_SAVOR_THEME: RestaurantTheme = {
  primary: "#17251e",
  primaryDark: "#26382d",
  muted: "#46544a",
  secondaryText: "#aeb8ae",
  accent: "#d6ae75",
  accentHover: "#bd8d51",
  surfaceWarm: "#faf9f6",
  surfaceCream: "#f5f1e8",
  surfaceWhite: "#ffffff",
  borderSoft: "#e9e5dc",
  textMain: "#252b26",
};

/**
 * Converts a restaurant's database theme into CSS variables that automatically
 * re-theme all Tailwind `brand-*`, `accent-*`, `surface-*`, and `border-soft` utilities.
 */
export function buildThemeStyle(theme?: Partial<RestaurantTheme>): CSSProperties {
  const merged = { ...DEFAULT_SAVOR_THEME, ...(theme || {}) };
  return {
    "--brand-forest-green": merged.primary,
    "--brand-dark-green": merged.primaryDark,
    "--brand-muted-green": merged.muted,
    "--brand-secondary-text": merged.secondaryText,
    "--brand-accent-gold": merged.accent,
    "--brand-hover-gold": merged.accentHover,
    "--surface-warm-white": merged.surfaceWarm,
    "--surface-warm-cream": merged.surfaceCream,
    "--surface-pure-white": merged.surfaceWhite,
    "--border-soft-beige": merged.borderSoft,
    "--text-main": merged.textMain,
  } as CSSProperties;
}

export function buildTenantPath(slug: string, subPath = ""): string {
  const cleanSlug = slug.trim().toLowerCase();
  const cleanSub = subPath.startsWith("/") ? subPath : subPath ? `/${subPath}` : "";
  return `/${cleanSlug}${cleanSub}`;
}
