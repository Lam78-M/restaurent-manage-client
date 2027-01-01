"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Shield,
  Store,
  Users,
  MailPlus,
  ExternalLink,
  Plus,
  RefreshCw,
  Copy,
  CheckCircle2,
  Ban,
  LogOut,
} from "lucide-react";
import toast from "react-hot-toast";
import { PLATFORM_API } from "@/lib/api-config";
import { signOut, useSession } from "@/lib/auth-client";

interface AdminOverview {
  totalRestaurants: number;
  activeRestaurants: number;
  trialingRestaurants: number;
  suspendedRestaurants: number;
  totalMemberships: number;
  pendingInvitations: number;
}

interface AdminRestaurant {
  _id: string;
  slug: string;
  name: string;
  templateKey: string;
  menuCount: number;
  tableCount: number;
  isActive: boolean;
  subscription?: { status?: string };
}

interface AdminMembership {
  _id: string;
  userName: string;
  userEmail: string;
  restaurantName: string;
  restaurantSlug: string;
  role: string;
  status: string;
}

interface AdminInvitation {
  _id: string;
  email: string;
  restaurantName: string;
  role: string;
  status: string;
}

export default function SuperAdminDashboardPage() {
  const { data: session } = useSession();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [restaurants, setRestaurants] = useState<AdminRestaurant[]>([]);
  const [memberships, setMemberships] = useState<AdminMembership[]>([]);
  const [invitations, setInvitations] = useState<AdminInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  // Create restaurant form
  const [newRest, setNewRest] = useState({
    slug: "",
    name: "",
    templateKey: "savor-classic",
    plan: "trial",
    trialDays: 30,
    tableCount: 8,
    currency: "৳",
    vatRate: 5,
    categories: "Main Course, Drinks, Desserts",
  });

  // Invite form
  const [inviteForm, setInviteForm] = useState({
    email: "",
    name: "",
    restaurantId: "",
    role: "manager",
  });
  const [generatedInviteLink, setGeneratedInviteLink] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, rRes, mRes, iRes] = await Promise.all([
        fetch(PLATFORM_API.ADMIN_OVERVIEW, { cache: "no-store" }),
        fetch(PLATFORM_API.ADMIN_RESTAURANTS, { cache: "no-store" }),
        fetch(PLATFORM_API.ADMIN_MEMBERSHIPS, { cache: "no-store" }),
        fetch(PLATFORM_API.ADMIN_INVITATIONS, { cache: "no-store" }),
      ]);
      const [ov, r, m, i] = await Promise.all([ovRes.json(), rRes.json(), mRes.json(), iRes.json()]);
      if (ov.success) setOverview(ov.data);
      if (r.success) {
        setRestaurants(r.data);
        if (!inviteForm.restaurantId && r.data[0]?._id) {
          setInviteForm((prev) => ({ ...prev, restaurantId: r.data[0]._id }));
        }
      }
      if (m.success) setMemberships(m.data);
      if (i.success) setInvitations(i.data);
    } finally {
      setLoading(false);
    }
  }, [inviteForm.restaurantId]);

  useEffect(() => {
    const t = window.setTimeout(() => void loadAll(), 0);
    return () => window.clearTimeout(t);
  }, [loadAll]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut();
      toast.success("Signed out safely.");
    } catch {
      toast.error("Sign out encountered an issue.");
    } finally {
      window.location.href = "/admin/login";
    }
  };

  const handleCreateRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(PLATFORM_API.ADMIN_RESTAURANTS, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newRest,
        categories: newRest.categories
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
      }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      toast.success(data.message);
      setNewRest({
        slug: "",
        name: "",
        templateKey: "savor-classic",
        plan: "trial",
        trialDays: 30,
        tableCount: 8,
        currency: "৳",
        vatRate: 5,
        categories: "Main Course, Drinks, Desserts",
      });
      void loadAll();
    } else {
      toast.error(data.message || "Failed to create restaurant.");
    }
  };

  const toggleRestaurantActive = async (r: AdminRestaurant) => {
    const nextActive = !r.isActive;
    try {
      const res = await fetch(PLATFORM_API.ADMIN_RESTAURANT_BY_ID(r._id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isActive: nextActive,
          subscription: { status: nextActive ? "active" : "suspended" },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(`${r.name} ${nextActive ? "reactivated" : "suspended"}.`);
        void loadAll();
      } else {
        toast.error(data.message || "Failed to update restaurant status.");
      }
    } catch {
      toast.error("Network error updating restaurant.");
    }
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratedInviteLink(null);
    const res = await fetch(PLATFORM_API.ADMIN_INVITATIONS, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(inviteForm),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      setGeneratedInviteLink(`${origin}${data.data.invitePath}`);
      toast.success("One-time invite created! Copy and send securely.");
      setInviteForm((prev) => ({ ...prev, email: "", name: "" }));
      void loadAll();
    } else {
      toast.error(data.message || "Failed to create invite.");
    }
  };

  const updateMembershipStatus = async (id: string, status: "active" | "suspended" | "revoked") => {
    try {
      const res = await fetch(PLATFORM_API.ADMIN_MEMBERSHIP_BY_ID(id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(`Membership set to ${status}.`);
        void loadAll();
      } else {
        toast.error(data.message || "Failed to update membership.");
      }
    } catch {
      toast.error("Network error updating membership.");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-border-soft bg-surface-warm px-3 py-2 text-xs outline-none focus:border-accent-gold";

  return (
    <div className="min-h-screen bg-surface-warm text-text-main">
      <header className="bg-brand-primary px-4 py-4 text-white shadow-md sm:px-6 sm:py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-gold text-brand-primary">
              <Shield size={22} />
            </div>
            <div>
              <h1 className="text-xl font-black">DineFlow Super Admin</h1>
              <p className="text-xs text-brand-secondary">
                {session?.user?.email
                  ? `Signed in as ${session.user.email}`
                  : "Multi-Tenant Platform Governance, Restaurants & Manager Invitations"}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => void loadAll()}
              className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold hover:bg-white/20 cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Sync
            </button>
            <Link
              href="/savor/manager/overview"
              className="rounded-xl bg-accent-gold px-3.5 py-2 text-xs font-bold text-brand-primary"
            >
              SAVOR Manager
            </Link>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-1.5 rounded-xl border border-white/20 px-3 py-2 text-xs font-bold text-white/90 hover:bg-white/10 cursor-pointer disabled:opacity-50"
            >
              <LogOut size={14} /> Log Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 p-6">
        {/* KPIs */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-2xl border border-border-soft bg-surface-white p-5">
            <p className="text-xs font-bold uppercase text-brand-muted">Total Restaurants</p>
            <p className="mt-1 text-3xl font-black text-brand-primary">
              {overview?.totalRestaurants ?? restaurants.length}
            </p>
          </div>
          <div className="rounded-2xl border border-border-soft bg-surface-white p-5">
            <p className="text-xs font-bold uppercase text-brand-muted">Active / Trial</p>
            <p className="mt-1 text-3xl font-black text-emerald-700">
              {(overview?.activeRestaurants ?? 0) + (overview?.trialingRestaurants ?? 0)}
            </p>
          </div>
          <div className="rounded-2xl border border-border-soft bg-surface-white p-5">
            <p className="text-xs font-bold uppercase text-brand-muted">Active Managers</p>
            <p className="mt-1 text-3xl font-black text-brand-primary">
              {overview?.totalMemberships ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-border-soft bg-surface-white p-5">
            <p className="text-xs font-bold uppercase text-brand-muted">Pending Invites</p>
            <p className="mt-1 text-3xl font-black text-accent-hover">
              {overview?.pendingInvitations ?? 0}
            </p>
          </div>
        </div>

        {/* Restaurants Table */}
        <section className="rounded-3xl border border-border-soft bg-surface-white p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-black text-brand-primary">
            <Store size={20} className="text-accent-gold" /> Restaurants
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="border-b border-border-soft bg-surface-cream font-bold text-brand-muted">
                <tr>
                  <th className="p-3">Restaurant</th>
                  <th className="p-3">Slug / URL</th>
                  <th className="p-3">Template</th>
                  <th className="p-3">Items / Tables</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-soft">
                {restaurants.map((r) => (
                  <tr key={r._id}>
                    <td className="p-3 font-bold">{r.name}</td>
                    <td className="p-3 font-mono text-brand-primary">/{r.slug}</td>
                    <td className="p-3">{r.templateKey}</td>
                    <td className="p-3">
                      {r.menuCount} items • {r.tableCount} tables
                    </td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          r.isActive && r.subscription?.status !== "suspended"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {r.isActive ? r.subscription?.status || "active" : "suspended"}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <Link
                        href={`/${r.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-lg border border-border-soft px-2.5 py-1 font-bold"
                      >
                        Site <ExternalLink size={11} />
                      </Link>
                      <Link
                        href={`/${r.slug}/manager/overview`}
                        className="inline-flex items-center gap-1 rounded-lg bg-brand-primary px-2.5 py-1 font-bold text-white"
                      >
                        Manager
                      </Link>
                      {r.slug !== "savor" && (
                        <button
                          onClick={() => toggleRestaurantActive(r)}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 font-bold text-rose-700 cursor-pointer"
                        >
                          {r.isActive ? "Suspend" : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Create Restaurant & Invite Manager */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleCreateRestaurant}
            className="space-y-3 rounded-3xl border border-border-soft bg-surface-white p-6"
          >
            <h2 className="flex items-center gap-2 text-lg font-black text-brand-primary">
              <Plus size={20} className="text-accent-gold" /> Create New Restaurant
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Slug (e.g. burger-lab)"
                value={newRest.slug}
                onChange={(e) => setNewRest({ ...newRest, slug: e.target.value })}
                className={inputClass}
              />
              <input
                required
                placeholder="Restaurant Name"
                value={newRest.name}
                onChange={(e) => setNewRest({ ...newRest, name: e.target.value })}
                className={inputClass}
              />
              <select
                value={newRest.templateKey}
                onChange={(e) => setNewRest({ ...newRest, templateKey: e.target.value })}
                className={inputClass}
              >
                <option value="savor-classic">savor-classic</option>
                <option value="pizza-modern">pizza-modern</option>
                <option value="juice-fresh">juice-fresh</option>
              </select>
              <select
                value={newRest.plan}
                onChange={(e) => setNewRest({ ...newRest, plan: e.target.value })}
                className={inputClass}
              >
                <option value="trial">Trial</option>
                <option value="starter">Starter</option>
                <option value="pro">Pro</option>
              </select>
              <input
                type="number"
                placeholder="Tables"
                value={newRest.tableCount}
                onChange={(e) => setNewRest({ ...newRest, tableCount: Number(e.target.value) })}
                className={inputClass}
              />
              <input
                type="number"
                step="0.5"
                placeholder="VAT %"
                value={newRest.vatRate}
                onChange={(e) => setNewRest({ ...newRest, vatRate: Number(e.target.value) })}
                className={inputClass}
              />
            </div>
            <input
              placeholder="Initial categories (comma separated)"
              value={newRest.categories}
              onChange={(e) => setNewRest({ ...newRest, categories: e.target.value })}
              className={inputClass}
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-brand-primary py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              Create Restaurant Tenant
            </button>
          </form>

          <form
            onSubmit={handleCreateInvite}
            className="space-y-3 rounded-3xl border border-border-soft bg-surface-white p-6"
          >
            <h2 className="flex items-center gap-2 text-lg font-black text-brand-primary">
              <MailPlus size={20} className="text-accent-gold" /> Invite Restaurant Manager
            </h2>
            <input
              required
              type="email"
              placeholder="Manager Email"
              value={inviteForm.email}
              onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
              className={inputClass}
            />
            <input
              placeholder="Manager Name"
              value={inviteForm.name}
              onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
              className={inputClass}
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                required
                value={inviteForm.restaurantId}
                onChange={(e) => setInviteForm({ ...inviteForm, restaurantId: e.target.value })}
                className={inputClass}
              >
                {restaurants.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.name} (/{r.slug})
                  </option>
                ))}
              </select>
              <select
                value={inviteForm.role}
                onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                className={inputClass}
              >
                <option value="owner">Owner</option>
                <option value="manager">Manager</option>
                <option value="kitchen">Kitchen</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-accent-gold py-2.5 text-xs font-black text-brand-primary cursor-pointer"
            >
              Generate One-Time Invite Link
            </button>

            {generatedInviteLink && (
              <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs">
                <p className="font-bold text-emerald-900">Share securely (shown once):</p>
                <div className="mt-1 flex items-center gap-2">
                  <input readOnly value={generatedInviteLink} className="flex-1 rounded bg-white p-1.5 font-mono text-[10px]" />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedInviteLink);
                      toast.success("Copied!");
                    }}
                    className="rounded bg-emerald-700 p-1.5 text-white"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Memberships */}
        <section className="rounded-3xl border border-border-soft bg-surface-white p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-black text-brand-primary">
            <Users size={20} className="text-accent-gold" /> Manager Memberships ({memberships.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="border-b border-border-soft bg-surface-cream font-bold text-brand-muted">
                <tr>
                  <th className="p-3">Manager</th>
                  <th className="p-3">Restaurant</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Access Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-soft">
                {memberships.map((m) => (
                  <tr key={m._id}>
                    <td className="p-3">
                      <p className="font-bold">{m.userName}</p>
                      <p className="text-[11px] text-brand-muted">{m.userEmail}</p>
                    </td>
                    <td className="p-3">{m.restaurantName} (/{m.restaurantSlug})</td>
                    <td className="p-3 uppercase font-bold">{m.role}</td>
                    <td className="p-3">{m.status}</td>
                    <td className="p-3 text-right space-x-2">
                      {m.status === "active" ? (
                        <>
                          <button
                            onClick={() => updateMembershipStatus(m._id, "suspended")}
                            className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 font-bold text-amber-900 cursor-pointer"
                          >
                            <Ban size={11} /> Suspend
                          </button>
                          <button
                            onClick={() => updateMembershipStatus(m._id, "revoked")}
                            className="rounded-lg bg-rose-100 px-2.5 py-1 font-bold text-rose-800 cursor-pointer"
                          >
                            Revoke
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => updateMembershipStatus(m._id, "active")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 font-bold text-emerald-800 cursor-pointer"
                        >
                          <CheckCircle2 size={11} /> Restore
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Pending Invitations */}
        {invitations.length > 0 && (
          <section className="rounded-3xl border border-border-soft bg-surface-white p-6">
            <h2 className="mb-3 text-base font-black text-brand-primary">Invitation Log</h2>
            <div className="space-y-2 text-xs">
              {invitations.map((inv) => (
                <div key={inv._id} className="flex items-center justify-between border-b border-border-soft py-2">
                  <span>
                    <strong>{inv.email}</strong> → {inv.restaurantName} ({inv.role})
                  </span>
                  <span className="rounded-full bg-surface-cream px-2.5 py-0.5 text-[10px] font-bold">
                    {inv.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
