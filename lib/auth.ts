import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required");

const dbName = process.env.MONGODB_DB_NAME || "qr_menu_db";
const secret = process.env.BETTER_AUTH_SECRET;
const baseURL = process.env.BETTER_AUTH_URL;

let client: MongoClient;
if (process.env.NODE_ENV === "development") {
  const globalWithMongo = global as typeof globalThis & {
    _mongoClient?: MongoClient;
  };
  if (!globalWithMongo._mongoClient) {
    globalWithMongo._mongoClient = new MongoClient(uri);
  }
  client = globalWithMongo._mongoClient;
} else {
  client = new MongoClient(uri);
}

const db = client.db(dbName);

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  secret,
  baseURL,
  emailAndPassword: {
    enabled: true,
    // Public registration is blocked in UI AND gated here via disabled hook / invite flow.
    // Users are created only by Super Admin or via valid one-time invitation.
    disableSignUp: true,
    requireEmailVerification: false,
  },
  user: {
    additionalFields: {
      platformRole: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false, // NEVER allow users to set their own role during signup!
      },
    },
  },
  session: {
    cookieCache: {
      enabled: false, // Always check fresh session on server so revocation is immediate
    },
  },
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
  },
  plugins: [nextCookies()],
});
