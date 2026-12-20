"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  Coins,
  Download,
  Keyboard,
  Lock,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  LANGUAGE_OPTIONS,
  PASSAGES,
  Passage,
  pickPassage,
  repeatPassageToLength,
} from "@/lib/passages-data";
import { LAYOUT_LABELS } from "@/lib/keyboard-data";
import {
  TIER_RULES,
  downloadCertificatePng,
  evaluateTier,
  generateCertificateId,
} from "@/lib/certificates";
import { HERO_CATALOG, useProgress } from "@/lib/progress-context";
import { playErrorSound, playKeyClick, playSuccessChime } from "@/lib/sound";
import {
  CertificateRecord,
  KeyboardLayoutId,
  LanguageCode,
  TestRecord,
} from "@/lib/types";
import { HeroIcon, TypingCaret } from "./CursorHero";
import { VirtualKeyboard } from "./VirtualKeyboard";
import { WpmChart } from "./WpmChart";

const DURATIONS: (60 | 120 | 300)[] = [60, 120, 300];

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function TypingTestClient() {
  const { progress, user, updateSettings, recordTest, saveCertificate, unlockHero } =
    useProgress();

  const [durationSec, setDurationSec] = useState<60 | 120 | 300>(60);
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [layout, setLayout] = useState<KeyboardLayoutId>("qwerty");
  const [passage, setPassage] = useState<Passage>(() => PASSAGES[0]);
  const [passageReady, setPassageReady] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [heroModalOpen, setHeroModalOpen] = useState(false);

  // Pick a fresh, non-repeating passage on every page load / refresh
  useEffect(() => {
    const fresh = pickPassage("en");
    setPassage(fresh);
    setPassageReady(true);
  }, []);

  // Live typing state
  const [status, setStatus] = useState<"idle" | "running" | "finished">("idle");
  const [cursor, setCursor] = useState(0);
  const [typedMap, setTypedMap] = useState<Record<number, { char: string; correct: boolean }>>({});
  const [blockedError, setBlockedError] = useState(false);
  const [lastErrorChar, setLastErrorChar] = useState<string | null>(null);
  const [activeKeyCode, setActiveKeyCode] = useState<string | null>(null);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [series, setSeries] = useState<{ sec: number; wpm: number }[]>([]);
  const [focused, setFocused] = useState(true);
  const [lastResult, setLastResult] = useState<TestRecord | null>(null);
  const [certName, setCertName] = useState("");
  const [issuedCert, setIssuedCert] = useState<CertificateRecord | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const textBoxRef = useRef<HTMLDivElement>(null);
  const activeCharRef = useRef<HTMLSpanElement>(null);
  const startTimeRef = useRef<number | null>(null);
  const cursorRef = useRef(0);
  const errorsRef = useRef(0);
  const keystrokesRef = useRef(0);
  const finishedRef = useRef(false);

  useEffect(() => {
    setCertName(progress.settings.displayName === "Learner" ? "" : progress.settings.displayName);
  }, [progress.settings.displayName]);

  const targetText = useMemo(() => {
    const needed = durationSec === 60 ? 750 : durationSec === 120 ? 1300 : 2600;
    return repeatPassageToLength(passage.text, needed);
  }, [passage.text, durationSec]);

  const resetTest = useCallback(
    (nextPassage?: Passage, nextDuration?: 60 | 120 | 300) => {
      const dur = nextDuration ?? durationSec;
      if (nextPassage) setPassage(nextPassage);
      setStatus("idle");
      setCursor(0);
      cursorRef.current = 0;
      setTypedMap({});
      setBlockedError(false);
      setLastErrorChar(null);
      setTotalKeystrokes(0);
      keystrokesRef.current = 0;
      setErrorCount(0);
      errorsRef.current = 0;
      setTimeLeft(dur);
      setElapsedSec(0);
      setSeries([]);
      setLastResult(null);
      setIssuedCert(null);
      startTimeRef.current = null;
      finishedRef.current = false;
      setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
    },
    [durationSec]
  );

  const finalizeTest = useCallback(
    (elapsed: number, finalSeries: { sec: number; wpm: number }[]) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setStatus("finished");

      const safeElapsed = Math.max(elapsed, 1);
      const mins = safeElapsed / 60;
      const chars = cursorRef.current;
      const errs = errorsRef.current;
      const total = Math.max(keystrokesRef.current, chars);
      const wpm = Math.max(0, Math.round(chars / 5 / mins));
      const cpm = Math.max(0, Math.round(chars / mins));
      const accuracy =
        total > 0 ? Math.max(0, Math.min(100, Number((((total - errs) / total) * 100).toFixed(1)))) : 100;
      const tier = evaluateTier(wpm, accuracy);
      const coinsEarned = Math.max(10, Math.round(chars / 12));

      const rec: TestRecord = {
        id: `test-${Date.now()}`,
        date: new Date().toISOString(),
        durationSec,
        language,
        layout,
        wpm,
        cpm,
        accuracy,
        errors: errs,
        totalChars: chars,
        strictMode: progress.settings.strictMode,
        tier,
        series: finalSeries,
      };
      setLastResult(rec);
      recordTest(rec, coinsEarned);
      if (!user) {
        try {
          sessionStorage.setItem("tmp-pending-cert", JSON.stringify(rec));
        } catch {
          // ignore
        }
      }
      playSuccessChime(progress.settings.soundEnabled);
    },
    [durationSec, language, layout, progress.settings.strictMode, progress.settings.soundEnabled, recordTest, user]
  );

  // Timer loop
  useEffect(() => {
    if (status !== "running") return;
    const interval = setInterval(() => {
      const now = Date.now();
      const started = startTimeRef.current ?? now;
      const elapsed = Math.min(durationSec, Math.floor((now - started) / 1000));
      const remaining = Math.max(0, durationSec - elapsed);
      setElapsedSec(elapsed);
      setTimeLeft(remaining);

      if (elapsed > 0 && (elapsed % 2 === 0 || remaining === 0)) {
        const wpmSnap = Math.round(cursorRef.current / 5 / (elapsed / 60));
        setSeries((prev) => {
          const next =
            prev.length > 0 && prev[prev.length - 1].sec === elapsed
              ? prev
              : [...prev, { sec: elapsed, wpm: wpmSnap }];
          if (remaining === 0) {
            setTimeout(() => finalizeTest(durationSec, next), 0);
          }
          return next;
        });
      } else if (remaining === 0) {
        finalizeTest(durationSec, series);
      }
    }, 250);
    return () => clearInterval(interval);
  }, [status, durationSec, finalizeTest, series]);

  // Keep active character scrolled neatly inside the visible window
  useEffect(() => {
    if (!activeCharRef.current || !textBoxRef.current) return;
    const container = textBoxRef.current;
    const el = activeCharRef.current;
    const offsetTop = el.offsetTop;
    const targetScroll = Math.max(0, offsetTop - 68);
    container.scrollTo({ top: targetScroll, behavior: "smooth" });
  }, [cursor]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (status === "finished") return;

    if (e.key === "Escape" || (e.key === "Tab" && status === "running")) {
      e.preventDefault();
      resetTest();
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;

    setActiveKeyCode(e.code);
    setTimeout(() => setActiveKeyCode(null), 110);

    if (e.key === "Backspace") {
      e.preventDefault();
      if (progress.settings.strictMode) {
        setBlockedError(false);
        return;
      }
      if (cursorRef.current > 0) {
        const prevIdx = cursorRef.current - 1;
        cursorRef.current = prevIdx;
        setCursor(prevIdx);
        setTypedMap((prev) => {
          const next = { ...prev };
          delete next[prevIdx];
          return next;
        });
      }
      return;
    }

    if (e.key.length !== 1) return;
    e.preventDefault();

    if (status === "idle") {
      setStatus("running");
      startTimeRef.current = Date.now();
    }

    const expected = targetText[cursorRef.current];
    if (expected === undefined) {
      finalizeTest(Math.max(1, elapsedSec), series);
      return;
    }

    keystrokesRef.current += 1;
    setTotalKeystrokes(keystrokesRef.current);

    const isMatch = e.key === expected;

    if (isMatch) {
      playKeyClick(progress.settings.soundEnabled);
      setBlockedError(false);
      setLastErrorChar(null);
      const nextIdx = cursorRef.current + 1;
      setTypedMap((prev) => ({
        ...prev,
        [cursorRef.current]: { char: e.key, correct: true },
      }));
      cursorRef.current = nextIdx;
      setCursor(nextIdx);
      if (nextIdx >= targetText.length) {
        finalizeTest(Math.max(1, elapsedSec), series);
      }
    } else {
      playErrorSound(progress.settings.soundEnabled);
      errorsRef.current += 1;
      setErrorCount(errorsRef.current);
      setLastErrorChar(e.key);
      setTimeout(() => setLastErrorChar(null), 220);

      if (progress.settings.strictMode) {
        // Classic strict mode: hold cursor on the target character until fixed
        setBlockedError(true);
      } else {
        setTypedMap((prev) => ({
          ...prev,
          [cursorRef.current]: { char: e.key, correct: false },
        }));
        const nextIdx = cursorRef.current + 1;
        cursorRef.current = nextIdx;
        setCursor(nextIdx);
      }
    }
  };

  // Live metrics
  const liveWpm =
    elapsedSec > 0 ? Math.max(0, Math.round(cursor / 5 / (elapsedSec / 60))) : 0;
  const liveCpm = elapsedSec > 0 ? Math.max(0, Math.round(cursor / (elapsedSec / 60))) : 0;
  const liveAccuracy =
    totalKeystrokes > 0
      ? Math.max(0, Math.min(100, Number((((totalKeystrokes - errorCount) / totalKeystrokes) * 100).toFixed(1))))
      : 100;

  const handleLanguageChange = (lang: LanguageCode) => {
    setLanguage(lang);
    const next = pickPassage(lang);
    resetTest(next);
  };

  const handleDurationChange = (dur: 60 | 120 | 300) => {
    setDurationSec(dur);
    resetTest(undefined, dur);
  };

  const handleNewPassage = () => {
    resetTest(pickPassage(language, passage.id));
  };

  const handleIssueCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lastResult || !user) return;
    const langObj = LANGUAGE_OPTIONS.find((l) => l.code === lastResult.language);
    const cert: CertificateRecord = {
      id: generateCertificateId(lastResult.language),
      recipientName: certName.trim() || progress.settings.displayName || "Dedicated Learner",
      tier: lastResult.tier,
      wpm: lastResult.wpm,
      cpm: lastResult.cpm,
      accuracy: lastResult.accuracy,
      durationSec: lastResult.durationSec,
      errors: lastResult.errors,
      languageLabel: langObj?.label ?? "English",
      layoutLabel: LAYOUT_LABELS[lastResult.layout],
      issuedAt: new Date().toISOString(),
    };
    const ok = saveCertificate(cert);
    if (ok) {
      try {
        sessionStorage.removeItem("tmp-pending-cert");
      } catch {
        // ignore
      }
      setIssuedCert(cert);
    }
  };

  // Render window slice for smooth performance even on 5-minute tests
  const visibleEnd = Math.min(targetText.length, cursor + 340);
  const visibleStart = Math.max(0, cursor - 180);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Header */}
      <div className="text-center">
        <span className="eyebrow-pill">Timed Speed Test</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Test your <span className="text-[var(--amber-500)]">typing speed</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
          Choose your duration, language, and layout. Finish the test to view your speed curve and
          earn a downloadable certificate.
        </p>
      </div>

      {/* Controls Bar */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-sm">
        {/* Durations */}
        <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
          {DURATIONS.map((dur) => (
            <button
              key={dur}
              type="button"
              onClick={() => handleDurationChange(dur)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                durationSec === dur
                  ? "bg-[var(--amber-500)] text-white shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {dur / 60} min
            </button>
          ))}
        </div>

        {/* Language & Layout */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <select
              id="typing-test-language"
              name="typing-test-language"
              aria-label="Test language"
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
              className="appearance-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] py-1.5 pl-3 pr-8 text-xs font-bold text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--amber-500)] hover:border-[var(--amber-500)] cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          </div>

          <div className="relative">
            <select
              id="typing-test-layout"
              name="typing-test-layout"
              aria-label="Keyboard layout"
              value={layout}
              onChange={(e) => setLayout(e.target.value as KeyboardLayoutId)}
              className="appearance-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] py-1.5 pl-3 pr-8 text-xs font-bold text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--amber-500)] hover:border-[var(--amber-500)] cursor-pointer"
            >
              {(Object.keys(LAYOUT_LABELS) as KeyboardLayoutId[]).map((id) => (
                <option key={id} value={id}>
                  {LAYOUT_LABELS[id]}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          </div>
        </div>

        {/* Mode, Sound, Keyboard, Hero */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => updateSettings({ strictMode: !progress.settings.strictMode })}
            title="Strict Mode pauses cursor on typos until fixed"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              progress.settings.strictMode
                ? "border-[var(--amber-500)] bg-[var(--bg-amber-soft)] text-[var(--amber-700)] dark:text-[var(--amber-400)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)]"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            {progress.settings.strictMode ? "Strict" : "Flexible"}
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !progress.settings.soundEnabled })}
            aria-label="Toggle sound"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:border-[var(--amber-500)] cursor-pointer"
          >
            {progress.settings.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[var(--amber-600)] dark:text-[var(--amber-400)]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowKeyboard((v) => !v)}
            aria-label="Toggle virtual keyboard"
            className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              showKeyboard
                ? "border-[var(--amber-500)] bg-[var(--bg-amber-soft)] text-[var(--amber-700)] dark:text-[var(--amber-400)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)]"
            }`}
          >
            <Keyboard className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setHeroModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--amber-500)] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--amber-500)]" />
            Cursor
          </button>
        </div>
      </div>

      {/* ACTIVE TEST VIEW */}
      {status !== "finished" ? (
        <>
          {/* Live Metrics Row */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: "Time Left", value: formatClock(timeLeft), highlight: true },
              { label: "WPM", value: String(liveWpm) },
              { label: "CPM", value: String(liveCpm) },
              { label: "Accuracy", value: `${liveAccuracy}%` },
              { label: "Errors", value: String(errorCount), error: errorCount > 0 },
            ].map((m) => (
              <div
                key={m.label}
                className={`rounded-2xl border px-4 py-3 text-center transition-colors ${
                  m.highlight
                    ? "border-[var(--amber-500)]/60 bg-[var(--bg-amber-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                }`}
              >
                <div className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                  {m.label}
                </div>
                <div
                  className={`mt-1 text-2xl font-extrabold tabular-nums ${
                    m.highlight
                      ? "text-[var(--amber-700)] dark:text-[var(--amber-400)]"
                      : m.error
                        ? "text-[var(--error)]"
                        : "text-[var(--text-primary)]"
                  }`}
                >
                  {m.value}
                </div>
              </div>
            ))}
          </div>

          {/* Typing Surface */}
          <div
            onClick={() => inputRef.current?.focus()}
            className="surface-card relative mt-5 cursor-text overflow-hidden p-6 sm:p-9"
          >
            {/* Progress hairline */}
            <div className="absolute inset-x-0 top-0 h-1 bg-[var(--bg-subtle)]">
              <div
                className="h-full bg-[var(--amber-500)] transition-all duration-300"
                style={{ width: `${((durationSec - timeLeft) / durationSec) * 100}%` }}
              />
            </div>

            <div className="mb-4 flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--text-muted)]">
                {passageReady ? passage.title : "Loading fresh passage…"}
              </span>
              <span className="font-semibold text-[var(--text-muted)]">
                {status === "idle"
                  ? "Start typing to begin the timer"
                  : blockedError
                    ? "Fix the highlighted letter to continue"
                    : "Press Esc anytime to restart"}
              </span>
            </div>

            <input
              ref={inputRef}
              id="typing-test-input"
              name="typing-test-input"
              type="text"
              autoFocus
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              onKeyDown={handleKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              value=""
              onChange={() => {}}
              aria-label="Typing input field"
              className="pointer-events-none absolute opacity-0"
            />

            <div
              ref={textBoxRef}
              className={`relative h-[168px] overflow-hidden font-typing text-[21px] leading-[2.05] tracking-[0.01em] select-none transition-opacity sm:h-[184px] sm:text-[24px] ${
                !passageReady ? "opacity-0" : !focused && status === "running" ? "opacity-45 blur-[1px]" : "opacity-100"
              }`}
            >
              {Array.from(targetText.slice(visibleStart, visibleEnd)).map((ch, i) => {
                const idx = visibleStart + i;
                const typed = typedMap[idx];
                const isCurrent = idx === cursor;

                let cls = "text-[var(--text-muted)]";
                if (typed?.correct) cls = "text-[var(--success)]";
                else if (typed && !typed.correct)
                  cls = "rounded bg-[var(--error-soft)] text-[var(--error)] underline";

                if (isCurrent) {
                  cls = blockedError
                    ? "rounded bg-[var(--error-soft)] text-[var(--error)]"
                    : "text-[var(--text-primary)]";
                }

                return (
                  <span
                    key={idx}
                    ref={isCurrent ? activeCharRef : undefined}
                    className={`relative ${cls}`}
                  >
                    {isCurrent && <TypingCaret heroId={progress.settings.heroId} />}
                    {ch === " " && typed && !typed.correct ? "·" : ch}
                  </span>
                );
              })}
            </div>

            {!focused && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[var(--bg-surface)]/65 backdrop-blur-[2px]">
                <span className="btn-pill-primary px-6 py-2.5 text-sm">
                  Click here to resume typing
                </span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => resetTest()}
                  className="btn-pill-subtle px-4 py-2 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restart
                </button>
                <button
                  type="button"
                  onClick={handleNewPassage}
                  className="btn-pill-subtle px-4 py-2 text-xs"
                >
                  New Passage
                </button>
              </div>
              {status === "running" && cursor >= 15 && (
                <button
                  type="button"
                  onClick={() => finalizeTest(Math.max(1, elapsedSec), series)}
                  className="text-xs font-bold text-[var(--amber-600)] hover:underline dark:text-[var(--amber-400)] cursor-pointer"
                >
                  Finish & see results →
                </button>
              )}
            </div>
          </div>

          {showKeyboard && (
            <div className="surface-card mt-5 p-4 sm:p-5">
              <VirtualKeyboard
                layout={layout}
                targetChar={targetText[cursor] ?? ""}
                lastErrorChar={lastErrorChar}
                activeKeyCode={activeKeyCode}
              />
            </div>
          )}
        </>
      ) : (
        /* RESULTS SCREEN */
        lastResult && (
          <div className="surface-card mt-6 p-6 sm:p-9">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
              <div>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider"
                  style={{
                    backgroundColor: TIER_RULES[lastResult.tier].badgeBg,
                    color: TIER_RULES[lastResult.tier].badgeText,
                  }}
                >
                  <Award className="h-3.5 w-3.5" />
                  {TIER_RULES[lastResult.tier].label} Tier Achieved
                </span>
                <h2 className="mt-3 text-3xl font-extrabold text-[var(--text-primary)]">
                  {lastResult.wpm} WPM at {lastResult.accuracy}% accuracy
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {TIER_RULES[lastResult.tier].description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => resetTest()}
                  className="btn-pill-secondary px-5 py-2.5 text-sm"
                >
                  <RotateCcw className="h-4 w-4" />
                  Try Again
                </button>
                <button
                  type="button"
                  onClick={handleNewPassage}
                  className="btn-pill-primary px-5 py-2.5 text-sm"
                >
                  New Text
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Words / Min", value: `${lastResult.wpm} WPM` },
                { label: "Chars / Min", value: `${lastResult.cpm} CPM` },
                { label: "Accuracy", value: `${lastResult.accuracy}%` },
                { label: "Errors", value: String(lastResult.errors) },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-center"
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {s.label}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-[var(--text-primary)]">
                    {s.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <WpmChart data={lastResult.series} />
            </div>

            {/* Certificate claim box — requires login */}
            <div className="mt-6 rounded-2xl border border-[var(--amber-500)]/50 bg-[var(--bg-amber-soft)] p-5 sm:p-6">
              {!user ? (
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--amber-500)] text-white">
                      <Lock className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-sm font-extrabold text-[var(--text-primary)]">
                        Sign in to claim your free {TIER_RULES[lastResult.tier].label} Certificate
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        Your {lastResult.wpm} WPM ({lastResult.accuracy}%) result is saved in this
                        tab. Log in or create a free account to issue and verify your certificate.
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Link href="/login" className="btn-pill-primary px-5 py-2.5 text-xs">
                      Log In
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link href="/signup" className="btn-pill-secondary px-5 py-2.5 text-xs">
                      Sign Up Free
                    </Link>
                  </div>
                </div>
              ) : !issuedCert ? (
                <form
                  onSubmit={handleIssueCertificate}
                  className="flex flex-col gap-4 sm:flex-row sm:items-end"
                >
                  <div className="flex-1">
                    <label
                      htmlFor="cert-name"
                      className="text-xs font-extrabold uppercase tracking-wider text-[var(--amber-700)] dark:text-[var(--amber-400)]"
                    >
                      Claim Your Free {TIER_RULES[lastResult.tier].label} Certificate
                    </label>
                    <input
                      id="cert-name"
                      type="text"
                      required
                      value={certName}
                      onChange={(e) => setCertName(e.target.value)}
                      placeholder="Enter your full name"
                      className="mt-2 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--amber-500)]"
                    />
                  </div>
                  <button type="submit" className="btn-pill-primary px-7 py-3 text-sm">
                    <Award className="h-4 w-4" />
                    Issue Certificate
                  </button>
                </form>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--success)] text-white">
                      <Check className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-sm font-extrabold text-[var(--text-primary)]">
                        Certificate issued for {issuedCert.recipientName}
                      </div>
                      <div className="font-typing text-xs font-semibold text-[var(--amber-700)] dark:text-[var(--amber-400)]">
                        ID: {issuedCert.id}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => downloadCertificatePng(issuedCert)}
                      className="btn-pill-primary px-5 py-2.5 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download PNG
                    </button>
                    <Link
                      href={`/certificates/${issuedCert.id}`}
                      className="btn-pill-secondary px-5 py-2.5 text-xs"
                    >
                      Open Certificate
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      )}

      {/* Certificate Threshold Reference Table */}
      <div className="mt-10 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <h3 className="text-base font-extrabold text-[var(--text-primary)]">
          Certificate Thresholds
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {(["silver", "gold", "platinum"] as const).map((tierKey) => {
            const t = TIER_RULES[tierKey];
            return (
              <div
                key={tierKey}
                className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3.5"
              >
                <div>
                  <div className="text-sm font-extrabold text-[var(--text-primary)]">
                    {t.label}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">{t.title}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-extrabold text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                    {t.minWpm}+ WPM
                  </div>
                  <div className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.minAccuracy}% acc
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cursor Hero Picker Modal */}
      {heroModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="surface-card w-full max-w-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[var(--text-primary)]">
                  Cursor Heroes
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Balance: <strong className="text-[var(--amber-600)]">{progress.coins} coins</strong>
                </p>
              </div>
              <button
                type="button"
                aria-label="Close Cursor Heroes modal"
                onClick={() => setHeroModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-2.5">
              {HERO_CATALOG.map((hero) => {
                const owned = progress.unlockedHeroes.includes(hero.id);
                const active = progress.settings.heroId === hero.id;
                const canAfford = progress.coins >= hero.cost;
                return (
                  <div
                    key={hero.id}
                    className={`flex items-center justify-between rounded-2xl border p-3.5 transition-colors ${
                      active
                        ? "border-[var(--amber-500)] bg-[var(--bg-amber-soft)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-page)]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                        <HeroIcon id={hero.id} className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="text-sm font-bold text-[var(--text-primary)]">
                          {hero.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">{hero.desc}</div>
                      </div>
                    </div>
                    {active ? (
                      <span className="rounded-full bg-[var(--amber-500)] px-3 py-1 text-[11px] font-bold text-white">
                        Active
                      </span>
                    ) : owned ? (
                      <button
                        type="button"
                        onClick={() => updateSettings({ heroId: hero.id })}
                        className="btn-pill-secondary px-3 py-1 text-[11px]"
                      >
                        Equip
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => unlockHero(hero.id, hero.cost)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                          canAfford
                            ? "btn-pill-primary"
                            : "cursor-not-allowed bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                        }`}
                      >
                        {canAfford ? (
                          <Coins className="h-3 w-3" />
                        ) : (
                          <Lock className="h-3 w-3" />
                        )}
                        {hero.cost}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
