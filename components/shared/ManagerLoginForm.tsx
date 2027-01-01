"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { signIn } from "@/lib/auth-client";
import {
  ChefHat,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export default function ManagerLoginForm({
  title = "DineFlow Manager Portal",
  subtitle = "Sign in with your authorized restaurant manager or admin account.",
  defaultRedirect = "/savor/manager/overview",
}: {
  title?: string;
  subtitle?: string;
  defaultRedirect?: string;
}) {
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect") || defaultRedirect;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email || !password) {
      setErrorMsg("Please provide both email and password.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await signIn.email({
        email: email.trim().toLowerCase(),
        password,
        rememberMe,
      });

      if (result.error) {
        const msg = result.error.message || "Invalid email or password.";
        setErrorMsg(msg);
        toast.error(msg);
        setIsLoading(false);
        return;
      }

      setSuccessMsg("Verified! Opening your workspace...");
      toast.success("Signed in successfully! Opening workspace...");
      // Use full navigation so server layout immediately checks HttpOnly session cookie
      window.location.href = redirectParam;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unexpected error during sign-in.";
      setErrorMsg(msg);
      toast.error(msg);
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md overflow-hidden rounded-3xl border border-border-soft bg-surface-white shadow-2xl">
      <div className="bg-brand-primary px-8 pt-8 pb-7 text-center text-white">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-gold text-brand-primary shadow-lg">
          <ChefHat size={30} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-xs text-brand-secondary">{subtitle}</p>
      </div>

      <div className="p-7">
        {errorMsg && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-status-danger-border bg-status-danger-bg p-3.5 text-xs text-status-danger-text">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <div>{errorMsg}</div>
          </div>
        )}
        {successMsg && (
          <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-status-success-border bg-status-success-bg p-3.5 text-xs text-status-success-text">
            <CheckCircle2 size={16} className="shrink-0" />
            <div>{successMsg}</div>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-secondary">
              Email Address
            </label>
            <div className="relative">
              <Mail
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@restaurant.com"
                required
                autoComplete="email"
                className="w-full rounded-xl border border-border-soft bg-surface-warm py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-accent-gold focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-secondary">
              Password
            </label>
            <div className="relative">
              <Lock
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted"
              />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                autoComplete="current-password"
                className="w-full rounded-xl border border-border-soft bg-surface-warm py-2.5 pl-10 pr-10 text-sm outline-none focus:border-accent-gold focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-brand-muted">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-border-soft"
            />
            <span>Keep me signed in</span>
          </label>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-3 text-sm font-semibold text-accent-gold shadow-md hover:bg-brand-dark disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <ShieldCheck size={18} />
                <span>Sign In Securely</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-border-soft pt-4 text-center space-y-1">
          <p className="text-[11px] font-medium text-brand-muted">
            Public manager registration is disabled for security.
          </p>
          <p className="text-[11px] text-brand-muted/80">
            Need access? Contact your platform Super Admin for a one-time invitation link.
          </p>
        </div>
      </div>
    </div>
  );
}
