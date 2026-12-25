"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "./supabase/client";
import { isSupabaseConfigured } from "./supabase/config";
import {
  CertificateRecord,
  CursorHeroId,
  ExerciseResult,
  TestRecord,
  UserProgress,
  UserSettings,
} from "./types";

const STORAGE_KEY = "typing-master-pro-state-v1";

export const HERO_CATALOG: {
  id: CursorHeroId;
  name: string;
  cost: number;
  desc: string;
  tier: "Free" | "Rare" | "Epic" | "Legend";
  accent: string;
}[] = [
  { id: "caret", name: "Amber Bar", cost: 0, desc: "Classic crisp typing caret", tier: "Free", accent: "#D4912A" },
  { id: "spark", name: "Golden Spark", cost: 0, desc: "Warm glowing star runner", tier: "Free", accent: "#E5A93F" },
  { id: "scout", name: "Pine Scout", cost: 0, desc: "Friendly forest bot", tier: "Free", accent: "#2D8A62" },
  { id: "nib", name: "Fountain Nib", cost: 100, desc: "Scholar quill knight", tier: "Rare", accent: "#8C5811" },
  { id: "fox", name: "Swift Fox", cost: 200, desc: "Agile dash sprinter", tier: "Rare", accent: "#D97724" },
  { id: "owl", name: "Sage Owl", cost: 350, desc: "Precision night guardian", tier: "Epic", accent: "#6B4E9B" },
  { id: "rocket", name: "Astro Jet", cost: 500, desc: "High-WPM turbo pilot", tier: "Epic", accent: "#2563EB" },
  { id: "crown", name: "Master Crown", cost: 800, desc: "Grand champion emblem", tier: "Legend", accent: "#B45309" },
];

const DEFAULT_PROGRESS: UserProgress = {
  coins: 50,
  streakDays: 1,
  lastActiveDate: null,
  totalCharsTyped: 0,
  unlockedHeroes: ["caret", "spark", "scout"],
  exerciseResults: {},
  testHistory: [],
  certificates: [],
  settings: {
    theme: "light",
    strictMode: true,
    soundEnabled: true,
    showKeyboard: true,
    showHands: true,
    heroId: "caret",
    displayName: "Learner",
  },
};

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function updateStreak(prev: UserProgress): { streakDays: number; lastActiveDate: string } {
  const today = todayKey();
  if (prev.lastActiveDate === today) {
    return { streakDays: Math.max(1, prev.streakDays), lastActiveDate: today };
  }
  if (prev.lastActiveDate) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yKey = yesterday.toISOString().slice(0, 10);
    if (prev.lastActiveDate === yKey) {
      return { streakDays: prev.streakDays + 1, lastActiveDate: today };
    }
  }
  return { streakDays: 1, lastActiveDate: today };
}

export type SyncStatus = "local" | "syncing" | "synced" | "error";

