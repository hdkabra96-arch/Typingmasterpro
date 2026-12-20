"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, RotateCcw, Volume2 } from "lucide-react";
import { LAYOUT_LABELS } from "@/lib/keyboard-data";
import { SOUND_PACKS, SoundPackId, playSoundPack } from "@/lib/sound";
import { KeyboardLayoutId } from "@/lib/types";

type KbSize = "full" | "tkl" | "compact";
type OsMode = "mac" | "win";

interface TesterKey {
  code: string;
  label: string;
  w?: number;
}

function getMainRows(layout: KeyboardLayoutId, os: OsMode, size: KbSize): TesterKey[][] {
  const fnRow: TesterKey[] = [
    { code: "Escape", label: "Esc", w: 1.1 },
    { code: "F1", label: "F1" },
    { code: "F2", label: "F2" },
    { code: "F3", label: "F3" },
    { code: "F4", label: "F4" },
    { code: "F5", label: "F5" },
    { code: "F6", label: "F6" },
    { code: "F7", label: "F7" },
    { code: "F8", label: "F8" },
    { code: "F9", label: "F9" },
    { code: "F10", label: "F10" },
    { code: "F11", label: "F11" },
    { code: "F12", label: "F12" },
  ];

  const row1: TesterKey[] = [
    { code: "Backquote", label: "`" },
    { code: "Digit1", label: "1" },
    { code: "Digit2", label: "2" },
    { code: "Digit3", label: "3" },
    { code: "Digit4", label: "4" },
    { code: "Digit5", label: "5" },
    { code: "Digit6", label: "6" },
    { code: "Digit7", label: "7" },
    { code: "Digit8", label: "8" },
    { code: "Digit9", label: "9" },
    { code: "Digit0", label: "0" },
    { code: "Minus", label: "-" },
    { code: "Equal", label: "=" },
    { code: "Backspace", label: os === "mac" ? "delete" : "⌫ back", w: 1.9 },
  ];

  const letters = {
    qwerty: {
      r2: ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"],
      r3: ["A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'"],
      r4: ["Z", "X", "C", "V", "B", "N", "M", ",", ".", "/"],
    },
    azerty: {
      r2: ["A", "Z", "E", "R", "T", "Y", "U", "I", "O", "P", "^", "$", "*"],
      r3: ["Q", "S", "D", "F", "G", "H", "J", "K", "L", "M", "ù"],
      r4: ["W", "X", "C", "V", "B", "N", ",", ";", ":", "!"],
    },
    dvorak: {
      r2: ["'", ",", ".", "P", "Y", "F", "G", "C", "R", "L", "/", "=", "\\"],
      r3: ["A", "O", "E", "U", "I", "D", "H", "T", "N", "S", "-"],
      r4: [";", "Q", "J", "K", "X", "B", "M", "W", "V", "Z"],
    },
    qwertz: {
      r2: ["Q", "W", "E", "R", "T", "Z", "U", "I", "O", "P", "Ü", "+", "#"],
      r3: ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ö", "Ä"],
      r4: ["Y", "X", "C", "V", "B", "N", "M", ",", ".", "-"],
    },
  }[layout];

  const r2Codes = [
    "KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP",
    "BracketLeft", "BracketRight", "Backslash",
  ];
  const r3Codes = [
    "KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL",
    "Semicolon", "Quote",
  ];
  const r4Codes = [
    "KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period", "Slash",
  ];

  const row2: TesterKey[] = [
    { code: "Tab", label: "tab", w: 1.45 },
    ...r2Codes.map((code, i) => ({ code, label: letters.r2[i], w: i === 12 ? 1.45 : 1 })),
  ];

  const row3: TesterKey[] = [
    { code: "CapsLock", label: "caps", w: 1.75 },
    ...r3Codes.map((code, i) => ({ code, label: letters.r3[i] })),
    { code: "Enter", label: os === "mac" ? "return" : "enter", w: 2.15 },
  ];

  const row4: TesterKey[] = [
    { code: "ShiftLeft", label: "shift", w: 2.25 },
    ...r4Codes.map((code, i) => ({ code, label: letters.r4[i] })),
    { code: "ShiftRight", label: "shift", w: 2.65 },
  ];

  const row5: TesterKey[] =
    os === "mac"
      ? [
          { code: "ControlLeft", label: "ctrl", w: 1.25 },
          { code: "AltLeft", label: "opt", w: 1.25 },
          { code: "MetaLeft", label: "⌘ cmd", w: 1.5 },
          { code: "Space", label: "space", w: 5.9 },
          { code: "MetaRight", label: "⌘ cmd", w: 1.5 },
          { code: "AltRight", label: "opt", w: 1.25 },
          { code: "ControlRight", label: "ctrl", w: 1.25 },
        ]
      : [
          { code: "ControlLeft", label: "ctrl", w: 1.35 },
          { code: "MetaLeft", label: "win", w: 1.25 },
          { code: "AltLeft", label: "alt", w: 1.25 },
          { code: "Space", label: "space", w: 6.2 },
          { code: "AltRight", label: "alt", w: 1.25 },
          { code: "MetaRight", label: "win", w: 1.25 },
          { code: "ControlRight", label: "ctrl", w: 1.35 },
        ];

  return size === "compact"
    ? [row1, row2, row3, row4, row5]
    : [fnRow, row1, row2, row3, row4, row5];
}

