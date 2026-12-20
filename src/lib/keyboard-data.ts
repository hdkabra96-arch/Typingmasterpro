import { FingerId, KeyboardLayoutId } from "./types";

export interface KeyDef {
  code: string; // Physical key code (e.g., 'KeyA') or logical label
  label: string;
  shiftLabel?: string;
  width?: number; // Relative key width (1 = standard key)
  finger: FingerId;
  isHome?: boolean;
  isSpecial?: boolean;
}

export const FINGER_META: Record<
  FingerId,
  { label: string; short: string; color: string; bg: string; darkBg: string; border: string }
> = {
  "l-pinky": {
    label: "Left Pinky",
    short: "L5",
    color: "#B45309",
    bg: "#FDE6C4",
    darkBg: "rgba(217, 119, 6, 0.25)",
    border: "#D98A2B",
  },
  "l-ring": {
    label: "Left Ring",
    short: "L4",
    color: "#9A3412",
    bg: "#FADCD2",
    darkBg: "rgba(234, 88, 12, 0.24)",
    border: "#D46B4C",
  },
  "l-middle": {
    label: "Left Middle",
    short: "L3",
    color: "#1E6B52",
    bg: "#D4EFE5",
    darkBg: "rgba(16, 185, 129, 0.22)",
    border: "#3E9B7B",
  },
  "l-index": {
    label: "Left Index",
    short: "L2",
    color: "#1D4E89",
    bg: "#D6E6F7",
    darkBg: "rgba(59, 130, 246, 0.22)",
    border: "#4A82BE",
  },
  thumb: {
    label: "Thumb",
    short: "T",
    color: "#57534E",
    bg: "#EFEAE2",
    darkBg: "rgba(168, 162, 158, 0.22)",
    border: "#A89F92",
  },
  "r-index": {
    label: "Right Index",
    short: "R2",
    color: "#6B4E9B",
    bg: "#E6DEF5",
    darkBg: "rgba(139, 92, 246, 0.22)",
    border: "#8C70BA",
  },
  "r-middle": {
    label: "Right Middle",
    short: "R3",
    color: "#1E6B52",
    bg: "#D4EFE5",
    darkBg: "rgba(16, 185, 129, 0.22)",
    border: "#3E9B7B",
  },
  "r-ring": {
    label: "Right Ring",
    short: "R4",
    color: "#9A3412",
    bg: "#FADCD2",
    darkBg: "rgba(234, 88, 12, 0.24)",
    border: "#D46B4C",
  },
  "r-pinky": {
    label: "Right Pinky",
    short: "R5",
    color: "#B45309",
    bg: "#FDE6C4",
    darkBg: "rgba(217, 119, 6, 0.25)",
    border: "#D98A2B",
  },
};

const ROW_NUM: KeyDef[] = [
  { code: "Backquote", label: "`", shiftLabel: "~", finger: "l-pinky" },
  { code: "Digit1", label: "1", shiftLabel: "!", finger: "l-pinky" },
  { code: "Digit2", label: "2", shiftLabel: "@", finger: "l-ring" },
  { code: "Digit3", label: "3", shiftLabel: "#", finger: "l-middle" },
  { code: "Digit4", label: "4", shiftLabel: "$", finger: "l-index" },
  { code: "Digit5", label: "5", shiftLabel: "%", finger: "l-index" },
  { code: "Digit6", label: "6", shiftLabel: "^", finger: "r-index" },
  { code: "Digit7", label: "7", shiftLabel: "&", finger: "r-index" },
  { code: "Digit8", label: "8", shiftLabel: "*", finger: "r-middle" },
  { code: "Digit9", label: "9", shiftLabel: "(", finger: "r-ring" },
  { code: "Digit0", label: "0", shiftLabel: ")", finger: "r-pinky" },
  { code: "Minus", label: "-", shiftLabel: "_", finger: "r-pinky" },
  { code: "Equal", label: "=", shiftLabel: "+", finger: "r-pinky" },
  { code: "Backspace", label: "⌫", width: 1.75, finger: "r-pinky", isSpecial: true },
];

const ROW_SPACE: KeyDef[] = [
  { code: "ControlLeft", label: "ctrl", width: 1.35, finger: "l-pinky", isSpecial: true },
  { code: "AltLeft", label: "alt", width: 1.25, finger: "thumb", isSpecial: true },
  { code: "Space", label: "space", width: 6.4, finger: "thumb", isSpecial: true },
  { code: "AltRight", label: "alt", width: 1.25, finger: "thumb", isSpecial: true },
  { code: "ControlRight", label: "ctrl", width: 1.35, finger: "r-pinky", isSpecial: true },
];

