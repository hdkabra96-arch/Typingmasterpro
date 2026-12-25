import { FingerId } from "./types";

export type IndicLang = "hi" | "gu";
export type IndicMode = "inscript" | "phonetic";

export interface InScriptKeyDef {
  code: string;
  en: string; // Physical English key label
  normal: string;
  shift: string;
  finger: FingerId;
  width?: number;
  isHome?: boolean;
  isSpecial?: boolean;
}

const HI_KEYMAP: Record<string, [string, string]> = {
  Backquote: ["ॉ", "ऑ"],
  Digit1: ["1", "ऍ"],
  Digit2: ["2", "ॅ"],
  Digit3: ["3", "्र"],
  Digit4: ["4", "र्"],
  Digit5: ["5", "ज्ञ"],
  Digit6: ["6", "त्र"],
  Digit7: ["7", "क्ष"],
  Digit8: ["8", "श्र"],
  Digit9: ["9", "("],
  Digit0: ["0", ")"],
  Minus: ["-", "ः"],
  Equal: ["ृ", "ऋ"],

  KeyQ: ["ौ", "औ"],
  KeyW: ["ै", "ऐ"],
  KeyE: ["ा", "आ"],
  KeyR: ["ी", "ई"],
  KeyT: ["ू", "ऊ"],
  KeyY: ["ब", "भ"],
  KeyU: ["ह", "ङ"],
  KeyI: ["ग", "घ"],
  KeyO: ["द", "ध"],
  KeyP: ["ज", "झ"],
  BracketLeft: ["ड", "ढ"],
  BracketRight: ["़", "ञ"],

  KeyA: ["ो", "ओ"],
  KeyS: ["े", "ए"],
  KeyD: ["्", "अ"],
  KeyF: ["ि", "इ"],
  KeyG: ["ु", "उ"],
  KeyH: ["प", "फ"],
  KeyJ: ["र", "ऱ"],
  KeyK: ["क", "ख"],
  KeyL: ["त", "थ"],
  Semicolon: ["च", "छ"],
  Quote: ["ट", "ठ"],

  KeyZ: ["ें", "ए"],
  KeyX: ["ं", "ँ"],
  KeyC: ["म", "ण"],
  KeyV: ["न", "ऩ"],
  KeyB: ["व", "ळ"],
  KeyN: ["ल", "ळ"],
  KeyM: ["स", "श"],
  Comma: [",", "ष"],
  Period: [".", "।"],
  Slash: ["य", "य़"],
  Space: [" ", " "],
};

const GU_KEYMAP: Record<string, [string, string]> = {
  Backquote: ["ૉ", "ઑ"],
  Digit1: ["1", "ઍ"],
  Digit2: ["2", "ૅ"],
  Digit3: ["3", "્ર"],
  Digit4: ["4", "ર્"],
  Digit5: ["5", "જ્ઞ"],
  Digit6: ["6", "ત્ર"],
  Digit7: ["7", "ક્ષ"],
  Digit8: ["8", "શ્ર"],
  Digit9: ["9", "("],
  Digit0: ["0", ")"],
  Minus: ["-", "ઃ"],
  Equal: ["ૃ", "ઋ"],

  KeyQ: ["ૌ", "ઔ"],
  KeyW: ["ૈ", "ઐ"],
  KeyE: ["ા", "આ"],
  KeyR: ["ી", "ઈ"],
  KeyT: ["ૂ", "ઊ"],
  KeyY: ["બ", "ભ"],
  KeyU: ["હ", "ઙ"],
  KeyI: ["ગ", "ઘ"],
  KeyO: ["દ", "ધ"],
  KeyP: ["જ", "ઝ"],
  BracketLeft: ["ડ", "ઢ"],
  BracketRight: ["઼", "ઞ"],

  KeyA: ["ો", "ઓ"],
  KeyS: ["ે", "એ"],
  KeyD: ["્", "અ"],
  KeyF: ["િ", "ઇ"],
  KeyG: ["ુ", "ઉ"],
  KeyH: ["પ", "ફ"],
  KeyJ: ["ર", "ર"],
  KeyK: ["ક", "ખ"],
  KeyL: ["ત", "થ"],
  Semicolon: ["ચ", "છ"],
  Quote: ["ટ", "ઠ"],

  KeyZ: ["ેં", "એ"],
  KeyX: ["ં", "ઁ"],
  KeyC: ["મ", "ણ"],
  KeyV: ["ન", "ન"],
  KeyB: ["વ", "ળ"],
  KeyN: ["લ", "ળ"],
  KeyM: ["સ", "શ"],
  Comma: [",", "ષ"],
  Period: [".", "."],
  Slash: ["ય", "ય"],
  Space: [" ", " "],
};