const NAV_CLUSTER: TesterKey[][] = [
  [
    { code: "Insert", label: "Ins" },
    { code: "Home", label: "Home" },
    { code: "PageUp", label: "PgUp" },
  ],
  [
    { code: "Delete", label: "Del" },
    { code: "End", label: "End" },
    { code: "PageDown", label: "PgDn" },
  ],
];

const NUMPAD_KEYS: TesterKey[][] = [
  [
    { code: "NumLock", label: "Num" },
    { code: "NumpadDivide", label: "/" },
    { code: "NumpadMultiply", label: "*" },
    { code: "NumpadSubtract", label: "-" },
  ],
  [
    { code: "Numpad7", label: "7" },
    { code: "Numpad8", label: "8" },
    { code: "Numpad9", label: "9" },
    { code: "NumpadAdd", label: "+" },
  ],
  [
    { code: "Numpad4", label: "4" },
    { code: "Numpad5", label: "5" },
    { code: "Numpad6", label: "6" },
    { code: "NumpadEnter", label: "Ent" },
  ],
  [
    { code: "Numpad1", label: "1" },
    { code: "Numpad2", label: "2" },
    { code: "Numpad3", label: "3" },
    { code: "NumpadDecimal", label: "." },
  ],
  [{ code: "Numpad0", label: "0", w: 4 }],
];

