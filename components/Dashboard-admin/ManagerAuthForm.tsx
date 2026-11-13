"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, signUp, signOut, useSession } from "@/lib/auth-client";
import {
  ChefHat,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

export default function ManagerAuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect") || "/restaurant/dashboard/admin/overview";

  const { data: session, isPending: isCheckingSession } = useSession();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // If already authenticated, inform user and allow instant navigation
  useEffect(() => {
    if (session?.user && !isCheckingSession) {
      const timer = setTimeout(() => {
        router.replace(redirectParam);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [session, isCheckingSession, redirectParam, router]);

  const handleFillDemo = () => {
    setEmail("manager@dineflow.com");
    setPassword("Manager@1234");
    if (mode === "register") {
      setName("Restaurant General Manager");
      setConfirmPassword("Manager@1234");
    }
    setErrorMsg(null);
  };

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
        setErrorMsg(result.error.message || "Invalid credentials. Please verify your email and password.");
        setIsLoading(false);
        return;
      }

      setSuccessMsg("Welcome back! Redirecting to Manager Dashboard...");
      setTimeout(() => {
        router.replace(redirectParam);
      }, 800);
    } catch (err: any) {
      setErrorMsg(err?.message || "An unexpected error occurred during sign-in.");
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!name.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!email.trim()) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      if (result.error) {
        setErrorMsg(result.error.message || "Registration failed. An account with this email may already exist.");
        setIsLoading(false);
        return;
      }

      setSuccessMsg("Manager account created successfully! Entering dashboard...");
      setTimeout(() => {
        router.replace(redirectParam);
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err?.message || "Registration encountered an unexpected error.");
      setIsLoading(false);
    }
  };

  // If already logged in, show banner
  if (session?.user) {
    return (
      <div className="w-full max-w-md rounded-3xl border border-border-soft bg-surface-white p-8 shadow-xl text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold shadow-md">
          <ChefHat size={34} />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-success-bg border border-status-success-border text-status-success-text text-xs font-semibold mb-3">
          <CheckCircle2 size={14} /> Active Session Detected
        </div>
        <h2 className="text-xl font-bold text-text-main">
          {session.user.name || "Restaurant Manager"}
        </h2>
        <p className="text-sm text-brand-secondary mt-1">{session.user.email}</p>
        <p className="text-xs text-brand-muted mt-4">
          You are already signed in. Redirecting to Manager Overview...
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            onClick={() => router.replace(redirectParam)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent-gold px-4 py-3 font-semibold text-brand-primary hover:bg-accent-hover transition shadow-sm"
          >
            <span>Continue to Dashboard</span>
            <ArrowRight size={16} />
          </button>
          <button
            onClick={async () => {
              await signOut();
              window.location.reload();
            }}
            className="w-full rounded-xl border border-border-soft px-4 py-2.5 text-xs font-medium text-brand-secondary hover:bg-surface-cream transition"
          >
            Sign In with Another Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      {/* Brand card */}
      <div className="overflow-hidden rounded-3xl border border-border-soft bg-surface-white shadow-2xl">
        {/* Top Header Banner */}
        <div className="bg-brand-primary px-8 pt-8 pb-7 text-center text-white relative">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-gold text-brand-primary shadow-lg">
            <ChefHat size={30} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">DineFlow Manager</h1>
          <p className="mt-1 text-xs text-brand-secondary">
            Restaurant Operations & Digital Order Management Portal
          </p>

          {/* Quick Demo Fill Pill */}
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={handleFillDemo}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-accent-gold hover:bg-white/20 transition border border-white/10"
              title="Quickly fill sample manager credentials"
            >
              <Sparkles size={12} />
              <span>Fill Demo Credentials</span>
            </button>
          </div>
        </div>

        {/* Auth Mode Toggle Tabs */}
        <div className="flex border-b border-border-soft bg-surface-cream/50 p-1.5">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 rounded-xl py-2.5 text-xs font-bold transition ${
              mode === "login"
                ? "bg-surface-white text-brand-primary shadow-sm"
                : "text-brand-secondary hover:text-text-main"
            }`}
          >
            Manager Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 rounded-xl py-2.5 text-xs font-bold transition ${
              mode === "register"
                ? "bg-surface-white text-brand-primary shadow-sm"
                : "text-brand-secondary hover:text-text-main"
            }`}
          >
            Register Manager
          </button>
        </div>

        {/* Form Body */}
        <div className="p-7">
          {/* Status Alerts */}
          {errorMsg && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-status-danger-border bg-status-danger-bg p-3.5 text-xs text-status-danger-text animate-in fade-in">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <div className="flex-1">{errorMsg}</div>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-status-success-border bg-status-success-bg p-3.5 text-xs text-status-success-text animate-in fade-in">
              <CheckCircle2 size={16} className="shrink-0" />
              <div>{successMsg}</div>
            </div>
          )}

          <form onSubmit={mode === "login" ? handleLogin : handleRegister} className="space-y-4">
            {/* Registration: Name field */}
            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-brand-secondary mb-1.5">
                  Manager Full Name
                </label>
                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted"
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Michael Thorne"
                    required={mode === "register"}
                    className="w-full rounded-xl border border-border-soft bg-surface-warm pl-10 pr-3.5 py-2.5 text-sm text-text-main placeholder:text-brand-muted/70 focus:border-accent-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-accent-gold transition"
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-secondary mb-1.5">
                Manager Email Address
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
                  placeholder="manager@dineflow.com"
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-border-soft bg-surface-warm pl-10 pr-3.5 py-2.5 text-sm text-text-main placeholder:text-brand-muted/70 focus:border-accent-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-accent-gold transition"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-brand-secondary">
                  Password
                </label>
                {mode === "login" && (
                  <span className="text-[11px] text-brand-muted">
                    Min 8 characters
                  </span>
                )}
              </div>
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
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  className="w-full rounded-xl border border-border-soft bg-surface-warm pl-10 pr-10 py-2.5 text-sm text-text-main placeholder:text-brand-muted/70 focus:border-accent-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-accent-gold transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-text-main"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Registration: Confirm Password */}
            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-brand-secondary mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required={mode === "register"}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-border-soft bg-surface-warm pl-10 pr-3.5 py-2.5 text-sm text-text-main placeholder:text-brand-muted/70 focus:border-accent-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-accent-gold transition"
                  />
                </div>
              </div>
            )}

            {/* Login options: Remember Me */}
            {mode === "login" && (
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-brand-secondary select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-border-soft text-brand-primary focus:ring-accent-gold"
                  />
                  <span>Keep me signed in</span>
                </label>
                <span className="text-[11px] text-brand-muted">
                  Restaurant Staff Access
                </span>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-3 text-sm font-semibold text-accent-gold hover:bg-brand-dark transition shadow-md disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin text-accent-gold" />
                    <span>{mode === "login" ? "Verifying..." : "Creating Account..."}</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={18} />
                    <span>{mode === "login" ? "Sign In as Manager" : "Create Manager Account"}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Footer note */}
          <div className="mt-6 border-t border-border-soft pt-4 text-center">
            <p className="text-[11px] text-brand-muted">
              Secured with Better Auth & MongoDB • DineFlow Restaurant Suite
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

