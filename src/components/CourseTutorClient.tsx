"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Coins,
  Keyboard,
  Lock,
  RotateCcw,
  Star,
  Target,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { LAYOUT_LABELS } from "@/lib/keyboard-data";
import { useProgress } from "@/lib/progress-context";
import { playErrorSound, playKeyClick, playSuccessChime } from "@/lib/sound";
import { TypingCourse } from "@/lib/types";
import { VirtualKeyboard } from "./VirtualKeyboard";
import { TypingCaret } from "./CursorHero";

export function CourseTutorClient({ course }: { course: TypingCourse }) {
  const { progress, hydrated, user, updateSettings, recordExercise } = useProgress();

  const flatExercises = useMemo(
    () =>
      course.lessons.flatMap((lesson) =>
        lesson.exercises.map((exercise) => ({ lesson, exercise }))
      ),
    [course.lessons]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const current = flatExercises[activeIndex] ?? flatExercises[0];

  const [cursor, setCursor] = useState(0);
  const [errors, setErrors] = useState(0);
  const [keystrokes, setKeystrokes] = useState(0);
  const [blockedError, setBlockedError] = useState(false);
  const [lastErrorChar, setLastErrorChar] = useState<string | null>(null);
  const [activeKeyCode, setActiveKeyCode] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [nowTick, setNowTick] = useState<number>(Date.now());
  const [doneSummary, setDoneSummary] = useState<{
    wpm: number;
    accuracy: number;
    star: boolean;
    target: boolean;
    lightning: boolean;
    coinsEarned: number;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  const resetDrill = useCallback(() => {
    setCursor(0);
    setErrors(0);
    setKeystrokes(0);
    setBlockedError(false);
    setLastErrorChar(null);
    setStartedAt(null);
    setDoneSummary(null);
    setTimeout(() => inputRef.current?.focus(), 20);
  }, []);

  useEffect(() => {
    resetDrill();
  }, [activeIndex, resetDrill]);

  useEffect(() => {
    if (!startedAt || doneSummary) return;
    const t = setInterval(() => setNowTick(Date.now()), 300);
    return () => clearInterval(t);
  }, [startedAt, doneSummary]);

  const elapsedSec = startedAt ? Math.max(0.5, (nowTick - startedAt) / 1000) : 0;
  // Use exact completed values once finished so header badge and summary card always match
  const liveWpm = doneSummary
    ? doneSummary.wpm
    : elapsedSec > 0
      ? Math.max(0, Math.round(cursor / 5 / (elapsedSec / 60)))
      : 0;
  const liveAccuracy = doneSummary
    ? doneSummary.accuracy
    : keystrokes > 0
      ? Math.max(0, Math.min(100, Number((((keystrokes - errors) / keystrokes) * 100).toFixed(1))))
      : 100;

  const targetText = current.exercise.text;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (doneSummary) {
      if (e.key === "Enter" && activeIndex < flatExercises.length - 1) {
        e.preventDefault();
        setActiveIndex((i) => i + 1);
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      resetDrill();
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length !== 1) return;
    e.preventDefault();

    const startTs = startedAt ?? Date.now();
    if (!startedAt) {
      setStartedAt(startTs);
      setNowTick(startTs);
    }

    setActiveKeyCode(e.code);
    setTimeout(() => setActiveKeyCode(null), 110);

    const expected = targetText[cursor];
    const nextKeystrokes = keystrokes + 1;
    setKeystrokes(nextKeystrokes);

    if (e.key === expected) {
      playKeyClick(progress.settings.soundEnabled);
      setBlockedError(false);
      setLastErrorChar(null);
      const nextCursor = cursor + 1;
      setCursor(nextCursor);

      if (nextCursor >= targetText.length) {
        const finalSecs = Math.max(1, (Date.now() - startTs) / 1000);
        const finalWpm = Math.max(1, Math.round(targetText.length / 5 / (finalSecs / 60)));
        const finalAcc = Math.max(
          0,
          Math.min(100, Number((((nextKeystrokes - errors) / nextKeystrokes) * 100).toFixed(1)))
        );
        const star = true;
        const target = errors === 0;
        const lightning = finalWpm >= current.exercise.targetWpm && finalAcc >= 90;
        const coinsEarned =
          15 + (target ? 15 : 0) + (lightning ? 15 : 0) + Math.round(targetText.length / 10);

        setDoneSummary({
          wpm: finalWpm,
          accuracy: finalAcc,
          star,
          target,
          lightning,
          coinsEarned,
        });

        recordExercise(
          {
            exerciseId: current.exercise.id,
            courseSlug: course.slug,
            bestWpm: finalWpm,
            bestAccuracy: finalAcc,
            completed: true,
            star,
            target,
            lightning,
          },
          targetText.length,
          coinsEarned
        );
        playSuccessChime(progress.settings.soundEnabled);
      }
    } else {
      playErrorSound(progress.settings.soundEnabled);
      setErrors((v) => v + 1);
      setBlockedError(true);
      setLastErrorChar(e.key);
      setTimeout(() => setLastErrorChar(null), 220);
    }
  };

  if (hydrated && !user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="surface-card p-8 text-center sm:p-12">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-amber-soft)] text-[var(--amber-600)] dark:text-[var(--amber-400)]">
            <Lock className="h-7 w-7" />
          </span>
          <span className="eyebrow-pill mt-5">Account Required · 100% Free</span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Sign in to open <span className="text-[var(--amber-500)]">{course.shortTitle}</span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            Create a free account or log in to unlock all {course.lessons.length}{" "}
            {course.lessons.length === 1 ? "lesson" : "lessons"} ({flatExercises.length}{" "}
            {flatExercises.length === 1 ? "drill" : "drills"}), save your Star/Target/Lightning
            badges, and sync your progress across devices.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/login?next=${encodeURIComponent(`/courses/${course.slug}`)}`}
              className="btn-pill-primary px-7 py-3 text-sm"
            >
              Log In to Continue
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/signup?next=${encodeURIComponent(`/courses/${course.slug}`)}`}
              className="btn-pill-secondary px-6 py-3 text-sm"
            >
              Sign Up Free
            </Link>
          </div>
          <div className="mt-6">
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Courses
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Top breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--amber-600)]"
        >
          <ArrowLeft className="h-4 w-4" />
          All Courses
        </Link>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-bold text-[var(--text-secondary)]">
            {LAYOUT_LABELS[course.layout]} · {course.languageLabel}
          </span>
          <button
            type="button"
            onClick={() => updateSettings({ showKeyboard: !progress.settings.showKeyboard })}
            aria-label="Toggle keyboard guide"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold cursor-pointer ${
              progress.settings.showKeyboard
                ? "border-[var(--amber-500)] bg-[var(--bg-amber-soft)] text-[var(--amber-700)] dark:text-[var(--amber-400)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            }`}
          >
            <Keyboard className="h-3.5 w-3.5" />
            Keyboard
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !progress.settings.soundEnabled })}
            aria-label="Toggle sound"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] cursor-pointer"
          >
            {progress.settings.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[var(--amber-600)] dark:text-[var(--amber-400)]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            )}
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left Lesson Syllabus Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3">
          <div className="surface-card max-h-[680px] overflow-y-auto p-4">
            <h1 className="px-2 text-lg font-extrabold text-[var(--text-primary)]">
              {course.shortTitle}
            </h1>
            <p className="mt-1 px-2 text-xs text-[var(--text-muted)]">
              {course.lessons.length} {course.lessons.length === 1 ? "lesson" : "lessons"} ·{" "}
              {flatExercises.length} {flatExercises.length === 1 ? "drill" : "drills"}
            </p>

            <div className="mt-4 space-y-4">
              {course.lessons.map((lesson) => (
                <div key={lesson.id}>
                  <div className="flex items-center justify-between px-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--amber-700)] dark:text-[var(--amber-400)]">
                      Lesson {lesson.number}
                    </span>
                    <span className="text-[10px] font-bold text-[var(--text-muted)]">
                      {lesson.focusKeys.slice(0, 4).join(" ")}
                    </span>
                  </div>
                  <div className="px-2 text-xs font-bold text-[var(--text-primary)]">
                    {lesson.title}
                  </div>

                  <div className="mt-2 space-y-1">
                    {lesson.exercises.map((ex) => {
                      const idx = flatExercises.findIndex((f) => f.exercise.id === ex.id);
                      const isActive = idx === activeIndex;
                      const res = hydrated ? progress.exerciseResults[ex.id] : undefined;
                      return (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                            isActive
                              ? "bg-[var(--bg-amber-soft)] text-[var(--amber-800)] dark:text-[var(--amber-400)] border border-[var(--amber-500)]/60"
                              : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                          }`}
                        >
                          <span className="truncate">{ex.title}</span>
                          <span className="flex shrink-0 items-center gap-0.5">
                            <Star
                              className={`h-3 w-3 ${
                                res?.star
                                  ? "fill-[var(--amber-500)] text-[var(--amber-500)]"
                                  : "text-[var(--border-subtle)]"
                              }`}
                            />
                            <Target
                              className={`h-3 w-3 ${
                                res?.target ? "text-[var(--success)]" : "text-[var(--border-subtle)]"
                              }`}
                            />
                            <Zap
                              className={`h-3 w-3 ${
                                res?.lightning
                                  ? "fill-[#6B4E9B] text-[#6B4E9B] dark:fill-[#C4B5FD] dark:text-[#C4B5FD]"
                                  : "text-[var(--border-subtle)]"
                              }`}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Interactive Practice Stage */}
        <section className="space-y-5 lg:col-span-8 xl:col-span-9">
          <div className="surface-card p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                  Lesson {current.lesson.number} · {current.lesson.title}
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)]">
                  {current.exercise.title}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {current.exercise.tip ?? current.lesson.description}
                </p>
              </div>
              <div className="flex items-center gap-3 text-center">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2">
                  <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                    WPM
                  </div>
                  <div className="text-lg font-extrabold tabular-nums text-[var(--text-primary)]">
                    {liveWpm}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2">
                  <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                    Acc
                  </div>
                  <div className="text-lg font-extrabold tabular-nums text-[var(--success)]">
                    {liveAccuracy}%
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2">
                  <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                    Goal
                  </div>
                  <div className="text-lg font-extrabold tabular-nums text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                    {current.exercise.targetWpm}
                  </div>
                </div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--amber-500)] transition-all duration-150"
                style={{ width: `${(cursor / targetText.length) * 100}%` }}
              />
            </div>

            {!doneSummary ? (
              <div
                onClick={() => inputRef.current?.focus()}
                className="relative mt-6 cursor-text rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-6 sm:p-8"
              >
                <input
                  ref={inputRef}
                  id="lesson-typing-input"
                  name="lesson-typing-input"
                  type="text"
                  autoFocus
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  value=""
                  onChange={() => {}}
                  onKeyDown={handleKeyDown}
                  aria-label="Lesson typing input"
                  className="pointer-events-none absolute opacity-0"
                />

                <div className="font-typing text-[22px] leading-[1.95] tracking-[0.02em] select-none break-words whitespace-pre-wrap sm:text-[26px]">
                  {Array.from(targetText).map((ch, idx) => {
                    const isDone = idx < cursor;
                    const isCurrent = idx === cursor;
                    let cls = "text-[var(--text-muted)]";
                    if (isDone) cls = "text-[var(--success)]";
                    else if (isCurrent)
                      cls = blockedError
                        ? "rounded bg-[var(--error-soft)] text-[var(--error)]"
                        : "text-[var(--text-primary)]";
                    return (
                      <span key={idx} className={`relative inline ${cls}`}>
                        {isCurrent && <TypingCaret heroId={progress.settings.heroId} />}
                        {ch === " " ? (isCurrent ? "\u00A0" : " ") : ch}
                      </span>
                    );
                  })}
                </div>

                <div className="mt-5 flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>
                    {blockedError
                      ? "Press the highlighted amber key to fix the typo"
                      : "Keep eyes on the screen · Press Esc to restart"}
                  </span>
                  <button
                    type="button"
                    onClick={resetDrill}
                    className="inline-flex items-center gap-1 font-bold hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>
              </div>
            ) : (
              /* Exercise Completed Card */
              <div className="mt-6 rounded-2xl border border-[var(--amber-500)]/60 bg-[var(--bg-amber-soft)] p-6 text-center sm:p-8">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--success)]" />
                <h3 className="mt-3 text-2xl font-extrabold text-[var(--text-primary)]">
                  Exercise Complete!
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {doneSummary.wpm} WPM · {doneSummary.accuracy}% accuracy ·{" "}
                  <strong className="inline-flex items-center gap-1 text-[var(--amber-700)] dark:text-[var(--amber-400)]">
                    <Coins className="h-3.5 w-3.5" /> +{doneSummary.coinsEarned} coins
                  </strong>
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  {[
                    {
                      icon: Star,
                      label: "Completed",
                      earned: doneSummary.star,
                      color: "text-[var(--amber-600)]",
                    },
                    {
                      icon: Target,
                      label: "Zero Typos",
                      earned: doneSummary.target,
                      color: "text-[var(--success)]",
                    },
                    {
                      icon: Zap,
                      label: `${current.exercise.targetWpm}+ WPM`,
                      earned: doneSummary.lightning,
                      color: "text-[#6B4E9B]",
                    },
                  ].map((b) => {
                    const Icon = b.icon;
                    return (
                      <div
                        key={b.label}
                        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold ${
                          b.earned
                            ? `border-current bg-[var(--bg-surface)] ${b.color}`
                            : "border-[var(--border-subtle)] bg-[var(--bg-page)]/50 text-[var(--text-muted)]"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {b.label}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetDrill}
                    className="btn-pill-secondary px-5 py-2.5 text-sm"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Retry Drill
                  </button>
                  {activeIndex < flatExercises.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setActiveIndex((i) => i + 1)}
                      className="btn-pill-primary px-6 py-2.5 text-sm"
                    >
                      Next Exercise
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <Link href="/typing-test" className="btn-pill-primary px-6 py-2.5 text-sm">
                      Take Certification Test
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>

          {progress.settings.showKeyboard && (
            <div className="surface-card p-4 sm:p-6">
              <VirtualKeyboard
                layout={course.layout}
                targetChar={doneSummary ? "" : targetText[cursor] ?? ""}
                lastErrorChar={lastErrorChar}
                activeKeyCode={activeKeyCode}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
