"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { ShieldCheck, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { PLATFORM_API } from "@/lib/api-config";

function InviteContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [checking, setChecking] = useState(true);
  const [inviteInfo, setInviteInfo] = useState<{
    email: string;
    name?: string;
    role: string;
    restaurantName: string;
    restaurantSlug: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) {
      const t = window.setTimeout(() => {
        setError("No invitation token provided.");
        setChecking(false);
      }, 0);
      return () => window.clearTimeout(t);
    }
    fetch(PLATFORM_API.VERIFY_INVITATION(token), { cache: "no-store" })
      .then((r) => r.json())
      .then((res) => {
        if (res.success) {
          setInviteInfo(res.data);
          setName(res.data.name || "");
        } else {
          setError(res.message || "Invitation is invalid or expired.");
        }
      })
      .catch(() => setError("Could not verify invitation right now."))
      .finally(() => setChecking(false));
  }, [token]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(PLATFORM_API.REGISTER_WITH_INVITE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, name: name.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        const msg = data.message || "Could not complete registration.";
        setError(msg);
        toast.error(msg);
        setSubmitting(false);
        return;
      }
      toast.success("Account activated! You can now sign in.");
      setDone(true);
    } catch {
      const msg = "Unexpected error while creating your account.";
      setError(msg);
      toast.error(msg);
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-warm">
        <Loader2 className="animate-spin text-accent-gold" size={30} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-warm p-5">
      <div className="w-full max-w-md rounded-3xl border border-border-soft bg-surface-white p-8 shadow-xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
          <ShieldCheck size={30} />
        </div>

        {done && inviteInfo ? (
          <div className="text-center">
            <CheckCircle2 size={36} className="mx-auto mb-2 text-emerald-600" />
            <h1 className="text-xl font-black">Account Activated!</h1>
            <p className="mt-2 text-xs text-brand-muted">
              You now have {inviteInfo.role} access to <strong>{inviteInfo.restaurantName}</strong>.
            </p>
            <Link
              href={`/${inviteInfo.restaurantSlug}/manager/login`}
              className="mt-6 inline-block w-full rounded-xl bg-brand-primary py-3 text-xs font-bold text-white"
            >
              Sign In to Manager Portal
            </Link>
          </div>
        ) : !inviteInfo ? (
          <div className="text-center">
            <AlertCircle size={32} className="mx-auto mb-2 text-rose-600" />
            <h1 className="text-lg font-black">Invitation Unavailable</h1>
            <p className="mt-2 text-xs text-brand-muted">{error || "Invitation is invalid or expired."}</p>
            <Link href="/" className="mt-6 inline-block rounded-xl bg-brand-primary px-5 py-2.5 text-xs font-bold text-white">
              Return Home
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-center text-xl font-black text-brand-primary">
              Accept Manager Invitation
            </h1>
            <p className="mt-1 text-center text-xs text-brand-muted">
              {inviteInfo.restaurantName} • Role: <strong className="uppercase">{inviteInfo.role}</strong>
            </p>
            <p className="mt-1 text-center font-mono text-[11px] text-brand-primary">{inviteInfo.email}</p>

            {error && (
              <div className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</div>
            )}

            <form onSubmit={handleRegister} className="mt-5 space-y-3">
              <input
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-border-soft bg-surface-warm px-3.5 py-2.5 text-sm outline-none"
              />
              <input
                required
                type="password"
                placeholder="Create Password (min 8 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-border-soft bg-surface-warm px-3.5 py-2.5 text-sm outline-none"
              />
              <input
                required
                type="password"
                placeholder="Confirm Password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full rounded-xl border border-border-soft bg-surface-warm px-3.5 py-2.5 text-sm outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer rounded-xl bg-brand-primary py-3 text-sm font-bold text-accent-gold disabled:opacity-60"
              >
                {submitting ? "Activating..." : "Create Account & Join Restaurant"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default function InvitePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-surface-warm">
          <Loader2 className="animate-spin text-accent-gold" size={30} />
        </div>
      }
    >
      <InviteContent />
    </Suspense>
  );
}
