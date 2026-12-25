"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Keyboard,
  Languages,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  IndicLang,
  IndicMode,
  findInScriptKeyForChar,
  getInScriptRows,
  mapInScriptKey,
  phoneticToIndic,
} from "@/lib/indic-layouts";
import { INDIC_DRILLS, INDIC_PASSAGES } from "@/lib/indic-content";
import { FINGER_META } from "@/lib/keyboard-data";
import { useProgress } from "@/lib/progress-context";
import { playErrorSound, playKeyClick, playSuccessChime } from "@/lib/sound";

type PracticeTab = "drills" | "passages" | "sandbox";

export function IndicPracticeClient() {
  const { progress, updateSettings } = useProgress();

  const [lang, setLang] = useState<IndicLang>("hi");
  const [mode, setMode] = useState<IndicMode>("inscript");
  const [tab, setTab] = useState<PracticeTab>("drills");
  const [drillIdx, setDrillIdx] = useState(0);
  const [passageIdx, setPassageIdx] = useState(0);
  const [showKeyboard, setShowKeyboard] = useState(true);

  // Drill / Passage typing state
  const [cursor, setCursor] = useState(0);
  const [errors, setErrors] = useState(0);
  const [keystrokes, setKeystrokes] = useState(0);
  const [blockedError, setBlockedError] = useState(false);
  const [activeCode, setActiveCode] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedStats, setFinishedStats] = useState<{ wpm: number; accuracy: number } | null>(null);
  const [phoneticInput, setPhoneticInput] = useState("");
  const [nowTick, setNowTick] = useState(Date.now());

  // Free Sandbox state
  const [sandboxText, setSandboxText] = useState("");
  const [sandboxPhonetic, setSandboxPhonetic] = useState("");
  const [copied, setCopied] = useState(false);

  const hiddenInputRef = useRef<HTMLInputElement>(null);

  const drills = INDIC_DRILLS[lang];
  const passages = INDIC_PASSAGES[lang];
  const activeDrill = drills[drillIdx] ?? drills[0];
  const activePassage = passages[passageIdx] ?? passages[0];

  const targetText = tab === "drills" ? activeDrill.text : activePassage.text;
  const targetChars = useMemo(() => Array.from(targetText), [targetText]);
  const fontClass = lang === "hi" ? "font-indic-hi" : "font-indic-gu";
  const rows = useMemo(() => getInScriptRows(lang), [lang]);

  const resetPractice = useCallback(() => {
    setCursor(0);
    setErrors(0);
    setKeystrokes(0);
    setBlockedError(false);
    setStartedAt(null);
    setFinishedStats(null);
    setPhoneticInput("");
    setTimeout(() => hiddenInputRef.current?.focus(), 20);
  }, []);

  useEffect(() => {
    resetPractice();
  }, [lang, mode, tab, drillIdx, passageIdx, resetPractice]);

  useEffect(() => {
    if (!startedAt || finishedStats) return;
    const t = setInterval(() => setNowTick(Date.now()), 300);
    return () => clearInterval(t);
  }, [startedAt, finishedStats]);

  // Live Phonetic matching in Phonetic mode
  const convertedPhonetic = useMemo(
    () => (mode === "phonetic" ? phoneticToIndic(phoneticInput, lang) : ""),
    [mode, phoneticInput, lang]
  );

  useEffect(() => {
    if (mode !== "phonetic" || tab === "sandbox" || finishedStats) return;
    if (!convertedPhonetic) {
      setCursor(0);
      return;
    }
    if (!startedAt) setStartedAt(Date.now());
    const typedChars = Array.from(convertedPhonetic);
    let matchLen = 0;
    while (matchLen < typedChars.length && matchLen < targetChars.length) {
      if (typedChars[matchLen] === targetChars[matchLen]) {
        matchLen += 1;
      } else {
        break;
      }
    }
    setCursor(matchLen);
    setBlockedError(typedChars.length > matchLen);

    if (matchLen >= targetChars.length && targetChars.length > 0) {
      const secs = Math.max(1, (Date.now() - (startedAt ?? Date.now())) / 1000);
      const wpm = Math.max(1, Math.round(targetChars.length / 5 / (secs / 60)));
      const acc = Math.max(
        0,
        Math.min(100, Number(((matchLen / Math.max(typedChars.length, matchLen)) * 100).toFixed(1)))
      );
      setFinishedStats({ wpm, accuracy: acc });
      playSuccessChime(progress.settings.soundEnabled);
    }
  }, [
    convertedPhonetic,
    mode,
    tab,
    finishedStats,
    startedAt,
    targetChars,
    progress.settings.soundEnabled,
  ]);

  // Physical InScript Key Handler
  const handleInScriptKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (mode !== "inscript" || finishedStats) return;
    if (e.key === "Escape") {
      e.preventDefault();
      resetPractice();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const mapped = mapInScriptKey(e.code, e.shiftKey, lang);
    if (!mapped) return;
    e.preventDefault();

    setActiveCode(e.code);
    setTimeout(() => setActiveCode(null), 120);

    const ts = startedAt ?? Date.now();
    if (!startedAt) {
      setStartedAt(ts);
      setNowTick(ts);
    }

    const expected = targetChars[cursor];
    const nextKs = keystrokes + 1;
    setKeystrokes(nextKs);

    if (mapped === expected) {
      playKeyClick(progress.settings.soundEnabled);
      setBlockedError(false);
      const nextCursor = cursor + 1;
      setCursor(nextCursor);

      if (nextCursor >= targetChars.length) {
        const secs = Math.max(1, (Date.now() - ts) / 1000);
        const wpm = Math.max(1, Math.round(targetChars.length / 5 / (secs / 60)));
        const acc = Math.max(
          0,
          Math.min(100, Number((((nextKs - errors) / nextKs) * 100).toFixed(1)))
        );
        setFinishedStats({ wpm, accuracy: acc });
        playSuccessChime(progress.settings.soundEnabled);
      }
    } else {
      playErrorSound(progress.settings.soundEnabled);
      setErrors((v) => v + 1);
      setBlockedError(true);
    }
  };

  // Sandbox InScript handler
  const handleSandboxKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (mode !== "inscript") return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Backspace" || e.key === "Enter" || e.key.startsWith("Arrow")) return;

    const mapped = mapInScriptKey(e.code, e.shiftKey, lang);
    if (!mapped) return;
    e.preventDefault();
    playKeyClick(progress.settings.soundEnabled);
    setActiveCode(e.code);
    setTimeout(() => setActiveCode(null), 120);
    setSandboxText((prev) => prev + mapped);
  };

  const sandboxDisplay =
    mode === "phonetic" ? phoneticToIndic(sandboxPhonetic, lang) : sandboxText;

  const handleCopySandbox = async () => {
    if (!sandboxDisplay) return;
    try {
      await navigator.clipboard.writeText(sandboxDisplay);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const elapsedSec = startedAt ? Math.max(0.5, (nowTick - startedAt) / 1000) : 0;
  const liveWpm = finishedStats
    ? finishedStats.wpm
    : elapsedSec > 0
      ? Math.max(0, Math.round(cursor / 5 / (elapsedSec / 60)))
      : 0;
  const liveAcc = finishedStats
    ? finishedStats.accuracy
    : keystrokes > 0
      ? Math.max(0, Math.min(100, Number((((keystrokes - errors) / keystrokes) * 100).toFixed(1))))
      : 100;

  const nextChar = targetChars[cursor] ?? "";
  const keyMatch = useMemo(
    () => (nextChar && tab !== "sandbox" ? findInScriptKeyForChar(lang, nextChar) : null),
    [lang, nextChar, tab]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center">
        <span className="eyebrow-pill">
          <Languages className="h-3.5 w-3.5 text-[var(--amber-500)]" />
          Hindi &amp; Gujarati Practice Lab
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Type <span className="text-[var(--amber-500)]">हिन्दी &amp; ગુજરાતી</span> on Any Keyboard
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
          No OS language install required. Switch between <strong>InScript (Exam Mode)</strong> and{" "}
          <strong>Phonetic (Easy Mode)</strong> right inside your browser.
        </p>
      </div>

      {/* Language + Mode Controls */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-sm">
        {/* Language Toggle */}
        <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => setLang("hi")}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              lang === "hi"
                ? "bg-[var(--amber-500)] text-white shadow-sm"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            हिन्दी Hindi
          </button>
          <button
            type="button"
            onClick={() => setLang("gu")}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              lang === "gu"
                ? "bg-[var(--amber-500)] text-white shadow-sm"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            ગુજરાતી Gujarati
          </button>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => setMode("inscript")}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              mode === "inscript"
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            InScript (Exam Mode)
          </button>
          <button
            type="button"
            onClick={() => setMode("phonetic")}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              mode === "phonetic"
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Phonetic (Easy Mode)
          </button>
        </div>

        {/* Keyboard + Sound */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowKeyboard((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${
              showKeyboard
                ? "border-[var(--amber-500)] bg-[var(--bg-amber-soft)] text-[var(--amber-700)] dark:text-[var(--amber-400)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)]"
            }`}
          >
            <Keyboard className="h-3.5 w-3.5" />
            Keyboard
          </button>
          <button
            type="button"
            aria-label="Toggle sound"
            onClick={() => updateSettings({ soundEnabled: !progress.settings.soundEnabled })}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] cursor-pointer"
          >
            {progress.settings.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[var(--amber-600)]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            )}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-5 flex flex-wrap gap-2">
        {(
          [
            { id: "drills", label: "Guided Drills (5)" },
            { id: "passages", label: "Practice Passages (5)" },
            { id: "sandbox", label: "Free Typing Pad" },
          ] as { id: PracticeTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
              tab === t.id
                ? "bg-[var(--amber-500)] text-white"
                : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--amber-500)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* PRACTICE STAGE (Drills / Passages) */}
      {tab !== "sandbox" ? (
        <div className="mt-5 space-y-5">
          {/* Selector chips */}
          <div className="flex flex-wrap gap-2">
            {tab === "drills"
              ? drills.map((d, idx) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDrillIdx(idx)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      idx === drillIdx
                        ? "border-[var(--amber-500)] bg-[var(--bg-amber-soft)] text-[var(--amber-700)] dark:text-[var(--amber-400)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {d.title}
                  </button>
                ))
              : passages.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPassageIdx(idx)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      idx === passageIdx
                        ? "border-[var(--amber-500)] bg-[var(--bg-amber-soft)] text-[var(--amber-700)] dark:text-[var(--amber-400)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    } ${fontClass}`}
                  >
                    {p.title}
                  </button>
                ))}
          </div>

          <div className="surface-card p-6 sm:p-8">
            {/* Top metrics */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                  {mode === "inscript" ? "InScript Exam Mode" : "Phonetic Easy Mode"} ·{" "}
                  {lang === "hi" ? "हिन्दी" : "ગુજરાતી"}
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {tab === "drills"
                    ? mode === "inscript"
                      ? activeDrill.tip
                      : `Try typing: ${activeDrill.phoneticHint}`
                    : mode === "inscript"
                      ? "Watch the amber highlighted key on the InScript keyboard below."
                      : "Type English sounds (e.g. namaste, bharat, kem cho, gujarat)."}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-center">
                  <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">WPM</div>
                  <div className="text-lg font-extrabold tabular-nums">{liveWpm}</div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-center">
                  <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Acc</div>
                  <div className="text-lg font-extrabold tabular-nums text-[var(--success)]">
                    {liveAcc}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={resetPractice}
                  className="btn-pill-subtle px-3 py-2 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--amber-500)] transition-all duration-150"
                style={{ width: `${(cursor / Math.max(targetChars.length, 1)) * 100}%` }}
              />
            </div>

            {finishedStats ? (
              <div className="mt-6 rounded-2xl border border-[var(--amber-500)]/60 bg-[var(--bg-amber-soft)] p-7 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--success)]" />
                <h2 className="mt-2 text-2xl font-extrabold text-[var(--text-primary)]">
                  Practice Complete!
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  <strong>{finishedStats.wpm} WPM</strong> ·{" "}
                  <strong>{finishedStats.accuracy}% accuracy</strong>
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetPractice}
                    className="btn-pill-secondary px-5 py-2.5 text-sm"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Practice Again
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (tab === "drills") setDrillIdx((i) => (i + 1) % drills.length);
                      else setPassageIdx((i) => (i + 1) % passages.length);
                    }}
                    className="btn-pill-primary px-6 py-2.5 text-sm"
                  >
                    Next {tab === "drills" ? "Drill" : "Passage"} →
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => mode === "inscript" && hiddenInputRef.current?.focus()}
                className={`relative mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-6 ${
                  mode === "inscript" ? "cursor-text" : ""
                }`}
              >
                {mode === "inscript" && (
                  <input
                    ref={hiddenInputRef}
                    id="indic-inscript-input"
                    name="indic-inscript-input"
                    type="text"
                    autoFocus
                    autoComplete="off"
                    value=""
                    onChange={() => {}}
                    onKeyDown={handleInScriptKeyDown}
                    aria-label="InScript typing input"
                    className="pointer-events-none absolute opacity-0"
                  />
                )}

                <div
                  className={`${fontClass} text-[24px] leading-[2] tracking-wide select-none break-words whitespace-pre-wrap sm:text-[28px]`}
                >
                  {targetChars.map((ch, idx) => {
                    const isDone = idx < cursor;
                    const isCurr = idx === cursor;
                    let cls = "text-[var(--text-muted)]";
                    if (isDone) cls = "text-[var(--success)]";
                    else if (isCurr)
                      cls = blockedError
                        ? "rounded bg-[var(--error-soft)] px-0.5 text-[var(--error)] underline"
                        : "rounded bg-[var(--bg-amber-soft)] px-0.5 text-[var(--text-primary)] underline decoration-[var(--amber-500)] decoration-2";
                    return (
                      <span key={idx} className={cls}>
                        {ch}
                      </span>
                    );
                  })}
                </div>

                {mode === "phonetic" && (
                  <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                    <label
                      htmlFor="indic-phonetic-box"
                      className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      Type in English sounds below (converts live):
                    </label>
                    <input
                      id="indic-phonetic-box"
                      name="indic-phonetic-box"
                      type="text"
                      autoFocus
                      value={phoneticInput}
                      onChange={(e) => setPhoneticInput(e.target.value)}
                      placeholder={lang === "hi" ? "e.g. namaste bharat" : "e.g. kem cho gujarat"}
                      className="mt-2 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-medium outline-none focus:border-[var(--amber-500)]"
                    />
                    {convertedPhonetic && (
                      <div className={`mt-2.5 px-2 text-lg font-semibold ${fontClass}`}>
                        <span className="mr-2 font-sans text-xs font-bold uppercase text-[var(--text-muted)]">
                          Output:
                        </span>
                        {convertedPhonetic}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Live Color-Coded InScript Virtual Keyboard */}
          {showKeyboard && mode === "inscript" && (
            <div className="surface-card p-4 sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <span>Next glyph:</span>
                  <span
                    className={`inline-flex min-w-8 items-center justify-center rounded-md border border-[var(--amber-500)] bg-[var(--bg-amber-soft)] px-2.5 py-0.5 text-base font-bold text-[var(--amber-700)] dark:text-[var(--amber-400)] ${fontClass}`}
                  >
                    {nextChar === " " ? "Space" : nextChar || "—"}
                  </span>
                  {keyMatch && (
                    <span className="text-[var(--text-muted)]">
                      → Press{" "}
                      <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-typing font-bold text-[var(--text-primary)]">
                        {keyMatch.needsShift
                          ? `${keyMatch.shiftSide === "left" ? "L-Shift" : "R-Shift"} + ${keyMatch.key.en}`
                          : keyMatch.key.en}
                      </kbd>
                    </span>
                  )}
                </div>
                {keyMatch && (
                  <span
                    className="rounded-full border px-2.5 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: FINGER_META[keyMatch.key.finger].bg,
                      borderColor: FINGER_META[keyMatch.key.finger].border,
                      color: FINGER_META[keyMatch.key.finger].color,
                    }}
                  >
                    {FINGER_META[keyMatch.key.finger].label}
                  </span>
                )}
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5 sm:p-3.5">
                <div className="flex min-w-[660px] flex-col gap-1.5">
                  {rows.map((row, rIdx) => (
                    <div key={rIdx} className="flex gap-1.5">
                      {row.map((k) => {
                        const isTarget = keyMatch?.key.code === k.code;
                        const isShiftTarget =
                          (keyMatch?.needsShift &&
                            keyMatch.shiftSide === "left" &&
                            k.code === "ShiftLeft") ||
                          (keyMatch?.needsShift &&
                            keyMatch.shiftSide === "right" &&
                            k.code === "ShiftRight");
                        const isPressed = activeCode === k.code;
                        const meta = FINGER_META[k.finger];

                        return (
                          <div
                            key={k.code}
                            style={{
                              flex: k.width ?? 1,
                              ...(isTarget || isShiftTarget
                                ? {
                                    background: "linear-gradient(135deg, #e5a93f 0%, #c88520 100%)",
                                    borderColor: "#996214",
                                    color: "#ffffff",
                                    boxShadow: "0 3px 0 #8a5611",
                                  }
                                : !k.isSpecial
                                  ? {
                                      backgroundColor: "var(--bg-surface)",
                                      borderColor: "var(--border-subtle)",
                                      borderBottomColor: meta.border,
                                      borderBottomWidth: "3px",
                                    }
                                  : undefined),
                            }}
                            className={`relative flex h-12 min-w-0 flex-col items-center justify-center rounded-xl border px-1 transition-all duration-75 ${
                              !isTarget && !isShiftTarget
                                ? "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                                : ""
                            } ${isPressed ? "translate-y-[2px] !shadow-none" : ""}`}
                          >
                            {!k.isSpecial ? (
                              <>
                                <div className="flex w-full items-center justify-between px-0.5 text-[9px] leading-none opacity-75">
                                  <span className="font-typing font-bold">{k.en}</span>
                                  <span className={`${fontClass} text-[10px]`}>{k.shift}</span>
                                </div>
                                <div className={`${fontClass} mt-0.5 text-[16px] font-bold leading-none`}>
                                  {k.normal}
                                </div>
                              </>
                            ) : (
                              <span className="font-typing text-[10px] font-bold uppercase">
                                {k.en}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* FREE TYPING SANDBOX */
        <div className="surface-card mt-5 p-6 sm:p-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                Free {lang === "hi" ? "Hindi (हिन्दी)" : "Gujarati (ગુજરાતી)"} Typing Pad
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {mode === "inscript"
                  ? "Type directly using InScript layout on your English keyboard."
                  : "Type English sounds (e.g. namaste, bharat, kem cho, gujarat) to convert live."}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopySandbox}
                disabled={!sandboxDisplay}
                className="btn-pill-subtle px-4 py-1.5 text-xs disabled:opacity-40"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[var(--success)]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSandboxText("");
                  setSandboxPhonetic("");
                }}
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold text-[var(--error)] hover:bg-[var(--error-soft)] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          {mode === "inscript" ? (
            <textarea
              id="indic-sandbox-inscript"
              rows={6}
              value={sandboxText}
              onChange={(e) => setSandboxText(e.target.value)}
              onKeyDown={handleSandboxKeyDown}
              placeholder={lang === "hi" ? "यहाँ हिन्दी टाइप करें..." : "અહીં ગુજરાતી ટાઇપ કરો..."}
              className={`w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-5 text-2xl leading-relaxed outline-none focus:border-[var(--amber-500)] ${fontClass}`}
            />
          ) : (
            <div className="space-y-4">
              <input
                id="indic-sandbox-phonetic"
                type="text"
                value={sandboxPhonetic}
                onChange={(e) => setSandboxPhonetic(e.target.value)}
                placeholder={
                  lang === "hi"
                    ? "Type in English: namaste dosto, aaj ka din bahut sundar hai"
                    : "Type in English: kem cho mitro, aaj no divas saras che"
                }
                className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-5 py-3 text-sm outline-none focus:border-[var(--amber-500)]"
              />
              <div
                className={`min-h-[140px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-5 text-2xl leading-relaxed ${fontClass}`}
              >
                {sandboxDisplay || (
                  <span className="text-base font-sans text-[var(--text-muted)]">
                    Converted {lang === "hi" ? "Hindi" : "Gujarati"} text appears here live…
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