export const KEYBOARD_LAYOUTS: Record<KeyboardLayoutId, KeyDef[][]> = {
  qwerty: [
    ROW_NUM,
    [
      { code: "Tab", label: "tab", width: 1.45, finger: "l-pinky", isSpecial: true },
      { code: "KeyQ", label: "q", finger: "l-pinky" },
      { code: "KeyW", label: "w", finger: "l-ring" },
      { code: "KeyE", label: "e", finger: "l-middle" },
      { code: "KeyR", label: "r", finger: "l-index" },
      { code: "KeyT", label: "t", finger: "l-index" },
      { code: "KeyY", label: "y", finger: "r-index" },
      { code: "KeyU", label: "u", finger: "r-index" },
      { code: "KeyI", label: "i", finger: "r-middle" },
      { code: "KeyO", label: "o", finger: "r-ring" },
      { code: "KeyP", label: "p", finger: "r-pinky" },
      { code: "BracketLeft", label: "[", shiftLabel: "{", finger: "r-pinky" },
      { code: "BracketRight", label: "]", shiftLabel: "}", finger: "r-pinky" },
      { code: "Backslash", label: "\\", shiftLabel: "|", width: 1.3, finger: "r-pinky" },
    ],
    [
      { code: "CapsLock", label: "caps", width: 1.7, finger: "l-pinky", isSpecial: true },
      { code: "KeyA", label: "a", finger: "l-pinky", isHome: true },
      { code: "KeyS", label: "s", finger: "l-ring", isHome: true },
      { code: "KeyD", label: "d", finger: "l-middle", isHome: true },
      { code: "KeyF", label: "f", finger: "l-index", isHome: true },
      { code: "KeyG", label: "g", finger: "l-index" },
      { code: "KeyH", label: "h", finger: "r-index" },
      { code: "KeyJ", label: "j", finger: "r-index", isHome: true },
      { code: "KeyK", label: "k", finger: "r-middle", isHome: true },
      { code: "KeyL", label: "l", finger: "r-ring", isHome: true },
      { code: "Semicolon", label: ";", shiftLabel: ":", finger: "r-pinky", isHome: true },
      { code: "Quote", label: "'", shiftLabel: "\"", finger: "r-pinky" },
      { code: "Enter", label: "enter", width: 2.05, finger: "r-pinky", isSpecial: true },
    ],
    [
      { code: "ShiftLeft", label: "shift", width: 2.25, finger: "l-pinky", isSpecial: true },
      { code: "KeyZ", label: "z", finger: "l-pinky" },
      { code: "KeyX", label: "x", finger: "l-ring" },
      { code: "KeyC", label: "c", finger: "l-middle" },
      { code: "KeyV", label: "v", finger: "l-index" },
      { code: "KeyB", label: "b", finger: "l-index" },
      { code: "KeyN", label: "n", finger: "r-index" },
      { code: "KeyM", label: "m", finger: "r-index" },
      { code: "Comma", label: ",", shiftLabel: "<", finger: "r-middle" },
      { code: "Period", label: ".", shiftLabel: ">", finger: "r-ring" },
      { code: "Slash", label: "/", shiftLabel: "?", finger: "r-pinky" },
      { code: "ShiftRight", label: "shift", width: 2.5, finger: "r-pinky", isSpecial: true },
    ],
    ROW_SPACE,
  ],
  azerty: [
    ROW_NUM,
    [
      { code: "Tab", label: "tab", width: 1.45, finger: "l-pinky", isSpecial: true },
      { code: "KeyQ", label: "a", finger: "l-pinky" },
      { code: "KeyW", label: "z", finger: "l-ring" },
      { code: "KeyE", label: "e", finger: "l-middle" },
      { code: "KeyR", label: "r", finger: "l-index" },
      { code: "KeyT", label: "t", finger: "l-index" },
      { code: "KeyY", label: "y", finger: "r-index" },
      { code: "KeyU", label: "u", finger: "r-index" },
      { code: "KeyI", label: "i", finger: "r-middle" },
      { code: "KeyO", label: "o", finger: "r-ring" },
      { code: "KeyP", label: "p", finger: "r-pinky" },
      { code: "BracketLeft", label: "^", finger: "r-pinky" },
      { code: "BracketRight", label: "$", finger: "r-pinky" },
      { code: "Backslash", label: "*", width: 1.3, finger: "r-pinky" },
    ],
    [
      { code: "CapsLock", label: "caps", width: 1.7, finger: "l-pinky", isSpecial: true },
      { code: "KeyA", label: "q", finger: "l-pinky", isHome: true },
      { code: "KeyS", label: "s", finger: "l-ring", isHome: true },
      { code: "KeyD", label: "d", finger: "l-middle", isHome: true },
      { code: "KeyF", label: "f", finger: "l-index", isHome: true },
      { code: "KeyG", label: "g", finger: "l-index" },
      { code: "KeyH", label: "h", finger: "r-index" },
      { code: "KeyJ", label: "j", finger: "r-index", isHome: true },
      { code: "KeyK", label: "k", finger: "r-middle", isHome: true },
      { code: "KeyL", label: "l", finger: "r-ring", isHome: true },
      { code: "Semicolon", label: "m", finger: "r-pinky", isHome: true },
      { code: "Quote", label: "ù", finger: "r-pinky" },
      { code: "Enter", label: "enter", width: 2.05, finger: "r-pinky", isSpecial: true },
    ],
    [
      { code: "ShiftLeft", label: "shift", width: 2.25, finger: "l-pinky", isSpecial: true },
      { code: "KeyZ", label: "w", finger: "l-pinky" },
      { code: "KeyX", label: "x", finger: "l-ring" },
      { code: "KeyC", label: "c", finger: "l-middle" },
      { code: "KeyV", label: "v", finger: "l-index" },
      { code: "KeyB", label: "b", finger: "l-index" },
      { code: "KeyN", label: "n", finger: "r-index" },
      { code: "KeyM", label: ",", shiftLabel: "?", finger: "r-index" },
      { code: "Comma", label: ";", shiftLabel: ".", finger: "r-middle" },
      { code: "Period", label: ":", shiftLabel: "/", finger: "r-ring" },
      { code: "Slash", label: "!", finger: "r-pinky" },
      { code: "ShiftRight", label: "shift", width: 2.5, finger: "r-pinky", isSpecial: true },
    ],
    ROW_SPACE,
  ],
  dvorak: [
    ROW_NUM,
    [
      { code: "Tab", label: "tab", width: 1.45, finger: "l-pinky", isSpecial: true },
      { code: "KeyQ", label: "'", shiftLabel: "\"", finger: "l-pinky" },
      { code: "KeyW", label: ",", shiftLabel: "<", finger: "l-ring" },
      { code: "KeyE", label: ".", shiftLabel: ">", finger: "l-middle" },
      { code: "KeyR", label: "p", finger: "l-index" },
      { code: "KeyT", label: "y", finger: "l-index" },
      { code: "KeyY", label: "f", finger: "r-index" },
      { code: "KeyU", label: "g", finger: "r-index" },
      { code: "KeyI", label: "c", finger: "r-middle" },
      { code: "KeyO", label: "r", finger: "r-ring" },
      { code: "KeyP", label: "l", finger: "r-pinky" },
      { code: "BracketLeft", label: "/", shiftLabel: "?", finger: "r-pinky" },
      { code: "BracketRight", label: "=", shiftLabel: "+", finger: "r-pinky" },
      { code: "Backslash", label: "\\", shiftLabel: "|", width: 1.3, finger: "r-pinky" },
    ],
    [
      { code: "CapsLock", label: "caps", width: 1.7, finger: "l-pinky", isSpecial: true },
      { code: "KeyA", label: "a", finger: "l-pinky", isHome: true },
      { code: "KeyS", label: "o", finger: "l-ring", isHome: true },
      { code: "KeyD", label: "e", finger: "l-middle", isHome: true },
      { code: "KeyF", label: "u", finger: "l-index", isHome: true },
      { code: "KeyG", label: "i", finger: "l-index" },
      { code: "KeyH", label: "d", finger: "r-index" },
      { code: "KeyJ", label: "h", finger: "r-index", isHome: true },
      { code: "KeyK", label: "t", finger: "r-middle", isHome: true },
      { code: "KeyL", label: "n", finger: "r-ring", isHome: true },
      { code: "Semicolon", label: "s", finger: "r-pinky", isHome: true },
      { code: "Quote", label: "-", shiftLabel: "_", finger: "r-pinky" },
      { code: "Enter", label: "enter", width: 2.05, finger: "r-pinky", isSpecial: true },
    ],
    [
      { code: "ShiftLeft", label: "shift", width: 2.25, finger: "l-pinky", isSpecial: true },
      { code: "KeyZ", label: ";", shiftLabel: ":", finger: "l-pinky" },
      { code: "KeyX", label: "q", finger: "l-ring" },
      { code: "KeyC", label: "j", finger: "l-middle" },
      { code: "KeyV", label: "k", finger: "l-index" },
      { code: "KeyB", label: "x", finger: "l-index" },
      { code: "KeyN", label: "b", finger: "r-index" },
      { code: "KeyM", label: "m", finger: "r-index" },
      { code: "Comma", label: "w", finger: "r-middle" },
      { code: "Period", label: "v", finger: "r-ring" },
      { code: "Slash", label: "z", finger: "r-pinky" },
      { code: "ShiftRight", label: "shift", width: 2.5, finger: "r-pinky", isSpecial: true },
    ],
    ROW_SPACE,
  ],
  qwertz: [
    ROW_NUM,
    [
      { code: "Tab", label: "tab", width: 1.45, finger: "l-pinky", isSpecial: true },
      { code: "KeyQ", label: "q", finger: "l-pinky" },
      { code: "KeyW", label: "w", finger: "l-ring" },
      { code: "KeyE", label: "e", finger: "l-middle" },
      { code: "KeyR", label: "r", finger: "l-index" },
      { code: "KeyT", label: "t", finger: "l-index" },
      { code: "KeyY", label: "z", finger: "r-index" },
      { code: "KeyU", label: "u", finger: "r-index" },
      { code: "KeyI", label: "i", finger: "r-middle" },
      { code: "KeyO", label: "o", finger: "r-ring" },
      { code: "KeyP", label: "p", finger: "r-pinky" },
      { code: "BracketLeft", label: "ü", finger: "r-pinky" },
      { code: "BracketRight", label: "+", finger: "r-pinky" },
      { code: "Backslash", label: "#", width: 1.3, finger: "r-pinky" },
    ],
    [
      { code: "CapsLock", label: "caps", width: 1.7, finger: "l-pinky", isSpecial: true },
      { code: "KeyA", label: "a", finger: "l-pinky", isHome: true },
      { code: "KeyS", label: "s", finger: "l-ring", isHome: true },
      { code: "KeyD", label: "d", finger: "l-middle", isHome: true },
      { code: "KeyF", label: "f", finger: "l-index", isHome: true },
      { code: "KeyG", label: "g", finger: "l-index" },
      { code: "KeyH", label: "h", finger: "r-index" },
      { code: "KeyJ", label: "j", finger: "r-index", isHome: true },
      { code: "KeyK", label: "k", finger: "r-middle", isHome: true },
      { code: "KeyL", label: "l", finger: "r-ring", isHome: true },
      { code: "Semicolon", label: "ö", finger: "r-pinky", isHome: true },
      { code: "Quote", label: "ä", finger: "r-pinky" },
      { code: "Enter", label: "enter", width: 2.05, finger: "r-pinky", isSpecial: true },
    ],
    [
      { code: "ShiftLeft", label: "shift", width: 2.25, finger: "l-pinky", isSpecial: true },
      { code: "KeyZ", label: "y", finger: "l-pinky" },
      { code: "KeyX", label: "x", finger: "l-ring" },
      { code: "KeyC", label: "c", finger: "l-middle" },
      { code: "KeyV", label: "v", finger: "l-index" },
      { code: "KeyB", label: "b", finger: "l-index" },
      { code: "KeyN", label: "n", finger: "r-index" },
      { code: "KeyM", label: "m", finger: "r-index" },
      { code: "Comma", label: ",", shiftLabel: ";", finger: "r-middle" },
      { code: "Period", label: ".", shiftLabel: ":", finger: "r-ring" },
      { code: "Slash", label: "-", shiftLabel: "_", finger: "r-pinky" },
      { code: "ShiftRight", label: "shift", width: 2.5, finger: "r-pinky", isSpecial: true },
    ],
    ROW_SPACE,
  ],
};