export function mapInScriptKey(
  code: string,
  shiftKey: boolean,
  lang: IndicLang
): string | null {
  const map = lang === "hi" ? HI_KEYMAP : GU_KEYMAP;
  const pair = map[code];
  if (!pair) return null;
  return shiftKey ? pair[1] : pair[0];
}

export function getInScriptRows(lang: IndicLang): InScriptKeyDef[][] {
  const m = lang === "hi" ? HI_KEYMAP : GU_KEYMAP;
  const k = (
    code: string,
    en: string,
    finger: FingerId,
    opts?: { width?: number; isHome?: boolean }
  ): InScriptKeyDef => ({
    code,
    en,
    normal: m[code]?.[0] ?? en,
    shift: m[code]?.[1] ?? en,
    finger,
    width: opts?.width,
    isHome: opts?.isHome,
  });

  return [
    [
      k("Backquote", "`", "l-pinky"),
      k("Digit1", "1", "l-pinky"),
      k("Digit2", "2", "l-ring"),
      k("Digit3", "3", "l-middle"),
      k("Digit4", "4", "l-index"),
      k("Digit5", "5", "l-index"),
      k("Digit6", "6", "r-index"),
      k("Digit7", "7", "r-index"),
      k("Digit8", "8", "r-middle"),
      k("Digit9", "9", "r-ring"),
      k("Digit0", "0", "r-pinky"),
      k("Minus", "-", "r-pinky"),
      k("Equal", "=", "r-pinky"),
      { code: "Backspace", en: "⌫", normal: "⌫", shift: "⌫", finger: "r-pinky", width: 1.7, isSpecial: true },
    ],
    [
      { code: "Tab", en: "tab", normal: "tab", shift: "tab", finger: "l-pinky", width: 1.4, isSpecial: true },
      k("KeyQ", "Q", "l-pinky"),
      k("KeyW", "W", "l-ring"),
      k("KeyE", "E", "l-middle"),
      k("KeyR", "R", "l-index"),
      k("KeyT", "T", "l-index"),
      k("KeyY", "Y", "r-index"),
      k("KeyU", "U", "r-index"),
      k("KeyI", "I", "r-middle"),
      k("KeyO", "O", "r-ring"),
      k("KeyP", "P", "r-pinky"),
      k("BracketLeft", "[", "r-pinky"),
      k("BracketRight", "]", "r-pinky"),
    ],
    [
      { code: "CapsLock", en: "caps", normal: "caps", shift: "caps", finger: "l-pinky", width: 1.65, isSpecial: true },
      k("KeyA", "A", "l-pinky", { isHome: true }),
      k("KeyS", "S", "l-ring", { isHome: true }),
      k("KeyD", "D", "l-middle", { isHome: true }),
      k("KeyF", "F", "l-index", { isHome: true }),
      k("KeyG", "G", "l-index"),
      k("KeyH", "H", "r-index"),
      k("KeyJ", "J", "r-index", { isHome: true }),
      k("KeyK", "K", "r-middle", { isHome: true }),
      k("KeyL", "L", "r-ring", { isHome: true }),
      k("Semicolon", ";", "r-pinky", { isHome: true }),
      k("Quote", "'", "r-pinky"),
      { code: "Enter", en: "enter", normal: "enter", shift: "enter", finger: "r-pinky", width: 1.9, isSpecial: true },
    ],
    [
      { code: "ShiftLeft", en: "shift", normal: "shift", shift: "shift", finger: "l-pinky", width: 2.2, isSpecial: true },
      k("KeyZ", "Z", "l-pinky"),
      k("KeyX", "X", "l-ring"),
      k("KeyC", "C", "l-middle"),
      k("KeyV", "V", "l-index"),
      k("KeyB", "B", "l-index"),
      k("KeyN", "N", "r-index"),
      k("KeyM", "M", "r-index"),
      k("Comma", ",", "r-middle"),
      k("Period", ".", "r-ring"),
      k("Slash", "/", "r-pinky"),
      { code: "ShiftRight", en: "shift", normal: "shift", shift: "shift", finger: "r-pinky", width: 2.4, isSpecial: true },
    ],
    [
      { code: "ControlLeft", en: "ctrl", normal: "ctrl", shift: "ctrl", finger: "l-pinky", width: 1.35, isSpecial: true },
      { code: "AltLeft", en: "alt", normal: "alt", shift: "alt", finger: "thumb", width: 1.25, isSpecial: true },
      { code: "Space", en: "space", normal: "space", shift: "space", finger: "thumb", width: 6.4, isSpecial: true },
      { code: "AltRight", en: "alt", normal: "alt", shift: "alt", finger: "thumb", width: 1.25, isSpecial: true },
      { code: "ControlRight", en: "ctrl", normal: "ctrl", shift: "ctrl", finger: "r-pinky", width: 1.35, isSpecial: true },
    ],
  ];
}

