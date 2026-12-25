"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Coins, Flame, Lock, Menu, Moon, Sun, User as UserIcon, X } from "lucide-react";
import { useProgress } from "@/lib/progress-context";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/typing-test", label: "Test" },
  { href: "/courses", label: "Courses" },
  { href: "/games", label: "Games" },
  { href: "/leaderboard", label: "Ranks" },
  { href: "/certificates", label: "Certificates" },
];

const TOOLS_MENU = [
  { href: "/indic-typing", label: "Hindi & Gujarati", desc: "InScript + Phonetic practice" },
  { href: "/learn", label: "Touch Typing Guide", desc: "Posture & finger zone map" },
  { href: "/keyboard-test", label: "Keyboard Test", desc: "Hardware check & 9 sounds" },
  { href: "/word-counter", label: "Word Counter", desc: "Live count & top keywords" },
  { href: "/teachers", label: "Teacher Classrooms", desc: "Free classes & CSV rosters" },
  { href: "/join", label: "Join a Class", desc: "Enter 6-letter class code" },
];

export function BrandLogo() {
  return (
    <Link href="/" className="group flex items-center gap-3 shrink-0">
      <span
        className="flex h-10 w-10 items-center justify-center rounded-xl text-[15px] font-extrabold tracking-tight text-white shadow-[0_6px_14px_-4px_rgba(212,145,42,0.55)] transition-transform group-hover:scale-105"
        style={{
          background: "linear-gradient(135deg, #e5a93f 0%, #c4821e 100%)",
        }}
      >
        TM
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-extrabold tracking-[0.03em] text-[var(--text-primary)]">
          TYPINGMASTER
        </span>
        <span className="mt-0.5 text-[10px] font-bold tracking-[0.26em] text-[var(--text-muted)]">
          PRO
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { progress, hydrated, user, toggleTheme } = useProgress();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
  const isToolsActive =
    pathname.startsWith("/indic-typing") ||
    pathname.startsWith("/learn") ||
    pathname.startsWith("/keyboard-test") ||
    pathname.startsWith("/word-counter") ||
    pathname.startsWith("/teachers") ||
    pathname.startsWith("/join");

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)]/80 bg-[var(--bg-page)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const isLocked = hydrated && !user && item.href !== "/" && item.href !== "/typing-test";
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative inline-flex items-center gap-1 py-2 text-[14.5px] font-semibold transition-colors ${
                  active
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.label}
                {isLocked && <Lock className="h-3 w-3 text-[var(--text-muted)]" />}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[var(--amber-500)]" />
                )}
              </Link>
            );
          })}

          {/* Tools Dropdown */}
          <div ref={toolsRef} className="relative">
            <button
              type="button"
              onClick={() => setToolsOpen((v) => !v)}
              aria-expanded={toolsOpen}
              className={`relative inline-flex items-center gap-1 py-2 text-[14.5px] font-semibold transition-colors cursor-pointer ${
                isToolsActive
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Tools
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${toolsOpen ? "rotate-180" : ""}`}
              />
              {isToolsActive && (
                <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[var(--amber-500)]" />
              )}
            </button>
            {toolsOpen && (
              <div className="absolute left-1/2 top-full z-50 w-60 -translate-x-1/2 pt-2">
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-[var(--shadow-card)]">
                  {TOOLS_MENU.map((t) => (
                    <Link
                      key={t.href}
                      href={t.href}
                      onClick={() => setToolsOpen(false)}
                      className="block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-[var(--bg-amber-soft)]"
                    >
                      <div className="text-sm font-bold text-[var(--text-primary)]">{t.label}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{t.desc}</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Streak & Coins (shown after hydration) */}
          <div className="hidden items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] shadow-sm sm:flex">
            <Flame className="h-3.5 w-3.5 text-[var(--amber-500)]" />
            <span>{hydrated ? progress.streakDays : 1}d</span>
            <span className="mx-1 h-3 w-px bg-[var(--border-subtle)]" />
            <Coins className="h-3.5 w-3.5 text-[var(--amber-500)]" />
            <span>{hydrated ? progress.coins : 50}</span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm transition-colors hover:border-[var(--amber-500)] hover:bg-[var(--bg-amber-soft)] cursor-pointer"
          >
            {hydrated && progress.settings.theme === "dark" ? (
              <Sun className="h-4 w-4 text-[var(--amber-400)]" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {hydrated && user ? (
            <Link
              href="/account"
              className="btn-pill-secondary hidden px-4 py-2 text-[13.5px] sm:inline-flex"
            >
              <UserIcon className="h-3.5 w-3.5 text-[var(--amber-500)]" />
              Account
            </Link>
          ) : (
            <Link
              href="/login"
              className="btn-pill-primary hidden px-5 py-2.5 text-[14px] sm:inline-flex"
            >
              Log In
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Open menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-3 text-[15px] font-semibold transition-colors ${
                    active
                      ? "bg-[var(--bg-amber-soft)] text-[var(--amber-700)] dark:text-[var(--amber-400)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-2 border-t border-[var(--border-subtle)] pt-2">
              <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Tools
              </div>
              {TOOLS_MENU.map((t) => (
                <Link
                  key={t.href}
                  href={t.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-xl px-4 py-2.5 text-[14px] font-semibold transition-colors ${
                    isActive(t.href)
                      ? "bg-[var(--bg-amber-soft)] text-[var(--amber-700)] dark:text-[var(--amber-400)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {t.label}
                </Link>
              ))}
            </div>
          </nav>
          <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
            <div className="flex items-center gap-3 text-sm font-bold text-[var(--text-primary)]">
              <span className="inline-flex items-center gap-1">
                <Flame className="h-4 w-4 text-[var(--amber-500)]" />
                {hydrated ? progress.streakDays : 1} day streak
              </span>
              <span className="inline-flex items-center gap-1">
                <Coins className="h-4 w-4 text-[var(--amber-500)]" />
                {hydrated ? progress.coins : 50}
              </span>
            </div>
            <Link
              href={hydrated && user ? "/account" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="btn-pill-primary px-4 py-2 text-sm"
            >
              {hydrated && user ? "Account" : "Log In"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
