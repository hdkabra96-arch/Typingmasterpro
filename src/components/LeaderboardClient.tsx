"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Award, Trophy } from "lucide-react";
import { TIER_RULES } from "@/lib/certificates";
import { LAYOUT_LABELS } from "@/lib/keyboard-data";
import { useProgress } from "@/lib/progress-context";
import { CertificateTier, KeyboardLayoutId } from "@/lib/types";
import { SupabaseNotice } from "./SupabaseNotice";

export interface LeaderboardRow {
  id: string;
  display_name: string;
  wpm: number;
  cpm: number;
  accuracy: number;
  duration_sec: number;
  language: string;
  layout: string;
  tier: string;
  created_at: string;
}

export function LeaderboardClient({
  serverRows,
  supabaseReady,
}: {
  serverRows: LeaderboardRow[];
  supabaseReady: boolean;
}) {
  const { progress, hydrated } = useProgress();

  const localRows: LeaderboardRow[] = hydrated
    ? [...progress.testHistory]
        .sort((a, b) => b.wpm - a.wpm)
        .slice(0, 15)
        .map((t) => ({
          id: t.id,
          display_name: progress.settings.displayName || "You",
          wpm: t.wpm,
          cpm: t.cpm,
          accuracy: t.accuracy,
          duration_sec: t.durationSec,
          language: t.language,
          layout: t.layout,
          tier: t.tier,
          created_at: t.date,
        }))
    : [];

  const rows = supabaseReady && serverRows.length > 0 ? serverRows : localRows;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow-pill">Top Typists</span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Global <span className="text-[var(--amber-500)]">Leaderboard</span>
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {supabaseReady
              ? "Verified cloud scores synced from Supabase Postgres (90%+ accuracy required)."
              : "Showing your personal local high scores until Supabase is connected."}
          </p>
        </div>
        <Link href="/typing-test" className="btn-pill-primary px-6 py-2.5 text-sm">
          Post a New Score
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {!supabaseReady && (
        <div className="mt-6">
          <SupabaseNotice compact />
        </div>
      )}

      <div className="surface-card mt-6 overflow-hidden">
        {rows.length === 0 ? (
          <div className="p-12 text-center">
            <Trophy className="mx-auto h-10 w-10 text-[var(--amber-500)]" />
            <h2 className="mt-3 text-lg font-extrabold text-[var(--text-primary)]">
              No scores recorded yet
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Finish a 1, 2, or 5 minute typing test to appear on the leaderboard.
            </p>
            <Link href="/typing-test" className="btn-pill-secondary mt-5 px-6 py-2.5 text-sm">
              Start Speed Test
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="px-5 py-3.5">#</th>
                  <th className="px-5 py-3.5">Typist</th>
                  <th className="px-5 py-3.5">Speed</th>
                  <th className="px-5 py-3.5">Accuracy</th>
                  <th className="px-5 py-3.5">Layout</th>
                  <th className="px-5 py-3.5">Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {rows.map((r, idx) => {
                  const tierKey = (
                    ["bronze", "silver", "gold", "platinum"].includes(r.tier) ? r.tier : "bronze"
                  ) as CertificateTier;
                  const t = TIER_RULES[tierKey];
                  const layoutLabel =
                    LAYOUT_LABELS[r.layout as KeyboardLayoutId] ?? r.layout.toUpperCase();
                  return (
                    <tr
                      key={r.id}
                      className="transition-colors hover:bg-[var(--bg-amber-soft)]/40"
                    >
                      <td className="px-5 py-4 font-extrabold text-[var(--text-muted)]">
                        {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : idx + 1}
                      </td>
                      <td className="px-5 py-4 font-bold text-[var(--text-primary)]">
                        {r.display_name}
                      </td>
                      <td className="px-5 py-4 font-extrabold text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                        {r.wpm} WPM
                      </td>
                      <td className="px-5 py-4 font-semibold text-[var(--success)]">
                        {r.accuracy}%
                      </td>
                      <td className="px-5 py-4 text-xs font-bold uppercase text-[var(--text-secondary)]">
                        {layoutLabel} · {Math.round(r.duration_sec / 60)}m
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider"
                          style={{ backgroundColor: t.badgeBg, color: t.badgeText }}
                        >
                          <Award className="h-3 w-3" />
                          {t.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
