/**
 * Secure one-time Super Admin bootstrap & password reset CLI.
 *
 * WHY THIS EXISTS:
 * Public registration is DISABLED (`disableSignUp: true`) so strangers cannot create manager accounts.
 * Use this CLI once in your own terminal to create the very first Super Admin (or reset a forgotten password).
 *
 * SAFETY:
 * - Never prints or saves plaintext passwords.
 * - Uses Better Auth's native scrypt `hashPassword()`.
 * - Refuses to modify production `qr_menu_db` unless `--confirm-production` is explicitly passed.
 *
 * Usage:
 *   npm run admin:bootstrap -- --email you@example.com --name "Your Name"
 */

import fs from "fs";
import path from "path";
import readline from "readline";
import { fileURLToPath } from "url";
import { MongoClient } from "mongodb";
import { hashPassword } from "../node_modules/better-auth/dist/crypto/password.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf-8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function parseArgs(argv) {
  const args = { email: "", name: "", dbName: "", confirmProduction: false };
  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok === "--email" && argv[i + 1]) args.email = argv[++i].trim().toLowerCase();
    else if (tok === "--name" && argv[i + 1]) args.name = argv[++i].trim();
    else if (tok === "--target-db" && argv[i + 1]) args.dbName = argv[++i].trim();
    else if (tok === "--confirm-production") args.confirmProduction = true;
  }
  return args;
}

function promptQuestion(rl, query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

function promptHidden(query) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    const stdin = process.stdin;
    let value = "";

    const onData = (chunk) => {
      const str = chunk.toString("utf-8");
      if (str === "\n" || str === "\r" || str === "\r\n") {
        stdin.setRawMode?.(false);
        stdin.removeListener("data", onData);
        process.stdout.write("\n");
        rl.close();
        resolve(value);
      } else if (str === "\u0003") {
        process.stdout.write("\n");
        process.exit(1);
      } else if (str === "\u007f" || str === "\b") {
        if (value.length > 0) value = value.slice(0, -1);
      } else {
        value += str;
      }
    };

    process.stdout.write(query);
    if (stdin.isTTY && typeof stdin.setRawMode === "function") {
      stdin.setRawMode(true);
      stdin.resume();
      stdin.on("data", onData);
    } else {
      rl.question("", (ans) => {
        rl.close();
        resolve(ans);
      });
    }
  });
}

async function main() {
  loadEnvFile(path.resolve(__dirname, "..", ".env"));
  const args = parseArgs(process.argv.slice(2));

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("ERROR: MONGODB_URI is missing in .env");
    process.exit(1);
  }

  const targetDb = args.dbName || process.env.MONGODB_DB_NAME || "qr_menu_db_dev";
  if (targetDb === "qr_menu_db" && !args.confirmProduction) {
    console.error(
      "REFUSED: Target DB is production 'qr_menu_db'. Add --confirm-production only after explicit approval."
    );
    process.exit(1);
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  let email = args.email;
  let name = args.name;
  let password = process.env.SUPER_ADMIN_PASSWORD || "";

  if (!email) {
    email = (await promptQuestion(rl, "Super Admin Email: ")).trim().toLowerCase();
  }
  if (!name) {
    name = (await promptQuestion(rl, "Full Name (default: Super Admin): ")).trim() || "Super Admin";
  }
  rl.close();

  if (!password) {
    password = (await promptHidden("New Password (min 8 chars, hidden while typing): ")).trim();
  }

  if (!email || !email.includes("@")) {
    console.error("ERROR: Please enter a valid email address.");
    process.exit(1);
  }
  if (password.length < 8) {
    console.error("ERROR: Password must be at least 8 characters long.");
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);
  const client = new MongoClient(uri);
  await client.connect();

  try {
    const db = client.db(targetDb);
    const usersCol = db.collection("user");
    const accountsCol = db.collection("account");
    const restaurantsCol = db.collection("restaurants");
    const membershipsCol = db.collection("restaurant-memberships");
    const now = new Date();

    let user = await usersCol.findOne({ email });
    let userIdObj;

    if (user) {
      userIdObj = user._id;
      await usersCol.updateOne(
        { _id: userIdObj },
        {
          $set: {
            platformRole: "super_admin",
            name: args.name ? name : user.name || name,
            emailVerified: true,
            updatedAt: now,
          },
        }
      );
      console.log(`Updated existing user '${email}' -> platformRole: super_admin`);
    } else {
      const insertRes = await usersCol.insertOne({
        name,
        email,
        emailVerified: true,
        platformRole: "super_admin",
        createdAt: now,
        updatedAt: now,
      });
      userIdObj = insertRes.insertedId;
      console.log(`Created new Super Admin user '${email}'`);
    }

    const existingAccount = await accountsCol.findOne({
      userId: userIdObj,
      providerId: "credential",
    });

    if (existingAccount) {
      await accountsCol.updateOne(
        { _id: existingAccount._id },
        { $set: { password: passwordHash, updatedAt: now } }
      );
      console.log("Credential password reset successfully.");
    } else {
      await accountsCol.insertOne({
        accountId: String(userIdObj),
        providerId: "credential",
        userId: userIdObj,
        password: passwordHash,
        createdAt: now,
        updatedAt: now,
      });
      console.log("Credential account created successfully.");
    }

    // Link as active owner on SAVOR if present
    const savor = await restaurantsCol.findOne({ slug: "savor" });
    if (savor?._id) {
      await membershipsCol.updateOne(
        { userId: String(userIdObj), restaurantId: savor._id },
        {
          $set: { role: "owner", status: "active", updatedAt: now },
          $setOnInsert: {
            userId: String(userIdObj),
            restaurantId: savor._id,
            invitedBy: "bootstrap-cli",
            createdAt: now,
          },
        },
        { upsert: true }
      );
      console.log("Linked as active 'owner' for SAVOR (/savor).");
    }

    console.log(`\nDONE! Database: '${targetDb}'`);
    console.log(`Now sign in at: http://localhost:3000/savor/manager/login?redirect=%2Fadmin`);
    console.log(`Email: ${email}`);
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error("Bootstrap error:", err);
  process.exit(1);
});
