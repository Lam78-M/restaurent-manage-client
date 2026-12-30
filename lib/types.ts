export type TemplateKey = "savor-classic" | "pizza-modern" | "juice-fresh";

export interface RestaurantTheme {
  primary: string;
  primaryDark: string;
  muted: string;
  secondaryText: string;
  accent: string;
  accentHover: string;
  surfaceWarm: string;
  surfaceCream: string;
  surfaceWhite: string;
  borderSoft: string;
  textMain: string;
}

export interface RestaurantNavLink {
  label: string;
  path: string;
}

export interface PublicRestaurantConfig {
  id?: string;
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  logoUrl: string;
  templateKey: TemplateKey;
  theme: RestaurantTheme;
  navbar: {
    showTagline: boolean;
    ctaLabel: string;
    ctaPath: string;
    links: RestaurantNavLink[];
  };
  footer: {
    description: string;
    copyrightName: string;
    bottomNote: string;
    showQuickLinks: boolean;
    showOpeningHours: boolean;
  };
  hero: {
    badge?: string;
    headline: string;
    subheadline: string;
    primaryCtaLabel: string;
    secondaryCtaLabel?: string;
    imageUrl?: string;
    highlights?: Array<{ title: string; subtitle: string }>;
  };
  contact: {
    address: string;
    phone: string;
    email: string;
    socialLinks?: {
      instagram?: string;
      facebook?: string;
      youtube?: string;
    };
  };
  openingHours: Array<{ day: string; hours: string }>;
  subscription: {
    status: "trialing" | "active" | "past_due" | "suspended";
    plan: "trial" | "starter" | "pro";
  };
  isActive: boolean;
  settings: {
    currency: string;
    vatRate: number;
    serviceChargeRate: number;
    defaultPrepTime: number;
  };
}

export interface MenuCategory {
  _id: string;
  restaurantId: string;
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
  itemCount?: number;
}

export interface MenuItem {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  discountPrice?: number | null;
  preparationTime?: number;
  foodType: string;
  availability: string;
  featured: boolean;
  imageUrl?: string;
}

export interface MyRestaurantSummary {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  logoUrl: string;
  templateKey: TemplateKey;
  role: "super_admin" | "owner" | "manager" | "kitchen";
  isActive: boolean;
  subscriptionStatus: string;
}