export function KeyboardTesterClient() {
  const [os, setOs] = useState<OsMode>("mac");
  const [size, setSize] = useState<KbSize>("tkl");
  const [layout, setLayout] = useState<KeyboardLayoutId>("qwerty");
  const [soundPack, setSoundPack] = useState<SoundPackId>("click");

  const [pressedCodes, setPressedCodes] = useState<Set<string>>(() => new Set());
  const [testedCodes, setTestedCodes] = useState<Set<string>>(() => new Set());
  const [totalPresses, setTotalPresses] = useState(0);
  const [lastEvent, setLastEvent] = useState<{ key: string; code: string; keyCode: number } | null>(
    null
  );

  const mainRows = useMemo(() => getMainRows(layout, os, size), [layout, os, size]);

  const totalKeysCount = useMemo(() => {
    let count = mainRows.reduce((s, r) => s + r.length, 0);
    if (size === "tkl" || size === "full") count += 10; // nav + arrows
    if (size === "full") count += 17; // numpad
    return count;
  }, [mainRows, size]);

  const reset = useCallback(() => {
    setPressedCodes(new Set());
    setTestedCodes(new Set());
    setTotalPresses(0);
    setLastEvent(null);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Allow browser reload shortcuts
      if ((e.metaKey || e.ctrlKey) && (e.key === "r" || e.key === "R")) return;
      e.preventDefault();

      if (!e.repeat) {
        playSoundPack(soundPack);
        setTotalPresses((n) => n + 1);
      }

      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.add(e.code);
        return next;
      });
      setTestedCodes((prev) => {
        const next = new Set(prev);
        next.add(e.code);
        return next;
      });
      setLastEvent({
        key: e.key === " " ? "Space" : e.key,
        code: e.code,
        keyCode: e.keyCode,
      });
    };

    const onKeyUp = (e: KeyboardEvent) => {
      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    };

    const onBlur = () => setPressedCodes(new Set());

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [soundPack]);

  const renderKeyCap = (k: TesterKey, compactH = false) => {
    const isPressed = pressedCodes.has(k.code);
    const isTested = testedCodes.has(k.code);

    return (
      <div
        key={k.code}
        style={{ flex: k.w ?? 1 }}
        className={`flex ${
          compactH ? "h-9" : "h-10 sm:h-12"
        } min-w-0 items-center justify-center rounded-lg border text-[10px] font-bold uppercase tracking-tight transition-all duration-75 select-none sm:rounded-xl sm:text-[11px] font-typing ${
          isPressed
            ? "translate-y-[2px] border-[#996214] bg-[var(--amber-500)] text-white shadow-none"
            : isTested
              ? "border-[var(--success)]/70 bg-[var(--success-soft)] text-[var(--success)] shadow-[0_2px_0_rgba(22,128,74,0.28)]"
              : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_3px_0_rgba(26,23,20,0.08)] dark:shadow-[0_3px_0_rgba(0,0,0,0.45)]"
        }`}
      >
        <span className="truncate px-1">{k.label}</span>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="text-center">
        <span className="eyebrow-pill">Hardware Utility</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Interactive <span className="text-[var(--amber-500)]">Keyboard Test</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
          Press any key on your physical keyboard to verify response, check ghosting, and test
          mechanical sound profiles.
        </p>
      </div>

      {/* Controls */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-sm">
        {/* OS Toggle */}
        <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
          {(["mac", "win"] as OsMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setOs(m)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                os === m
                  ? "bg-[var(--amber-500)] text-white shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {m === "mac" ? "macOS" : "Windows"}
            </button>
          ))}
        </div>

        {/* Size Toggle */}
        <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
          {(
            [
              { id: "full", label: "Full Size" },
              { id: "tkl", label: "Tenkeyless" },
              { id: "compact", label: "Compact" },
            ] as { id: KbSize; label: string }[]
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSize(s.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                size === s.id
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Layout & Sound Pack */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <select
              id="kb-test-layout"
              name="kb-test-layout"
              aria-label="Keyboard layout"
              value={layout}
              onChange={(e) => setLayout(e.target.value as KeyboardLayoutId)}
              className="appearance-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] py-1.5 pl-3 pr-8 text-xs font-bold text-[var(--text-primary)] outline-none focus:border-[var(--amber-500)] cursor-pointer"
            >
              {(Object.keys(LAYOUT_LABELS) as KeyboardLayoutId[]).map((id) => (
                <option key={id} value={id}>
                  {LAYOUT_LABELS[id]}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          </div>

          <div className="relative flex items-center">
            <Volume2 className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--amber-500)]" />
            <select
              id="kb-sound-pack"
              name="kb-sound-pack"
              aria-label="Sound effect"
              value={soundPack}
              onChange={(e) => {
                const next = e.target.value as SoundPackId;
                setSoundPack(next);
                playSoundPack(next);
              }}
              className="appearance-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] py-1.5 pl-8 pr-8 text-xs font-bold text-[var(--text-primary)] outline-none focus:border-[var(--amber-500)] cursor-pointer"
            >
              {SOUND_PACKS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          </div>

          <button type="button" onClick={reset} className="btn-pill-subtle px-3.5 py-1.5 text-xs">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Live Metrics & Inspector */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-center">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Keys Tested
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[var(--success)] tabular-nums">
            {testedCodes.size}
            <span className="text-sm font-semibold text-[var(--text-muted)]">
              /{totalKeysCount}
            </span>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-center">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Total Presses
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {totalPresses}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-center">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Held Down
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[var(--amber-600)] dark:text-[var(--amber-400)] tabular-nums">
            {pressedCodes.size}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--amber-500)]/50 bg-[var(--bg-amber-soft)] px-4 py-3 text-center">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--amber-700)] dark:text-[var(--amber-400)]">
            Last Key
          </div>
          <div className="mt-1 truncate font-typing text-lg font-extrabold text-[var(--text-primary)]">
            {lastEvent ? `${lastEvent.key} (${lastEvent.keyCode})` : "—"}
          </div>
        </div>
      </div>

      {/* Keyboard Deck */}
      <div className="surface-card mt-5 overflow-x-auto p-4 sm:p-6">
        <div className="flex min-w-[680px] gap-4">
          {/* Main Alpha + Function Block */}
          <div className="flex flex-1 flex-col gap-1.5 sm:gap-2">
            {mainRows.map((row, idx) => (
              <div
                key={idx}
                className={`flex gap-1.5 sm:gap-2 ${
                  idx === 0 && size !== "compact" ? "mb-2" : ""
                }`}
              >
                {row.map((k) => renderKeyCap(k, idx === 0 && size !== "compact"))}
              </div>
            ))}
          </div>

          {/* Nav & Arrow Cluster (TKL + Full) */}
          {(size === "tkl" || size === "full") && (
            <div className="flex w-[148px] shrink-0 flex-col justify-between gap-2">
              <div className="mt-[44px] flex flex-col gap-1.5 sm:gap-2">
                {NAV_CLUSTER.map((row, rIdx) => (
                  <div key={rIdx} className="flex gap-1.5 sm:gap-2">
                    {row.map((k) => renderKeyCap(k))}
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-1.5 sm:gap-2">
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  <div />
                  {renderKeyCap({ code: "ArrowUp", label: "↑" })}
                  <div />
                </div>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {renderKeyCap({ code: "ArrowLeft", label: "←" })}
                  {renderKeyCap({ code: "ArrowDown", label: "↓" })}
                  {renderKeyCap({ code: "ArrowRight", label: "→" })}
                </div>
              </div>
            </div>
          )}

          {/* Numpad (Full only) */}
          {size === "full" && (
            <div className="mt-[44px] flex w-[184px] shrink-0 flex-col gap-1.5 sm:gap-2">
              {NUMPAD_KEYS.map((row, rIdx) => (
                <div key={rIdx} className="flex gap-1.5 sm:gap-2">
                  {row.map((k) => renderKeyCap(k))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
          Untested
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-5 rounded border border-[#996214] bg-[var(--amber-500)]" />
          Pressed Now
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-5 rounded border border-[var(--success)]/70 bg-[var(--success-soft)]" />
          Tested & Working
        </span>
      </div>

      {lastEvent && (
        <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-5 py-3 text-center text-xs text-[var(--text-secondary)]">
          Event Inspector:{" "}
          <code className="font-typing font-bold text-[var(--text-primary)]">
            key=&quot;{lastEvent.key}&quot;
          </code>{" "}
          ·{" "}
          <code className="font-typing font-bold text-[var(--text-primary)]">
            code=&quot;{lastEvent.code}&quot;
          </code>{" "}
          ·{" "}
          <code className="font-typing font-bold text-[var(--text-primary)]">
            keyCode={lastEvent.keyCode}
          </code>
        </div>
      )}
    </div>
  );
}
