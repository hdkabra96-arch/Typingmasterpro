"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Lock, Star, Target, Zap } from "lucide-react";
import { COURSES } from "@/lib/courses-data";
import { LAYOUT_LABELS } from "@/lib/keyboard-data";
import { useProgress } from "@/lib/progress-context";
import { KeyboardLayoutId } from "@/lib/types";

const FILTERS: ("all" | KeyboardLayoutId)[] = ["all", "qwerty", "dvorak", "azerty", "qwertz"];

export function CoursesCatalogClient() {
  const { progress, hydrated, user } = useProgress();
  const [filter, setFilter] = useState<"all" | KeyboardLayoutId>("all");

  const filtered =
    filter === "all" ? COURSES : COURSES.filter((c) => c.layout === filter);

  const allExercisesCount = COURSES.reduce(
    (sum, c) => sum + c.lessons.reduce((ls, l) => ls + l.exercises.length, 0),
    0
  );
  const completedTotal = hydrated
    ? Object.values(progress.exerciseResults).filter((r) => r.completed).length
    : 0;
  const totalStars = hydrated
    ? Object.values(progress.exerciseResults).filter((r) => r.star).length
    : 0;
  const totalTargets = hydrated
    ? Object.values(progress.exerciseResults).filter((r) => r.target).length
    : 0;
  const totalLightning = hydrated
    ? Object.values(progress.exerciseResults).filter((r) => r.lightning).length
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <span className="eyebrow-pill">Structured Curriculum</span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Typing <span className="text-[var(--amber-500)]">Courses</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
            Progress step-by-step from home-row anchors to fluent speed across layouts and
            languages. Earn Star, Target, and Lightning badges on every drill.
          </p>
        </div>

        {/* Summary pill */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5 shadow-sm">
          <div className="pr-3 border-r border-[var(--border-subtle)]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Progress
            </div>
            <div className="text-lg font-extrabold text-[var(--text-primary)]">
              {completedTotal}/{allExercisesCount}
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm font-bold">
            <span className="inline-flex items-center gap-1 text-[var(--amber-600)] dark:text-[var(--amber-400)]">
              <Star className="h-4 w-4 fill-current" /> {totalStars}
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--success)]">
              <Target className="h-4 w-4" /> {totalTargets}
            </span>
            <span className="inline-flex items-center gap-1 text-[#6B4E9B] dark:text-[#C4B5FD]">
              <Zap className="h-4 w-4 fill-current" /> {totalLightning}
            </span>
          </div>
        </div>
      </div>

      {/* Login required notice for guests */}
      {hydrated && !user && (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--amber-500)]/45 bg-[var(--bg-amber-soft)] px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--amber-500)] text-white">
              <Lock className="h-4 w-4" />
            </span>
            <div className="text-sm">
              <strong className="text-[var(--text-primary)]">Login required to open courses.</strong>{" "}
              <span className="text-[var(--text-secondary)]">
                All courses are 100% free — sign in to save your badges and track every lesson.
              </span>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/login?next=/courses" className="btn-pill-primary px-5 py-2 text-xs">
              Log In
            </Link>
            <Link href="/signup?next=/courses" className="btn-pill-secondary px-5 py-2 text-xs">
              Sign Up Free
            </Link>
          </div>
        </div>
      )}

      {/* Featured Hindi & Gujarati Practice Card */}
      <Link
        href="/indic-typing"
        className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--amber-500)]/50 bg-gradient-to-r from-[var(--bg-amber-soft)] to-[var(--bg-surface)] p-5 transition-all hover:border-[var(--amber-500)] sm:flex-row sm:items-center"
      >
        <div>
          <span className="rounded-full bg-[var(--amber-500)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            New · InScript + Phonetic
          </span>
          <h2 className="mt-2 text-lg font-extrabold text-[var(--text-primary)]">
            Hindi (हिन्दी) &amp; Gujarati (ગુજરાતી) Practice Lab
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Practice both Indian languages right on your English keyboard — toggle between Exam
            InScript mode and Easy Phonetic mode.
          </p>
        </div>
        <span className="btn-pill-primary shrink-0 px-5 py-2.5 text-xs">
          Open Practice Lab
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </Link>

      {/* Layout Filters */}
      <div className="mt-8 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              filter === f
                ? "bg-[var(--amber-500)] text-white shadow-sm"
                : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--amber-500)]"
            }`}
          >
            {f === "all" ? "All Layouts" : LAYOUT_LABELS[f]}
          </button>
        ))}
      </div>

      {/* Courses Grid */}
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((course) => {
          const exercises = course.lessons.flatMap((l) => l.exercises);
          const doneCount = hydrated
            ? exercises.filter((ex) => progress.exerciseResults[ex.id]?.completed).length
            : 0;
          const pct = exercises.length > 0 ? Math.round((doneCount / exercises.length) * 100) : 0;

          return (
            <Link
              key={course.slug}
              href={`/courses/${course.slug}`}
              className="surface-card group flex flex-col justify-between p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--amber-500)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
                    style={{ backgroundColor: course.badgeColor }}
                  >
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      {LAYOUT_LABELS[course.layout]}
                    </span>
                    <span className="rounded-full bg-[var(--bg-amber-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--amber-700)] dark:text-[var(--amber-400)]">
                      {course.level}
                    </span>
                  </div>
                </div>

                <h2 className="mt-5 text-xl font-extrabold text-[var(--text-primary)] group-hover:text-[var(--amber-600)] dark:group-hover:text-[var(--amber-400)] transition-colors">
                  {course.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {course.description}
                </p>
              </div>

              <div className="mt-6 border-t border-[var(--border-subtle)] pt-4">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[var(--text-muted)]">
                    {course.lessons.length} {course.lessons.length === 1 ? "lesson" : "lessons"} ·{" "}
                    {exercises.length} {exercises.length === 1 ? "drill" : "drills"}
                  </span>
                  <span className="text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                    {pct}% done
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div
                    className="h-full rounded-full bg-[var(--amber-500)] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-primary)] group-hover:gap-2.5 transition-all">
                  {hydrated && !user ? (
                    <>
                      <Lock className="h-3.5 w-3.5 text-[var(--amber-500)]" />
                      Log in to start
                    </>
                  ) : (
                    <>
                      {doneCount > 0 ? "Continue Course" : "Start Course"}
                      <ArrowRight className="h-4 w-4 text-[var(--amber-500)]" />
                    </>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