interface ProgressContextValue {
  progress: UserProgress;
  hydrated: boolean;
  user: User | null;
  supabaseReady: boolean;
  syncStatus: SyncStatus;
  updateSettings: (patch: Partial<UserSettings>) => void;
  toggleTheme: () => void;
  recordExercise: (
    result: Omit<ExerciseResult, "updatedAt">,
    charsTyped: number,
    coinsEarned: number
  ) => void;
  recordTest: (record: TestRecord, coinsEarned: number) => void;
  saveCertificate: (cert: CertificateRecord) => boolean;
  unlockHero: (heroId: CursorHeroId, cost: number) => boolean;
  addCoins: (amount: number, charsTyped?: number) => void;
  signOut: () => Promise<void>;
  forceSyncNow: () => Promise<void>;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("local");
  const supabaseReady = isSupabaseConfigured();
  const progressRef = useRef<UserProgress>(DEFAULT_PROGRESS);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  // 1. Hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UserProgress>;
        const mergedHeroes = Array.from(
          new Set<CursorHeroId>([
            "caret",
            "spark",
            "scout",
            ...(Array.isArray(parsed.unlockedHeroes) ? parsed.unlockedHeroes : []),
          ])
        );
        const merged: UserProgress = {
          ...DEFAULT_PROGRESS,
          ...parsed,
          unlockedHeroes: mergedHeroes,
          settings: {
            ...DEFAULT_PROGRESS.settings,
            ...(parsed.settings ?? {}),
          },
        };
        setProgress(merged);
        progressRef.current = merged;
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // 2. Persist to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota errors
    }
  }, [progress, hydrated]);

  // 3. Apply dark/light theme class
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (progress.settings.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [progress.settings.theme]);

  // Push profile summary to Supabase
  const syncProfileToCloud = useCallback(async (uid: string, next: UserProgress) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setSyncStatus("syncing");
    const { error } = await supabase.from("profiles").upsert({
      id: uid,
      display_name: next.settings.displayName || "Learner",
      coins: next.coins,
      streak_days: next.streakDays,
      last_active_date: next.lastActiveDate,
      total_chars_typed: next.totalCharsTyped,
      hero_id: next.settings.heroId,
      unlocked_heroes: next.unlockedHeroes,
      settings: {
        theme: next.settings.theme,
        strictMode: next.settings.strictMode,
        soundEnabled: next.settings.soundEnabled,
        showKeyboard: next.settings.showKeyboard,
        showHands: next.settings.showHands,
      },
      updated_at: new Date().toISOString(),
    });
    setSyncStatus(error ? "error" : "synced");
  }, []);

  // Pull & smart-merge cloud state with local state on sign-in
  const pullAndMergeFromCloud = useCallback(async (authUser: User) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setSyncStatus("syncing");
    try {
      const [profileRes, exRes, testRes, certRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", authUser.id).maybeSingle(),
        supabase.from("exercise_results").select("*").eq("user_id", authUser.id),
        supabase
          .from("test_results")
          .select("*")
          .eq("user_id", authUser.id)
          .order("created_at", { ascending: false })
          .limit(30),
        supabase
          .from("certificates")
          .select("*")
          .eq("user_id", authUser.id)
          .order("issued_at", { ascending: false })
          .limit(30),
      ]);

      const local = progressRef.current;
      const cloudProfile = profileRes.data;

      const mergedExercises: Record<string, ExerciseResult> = { ...local.exerciseResults };
      if (exRes.data) {
        for (const row of exRes.data) {
          const prev = mergedExercises[row.exercise_id];
          mergedExercises[row.exercise_id] = {
            exerciseId: row.exercise_id,
            courseSlug: row.course_slug,
            bestWpm: Math.max(prev?.bestWpm ?? 0, Number(row.best_wpm ?? 0)),
            bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, Number(row.best_accuracy ?? 0)),
            completed: Boolean(prev?.completed || row.completed),
            star: Boolean(prev?.star || row.star),
            target: Boolean(prev?.target || row.target),
            lightning: Boolean(prev?.lightning || row.lightning),
            updatedAt: row.updated_at ?? prev?.updatedAt ?? new Date().toISOString(),
          };
        }
      }

      const testMap = new Map<string, TestRecord>();
      local.testHistory.forEach((t) => testMap.set(t.id, t));
      if (testRes.data) {
        for (const row of testRes.data) {
          if (!testMap.has(row.id)) {
            testMap.set(row.id, {
              id: row.id,
              date: row.created_at,
              durationSec: row.duration_sec,
              language: row.language,
              layout: row.layout,
              wpm: row.wpm,
              cpm: row.cpm,
              accuracy: Number(row.accuracy),
              errors: row.errors,
              totalChars: row.total_chars,
              strictMode: Boolean(row.strict_mode),
              tier: row.tier,
              series: Array.isArray(row.series) ? row.series : [],
            });
          }
        }
      }
      const mergedTests = Array.from(testMap.values())
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 30);

      const certMap = new Map<string, CertificateRecord>();
      local.certificates.forEach((c) => certMap.set(c.id, c));
      if (certRes.data) {
        for (const row of certRes.data) {
          if (!certMap.has(row.id)) {
            certMap.set(row.id, {
              id: row.id,
              recipientName: row.recipient_name,
              tier: row.tier,
              wpm: row.wpm,
              cpm: row.cpm,
              accuracy: Number(row.accuracy),
              durationSec: row.duration_sec,
              errors: row.errors,
              languageLabel: row.language_label,
              layoutLabel: row.layout_label,
              issuedAt: row.issued_at,
            });
          }
        }
      }
      const mergedCerts = Array.from(certMap.values())
        .sort((a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime())
        .slice(0, 30);

      const cloudHeroes = Array.isArray(cloudProfile?.unlocked_heroes)
        ? (cloudProfile.unlocked_heroes as CursorHeroId[])
        : [];
      const unlockedHeroes = Array.from(
        new Set<CursorHeroId>([...local.unlockedHeroes, ...cloudHeroes])
      );

      const metaName =
        (authUser.user_metadata?.full_name as string | undefined) ??
        (authUser.user_metadata?.name as string | undefined) ??
        authUser.email?.split("@")[0];

      const merged: UserProgress = {
        coins: Math.max(local.coins, Number(cloudProfile?.coins ?? 0)),
        streakDays: Math.max(local.streakDays, Number(cloudProfile?.streak_days ?? 1)),
        lastActiveDate: local.lastActiveDate ?? cloudProfile?.last_active_date ?? null,
        totalCharsTyped: Math.max(
          local.totalCharsTyped,
          Number(cloudProfile?.total_chars_typed ?? 0)
        ),
        unlockedHeroes,
        exerciseResults: mergedExercises,
        testHistory: mergedTests,
        certificates: mergedCerts,
        settings: {
          ...local.settings,
          ...(cloudProfile?.settings ?? {}),
          heroId: (cloudProfile?.hero_id as CursorHeroId | undefined) ?? local.settings.heroId,
          displayName:
            cloudProfile?.display_name && cloudProfile.display_name !== "Learner"
              ? cloudProfile.display_name
              : local.settings.displayName !== "Learner"
                ? local.settings.displayName
                : metaName ?? "Learner",
        },
      };

      setProgress(merged);
      await syncProfileToCloud(authUser.id, merged);
    } catch {
      setSyncStatus("error");
    }
  }, [syncProfileToCloud]);

  // 4. Listen to Supabase Auth session
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setSyncStatus("local");
      return;
    }

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(data.user);
        pullAndMergeFromCloud(data.user);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        pullAndMergeFromCloud(nextUser);
      } else {
        setSyncStatus("local");
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [pullAndMergeFromCloud]);

  const forceSyncNow = useCallback(async () => {
    if (!user) return;
    await pullAndMergeFromCloud(user);
  }, [user, pullAndMergeFromCloud]);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setSyncStatus("local");
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      setProgress((prev) => {
        const next = { ...prev, settings: { ...prev.settings, ...patch } };
        if (user) void syncProfileToCloud(user.id, next);
        return next;
      });
    },
    [user, syncProfileToCloud]
  );

  const toggleTheme = useCallback(() => {
    setProgress((prev) => {
      const next = {
        ...prev,
        settings: {
          ...prev.settings,
          theme: (prev.settings.theme === "dark" ? "light" : "dark") as "light" | "dark",
        },
      };
      if (user) void syncProfileToCloud(user.id, next);
      return next;
    });
  }, [user, syncProfileToCloud]);

  const recordExercise = useCallback(
    (
      result: Omit<ExerciseResult, "updatedAt">,
      charsTyped: number,
      coinsEarned: number
    ) => {
      setProgress((prev) => {
        const existing = prev.exerciseResults[result.exerciseId];
        const merged: ExerciseResult = {
          exerciseId: result.exerciseId,
          courseSlug: result.courseSlug,
          bestWpm: Math.max(existing?.bestWpm ?? 0, result.bestWpm),
          bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, result.bestAccuracy),
          completed: true,
          star: Boolean(existing?.star || result.star),
          target: Boolean(existing?.target || result.target),
          lightning: Boolean(existing?.lightning || result.lightning),
          updatedAt: new Date().toISOString(),
        };
        const streak = updateStreak(prev);
        const next: UserProgress = {
          ...prev,
          coins: prev.coins + coinsEarned,
          totalCharsTyped: prev.totalCharsTyped + charsTyped,
          ...streak,
          exerciseResults: {
            ...prev.exerciseResults,
            [result.exerciseId]: merged,
          },
        };

        if (user) {
          const supabase = getSupabaseBrowserClient();
          if (supabase) {
            void supabase.from("exercise_results").upsert({
              user_id: user.id,
              exercise_id: merged.exerciseId,
              course_slug: merged.courseSlug,
              best_wpm: merged.bestWpm,
              best_accuracy: merged.bestAccuracy,
              completed: merged.completed,
              star: merged.star,
              target: merged.target,
              lightning: merged.lightning,
              updated_at: merged.updatedAt,
            });
          }
          void syncProfileToCloud(user.id, next);
        }

        return next;
      });
    },
    [user, syncProfileToCloud]
  );

  const recordTest = useCallback(
    (record: TestRecord, coinsEarned: number) => {
      setProgress((prev) => {
        const streak = updateStreak(prev);
        const next: UserProgress = {
          ...prev,
          coins: prev.coins + coinsEarned,
          totalCharsTyped: prev.totalCharsTyped + record.totalChars,
          ...streak,
          testHistory: [record, ...prev.testHistory].slice(0, 30),
        };

        if (user) {
          const supabase = getSupabaseBrowserClient();
          if (supabase) {
            void supabase.from("test_results").insert({
              id: record.id,
              user_id: user.id,
              display_name: prev.settings.displayName || "Learner",
              duration_sec: record.durationSec,
              language: record.language,
              layout: record.layout,
              wpm: record.wpm,
              cpm: record.cpm,
              accuracy: record.accuracy,
              errors: record.errors,
              total_chars: record.totalChars,
              strict_mode: record.strictMode,
              tier: record.tier,
              series: record.series,
              created_at: record.date,
            });
          }
          void syncProfileToCloud(user.id, next);
        }

        return next;
      });
    },
    [user, syncProfileToCloud]
  );

  const saveCertificate = useCallback(
    (cert: CertificateRecord): boolean => {
      // Certificates are issued exclusively to signed-in users
      if (!user) return false;

      setProgress((prev) => {
        const exists = prev.certificates.some((c) => c.id === cert.id);
        if (exists) return prev;
        const next: UserProgress = {
          ...prev,
          certificates: [cert, ...prev.certificates].slice(0, 30),
          settings: {
            ...prev.settings,
            displayName: cert.recipientName || prev.settings.displayName,
          },
        };

        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          void supabase.from("certificates").insert({
            id: cert.id,
            user_id: user.id,
            recipient_name: cert.recipientName,
            tier: cert.tier,
            wpm: cert.wpm,
            cpm: cert.cpm,
            accuracy: cert.accuracy,
            duration_sec: cert.durationSec,
            errors: cert.errors,
            language_label: cert.languageLabel,
            layout_label: cert.layoutLabel,
            issued_at: cert.issuedAt,
          });
        }
        void syncProfileToCloud(user.id, next);

        return next;
      });
      return true;
    },
    [user, syncProfileToCloud]
  );

  const unlockHero = useCallback(
    (heroId: CursorHeroId, cost: number): boolean => {
      let unlocked = false;
      setProgress((prev) => {
        let next = prev;
        if (prev.unlockedHeroes.includes(heroId)) {
          unlocked = true;
          next = { ...prev, settings: { ...prev.settings, heroId } };
        } else if (prev.coins >= cost) {
          unlocked = true;
          next = {
            ...prev,
            coins: prev.coins - cost,
            unlockedHeroes: [...prev.unlockedHeroes, heroId],
            settings: { ...prev.settings, heroId },
          };
        }
        if (unlocked && user) void syncProfileToCloud(user.id, next);
        return next;
      });
      return unlocked;
    },
    [user, syncProfileToCloud]
  );

  const addCoins = useCallback(
    (amount: number, charsTyped = 0) => {
      setProgress((prev) => {
        const streak = updateStreak(prev);
        const next: UserProgress = {
          ...prev,
          coins: prev.coins + Math.max(0, amount),
          totalCharsTyped: prev.totalCharsTyped + Math.max(0, charsTyped),
          ...streak,
        };
        if (user) void syncProfileToCloud(user.id, next);
        return next;
      });
    },
    [user, syncProfileToCloud]
  );

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        hydrated,
        user,
        supabaseReady,
        syncStatus,
        updateSettings,
        toggleTheme,
        recordExercise,
        recordTest,
        saveCertificate,
        unlockHero,
        addCoins,
        signOut,
        forceSyncNow,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used inside ProgressProvider");
  }
  return ctx;
}
