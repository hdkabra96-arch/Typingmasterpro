"use client";

import React from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { BrandLogo } from "./SiteHeader";
import { useProgress } from "@/lib/progress-context";

const COLUMNS = [
  {
    title: "Typing Practice",
    links: [
      { label: "Typing Tutor", href: "/courses" },
      { label: "Typing Speed Test", href: "/typing-test" },
      { label: "Typing Certificates", href: "/certificates" },
      { label: "Global Leaderboard", href: "/leaderboard" },
      { label: "All Courses", href: "/courses" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Hindi & Gujarati", href: "/indic-typing" },
      { label: "Touch Typing Guide", href: "/learn" },
      { label: "Keyboard Tester", href: "/keyboard-test" },
      { label: "Word Counter", href: "/word-counter" },
      { label: "Popular Questions", href: "/#faq" },
    ],
  },
  {
    title: "Courses",
    links: [
      { label: "English QWERTY", href: "/courses/english-qwerty" },
      { label: "Beginners Path", href: "/courses/english-beginners" },
      { label: "Code & Symbols", href: "/courses/developer-symbols" },
      { label: "Dvorak & AZERTY", href: "/courses/english-dvorak" },
    ],
  },
  {
    title: "Games & Schools",
    links: [
      { label: "All Typing Games", href: "/games" },
      { label: "Word Shooter", href: "/games/shooter" },
      { label: "Speed Race", href: "/games/race" },
      { label: "Teacher Classrooms", href: "/teachers" },
      { label: "Join a Class", href: "/join" },
    ],
  },
];

export function SiteFooter() {
  const { progress, hydrated, toggleTheme } = useProgress();

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <BrandLogo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              Build lasting ten-finger speed and effortless accuracy with structured courses, live
              typing tests, and verifiable certificates.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                className="btn-pill-subtle px-4 py-2 text-xs"
              >
                {hydrated && progress.settings.theme === "dark" ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-[var(--amber-400)]" />
                    Light Mode
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    Dark Mode
                  </>
                )}
              </button>
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                Local-First MVP
              </span>
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--amber-600)] dark:hover:text-[var(--amber-400)]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Typing Master Pro. All progress saved locally in your browser.</p>
          <p className="font-semibold">100% Free · Built with Next.js &amp; Supabase</p>
        </div>
      </div>
    </footer>
  );
}
