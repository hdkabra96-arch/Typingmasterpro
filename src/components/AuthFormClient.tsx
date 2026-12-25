"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User as UserIcon,
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SupabaseNotice } from "./SupabaseNotice";

export function AuthFormClient({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const ready = isSupabaseConfigured();

  const [nextPath, setNextPath] = useState("/account");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const n = params.get("next");
    if (n && n.startsWith("/") && !n.startsWith("//")) {
      setNextPath(n);
    }
    const err = params.get("error");
    if (err === "auth_callback_failed") {
      setErrorMsg("Sign-in link expired or could not be verified. Please try logging in again.");
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return;
    fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.external?.google === "boolean") {
          setGoogleEnabled(data.external.google);
        }
      })
      .catch(() => {
        // leave null so user can still try if network hiccups
      });
  }, [ready]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setResetSent(false);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg("Supabase keys are not configured yet.");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    setLoading(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          const msg = error.message.toLowerCase();
          if (msg.includes("invalid login credentials")) {
            throw new Error(
              "No matching account found or wrong password. If you are new, click \"Create an account\" below first — and if you just signed up, make sure you confirmed your email link."
            );
          }
          if (msg.includes("email not confirmed")) {
            throw new Error(
              "Please open the confirmation email sent to your inbox before logging in."
            );
          }
          throw error;
        }
        router.push(nextPath);
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name: fullName.trim() || cleanEmail.split("@")[0] },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
          },
        });
        if (error) throw error;
        if (data.session) {
          router.push(nextPath);
          router.refresh();
        } else {
          setInfoMsg(
            "Account created! Check your email inbox (and Spam folder) to click the confirmation link before logging in."
          );
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMsg("Enter your email address above first, then click Forgot password?");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/auth/callback?next=/account`,
      });
      if (error) throw error;
      setResetSent(true);
      setInfoMsg("Password reset link sent! Check your email inbox.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not send reset email.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg("Supabase keys are not configured yet.");
      return;
    }

    // Always verify Google OAuth is enabled before redirecting so users never hit Supabase's raw JSON error
    let isEnabled = googleEnabled;
    if (isEnabled === null) {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (url && key) {
        try {
          const r = await fetch(`${url}/auth/v1/settings`, {
            headers: { apikey: key, Authorization: `Bearer ${key}` },
          });
          if (r.ok) {
            const data = await r.json();
            if (typeof data?.external?.google === "boolean") {
              isEnabled = data.external.google;
              setGoogleEnabled(data.external.google);
            }
          }
        } catch {
          // ignore
        }
      }
    }

    if (isEnabled === false) {
      setErrorMsg(
        "Google Sign-In is turned OFF in your Supabase Dashboard right now. Use Email & Password below, or turn on Google under Supabase → Authentication → Sign In / Providers → Google (with your Google Cloud Client ID & Secret)."
      );
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });
    if (error) setErrorMsg(error.message);
  };

  const switchQuery = nextPath !== "/account" ? `?next=${encodeURIComponent(nextPath)}` : "";

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="text-center">
        <span className="eyebrow-pill">
          {mode === "login" ? "Welcome Back" : "Create Account"}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          {mode === "login" ? (
            <>
              Log in to <span className="text-[var(--amber-500)]">unlock everything</span>
            </>
          ) : (
            <>
              Start your <span className="text-[var(--amber-500)]">free account</span>
            </>
          )}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Unlock all typing courses, save coins &amp; characters, claim free certificates, and sync
          across devices.
        </p>
      </div>

      {!ready && (
        <div className="mt-6">
          <SupabaseNotice />
        </div>
      )}

      <div className="surface-card mt-6 p-6 sm:p-8">
        <button
          type="button"
          onClick={handleGoogle}
          disabled={!ready || loading}
          className={`btn-pill-secondary w-full py-3 text-sm disabled:opacity-50 ${
            googleEnabled === false ? "opacity-75" : ""
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.5-5.5 3.5-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.9 3 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z"
            />
          </svg>
          {googleEnabled === false ? "Google Sign-In (Enable in Supabase)" : "Continue with Google"}
        </button>
        {googleEnabled === false && (
          <p className="mt-2 text-center text-[11px] font-medium text-[var(--text-muted)]">
            Google OAuth is currently disabled in Supabase. Use Email &amp; Password below.
          </p>
        )}

        <div className="my-5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          <span className="h-px flex-1 bg-[var(--border-subtle)]" />
          or email
          <span className="h-px flex-1 bg-[var(--border-subtle)]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label
                htmlFor="auth-name"
                className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Full Name
              </label>
              <div className="relative mt-1.5">
                <UserIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] py-3 pl-11 pr-4 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--amber-500)]"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] py-3 pl-11 pr-4 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--amber-500)]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="auth-password"
                className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Password
              </label>
              {mode === "login" && (
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[11px] font-bold text-[var(--amber-600)] hover:underline dark:text-[var(--amber-400)] cursor-pointer"
                >
                  {resetSent ? "Link sent!" : "Forgot password?"}
                </button>
              )}
            </div>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                id="auth-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] py-3 pl-11 pr-11 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--amber-500)]"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-[var(--error)]/40 bg-[var(--error-soft)] px-4 py-2.5 text-xs leading-relaxed font-semibold text-[var(--error)]">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-[var(--success)]/40 bg-[var(--success-soft)] px-4 py-2.5 text-xs leading-relaxed font-semibold text-[var(--success)]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{infoMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!ready || loading}
            className="btn-pill-primary w-full py-3.5 text-sm disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                {mode === "login" ? "Log In" : "Create Free Account"}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
          {mode === "login" ? (
            <>
              New here?{" "}
              <Link
                href={`/signup${switchQuery}`}
                className="font-bold text-[var(--amber-600)] hover:underline dark:text-[var(--amber-400)]"
              >
                Create an account
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link
                href={`/login${switchQuery}`}
                className="font-bold text-[var(--amber-600)] hover:underline dark:text-[var(--amber-400)]"
              >
                Log in
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
