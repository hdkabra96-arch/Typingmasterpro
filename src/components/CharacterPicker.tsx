"use client";

import React from "react";
import { Check, Coins, Lock } from "lucide-react";
import { HERO_CATALOG, useProgress } from "@/lib/progress-context";
import { HeroIcon } from "./CursorHero";

export function CharacterPicker({ dark = false }: { dark?: boolean }) {
  const { progress, updateSettings, unlockHero } = useProgress();

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`text-xs font-extrabold uppercase tracking-[0.12em] ${
            dark ? "text-[#F5C66D]" : "text-[var(--text-muted)]"
          }`}
        >
          Choose Your Player Character
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
            dark
              ? "border border-[#E5A93F]/40 bg-[#E5A93F]/15 text-[#F5C66D]"
              : "border border-[var(--border-subtle)] bg-[var(--bg-amber-soft)] text-[var(--amber-700)] dark:text-[var(--amber-400)]"
          }`}
        >
          <Coins className="h-3.5 w-3.5" />
          {progress.coins} tokens
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {HERO_CATALOG.map((hero) => {
          const owned = hero.cost === 0 || progress.unlockedHeroes.includes(hero.id);
          const active = progress.settings.heroId === hero.id;
          const canAfford = progress.coins >= hero.cost;

          return (
            <button
              key={hero.id}
              type="button"
              onClick={() => {
                if (owned) {
                  updateSettings({ heroId: hero.id });
                } else if (canAfford) {
                  unlockHero(hero.id, hero.cost);
                }
              }}
              className={`group relative flex flex-col items-center rounded-2xl border p-3 text-center transition-all cursor-pointer ${
                active
                  ? dark
                    ? "border-[#E5A93F] bg-[#3A2811] ring-2 ring-[#E5A93F]/50"
                    : "border-[var(--amber-500)] bg-[var(--bg-amber-soft)] ring-2 ring-[var(--amber-500)]/30"
                  : owned
                    ? dark
                      ? "border-white/15 bg-white/5 hover:border-[#E5A93F]/70 hover:bg-white/10"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--amber-500)]"
                    : canAfford
                      ? dark
                        ? "border-[#E5A93F]/45 bg-[#2A1F12] hover:bg-[#3A2811]"
                        : "border-[var(--amber-500)]/45 bg-[var(--bg-page)] hover:bg-[var(--bg-amber-soft)]/50"
                      : dark
                        ? "cursor-not-allowed border-white/10 bg-white/[0.03] opacity-65"
                        : "cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-subtle)] opacity-65"
              }`}
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                  dark ? "border-white/15 bg-white/10" : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                } transition-transform group-hover:scale-105`}
              >
                <HeroIcon id={hero.id} className="h-8 w-8" />
              </span>

              <div
                className={`mt-2 text-xs font-extrabold leading-tight ${
                  dark ? "text-white" : "text-[var(--text-primary)]"
                }`}
              >
                {hero.name}
              </div>

              <div className="mt-1.5">
                {active ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--amber-500)] px-2 py-0.5 text-[10px] font-bold text-white">
                    <Check className="h-2.5 w-2.5" />
                    Selected
                  </span>
                ) : owned ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      dark ? "bg-white/10 text-white/80" : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {hero.cost === 0 ? "Free" : "Owned"}
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      canAfford
                        ? "bg-[#D4912A] text-white"
                        : dark
                          ? "bg-white/10 text-white/60"
                          : "bg-[var(--bg-surface)] text-[var(--text-muted)]"
                    }`}
                  >
                    {canAfford ? <Coins className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}
                    {hero.cost}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
