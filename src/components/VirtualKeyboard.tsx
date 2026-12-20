"use client";

import React from "react";
import { FINGER_META, KEYBOARD_LAYOUTS, findKeyForChar } from "@/lib/keyboard-data";
import { FingerId, KeyboardLayoutId } from "@/lib/types";

interface VirtualKeyboardProps {
  layout: KeyboardLayoutId;
  targetChar: string;
  lastErrorChar?: string | null;
  activeKeyCode?: string | null;
  showFingerHint?: boolean;
}

export function VirtualKeyboard({
  layout,
  targetChar,
  lastErrorChar,
  activeKeyCode,
  showFingerHint = true,
}: VirtualKeyboardProps) {
  const rows = KEYBOARD_LAYOUTS[layout];
  const match = targetChar ? findKeyForChar(layout, targetChar) : null;
  const activeFinger: FingerId | null = match?.key.finger ?? null;
  const shiftCode =
    match?.needsShift && match.shiftSide === "left"
      ? "ShiftLeft"
      : match?.needsShift && match.shiftSide === "right"
        ? "ShiftRight"
        : null;

  return (
    <div className="w-full select-none">
      {showFingerHint && match && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-medium">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <span>Next key:</span>
            <kbd className="inline-flex min-w-7 items-center justify-center rounded-md border border-[var(--amber-500)] bg-[var(--bg-amber-soft)] px-2 py-0.5 font-typing text-xs font-bold text-[var(--amber-700)] dark:text-[var(--amber-400)]">
              {targetChar === " " ? "Space" : targetChar}
            </kbd>
            {match.needsShift && (
              <>
                <span className="text-[var(--text-muted)]">+</span>
                <kbd className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-bold">
                  {match.shiftSide === "left" ? "Left Shift" : "Right Shift"}
                </kbd>
              </>
            )}
          </div>
          {activeFinger && (
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold"
              style={{
                backgroundColor: FINGER_META[activeFinger].bg,
                borderColor: FINGER_META[activeFinger].border,
                color: FINGER_META[activeFinger].color,
              }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: FINGER_META[activeFinger].border }}
              />
              {FINGER_META[activeFinger].label}
            </span>
          )}
        </div>
      )}

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5 shadow-inner sm:p-3.5">
        <div className="flex flex-col gap-1.5 sm:gap-2">
          {rows.map((row, rowIdx) => (
            <div key={rowIdx} className="flex gap-1 sm:gap-1.5">
              {row.map((key) => {
                const isTarget = match?.key.code === key.code;
                const isShiftTarget = shiftCode === key.code;
                const isPressed = activeKeyCode === key.code;
                const isWrong =
                  lastErrorChar &&
                  !key.isSpecial &&
                  key.label.toLowerCase() === lastErrorChar.toLowerCase();
                const fingerMeta = FINGER_META[key.finger];

                return (
                  <div
                    key={key.code}
                    style={{
                      flex: key.width ?? 1,
                      ...(isTarget || isShiftTarget
                        ? {
                            background: "linear-gradient(135deg, #e5a93f 0%, #c88520 100%)",
                            borderColor: "#996214",
                            color: "#ffffff",
                            boxShadow: "0 3px 0 #8a5611",
                          }
                        : isWrong
                          ? {
                              backgroundColor: "var(--error-soft)",
                              borderColor: "var(--error)",
                              color: "var(--error)",
                              boxShadow: "0 2px 0 var(--error)",
                            }
                          : !key.isSpecial && showFingerHint
                            ? {
                                backgroundColor: "var(--bg-surface)",
                                borderColor: "var(--border-subtle)",
                                borderBottomColor: fingerMeta.border,
                                borderBottomWidth: "3px",
                              }
                            : undefined),
                    }}
                    className={`relative flex h-10 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border py-1 text-[11px] font-semibold transition-all duration-100 sm:h-12 sm:rounded-xl sm:text-xs ${
                      !isTarget && !isShiftTarget && !isWrong
                        ? "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_2px_0_rgba(26,23,20,0.08)] dark:shadow-[0_2px_0_rgba(0,0,0,0.4)]"
                        : ""
                    } ${isPressed ? "translate-y-[2px] !shadow-none" : ""}`}
                  >
                    {key.shiftLabel && (
                      <span
                        className={`hidden text-[9px] leading-none sm:block ${
                          isTarget || isShiftTarget ? "text-white/80" : "text-[var(--text-muted)]"
                        }`}
                      >
                        {key.shiftLabel}
                      </span>
                    )}
                    <span className="leading-none font-typing uppercase sm:text-[12.5px]">
                      {key.label === "space" ? "space" : key.label}
                    </span>
                    {key.isHome && (key.code === "KeyF" || key.code === "KeyJ") && (
                      <span
                        aria-hidden
                        className={`absolute bottom-1 h-[2px] w-3 rounded-full ${
                          isTarget ? "bg-white" : "bg-[var(--amber-500)]"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Compact color legend for finger zones */}
      {showFingerHint && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[10px] font-medium text-[var(--text-muted)] sm:text-[11px]">
          {(
            ["l-pinky", "l-ring", "l-middle", "l-index", "thumb", "r-index"] as FingerId[]
          ).map((f) => {
            const meta = FINGER_META[f];
            const label =
              f === "thumb"
                ? "Thumbs"
                : f === "l-pinky"
                  ? "Pinkies"
                  : f === "l-ring"
                    ? "Rings"
                    : f === "l-middle"
                      ? "Middle"
                      : f === "l-index"
                        ? "Left Index"
                        : "Right Index";
            return (
              <span key={f} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-3.5 rounded-sm"
                  style={{ backgroundColor: meta.border }}
                />
                {label}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
