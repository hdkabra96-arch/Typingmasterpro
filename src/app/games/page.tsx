import React from "react";
import Link from "next/link";
import { ArrowRight, Gamepad2, Target, Trophy, Zap } from "lucide-react";

export const metadata = {
  title: "Typing Games — Typing Master Pro",
  description:
    "Play Word Shooter and Speed Race to sharpen your touch-typing reflexes, streaks, and speed.",
};

export default function GamesHubPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="eyebrow-pill">Arcade Practice</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Typing <span className="text-[var(--amber-500)]">Games</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
          Build effortless reflexes, earn coins to unlock cursor heroes, and turn everyday typing
          practice into friendly arcade challenges.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <Link
          href="/games/shooter"
          className="surface-card group flex flex-col justify-between p-8 transition-all hover:-translate-y-1 hover:border-[var(--amber-500)]"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-amber-soft)] text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                <Target className="h-7 w-7" />
              </span>
              <span className="rounded-full bg-[var(--success-soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--success)]">
                Play Now
              </span>
            </div>
            <h2 className="mt-6 text-2xl font-extrabold text-[var(--text-primary)] group-hover:text-[var(--amber-600)] dark:group-hover:text-[var(--amber-400)] transition-colors">
              Word Shooter
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Type incoming words before they reach your amber shield. Chain perfect words, snag
              golden 4× bonus targets, and unleash Blast Waves to clear the screen.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold text-[var(--text-muted)]">
              <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1">7 Languages</span>
              <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1">3 Difficulties</span>
              <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1">Blast Wave</span>
            </div>
          </div>
          <div className="mt-7">
            <span className="btn-pill-primary px-6 py-2.5 text-sm">
              Launch Shooter
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>

        <Link
          href="/games/race"
          className="surface-card group flex flex-col justify-between p-8 transition-all hover:-translate-y-1 hover:border-[var(--amber-500)]"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-amber-soft)] text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                <Zap className="h-7 w-7" />
              </span>
              <span className="rounded-full bg-[var(--success-soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--success)]">
                Bots + Online
              </span>
            </div>
            <h2 className="mt-6 text-2xl font-extrabold text-[var(--text-primary)] group-hover:text-[var(--amber-600)] dark:group-hover:text-[var(--amber-400)] transition-colors">
              Speed Race
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Sprint against calibrated pacer bots (28–84 WPM) or create a live room code to race
              friends with Supabase Realtime.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold text-[var(--text-muted)]">
              <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1">Easy / Medium / Hard</span>
              <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1">Live Track</span>
              <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1">Coin Rewards</span>
            </div>
          </div>
          <div className="mt-7">
            <span className="btn-pill-secondary px-6 py-2.5 text-sm">
              Start a Race
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      </div>

      <div className="surface-card mt-10 flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-amber-soft)] text-[var(--amber-600)]">
            <Trophy className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-extrabold text-[var(--text-primary)]">
              Every game awards Coins
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Spend earned coins in the Typing Test Cursor Hero picker to unlock Fountain Nib,
              Swift Fox, and Master Crown.
            </div>
          </div>
        </div>
        <Link href="/typing-test" className="btn-pill-subtle px-5 py-2 text-xs">
          <Gamepad2 className="h-3.5 w-3.5" />
          Open Hero Picker
        </Link>
      </div>
    </div>
  );
}
