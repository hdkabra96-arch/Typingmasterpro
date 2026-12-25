"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  Coins,
  Heart,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { LANGUAGE_OPTIONS } from "@/lib/passages-data";
import { pickRandomWord } from "@/lib/game-words";
import { useProgress } from "@/lib/progress-context";
import { playBlastSound, playErrorSound, playKeyClick, playSuccessChime } from "@/lib/sound";
import { LanguageCode } from "@/lib/types";
import { HeroIcon } from "./CursorHero";
import { CharacterPicker } from "./CharacterPicker";

type Difficulty = "relaxed" | "normal" | "pro";

interface EnemyWord {
  id: number;
  word: string;
  progress: number; // typed letters
  x: number; // 0 (left defender) .. 100 (right spawn)
  lane: number; // 0..4 vertical lane
  speed: number; // % per second
  bonus: boolean;
  hadMistake: boolean;
}

const DIFF_CONFIG: Record<Difficulty, { label: string; baseSpeed: number; spawnMs: number }> = {
  relaxed: { label: "Relaxed", baseSpeed: 4.6, spawnMs: 2550 },
  normal: { label: "Normal", baseSpeed: 6.4, spawnMs: 2050 },
  pro: { label: "Pro", baseSpeed: 8.6, spawnMs: 1600 },
};

const BEST_SCORE_KEY = "typing-master-pro-shooter-best";

