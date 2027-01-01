import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { MongoClient, ObjectId } from "mongodb";
import { ShieldAlert, Loader2 } from "lucide-react";
import { auth } from "@/lib/auth";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "qr_menu_db";

async function isSuperAdmin(userId: string, email: string): Promise<boolean> {
  await connection();
  if (!uri) return false;
  const g = global as typeof globalThis & { _adminCheckMongo?: MongoClient };
  if (!g._adminCheckMongo) {
    g._adminCheckMongo = new MongoClient(uri);
    await g._adminCheckMongo.connect();
  }
  const db = g._adminCheckMongo.db(dbName);
  const query: Record<string, unknown>[] = [{ id: userId }, { email: email.toLowerCase() }];
  if (ObjectId.isValid(userId)) query.unshift({ _id: new ObjectId(userId) });
  const user = await db.collection("user").findOne({ $or: query });
  return user?.platformRole === "super_admin" && user?.banned !== true;
}

async function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    redirect(`/admin/login?redirect=${encodeURIComponent("/admin")}`);
  }

  const allowed = await isSuperAdmin(session.user.id, session.user.email);
  if (!allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-warm p-6 text-center">
        <div className="w-full max-w-md rounded-3xl border border-status-danger-border bg-surface-white p-8 shadow-xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-status-danger-bg text-status-danger-text">
            <ShieldAlert size={28} />
          </div>
          <h1 className="text-xl font-black">403 — Super Admin Only</h1>
          <p className="mt-2 text-xs text-brand-muted">
            Your current session ({session.user.email}) does not have Super Admin platform permissions.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <Link
              href="/admin/login?redirect=%2Fadmin"
              className="rounded-xl bg-brand-primary px-5 py-2.5 text-xs font-bold text-accent-gold"
            >
              Sign In as Super Admin
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-border-soft px-5 py-2.5 text-xs font-semibold text-brand-muted"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function SuperAdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-surface-warm">
          <Loader2 className="animate-spin text-accent-gold" size={28} />
        </div>
      }
    >
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </Suspense>
  );
}
