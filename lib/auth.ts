import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

const uri =
  process.env.MONGODB_URI ||
  "mongodb+srv://restaurent-qr-service:Ajo6Q0luQDVZaoUc@cluster0.ngbcuvw.mongodb.net/";

const secret =
  process.env.BETTER_AUTH_SECRET || "GtYm7fmgTtHtSMqUTIj023xlcBXJYPCs";

const baseURL =
  process.env.BETTER_AUTH_URL || "http://localhost:3000";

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

const db = client.db("qr_menu_db");

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  secret,
  baseURL,
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  plugins: [nextCookies()],
});

