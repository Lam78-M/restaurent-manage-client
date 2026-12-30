import "server-only";
import { connection } from "next/server";
import { MongoClient, ObjectId } from "mongodb";
import type { PublicRestaurantConfig } from "./types";
import { DEFAULT_SAVOR_THEME } from "./theme";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "qr_menu_db";

async function getServerDb() {
  if (!uri) throw new Error("MONGODB_URI is required");
  const g = global as typeof globalThis & { _saasServerMongo?: MongoClient };
  if (!g._saasServerMongo) {
    g._saasServerMongo = new MongoClient(uri);
    await g._saasServerMongo.connect();
  }
  return g._saasServerMongo.db(dbName);
}

export type RestaurantFetchResult =
  | { status: "ok"; data: PublicRestaurantConfig }
  | { status: "not_found" }
  | { status: "suspended"; name: string; message: string };

/**
 * Loads sanitized public restaurant configuration server-side directly from MongoDB.
 * Works even before Express is deployed or during SSR without extra network hops.
 */
export async function getServerRestaurantConfig(
  slug: string
): Promise<RestaurantFetchResult> {
  await connection();
  const cleanSlug = slug.trim().toLowerCase();
  const db = await getServerDb();

  const restaurant = await db.collection("restaurants").findOne({ slug: cleanSlug });
  if (!restaurant) {
    return { status: "not_found" };
  }

  if (!restaurant.isActive || restaurant.subscription?.status === "suspended") {
    return {
      status: "suspended",
      name: restaurant.name || cleanSlug,
      message: "This restaurant is temporarily unavailable. Please contact the restaurant.",
    };
  }

  if (
    restaurant.subscription?.status === "trialing" &&
    restaurant.subscription?.trialEndsAt &&
    new Date(restaurant.subscription.trialEndsAt).getTime() < Date.now()
  ) {
    return {
      status: "suspended",
      name: restaurant.name || cleanSlug,
      message: "This restaurant's trial period has ended.",
    };
  }

  const settings = await db
    .collection("restaurant-settings")
    .findOne({ restaurantId: restaurant._id });

  return {
    status: "ok",
    data: {
      id: String(restaurant._id),
      slug: restaurant.slug,
      name: restaurant.name,
      shortName: restaurant.shortName || restaurant.name.toUpperCase(),
      tagline: restaurant.tagline || "",
      logoUrl: restaurant.logoUrl || "",
      templateKey: restaurant.templateKey || "savor-classic",
      theme: { ...DEFAULT_SAVOR_THEME, ...(restaurant.theme || {}) },
      navbar: restaurant.navbar || {
        showTagline: true,
        ctaLabel: "Explore Menu",
        ctaPath: "/menu",
        links: [
          { label: "Home", path: "" },
          { label: "Menu", path: "/menu" },
          { label: "My Order", path: "/my-order" },
        ],
      },
      footer: restaurant.footer || {
        description: `${restaurant.name} digital menu.`,
        copyrightName: restaurant.name,
        bottomNote: "QR Digital Dining & Table Management System.",
        showQuickLinks: true,
        showOpeningHours: true,
      },
      hero: restaurant.hero || {
        headline: restaurant.name,
        subheadline: "Freshly prepared delicious food & drinks",
        primaryCtaLabel: "Browse Menu",
      },
      contact: restaurant.contact || {
        address: "",
        phone: "",
        email: "",
        socialLinks: {},
      },
      openingHours: restaurant.openingHours || [],
      subscription: {
        status: restaurant.subscription?.status || "active",
        plan: restaurant.subscription?.plan || "starter",
      },
      isActive: Boolean(restaurant.isActive),
      settings: {
        currency: settings?.currency || "৳",
        vatRate: settings?.vatRate ?? 5,
        serviceChargeRate: settings?.serviceChargeRate ?? 0,
        defaultPrepTime: settings?.defaultPrepTime ?? 15,
      },
    },
  };
}

/**
 * Checks whether the verified authenticated user may access the manager dashboard for `slug`.
 * Always queries MongoDB directly (never trusts client state or URL alone).
 */
export async function checkServerManagerAccess(params: {
  userId: string;
  email: string;
  slug: string;
}): Promise<{
  allowed: boolean;
  reason?: "unauthenticated" | "not_found" | "forbidden" | "suspended";
  role?: "super_admin" | "owner" | "manager" | "kitchen";
  restaurant?: PublicRestaurantConfig;
}> {
  await connection();
  const db = await getServerDb();
  const cleanSlug = params.slug.trim().toLowerCase();

  const userQuery: Record<string, unknown>[] = [
    { id: params.userId },
    { email: params.email.toLowerCase() },
  ];
  if (ObjectId.isValid(params.userId)) {
    userQuery.unshift({ _id: new ObjectId(params.userId) });
  }
  const dbUser = await db.collection("user").findOne({ $or: userQuery });
  if (!dbUser || dbUser.banned === true || dbUser.disabled === true) {
    return { allowed: false, reason: "forbidden" };
  }

  const restaurant = await db.collection("restaurants").findOne({ slug: cleanSlug });
  if (!restaurant) {
    return { allowed: false, reason: "not_found" };
  }

  const settings = await db
    .collection("restaurant-settings")
    .findOne({ restaurantId: restaurant._id });

  const config: PublicRestaurantConfig = {
    id: String(restaurant._id),
    slug: restaurant.slug,
    name: restaurant.name,
    shortName: restaurant.shortName || restaurant.name.toUpperCase(),
    tagline: restaurant.tagline || "",
    logoUrl: restaurant.logoUrl || "",
    templateKey: restaurant.templateKey || "savor-classic",
    theme: { ...DEFAULT_SAVOR_THEME, ...(restaurant.theme || {}) },
    navbar: restaurant.navbar,
    footer: restaurant.footer,
    hero: restaurant.hero,
    contact: restaurant.contact,
    openingHours: restaurant.openingHours || [],
    subscription: {
      status: restaurant.subscription?.status || "active",
      plan: restaurant.subscription?.plan || "starter",
    },
    isActive: Boolean(restaurant.isActive),
    settings: {
      currency: settings?.currency || "৳",
      vatRate: settings?.vatRate ?? 5,
      serviceChargeRate: settings?.serviceChargeRate ?? 0,
      defaultPrepTime: settings?.defaultPrepTime ?? 15,
    },
  };

  if (dbUser.platformRole === "super_admin") {
    return { allowed: true, role: "super_admin", restaurant: config };
  }

  const membership = await db.collection("restaurant-memberships").findOne({
    userId: String(dbUser.id || dbUser._id),
    restaurantId: restaurant._id,
  });

  if (!membership || membership.status !== "active") {
    return { allowed: false, reason: "forbidden", restaurant: config };
  }

  if (!restaurant.isActive || restaurant.subscription?.status === "suspended") {
    return { allowed: false, reason: "suspended", restaurant: config };
  }

  return {
    allowed: true,
    role: membership.role,
    restaurant: config,
  };
}