export function WordShooterClient() {
  const { progress, updateSettings, addCoins } = useProgress();

  const [language, setLanguage] = useState<LanguageCode>("en");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [phase, setPhase] = useState<"lobby" | "playing" | "gameover">("lobby");

  const [enemies, setEnemies] = useState<EnemyWord[]>([]);
  const [lockedId, setLockedId] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [wave, setWave] = useState(1);
  const [blastCharge, setBlastCharge] = useState(0); // 0..100
  const [blastFlash, setBlastFlash] = useState(false);
  const [wordsCleared, setWordsCleared] = useState(0);
  const [coinsAwarded, setCoinsAwarded] = useState(0);
  const [hitFlash, setHitFlash] = useState(false);

  const enemiesRef = useRef<EnemyWord[]>([]);
  const lockedIdRef = useRef<number | null>(null);
  const nextIdRef = useRef(1);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const waveRef = useRef(1);
  const blastRef = useRef(0);
  const wordsClearedRef = useRef(0);
  const charsTypedRef = useRef(0);
  const spawnTimerRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(BEST_SCORE_KEY) ?? "0");
      if (Number.isFinite(saved)) setBestScore(saved);
    } catch {
      // ignore
    }
  }, []);

  const endGame = useCallback(() => {
    setPhase("gameover");
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const finalScore = scoreRef.current;
    const earned = Math.max(5, Math.round(finalScore / 8));
    setCoinsAwarded(earned);
    addCoins(earned, charsTypedRef.current);
    playErrorSound(progress.settings.soundEnabled);

    setBestScore((prev) => {
      const next = Math.max(prev, finalScore);
      try {
        localStorage.setItem(BEST_SCORE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, [addCoins, progress.settings.soundEnabled]);

  const spawnEnemy = useCallback(() => {
    const usedStarts = new Set(
      enemiesRef.current.map((e) => e.word[0]?.toLowerCase() ?? "")
    );
    const isBonus = Math.random() < 0.16;
    const cfg = DIFF_CONFIG[difficulty];
    const word = pickRandomWord(language, usedStarts, isBonus ? 6 : 3, isBonus ? 10 : 8);
    const occupiedLanes = enemiesRef.current
      .filter((e) => e.x > 68)
      .map((e) => e.lane);
    const freeLanes = [0, 1, 2, 3, 4].filter((l) => !occupiedLanes.includes(l));
    const lane =
      freeLanes.length > 0
        ? freeLanes[Math.floor(Math.random() * freeLanes.length)]
        : Math.floor(Math.random() * 5);

    const waveMult = 1 + (waveRef.current - 1) * 0.14;
    const speed = cfg.baseSpeed * waveMult * (isBonus ? 1.18 : 0.9 + Math.random() * 0.25);

    const enemy: EnemyWord = {
      id: nextIdRef.current++,
      word,
      progress: 0,
      x: 92,
      lane,
      speed,
      bonus: isBonus,
      hadMistake: false,
    };
    enemiesRef.current = [...enemiesRef.current, enemy];
    setEnemies(enemiesRef.current);
  }, [difficulty, language]);

  const triggerBlast = useCallback(() => {
    if (blastRef.current < 100 || phase !== "playing") return;
    blastRef.current = 0;
    setBlastCharge(0);
    setBlastFlash(true);
    setTimeout(() => setBlastFlash(false), 380);
    playBlastSound(progress.settings.soundEnabled);

    const cleared = enemiesRef.current.length;
    if (cleared > 0) {
      scoreRef.current += cleared * 15;
      wordsClearedRef.current += cleared;
      setScore(scoreRef.current);
      setWordsCleared(wordsClearedRef.current);
      enemiesRef.current = [];
      lockedIdRef.current = null;
      setEnemies([]);
      setLockedId(null);
    }
  }, [phase, progress.settings.soundEnabled]);

  const startGame = useCallback(() => {
    enemiesRef.current = [];
    lockedIdRef.current = null;
    scoreRef.current = 0;
    livesRef.current = 3;
    waveRef.current = 1;
    blastRef.current = 0;
    wordsClearedRef.current = 0;
    charsTypedRef.current = 0;
    spawnTimerRef.current = 0;

    setEnemies([]);
    setLockedId(null);
    setScore(0);
    setLives(3);
    setWave(1);
    setBlastCharge(0);
    setWordsCleared(0);
    setCoinsAwarded(0);
    setPhase("playing");
    lastFrameRef.current = performance.now();

    // Spawn 2 initial words cleanly
    setTimeout(() => spawnEnemy(), 80);
    setTimeout(() => spawnEnemy(), 680);
  }, [spawnEnemy]);

  // Animation loop
  useEffect(() => {
    if (phase !== "playing") return;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      const cfg = DIFF_CONFIG[difficulty];
      const spawnInterval = Math.max(850, cfg.spawnMs - (waveRef.current - 1) * 140);
      spawnTimerRef.current += dt * 1000;
      if (spawnTimerRef.current >= spawnInterval && enemiesRef.current.length < 7) {
        spawnTimerRef.current = 0;
        spawnEnemy();
      }

      let hit = false;
      const survivors: EnemyWord[] = [];
      for (const e of enemiesRef.current) {
        const nx = e.x - e.speed * dt;
        if (nx <= 7) {
          hit = true;
          livesRef.current -= 1;
          if (lockedIdRef.current === e.id) {
            lockedIdRef.current = null;
            setLockedId(null);
          }
        } else {
          survivors.push({ ...e, x: nx });
        }
      }

      enemiesRef.current = survivors;
      setEnemies(survivors);

      if (hit) {
        setLives(Math.max(0, livesRef.current));
        setHitFlash(true);
        setTimeout(() => setHitFlash(false), 260);
        playErrorSound(progress.settings.soundEnabled);
        if (livesRef.current <= 0) {
          endGame();
          return;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, difficulty, spawnEnemy, endGame, progress.settings.soundEnabled]);

  // Keyboard input handler
  useEffect(() => {
    if (phase !== "playing") return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        triggerBlast();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        lockedIdRef.current = null;
        setLockedId(null);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      e.preventDefault();

      const ch = e.key.toLowerCase();
      let target =
        lockedIdRef.current !== null
          ? enemiesRef.current.find((en) => en.id === lockedIdRef.current)
          : undefined;

      if (!target) {
        // Lock onto the closest word starting with this letter
        const matches = enemiesRef.current
          .filter((en) => en.word[en.progress]?.toLowerCase() === ch)
          .sort((a, b) => a.x - b.x);
        target = matches[0];
        if (!target) {
          playErrorSound(progress.settings.soundEnabled);
          return;
        }
        lockedIdRef.current = target.id;
        setLockedId(target.id);
      }

      const expected = target.word[target.progress]?.toLowerCase();
      if (ch === expected) {
        playKeyClick(progress.settings.soundEnabled);
        charsTypedRef.current += 1;
        const ptsPerChar = target.bonus ? 4 : 1;
        scoreRef.current += ptsPerChar;
        blastRef.current = Math.min(100, blastRef.current + (target.bonus ? 8 : 4));
        setBlastCharge(blastRef.current);

        const nextProgress = target.progress + 1;
        if (nextProgress >= target.word.length) {
          const perfectBonus = target.hadMistake ? 0 : target.bonus ? 40 : 10;
          scoreRef.current += perfectBonus;
          wordsClearedRef.current += 1;
          waveRef.current = 1 + Math.floor(wordsClearedRef.current / 8);

          setScore(scoreRef.current);
          setWordsCleared(wordsClearedRef.current);
          setWave(waveRef.current);

          enemiesRef.current = enemiesRef.current.filter((en) => en.id !== target!.id);
          lockedIdRef.current = null;
          setEnemies(enemiesRef.current);
          setLockedId(null);
          if (target.bonus) playSuccessChime(progress.settings.soundEnabled);
        } else {
          setScore(scoreRef.current);
          enemiesRef.current = enemiesRef.current.map((en) =>
            en.id === target!.id ? { ...en, progress: nextProgress } : en
          );
          setEnemies(enemiesRef.current);
        }
      } else {
        playErrorSound(progress.settings.soundEnabled);
        enemiesRef.current = enemiesRef.current.map((en) =>
          en.id === target!.id ? { ...en, hadMistake: true } : en
        );
        setEnemies(enemiesRef.current);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, triggerBlast, progress.settings.soundEnabled]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/games"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--amber-600)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Typing Games
        </Link>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-bold">
            <Trophy className="h-3.5 w-3.5 text-[var(--amber-500)]" />
            Best: {bestScore}
          </span>
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !progress.settings.soundEnabled })}
            aria-label="Toggle sound"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] cursor-pointer"
          >
            {progress.settings.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[var(--amber-600)] dark:text-[var(--amber-400)]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            )}
          </button>
        </div>
      </div>

      {/* Arena Container */}
      <div
        className={`relative mt-5 overflow-hidden rounded-[2rem] border-2 shadow-[var(--shadow-card)] transition-colors ${
          hitFlash
            ? "border-[var(--error)]"
            : blastFlash
              ? "border-[#E5A93F]"
              : "border-[#342C22]"
        }`}
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 15% 50%, rgba(212,145,42,0.18), transparent 65%), linear-gradient(135deg, #17130F 0%, #231C14 55%, #16120D 100%)",
        }}
      >
        {/* Top HUD (when playing or gameover) */}
        {phase !== "lobby" && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-3.5 text-white">
            <div className="flex items-center gap-5">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                  Score
                </div>
                <div className="text-xl font-extrabold tabular-nums text-[#F5C66D]">{score}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                  Wave
                </div>
                <div className="text-xl font-extrabold tabular-nums">{wave}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                  Lives
                </div>
                <div className="mt-0.5 flex items-center gap-1">
                  {[0, 1, 2].map((i) => (
                    <Heart
                      key={i}
                      className={`h-4 w-4 ${
                        i < lives ? "fill-[#F87171] text-[#F87171]" : "text-white/20"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Blast wave meter */}
            <button
              type="button"
              onClick={triggerBlast}
              disabled={blastCharge < 100}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-extrabold transition-all ${
                blastCharge >= 100
                  ? "animate-pulse border-[#E5A93F] bg-[#D4912A] text-white shadow-lg cursor-pointer"
                  : "border-white/15 bg-white/5 text-white/70 cursor-default"
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              {blastCharge >= 100 ? "BLAST READY (Enter)" : `Blast ${blastCharge}%`}
            </button>
          </div>
        )}

        {/* Stage */}
        <div className={`relative w-full overflow-hidden ${phase === "lobby" ? "min-h-[540px] py-8" : "h-[430px] sm:h-[470px]"}`}>
          {blastFlash && (
            <div className="pointer-events-none absolute inset-0 bg-[#E5A93F]/30 transition-opacity" />
          )}

          {phase === "lobby" && (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E5A93F]/40 bg-[#E5A93F]/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5C66D]">
                <Sparkles className="h-3.5 w-3.5" />
                Arcade Shooter
              </span>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
                Word <span className="text-[#E5A93F]">Shooter</span>
              </h1>
              <p className="mt-3 max-w-md text-sm text-white/75">
                Type incoming words before they cross your amber barrier. Golden words award{" "}
                <strong>4× points</strong> and fill your Blast Wave faster!
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <div className="relative">
                  <select
                    id="shooter-language"
                    name="shooter-language"
                    aria-label="Game language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                    className="appearance-none rounded-full border border-white/20 bg-white/10 py-2 pl-4 pr-9 text-xs font-bold text-white outline-none cursor-pointer"
                  >
                    {LANGUAGE_OPTIONS.map((l) => (
                      <option key={l.code} value={l.code} className="text-[#1A1714]">
                        {l.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/70" />
                </div>

                <div className="flex items-center gap-1 rounded-full border border-white/15 bg-white/10 p-1">
                  {(["relaxed", "normal", "pro"] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`rounded-full px-3.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                        difficulty === d ? "bg-[#D4912A] text-white" : "text-white/70 hover:text-white"
                      }`}
                    >
                      {DIFF_CONFIG[d].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 w-full max-w-2xl">
                <CharacterPicker dark />
              </div>

              <button
                type="button"
                onClick={startGame}
                className="btn-pill-primary mt-7 px-9 py-3.5 text-base"
              >
                <Play className="h-4 w-4 fill-current" />
                Start Mission
              </button>
            </div>
          )}

          {phase === "playing" && (
            <>
              {/* Subtle horizontal lane guides */}
              {[0, 1, 2, 3, 4].map((lane) => (
                <div
                  key={lane}
                  style={{ top: `${12 + lane * 16}%` }}
                  className="pointer-events-none absolute inset-x-0 h-px bg-white/[0.04]"
                />
              ))}

              {/* Amber defense barrier on the left */}
              <div className="pointer-events-none absolute inset-y-4 left-[7%] w-[2px] bg-gradient-to-b from-transparent via-[#E5A93F]/80 to-transparent" />
              <div className="absolute left-2.5 top-1/2 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-2xl border border-[#E5A93F]/70 bg-[#D4912A]/25 shadow-lg backdrop-blur-sm">
                <HeroIcon id={progress.settings.heroId} className="h-9 w-9" />
              </div>

              {/* Word targets */}
              {enemies.map((e) => {
                const isLocked = e.id === lockedId;
                const typed = e.word.slice(0, e.progress);
                const rest = e.word.slice(e.progress);
                return (
                  <div
                    key={e.id}
                    style={{
                      left: `${e.x}%`,
                      top: `${9 + e.lane * 16}%`,
                    }}
                    className={`absolute -translate-x-1/2 rounded-xl border px-3.5 py-2 font-typing text-sm font-bold shadow-lg transition-shadow sm:text-base ${
                      isLocked
                        ? "z-20 border-[#E5A93F] bg-[#3A2811] ring-2 ring-[#E5A93F]/60"
                        : e.bonus
                          ? "border-[#F5C66D] bg-[#443114] text-[#FDE6A8]"
                          : "border-white/20 bg-white/10 text-white backdrop-blur-sm"
                    }`}
                  >
                    <span className="text-[#4ADE80]">{typed}</span>
                    <span>{rest}</span>
                    {e.bonus && (
                      <span className="ml-2 rounded bg-[#D4912A] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                        4×
                      </span>
                    )}
                  </div>
                );
              })}

              <div className="pointer-events-none absolute bottom-3 inset-x-0 text-center text-[11px] font-semibold text-white/45">
                Start typing any word to lock on · Esc cancels lock · Enter triggers Blast Wave
              </div>
            </>
          )}

          {phase === "gameover" && (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
              <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#F5C66D]">
                Run Complete
              </span>
              <h2 className="mt-2 text-4xl font-extrabold sm:text-5xl">
                Score: <span className="text-[#E5A93F]">{score}</span>
              </h2>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm font-bold">
                <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2">
                  Words Cleared: {wordsCleared}
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2">
                  Wave Reached: {wave}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5A93F]/50 bg-[#D4912A]/20 px-4 py-2 text-[#F5C66D]">
                  <Coins className="h-4 w-4" /> +{coinsAwarded} coins
                </span>
              </div>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={startGame}
                  className="btn-pill-primary px-8 py-3 text-sm"
                >
                  <RotateCcw className="h-4 w-4" />
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={() => setPhase("lobby")}
                  className="rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 cursor-pointer"
                >
                  Change Settings
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
