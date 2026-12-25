export type KeyboardLayoutId = "qwerty" | "azerty" | "dvorak" | "qwertz";

export type LanguageCode =
  | "en"
  | "es"
  | "fr"
  | "de"
  | "pt"
  | "it"
  | "nl"
  | "pl"
  | "tr"
  | "uk";

export type CursorHeroId =
  | "caret"
  | "spark"
  | "scout"
  | "nib"
  | "fox"
  | "owl"
  | "rocket"
  | "crown";

export type CertificateTier = "bronze" | "silver" | "gold" | "platinum";

export type FingerId =
  | "l-pinky"
  | "l-ring"
  | "l-middle"
  | "l-index"
  | "thumb"
  | "r-index"
  | "r-middle"
  | "r-ring"
  | "r-pinky";

export interface TypingExercise {
  id: string;
  title: string;
  text: string;
  targetWpm: number;
  targetAccuracy: number;
  tip?: string;
}

export interface TypingLesson {
  id: string;
  number: number;
  title: string;
  focusKeys: string[];
  description: string;
  exercises: TypingExercise[];
}

export interface TypingCourse {
  slug: string;
  title: string;
  shortTitle: string;
  language: LanguageCode;
  languageLabel: string;
  layout: KeyboardLayoutId;
  level: "Beginner" | "Intermediate" | "Advanced" | "Specialized";
  description: string;
  badgeColor: string;
  lessons: TypingLesson[];
}

export interface ExerciseResult {
  exerciseId: string;
  courseSlug: string;
  bestWpm: number;
  bestAccuracy: number;
  completed: boolean;
  star: boolean; // Completed
  target: boolean; // Zero errors (100% accuracy)
  lightning: boolean; // Hit target WPM
  updatedAt: string;
}

export interface TestRecord {
  id: string;
  date: string;
  durationSec: 60 | 120 | 300;
  language: LanguageCode;
  layout: KeyboardLayoutId;
  wpm: number;
  cpm: number;
  accuracy: number;
  errors: number;
  totalChars: number;
  strictMode: boolean;
  tier: CertificateTier;
  series: { sec: number; wpm: number }[];
}

export interface CertificateRecord {
  id: string; // e.g., TMP-849201-EN
  recipientName: string;
  tier: CertificateTier;
  wpm: number;
  cpm: number;
  accuracy: number;
  durationSec: number;
  errors: number;
  languageLabel: string;
  layoutLabel: string;
  issuedAt: string;
}

export interface UserSettings {
  theme: "light" | "dark";
  strictMode: boolean;
  soundEnabled: boolean;
  showKeyboard: boolean;
  showHands: boolean;
  heroId: CursorHeroId;
  displayName: string;
}

export interface UserProgress {
  coins: number;
  streakDays: number;
  lastActiveDate: string | null;
  totalCharsTyped: number;
  unlockedHeroes: CursorHeroId[];
  exerciseResults: Record<string, ExerciseResult>;
  testHistory: TestRecord[];
  certificates: CertificateRecord[];
  settings: UserSettings;
}
