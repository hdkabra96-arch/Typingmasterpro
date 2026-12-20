import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  FileText,
  Gamepad2,
  GraduationCap,
  Keyboard,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { FaqAccordion } from "@/components/FaqAccordion";

export default function HomePage() {
  return (
    <div className="w-full">
      {/* 1. Editorial Hero — matches the uploaded warm ivory & amber theme */}
      <section className="hero-glow relative overflow-hidden border-b border-[var(--border-subtle)]/70">
        <div className="mx-auto max-w-5xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
          <div className="inline-flex justify-center">
            <span className="eyebrow-pill">
              Learn <span className="text-[var(--amber-500)]">•</span> Practice{" "}
              <span className="text-[var(--amber-500)]">•</span> Speed{" "}
              <span className="text-[var(--amber-500)]">•</span> Certify
            </span>
          </div>

          <h1 className="mx-auto mt-8 max-w-4xl text-[42px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[64px] lg:text-[72px]">
            Type Faster With{" "}
            <span className="text-[var(--amber-500)]">Confidence</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-[16px] leading-relaxed text-[var(--text-secondary)] sm:text-[19px]">
            Build true ten-finger muscle memory with structured lessons, live speed tests,
            color-coded finger guides, and instant verifiable typing certificates.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/courses" className="btn-pill-primary px-8 py-4 text-[15.5px]">
              Start Learning
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/typing-test" className="btn-pill-secondary px-7 py-3.5 text-[15.5px]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bg-amber-soft)] text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                <Play className="h-3.5 w-3.5 fill-current" />
              </span>
              Test Your Speed
            </Link>
          </div>

          {/* Interactive-style hero preview card */}
          <div className="surface-card mx-auto mt-14 max-w-4xl p-6 text-left sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E5A93F]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E9DFD0]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E9DFD0]" />
                <span className="ml-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                  Live Test Engine Preview
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="rounded-full bg-[var(--bg-amber-soft)] px-3 py-1 text-[var(--amber-700)] dark:text-[var(--amber-400)]">
                  1 min · QWERTY
                </span>
                <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-[var(--text-secondary)]">
                  Strict Mode
                </span>
              </div>
            </div>

            <div className="mt-6 font-typing text-[17px] leading-[1.9] tracking-wide sm:text-[21px]">
              <span className="text-[var(--success)]">Great typists rarely rush their keystrokes. </span>
              <span className="relative inline-block bg-[var(--bg-amber-soft)] px-0.5 text-[var(--text-primary)] underline decoration-[var(--amber-500)] decoration-2 underline-offset-4">
                I
              </span>
              <span className="text-[var(--text-muted)]">
                nstead, they focus on steady rhythm, relaxed shoulders, and clean hand placement
                across the home row.
              </span>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-5 text-sm">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Speed
                  </div>
                  <div className="text-xl font-extrabold text-[var(--text-primary)]">64 WPM</div>
                </div>
                <div className="h-8 w-px bg-[var(--border-subtle)]" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Accuracy
                  </div>
                  <div className="text-xl font-extrabold text-[var(--success)]">99.2%</div>
                </div>
                <div className="h-8 w-px bg-[var(--border-subtle)]" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Tier Pace
                  </div>
                  <div className="text-xl font-extrabold text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                    Gold
                  </div>
                </div>
              </div>
              <Link href="/typing-test" className="btn-pill-primary px-6 py-2.5 text-sm">
                Launch Real Test
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Quick proof stats row */}
          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-3 gap-4 text-center">
            {[
              { value: "4", label: "Keyboard Layouts" },
              { value: "8", label: "Guided Courses" },
              { value: "2", label: "Arcade Games" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-4 py-4"
              >
                <div className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
                  {s.value}
                </div>
                <div className="mt-1 text-xs font-semibold text-[var(--text-muted)] sm:text-sm">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Speed Test & Certificate Showcase (Ratatype section 2) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="eyebrow-pill mb-5">Official Speed Certificate</span>
            <h2 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl sm:leading-[1.08]">
              Prove your speed with a{" "}
              <span className="text-[var(--amber-500)]">verified certificate</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              Take a timed 1, 2, or 5 minute typing test in multiple languages. Earn a Silver,
              Gold, or Platinum certificate with a unique verification ID, ready to download as a
              crisp PNG or print for your resume.
            </p>

            <div className="mt-7 grid grid-cols-3 gap-3">
              {[
                { tier: "Silver", rule: "40+ WPM · 96%", badge: "Confident" },
                { tier: "Gold", rule: "50+ WPM · 98.7%", badge: "Pro" },
                { tier: "Platinum", rule: "70+ WPM · 99.5%", badge: "Expert" },
              ].map((t) => (
                <div
                  key={t.tier}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-sm"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                    {t.tier}
                  </div>
                  <div className="mt-1 text-sm font-extrabold text-[var(--text-primary)]">
                    {t.rule}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                    {t.badge}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/typing-test" className="btn-pill-primary px-7 py-3.5 text-sm">
                Take Speed Test
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/certificates" className="btn-pill-secondary px-6 py-3.5 text-sm">
                View Certificates
              </Link>
            </div>
          </div>

          {/* Certificate preview card */}
          <div className="relative">
            <div className="animate-float rounded-3xl border-2 border-[var(--amber-500)]/70 bg-[var(--bg-surface)] p-7 shadow-[var(--shadow-card)] sm:p-9">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--amber-500)] text-xs font-extrabold text-white">
                    TM
                  </span>
                  <span className="text-xs font-extrabold tracking-[0.12em] text-[var(--text-primary)]">
                    TYPING MASTER PRO
                  </span>
                </div>
                <span className="rounded-full bg-[var(--bg-amber-soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--amber-700)] dark:text-[var(--amber-400)]">
                  Gold Tier
                </span>
              </div>

              <div className="py-7 text-center">
                <Award className="mx-auto h-11 w-11 text-[var(--amber-500)]" />
                <div className="mt-3 text-xs font-semibold uppercase tracking-[0.15em] text-[var(--text-muted)]">
                  Certificate of Typing Speed
                </div>
                <div className="mt-2 text-3xl font-extrabold text-[var(--text-primary)]">
                  Aarav Sharma
                </div>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  English (QWERTY) · 1-minute official test
                </p>

                <div className="mt-6 grid grid-cols-3 gap-2.5">
                  {[
                    { k: "Speed", v: "68 WPM" },
                    { k: "Accuracy", v: "99.1%" },
                    { k: "CPM", v: "340" },
                  ].map((m) => (
                    <div
                      key={m.k}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] py-2.5"
                    >
                      <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                        {m.k}
                      </div>
                      <div className="mt-0.5 text-sm font-extrabold text-[var(--text-primary)]">
                        {m.v}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-[11px] font-semibold text-[var(--text-muted)]">
                <span>ID: TMP-482910-EN</span>
                <span className="inline-flex items-center gap-1 text-[var(--success)]">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verified
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Touch Typing Banner (rich espresso-charcoal card with amber accents) */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden rounded-[2rem] border border-[#342C22] px-7 py-12 text-white shadow-[var(--shadow-card)] sm:px-14 sm:py-16"
          style={{
            background: "linear-gradient(135deg, #1E1914 0%, #2C2319 55%, #3B2D19 100%)",
          }}
        >
          <div className="grid items-center gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E5A93F]/40 bg-[#E5A93F]/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[#F5C66D]">
                <Sparkles className="h-3.5 w-3.5" />
                Ten-Finger Method
              </span>
              <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Learn proper <span className="text-[#E5A93F]">touch typing</span>
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75">
                Discover ergonomic posture, anchor finger placement on F and J, color-coded hand
                zones, and the rhythm habits that let you type without looking down.
              </p>
              <Link
                href="/learn"
                className="btn-pill-primary mt-8 inline-flex px-7 py-3.5 text-sm"
              >
                Explore the Guide
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="hidden justify-center lg:flex">
              <div className="grid grid-cols-4 gap-2 rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm">
                {["A", "S", "D", "F", "J", "K", "L", ";"].map((k, idx) => (
                  <div
                    key={k}
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border font-typing text-lg font-bold ${
                      k === "F" || k === "J"
                        ? "border-[#E5A93F] bg-[#D4912A] text-white shadow-lg"
                        : "border-white/20 bg-white/10 text-white/90"
                    }`}
                  >
                    <span className="relative">
                      {k}
                      {(idx === 3 || idx === 4) && (
                        <span className="absolute -bottom-1.5 left-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full bg-white" />
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 2x2 Utility & Practice Grid */}
      <section id="upcoming" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="eyebrow-pill">Complete Toolkit</span>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Everything you need to <span className="text-[var(--amber-500)]">master the keys</span>
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[
            {
              icon: BookOpen,
              badge: "Live",
              title: "Interactive Courses",
              desc: "Step-by-step lessons covering QWERTY, Beginners, Code & Symbols, Dvorak, AZERTY, and international layouts with live finger hints.",
              href: "/courses",
              cta: "Choose a Course",
              live: true,
            },
            {
              icon: Trophy,
              badge: "Live",
              title: "Awards, Coins & Heroes",
              desc: "Earn Star, Target, and Lightning badges on every drill, keep your daily streak alive, and unlock custom typing cursor heroes.",
              href: "/courses/english-qwerty",
              cta: "Start Earning",
              live: true,
            },
            {
              icon: Keyboard,
              badge: "Live · New",
              title: "Interactive Keyboard Test",
              desc: "Check every physical key across macOS/Windows, full-size, TKL, or compact layouts, with 9 synthesized mechanical sound packs.",
              href: "/keyboard-test",
              cta: "Test Your Keyboard",
              live: true,
            },
            {
              icon: FileText,
              badge: "Live · New",
              title: "Word & Character Counter",
              desc: "Instant live count of words, characters with and without spaces, sentences, paragraphs, reading time, and top keywords.",
              href: "/word-counter",
              cta: "Count Words",
              live: true,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="surface-card flex flex-col justify-between p-7 transition-transform duration-200 hover:-translate-y-0.5 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-amber-soft)] text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                        card.live
                          ? "bg-[var(--success-soft)] text-[var(--success)]"
                          : "bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                      }`}
                    >
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="mt-5 text-2xl font-extrabold text-[var(--text-primary)]">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {card.desc}
                  </p>
                </div>
                <div className="mt-6">
                  <Link
                    href={card.href}
                    className={
                      card.live
                        ? "btn-pill-secondary px-5 py-2.5 text-sm"
                        : "btn-pill-subtle px-5 py-2.5 text-sm"
                    }
                  >
                    {card.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Games Preview Strip */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-subtle)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow-pill">Typing Games · Live</span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Turn daily drills into arcade fun
              </h2>
            </div>
            <Link href="/games" className="btn-pill-secondary px-5 py-2.5 text-sm">
              Open Games Hub
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {[
              {
                icon: Target,
                title: "Word Shooter",
                badge: "Play Now",
                href: "/games/shooter",
                desc: "Type incoming words before they reach your base, chain golden 4× bonus words, and unleash Blast Waves.",
              },
              {
                icon: Zap,
                title: "Speed Race",
                badge: "Bots + Online",
                href: "/games/race",
                desc: "Sprint against calibrated pacer bots (28–84 WPM) or create live room codes to race friends in real time.",
              },
            ].map((game) => {
              const Icon = game.icon;
              return (
                <Link
                  key={game.title}
                  href={game.href}
                  className="surface-card group flex items-start gap-5 p-6 transition-all hover:-translate-y-0.5 hover:border-[var(--amber-500)] sm:p-7"
                >
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--bg-amber-soft)] text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                    <Icon className="h-7 w-7" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-extrabold text-[var(--text-primary)] group-hover:text-[var(--amber-600)] dark:group-hover:text-[var(--amber-400)] transition-colors">
                        {game.title}
                      </h3>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--success)]">
                        <Gamepad2 className="h-3 w-3" /> {game.badge}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {game.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Teachers / Classrooms Banner */}
      <section id="teachers" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div
          className="overflow-hidden rounded-[2rem] border border-[#2C4034] px-7 py-12 text-white shadow-[var(--shadow-card)] sm:px-14 sm:py-16"
          style={{
            background: "linear-gradient(135deg, #21372B 0%, #2C4A3A 60%, #1F3429 100%)",
          }}
        >
          <div className="grid items-center gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[#F5C66D]">
                <GraduationCap className="h-3.5 w-3.5" />
                For Teachers &amp; Schools · 100% Free
              </span>
              <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Built for classrooms, teams, and typing labs
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">
                Create unlimited free classes, bulk-import student rosters via CSV, assign typing
                courses with WPM goals, and export progress reports — completely ad-free.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/teachers" className="btn-pill-primary px-7 py-3 text-sm">
                  Open Teacher Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/join"
                  className="inline-flex items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/20"
                >
                  Join a Class
                </Link>
              </div>
            </div>
            <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              {[
                { icon: Timer, label: "CSV bulk import & class reports" },
                { icon: Award, label: "Free verified certificates (with login)" },
                { icon: ShieldCheck, label: "100% free — no paywalls or ads" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center gap-3 text-sm font-semibold">
                    <Icon className="h-4 w-4 shrink-0 text-[#F5C66D]" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ Section */}
      <section id="faq" className="mx-auto max-w-4xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="eyebrow-pill">FAQ</span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Popular questions & typing tips
          </h2>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            Everything you need to know before your first lesson or speed test.
          </p>
        </div>

        <div className="mt-10">
          <FaqAccordion />
        </div>
      </section>
    </div>
  );
}