export function findInScriptKeyForChar(
  lang: IndicLang,
  targetChar: string
): { key: InScriptKeyDef; needsShift: boolean; shiftSide: "left" | "right" | null } | null {
  const rows = getInScriptRows(lang);
  if (targetChar === " ") {
    return { key: rows[4][2], needsShift: false, shiftSide: null };
  }
  for (const row of rows) {
    for (const key of row) {
      if (key.isSpecial) continue;
      if (key.normal === targetChar) {
        return { key, needsShift: false, shiftSide: null };
      }
      if (key.shift === targetChar) {
        const isLeft =
          key.finger === "l-pinky" ||
          key.finger === "l-ring" ||
          key.finger === "l-middle" ||
          key.finger === "l-index";
        return { key, needsShift: true, shiftSide: isLeft ? "right" : "left" };
      }
    }
  }
  return null;
}

// =============================================================================
// Lightweight Phonetic Transliteration Engine (English letters -> Hindi/Gujarati)
// =============================================================================

interface PhoneticMaps {
  vowels: Record<string, string>;
  matras: Record<string, string>;
  consonants: Record<string, string>;
  halant: string;
  anusvara: string;
}

const HI_PHONETIC: PhoneticMaps = {
  vowels: {
    aa: "आ", A: "आ", a: "अ",
    ee: "ई", ii: "ई", I: "ई", i: "इ",
    oo: "ऊ", uu: "ऊ", U: "ऊ", u: "उ",
    ai: "ऐ", e: "ए",
    au: "औ", o: "ओ",
    ri: "ऋ",
  },
  matras: {
    aa: "ा", A: "ा", a: "",
    ee: "ी", ii: "ी", I: "ी", i: "ि",
    oo: "ू", uu: "ू", U: "ू", u: "ु",
    ai: "ै", e: "े",
    au: "ौ", o: "ो",
    ri: "ृ",
  },
  consonants: {
    ksh: "क्ष", gya: "ज्ञ", tra: "त्र", shr: "श्र",
    kh: "ख", gh: "घ", chh: "छ", ch: "च", jh: "झ",
    th: "थ", dh: "ध", Th: "ठ", Dh: "ढ",
    ph: "फ", bh: "भ", sh: "श", Sh: "ष",
    k: "क", g: "ग", c: "क", j: "ज",
    T: "ट", D: "ड", N: "ण", t: "त", d: "द", n: "न",
    p: "प", f: "फ", b: "ब", m: "म",
    y: "य", r: "र", l: "ल", L: "ळ", v: "व", w: "व",
    s: "स", h: "ह", q: "क", z: "ज़", x: "क्स",
  },
  halant: "्",
  anusvara: "ं",
};

