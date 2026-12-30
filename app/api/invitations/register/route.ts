import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { MongoClient } from "mongodb";
import { auth } from "@/lib/auth";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "qr_menu_db";

async function getDb() {
  if (!uri) throw new Error("MONGODB_URI is required");
  const g = global as typeof globalThis & { _inviteMongo?: MongoClient };
  if (!g._inviteMongo) {
    g._inviteMongo = new MongoClient(uri);
    await g._inviteMongo.connect();
  }
  return g._inviteMongo.db(dbName);
}

/**
 * Invite-only manager registration endpoint.
 * Public signup is DISABLED in Better Auth (`disableSignUp: true`).
 * An account can ONLY be created here when presenting a valid, unexpired, one-time invitation token.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawToken = String(body.token || "").trim();
    const name = String(body.name || "").trim();
    const password = String(body.password || "");

    if (!rawToken || rawToken.length < 32) {
      return NextResponse.json(
        { success: false, message: "Valid invitation token is required." },
        { status: 400 }
      );
    }
    if (!name || name.length < 2) {
      return NextResponse.json(
        { success: false, message: "Full name is required." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const invitations = db.collection("manager-invitations");
    const memberships = db.collection("restaurant-memberships");
    const restaurants = db.collection("restaurants");

    const invite = await invitations.findOne({ tokenHash, status: "pending" });
    if (!invite) {
      return NextResponse.json(
        { success: false, message: "Invitation is invalid, already used, or revoked." },
        { status: 404 }
      );
    }

    if (new Date(invite.expiresAt).getTime() < Date.now()) {
      await invitations.updateOne(
        { _id: invite._id },
        { $set: { status: "expired", updatedAt: new Date() } }
      );
      return NextResponse.json(
        { success: false, message: "This invitation has expired." },
        { status: 410 }
      );
    }

    const email = String(invite.email).toLowerCase();
    const ctx = await auth.$context;

    // Check if account already exists for this invited email
    const existing = await ctx.internalAdapter.findUserByEmail(email);
    let userId: string;

    if (existing?.user) {
      return NextResponse.json(
        {
          success: false,
          code: "ACCOUNT_EXISTS",
          message:
            "An account with this email already exists. Please sign in first to accept the invitation.",
        },
        { status: 409 }
      );
    } else {
      const hashedPassword = await ctx.password.hash(password);
      const createdUser = await ctx.internalAdapter.createUser(
        {
          email,
          name,
          emailVerified: true,
          platformRole: "user", // NEVER super_admin via invite!
        },
        {} as Parameters<typeof ctx.internalAdapter.createUser>[1]
      );
      userId = createdUser.id;

      await ctx.internalAdapter.linkAccount({
        accountId: userId,
        providerId: "credential",
        userId,
        password: hashedPassword,
      });
    }

    const now = new Date();
    // Atomic consume of the invitation
    const marked = await invitations.findOneAndUpdate(
      { _id: invite._id, status: "pending" },
      {
        $set: {
          status: "accepted",
          acceptedAt: now,
          acceptedByUserId: userId,
          updatedAt: now,
        },
      },
      { returnDocument: "after" }
    );

    if (!marked) {
      return NextResponse.json(
        { success: false, message: "Invitation has already been consumed." },
        { status: 409 }
      );
    }

    await memberships.updateOne(
      { userId, restaurantId: invite.restaurantId },
      {
        $set: {
          role: invite.role,
          status: "active",
          invitedBy: invite.invitedBy,
          updatedAt: now,
        },
        $setOnInsert: {
          userId,
          restaurantId: invite.restaurantId,
          createdAt: now,
        },
      },
      { upsert: true }
    );

    const restaurant = await restaurants.findOne({ _id: invite.restaurantId });

    return NextResponse.json(
      {
        success: true,
        message: `Account created and linked to ${restaurant?.name || "restaurant"}! You can now sign in.`,
        data: {
          email,
          restaurantSlug: restaurant?.slug || "savor",
          restaurantName: restaurant?.name || "",
          role: invite.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Invite registration error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to complete invited registration." },
      { status: 500 }
    );
  }
}