export function findKeyForChar(
  layout: KeyboardLayoutId,
  char: string
): { key: KeyDef; needsShift: boolean; shiftSide: "left" | "right" | null } | null {
  if (char === " ") {
    return {
      key: ROW_SPACE[2],
      needsShift: false,
      shiftSide: null,
    };
  }
  const rows = KEYBOARD_LAYOUTS[layout];
  const lower = char.toLowerCase();
  for (const row of rows) {
    for (const key of row) {
      if (key.isSpecial) continue;
      if (key.label === char) {
        return { key, needsShift: false, shiftSide: null };
      }
      if (key.shiftLabel === char) {
        const isLeftHand =
          key.finger === "l-pinky" ||
          key.finger === "l-ring" ||
          key.finger === "l-middle" ||
          key.finger === "l-index";
        return {
          key,
          needsShift: true,
          shiftSide: isLeftHand ? "right" : "left",
        };
      }
      if (key.label === lower && char !== lower && char === char.toUpperCase()) {
        const isLeftHand =
          key.finger === "l-pinky" ||
          key.finger === "l-ring" ||
          key.finger === "l-middle" ||
          key.finger === "l-index";
        return {
          key,
          needsShift: true,
          shiftSide: isLeftHand ? "right" : "left",
        };
      }
    }
  }
  return null;
}

export const LAYOUT_LABELS: Record<KeyboardLayoutId, string> = {
  qwerty: "QWERTY",
  azerty: "AZERTY",
  dvorak: "Dvorak",
  qwertz: "QWERTZ",
};