const GU_PHONETIC: PhoneticMaps = {
  vowels: {
    aa: "આ", A: "આ", a: "અ",
    ee: "ઈ", ii: "ઈ", I: "ઈ", i: "ઇ",
    oo: "ઊ", uu: "ઊ", U: "ઊ", u: "ઉ",
    ai: "ઐ", e: "એ",
    au: "ઔ", o: "ઓ",
    ri: "ઋ",
  },
  matras: {
    aa: "ા", A: "ા", a: "",
    ee: "ી", ii: "ી", I: "ી", i: "િ",
    oo: "ૂ", uu: "ૂ", U: "ૂ", u: "ુ",
    ai: "ૈ", e: "ે",
    au: "ૌ", o: "ો",
    ri: "ૃ",
  },
  consonants: {
    ksh: "ક્ષ", gya: "જ્ઞ", tra: "ત્ર", shr: "શ્ર",
    kh: "ખ", gh: "ઘ", chh: "છ", ch: "ચ", jh: "ઝ",
    th: "થ", dh: "ધ", Th: "ઠ", Dh: "ઢ",
    ph: "ફ", bh: "ભ", sh: "શ", Sh: "ષ",
    k: "ક", g: "ગ", c: "ક", j: "જ",
    T: "ટ", D: "ડ", N: "ણ", t: "ત", d: "દ", n: "ન",
    p: "પ", f: "ફ", b: "બ", m: "મ",
    y: "ય", r: "ર", l: "લ", L: "ળ", v: "વ", w: "વ",
    s: "સ", h: "હ", q: "ક", z: "ઝ", x: "ક્સ",
  },
  halant: "્",
  anusvara: "ં",
};

const CONS_KEYS = Object.keys(HI_PHONETIC.consonants).sort((a, b) => b.length - a.length);
const VOWEL_KEYS = Object.keys(HI_PHONETIC.vowels).sort((a, b) => b.length - a.length);

export function phoneticToIndic(input: string, lang: IndicLang): string {
  const map = lang === "hi" ? HI_PHONETIC : GU_PHONETIC;
  let out = "";
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    // Pass through whitespace, punctuation, and digits untouched
    if (/[\s\d.,!?;:'"()\-।]/.test(ch)) {
      out += ch;
      i += 1;
      continue;
    }

    if (ch === "M") {
      out += map.anusvara;
      i += 1;
      continue;
    }

    // Try matching consonant first (longest match)
    let matchedCons: string | null = null;
    for (const k of CONS_KEYS) {
      if (input.startsWith(k, i)) {
        matchedCons = k;
        break;
      }
    }

    if (matchedCons) {
      out += map.consonants[matchedCons];
      i += matchedCons.length;

      // Check following vowel for matra
      let matchedVowel: string | null = null;
      for (const vk of VOWEL_KEYS) {
        if (input.startsWith(vk, i)) {
          matchedVowel = vk;
          break;
        }
      }

      if (matchedVowel) {
        out += map.matras[matchedVowel];
        i += matchedVowel.length;
      } else if (i < input.length && /[a-zA-Z]/.test(input[i])) {
        // Explicit conjunct halant when followed directly by another consonant
        out += map.halant;
      }
      continue;
    }

    // Otherwise try standalone vowel
    let matchedVowel: string | null = null;
    for (const vk of VOWEL_KEYS) {
      if (input.startsWith(vk, i)) {
        matchedVowel = vk;
        break;
      }
    }

    if (matchedVowel) {
      out += map.vowels[matchedVowel];
      i += matchedVowel.length;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}
