"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Check,
  Cloud,
  CloudOff,
  Coins,
  Flame,
  LogIn,
  LogOut,
  RefreshCw,
  User as UserIcon,
} from "lucide-react";
import { useProgress } from "@/lib/progress-context";
import { formatDateLong, TIER_RULES } from "@/lib/certificates";
import { SupabaseNotice } from "./SupabaseNotice";

export function AccountClient() {
  const {
    progress,
    hydrated,
    user,
    supabaseReady,
    syncStatus,
    updateSettings,
    signOut,
    forceSyncNow,
  } = useProgress();

  const [nameInput, setNameInput] = useState("");
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setNameInput(progress.settings.displayName);
  }, [progress.settings.displayName]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nameInput.trim();
    if (!clean) return;
    updateSettings({ displayName: clean });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1600);
  };

  const completedCount = hydrated
    ? Object.values(progress.exerciseResults).filter((r) => r.completed).length
    : 0;
  const bestWpm = hydrated
    ? Math.max(0, ...progress.testHistory.map((t) => t.wpm))
    : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow-pill">Profile &amp; Sync</span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Your <span className="text-[var(--amber-500)]">Account</span>
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {user
              ? `Signed in as ${user.email}`
              : "Manage your display name, stats, and Supabase cloud sync."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--success-soft)] px-3.5 py-2 text-xs font-bold text-[var(--success)]">
                <Cloud className="h-3.5 w-3.5" />
                {syncStatus === "syncing" ? "Syncing…" : syncStatus === "error" ? "Sync Error" : "Cloud Synced"}
              </span>
              <button
                type="button"
                onClick={() => void forceSyncNow()}
                className="btn-pill-subtle px-4 py-2 text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Sync
              </button>
              <button
                type="button"
                onClick={() => void signOut()}
                className="btn-pill-secondary px-4 py-2 text-xs"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-bold text-[var(--text-muted)]">
                <CloudOff className="h-3.5 w-3.5" />
                Local Mode
              </span>
              <Link href="/login" className="btn-pill-primary px-5 py-2 text-xs">
                <LogIn className="h-3.5 w-3.5" />
                Log In / Sign Up
              </Link>
            </>
          )}
        </div>
      </div>

      {!supabaseReady && (
        <div className="mt-6">
          <SupabaseNotice />
        </div>
      )}

      {/* Stat Cards */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { icon: Coins, label: "Coins", value: hydrated ? progress.coins : 50 },
          { icon: Flame, label: "Streak", value: `${hydrated ? progress.streakDays : 1}d` },
          { icon: Award, label: "Best WPM", value: bestWpm },
          { icon: UserIcon, label: "Drills Done", value: completedCount },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="surface-card p-5 text-center">
              <Icon className="mx-auto h-5 w-5 text-[var(--amber-500)]" />
              <div className="mt-2 text-2xl font-extrabold text-[var(--text-primary)]">{s.value}</div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {s.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Display name form */}
      <div className="surface-card mt-6 p-6">
        <form onSubmit={handleSaveName} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="account-display-name"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Public Display Name (used on Leaderboard &amp; Multiplayer Rooms)
            </label>
            <input
              id="account-display-name"
              name="displayName"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1.5 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--amber-500)]"
            />
          </div>
          <button type="submit" className="btn-pill-primary px-6 py-2.5 text-sm">
            {savedToast ? (
              <>
                <Check className="h-4 w-4" />
                Saved
              </>
            ) : (
              "Save Name"
            )}
          </button>
        </form>
      </div>

      {/* Recent Test History */}
      <div className="surface-card mt-6 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Recent Speed Tests</h2>
          <Link href="/leaderboard" className="text-xs font-bold text-[var(--amber-600)] hover:underline dark:text-[var(--amber-400)]">
            View Leaderboard →
          </Link>
        </div>

        {progress.testHistory.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--text-muted)]">
            No speed tests yet. Take a 1-minute test to populate your history.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[var(--border-subtle)]">
            {progress.testHistory.slice(0, 8).map((t) => (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div>
                  <span className="font-extrabold text-[var(--text-primary)]">{t.wpm} WPM</span>{" "}
                  <span className="text-[var(--success)] font-semibold">· {t.accuracy}%</span>
                  <span className="ml-2 text-xs text-[var(--text-muted)]">
                    {formatDateLong(t.date)}
                  </span>
                </div>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider"
                  style={{
                    backgroundColor: TIER_RULES[t.tier].badgeBg,
                    color: TIER_RULES[t.tier].badgeText,
                  }}
                >
                  {TIER_RULES[t.tier].label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
