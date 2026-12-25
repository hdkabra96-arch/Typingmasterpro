"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { RealtimeChannel } from "@supabase/supabase-js";
import {
  ArrowLeft,
  Bot,
  Check,
  ChevronDown,
  Coins,
  Copy,
  Flag,
  Play,
  RotateCcw,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { LANGUAGE_OPTIONS } from "@/lib/passages-data";
import { RACE_SNIPPETS } from "@/lib/game-words";
import { useProgress } from "@/lib/progress-context";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { playErrorSound, playKeyClick, playSuccessChime } from "@/lib/sound";
import { LanguageCode } from "@/lib/types";
import { HeroIcon } from "./CursorHero";
import { CharacterPicker } from "./CharacterPicker";
import { SupabaseNotice } from "./SupabaseNotice";

interface Racer {
  id: string;
  name: string;
  wpm: number;
  pct: number;
  color: string;
  isPlayer: boolean;
}

interface OnlinePeer {
  id: string;
  name: string;
  wpm: number;
  pct: number;
  color: string;
  finished?: boolean;
}

const PEER_COLORS = ["#4A82BE", "#3E9B7B", "#8C70BA", "#D46B4C", "#B45309"];

const DIFF_BOTS = {
  easy: [
    { id: "b1", name: "Nova Bot", wpm: 28, color: "#4A82BE" },
    { id: "b2", name: "Sage Bot", wpm: 36, color: "#3E9B7B" },
  ],
  medium: [
    { id: "b1", name: "Swift Bot", wpm: 46, color: "#4A82BE" },
    { id: "b2", name: "Pulse Bot", wpm: 58, color: "#8C70BA" },
  ],
  hard: [
    { id: "b1", name: "Turbo Bot", wpm: 68, color: "#D46B4C" },
    { id: "b2", name: "Apex Bot", wpm: 84, color: "#8C70BA" },
  ],
};

function makeRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function SpeedRaceClient() {
  const { progress, updateSettings, addCoins } = useProgress();
  const supabaseReady = isSupabaseConfigured();

  const [mode, setMode] = useState<"bot" | "online">("bot");
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [tier, setTier] = useState<"easy" | "medium" | "hard">("medium");
  const [phase, setPhase] = useState<"lobby" | "room" | "countdown" | "racing" | "finished">("lobby");
  const [countdown, setCountdown] = useState(3);
  const [snippetIdx, setSnippetIdx] = useState(0);

  useEffect(() => {
    const pool = RACE_SNIPPETS[language] ?? RACE_SNIPPETS.en;
    if (pool.length > 1) {
      setSnippetIdx(Math.floor(Math.random() * pool.length));
    }
  }, [language]);

  // Online room state (Supabase Realtime Presence + Broadcast)
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [peers, setPeers] = useState<Record<string, OnlinePeer>>({});
  const channelRef = useRef<RealtimeChannel | null>(null);
  const selfIdRef = useRef<string>(`p-${Math.random().toString(36).slice(2, 9)}`);

  // Typing state
  const [cursor, setCursor] = useState(0);
  const [errors, setErrors] = useState(0);
  const [blockedError, setBlockedError] = useState(false);
  const [startTs, setStartTs] = useState<number>(0);
  const [botPct, setBotPct] = useState<Record<string, number>>({});
  const [placement, setPlacement] = useState<number>(1);
  const [finalWpm, setFinalWpm] = useState<number>(0);
  const [coinsAwarded, setCoinsAwarded] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);

  const snippet = useMemo(() => {
    const pool = RACE_SNIPPETS[language] ?? RACE_SNIPPETS.en;
    return pool[snippetIdx % pool.length];
  }, [language, snippetIdx]);

  const bots = DIFF_BOTS[tier];
  const playerName =
    progress.settings.displayName && progress.settings.displayName !== "Learner"
      ? progress.settings.displayName
      : "Player";

  const leaveRoom = useCallback(() => {
    if (channelRef.current) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) void supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    setPeers({});
    setRoomCode("");
    setIsHost(false);
    setPhase("lobby");
  }, []);

  useEffect(() => {
    return () => {
      if (channelRef.current) {
        const supabase = getSupabaseBrowserClient();
        if (supabase) void supabase.removeChannel(channelRef.current);
      }
    };
  }, []);

  const joinRoomChannel = useCallback(
    (code: string, hostFlag: boolean) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      if (channelRef.current) void supabase.removeChannel(channelRef.current);

      const channel = supabase.channel(`race-room-${code}`, {
        config: {
          presence: { key: selfIdRef.current },
          broadcast: { self: false },
        },
      });

      channel
        .on("presence", { event: "sync" }, () => {
          const state = channel.presenceState<{
            name: string;
            wpm: number;
            pct: number;
            color: string;
            finished?: boolean;
          }>();
          const next: Record<string, OnlinePeer> = {};
          let colorIdx = 0;
          Object.entries(state).forEach(([key, arr]) => {
            if (key === selfIdRef.current) return;
            const latest = arr[0];
            if (latest) {
              next[key] = {
                id: key,
                name: latest.name ?? "Racer",
                wpm: Number(latest.wpm ?? 0),
                pct: Number(latest.pct ?? 0),
                color: latest.color ?? PEER_COLORS[colorIdx++ % PEER_COLORS.length],
                finished: Boolean(latest.finished),
              };
            }
          });
          setPeers(next);
        })
        .on("broadcast", { event: "start" }, ({ payload }) => {
          if (payload?.language) setLanguage(payload.language as LanguageCode);
          if (typeof payload?.snippetIdx === "number") setSnippetIdx(payload.snippetIdx);
          setCursor(0);
          setErrors(0);
          setBlockedError(false);
          setCountdown(3);
          setPhase("countdown");
        })
        .on("broadcast", { event: "progress" }, ({ payload }) => {
          if (!payload?.id || payload.id === selfIdRef.current) return;
          setPeers((prev) => ({
            ...prev,
            [payload.id]: {
              id: payload.id,
              name: payload.name ?? prev[payload.id]?.name ?? "Racer",
              wpm: Number(payload.wpm ?? 0),
              pct: Number(payload.pct ?? 0),
              color: payload.color ?? prev[payload.id]?.color ?? PEER_COLORS[0],
              finished: Boolean(payload.finished),
            },
          }));
        })
        .subscribe(async (status) => {
          if (status === "SUBSCRIBED") {
            await channel.track({
              name: playerName,
              wpm: 0,
              pct: 0,
              color: PEER_COLORS[Math.floor(Math.random() * PEER_COLORS.length)],
              finished: false,
            });
          }
        });

      channelRef.current = channel;
      setRoomCode(code);
      setIsHost(hostFlag);
      setPhase("room");
    },
    [playerName]
  );

  const handleCreateRoom = () => {
    const code = makeRoomCode();
    joinRoomChannel(code, true);
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = roomCodeInput.trim().toUpperCase();
    if (cleaned.length < 4) return;
    joinRoomChannel(cleaned, false);
  };

  const startOnlineRace = () => {
    const nextIdx = snippetIdx + 1;
    setSnippetIdx(nextIdx);
    setCursor(0);
    setErrors(0);
    setBlockedError(false);
    setCountdown(3);
    setPhase("countdown");

    if (channelRef.current) {
      void channelRef.current.send({
        type: "broadcast",
        event: "start",
        payload: { language, snippetIdx: nextIdx },
      });
    }
  };

  const startBotRace = useCallback(() => {
    setSnippetIdx((i) => i + 1);
    setCursor(0);
    setErrors(0);
    setBlockedError(false);
    setBotPct({});
    setCountdown(3);
    setPhase("countdown");
  }, []);

  // Countdown 3..2..1 -> Racing
  useEffect(() => {
    if (phase !== "countdown") return;
    if (countdown <= 0) {
      setStartTs(Date.now());
      setPhase("racing");
      setTimeout(() => inputRef.current?.focus(), 30);
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 800);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  // Bot movement in solo mode
  useEffect(() => {
    if (phase !== "racing" || mode !== "bot") return;
    const interval = setInterval(() => {
      const elapsedMin = Math.max(0.01, (Date.now() - startTs) / 60000);
      const next: Record<string, number> = {};
      bots.forEach((b) => {
        const charsDone = b.wpm * 5 * elapsedMin;
        next[b.id] = Math.min(100, (charsDone / snippet.length) * 100);
      });
      setBotPct(next);
    }, 120);
    return () => clearInterval(interval);
  }, [phase, mode, startTs, bots, snippet.length]);

  const playerPct = Math.min(100, (cursor / snippet.length) * 100);
  const liveWpm =
    phase === "racing" && startTs > 0
      ? Math.round(cursor / 5 / Math.max(0.02, (Date.now() - startTs) / 60000))
      : 0;

  const racers: Racer[] = [
    {
      id: "player",
      name: mode === "online" ? `${playerName} (You)` : "You",
      wpm: phase === "finished" ? finalWpm : liveWpm,
      pct: playerPct,
      color: "#D4912A",
      isPlayer: true,
    },
    ...(mode === "online"
      ? Object.values(peers).map((p) => ({
          id: p.id,
          name: p.name,
          wpm: p.wpm,
          pct: p.pct,
          color: p.color,
          isPlayer: false,
        }))
      : bots.map((b) => ({
          id: b.id,
          name: b.name,
          wpm: b.wpm,
          pct: botPct[b.id] ?? 0,
          color: b.color,
          isPlayer: false,
        }))),
  ];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== "racing") return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    e.preventDefault();

    const expected = snippet[cursor];
    if (e.key === expected) {
      playKeyClick(progress.settings.soundEnabled);
      setBlockedError(false);
      const next = cursor + 1;
      setCursor(next);

      const mins = Math.max(0.03, (Date.now() - startTs) / 60000);
      const wpmNow = Math.round(next / 5 / mins);
      const pctNow = Math.min(100, (next / snippet.length) * 100);
      const done = next >= snippet.length;

      if (mode === "online" && channelRef.current && (next % 2 === 0 || done)) {
        void channelRef.current.send({
          type: "broadcast",
          event: "progress",
          payload: {
            id: selfIdRef.current,
            name: playerName,
            wpm: wpmNow,
            pct: pctNow,
            finished: done,
          },
        });
      }

      if (done) {
        const finishedOthers =
          mode === "online"
            ? Object.values(peers).filter((p) => p.finished || p.pct >= 100).length
            : bots.filter((b) => (botPct[b.id] ?? 0) >= 100).length;
        const place = finishedOthers + 1;
        const reward = place === 1 ? 50 : place === 2 ? 30 : 15;

        setFinalWpm(wpmNow);
        setPlacement(place);
        setCoinsAwarded(reward);
        addCoins(reward, snippet.length);
        setPhase("finished");
        playSuccessChime(progress.settings.soundEnabled);
      }
    } else {
      playErrorSound(progress.settings.soundEnabled);
      setErrors((v) => v + 1);
      setBlockedError(true);
    }
  };

  const copyRoomCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/games"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--amber-600)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Typing Games
        </Link>
        <div className="flex items-center gap-2">
          {roomCode && (
            <span className="rounded-full border border-[var(--amber-500)]/50 bg-[var(--bg-amber-soft)] px-3 py-1 font-typing text-xs font-bold text-[var(--amber-700)] dark:text-[var(--amber-400)]">
              Room: {roomCode}
            </span>
          )}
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

      {/* Lobby */}
      {phase === "lobby" && (
        <div className="surface-card mt-6 p-7 text-center sm:p-11">
          <span className="eyebrow-pill">
            {mode === "online" ? "Supabase Realtime Rooms" : "Pace Race"}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Speed <span className="text-[var(--amber-500)]">Race</span>
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[var(--text-secondary)]">
            Warm up against calibrated pacer bots or create a live multiplayer room powered by
            Supabase Realtime.
          </p>

          {/* Mode Toggle */}
          <div className="mx-auto mt-6 inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => setMode("bot")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                mode === "bot" ? "bg-[var(--amber-500)] text-white shadow-sm" : "text-[var(--text-secondary)]"
              }`}
            >
              <Bot className="h-3.5 w-3.5" />
              Solo vs. Bots
            </button>
            <button
              type="button"
              onClick={() => setMode("online")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                mode === "online" ? "bg-[var(--amber-500)] text-white shadow-sm" : "text-[var(--text-secondary)]"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Online Room
            </button>
          </div>

          {mode === "bot" ? (
            <>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <div className="relative">
                  <select
                    id="race-language"
                    name="race-language"
                    aria-label="Race language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                    className="appearance-none rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] py-2 pl-4 pr-9 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
                  >
                    {LANGUAGE_OPTIONS.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                </div>

                <div className="flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] p-1">
                  {(
                    [
                      { id: "easy", label: "Easy (28–36)" },
                      { id: "medium", label: "Medium (46–58)" },
                      { id: "hard", label: "Hard (68–84)" },
                    ] as const
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setTier(d.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                        tier === d.id
                          ? "bg-[var(--amber-500)] text-white"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mx-auto mt-7 max-w-2xl text-left">
                <CharacterPicker />
              </div>

              <button
                type="button"
                onClick={startBotRace}
                className="btn-pill-primary mt-8 px-9 py-3.5 text-base"
              >
                <Play className="h-4 w-4 fill-current" />
                Start Bot Race
              </button>
            </>
          ) : (
            <div className="mx-auto mt-7 max-w-md space-y-5">
              {!supabaseReady ? (
                <SupabaseNotice />
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleCreateRoom}
                    className="btn-pill-primary w-full py-3.5 text-sm"
                  >
                    <Users className="h-4 w-4" />
                    Create New Multiplayer Room
                  </button>

                  <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    <span className="h-px flex-1 bg-[var(--border-subtle)]" />
                    or join with code
                    <span className="h-px flex-1 bg-[var(--border-subtle)]" />
                  </div>

                  <form onSubmit={handleJoinRoom} className="flex items-center gap-2">
                    <input
                      id="room-code-input"
                      name="room-code-input"
                      type="text"
                      maxLength={8}
                      value={roomCodeInput}
                      onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                      placeholder="Enter 6-letter code"
                      className="flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-5 py-3 text-center font-typing text-sm font-bold uppercase tracking-widest outline-none focus:border-[var(--amber-500)]"
                    />
                    <button type="submit" className="btn-pill-secondary px-6 py-3 text-sm">
                      Join
                    </button>
                  </form>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Online Room Waiting Lobby */}
      {phase === "room" && (
        <div className="surface-card mt-6 p-7 text-center sm:p-10">
          <span className="eyebrow-pill">Live Room Lobby</span>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <span className="font-typing text-3xl font-extrabold tracking-[0.2em] text-[var(--amber-600)] dark:text-[var(--amber-400)] sm:text-4xl">
              {roomCode}
            </span>
            <button
              type="button"
              onClick={copyRoomCode}
              className="btn-pill-subtle px-3.5 py-2 text-xs"
            >
              {copiedCode ? <Check className="h-3.5 w-3.5 text-[var(--success)]" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedCode ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            Share this room code with friends so they can join via Supabase Realtime.
          </p>

          <div className="mx-auto mt-6 max-w-md space-y-2">
            {racers.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-bold"
              >
                <span className="inline-flex items-center gap-2.5">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: r.color }} />
                  {r.name}
                </span>
                <span className="text-[11px] uppercase tracking-wider text-[var(--success)]">
                  Ready
                </span>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={leaveRoom} className="btn-pill-secondary px-5 py-2.5 text-sm">
              Leave Room
            </button>
            {isHost ? (
              <button type="button" onClick={startOnlineRace} className="btn-pill-primary px-7 py-2.5 text-sm">
                <Play className="h-4 w-4 fill-current" />
                Start Race Now
              </button>
            ) : (
              <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-xs font-bold text-[var(--text-muted)]">
                Waiting for host to start…
              </span>
            )}
          </div>
        </div>
      )}

      {/* Race Track */}
      {(phase === "countdown" || phase === "racing" || phase === "finished") && (
        <div className="mt-6 space-y-5">
          <div className="surface-card p-6 sm:p-8">
            <div className="space-y-4">
              {racers.map((r) => (
                <div key={r.id} className="flex items-center gap-4">
                  <div className="w-28 shrink-0 text-right">
                    <div className="truncate text-xs font-extrabold text-[var(--text-primary)]">
                      {r.name}
                    </div>
                    <div className="text-[10.5px] font-bold text-[var(--text-muted)]">
                      {r.wpm} WPM
                    </div>
                  </div>
                  <div className="relative h-10 flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1">
                    <div
                      className="absolute inset-y-1 left-1 rounded-full opacity-25 transition-all duration-100"
                      style={{
                        width: `calc(${r.pct}% - 8px)`,
                        backgroundColor: r.color,
                      }}
                    />
                    <div
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-100"
                      style={{ left: `calc(22px + ${r.pct * 0.92}%)` }}
                    >
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-white shadow-md"
                        style={{ backgroundColor: r.color }}
                      >
                        {r.isPlayer ? (
                          <HeroIcon id={progress.settings.heroId} className="h-6 w-6" />
                        ) : (
                          <span className="text-[10px] font-extrabold">{r.name[0]}</span>
                        )}
                      </span>
                    </div>
                    <Flag className="absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]/60" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {phase === "countdown" && (
            <div className="surface-card p-12 text-center">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                Get Ready
              </div>
              <div className="mt-2 text-7xl font-extrabold text-[var(--amber-500)]">{countdown}</div>
            </div>
          )}

          {phase === "racing" && (
            <div
              onClick={() => inputRef.current?.focus()}
              className="surface-card relative cursor-text p-6 sm:p-8"
            >
              <input
                ref={inputRef}
                id="race-typing-input"
                name="race-typing-input"
                type="text"
                autoFocus
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                value=""
                onChange={() => {}}
                onKeyDown={handleKeyDown}
                aria-label="Race typing input"
                className="pointer-events-none absolute opacity-0"
              />
              <div className="font-typing text-[20px] leading-[1.9] select-none break-words whitespace-pre-wrap sm:text-[23px]">
                {Array.from(snippet).map((ch, idx) => {
                  const isDone = idx < cursor;
                  const isCurr = idx === cursor;
                  let cls = "text-[var(--text-muted)]";
                  if (isDone) cls = "text-[var(--success)]";
                  else if (isCurr)
                    cls = blockedError
                      ? "rounded bg-[var(--error-soft)] text-[var(--error)] underline"
                      : "rounded bg-[var(--bg-amber-soft)] text-[var(--text-primary)] underline decoration-[var(--amber-500)] decoration-2";
                  return (
                    <span key={idx} className={cls}>
                      {ch}
                    </span>
                  );
                })}
              </div>
              <div className="mt-4 text-xs font-semibold text-[var(--text-muted)]">
                Errors: {errors} · Keep typing smoothly to cross the finish line first!
              </div>
            </div>
          )}

          {phase === "finished" && (
            <div className="surface-card p-8 text-center">
              <Trophy className="mx-auto h-10 w-10 text-[var(--amber-500)]" />
              <h2 className="mt-3 text-3xl font-extrabold text-[var(--text-primary)]">
                You finished #{placement}!
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Final speed: <strong>{finalWpm} WPM</strong> · Errors: <strong>{errors}</strong> ·{" "}
                <span className="inline-flex items-center gap-1 font-bold text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                  <Coins className="h-3.5 w-3.5" /> +{coinsAwarded} coins
                </span>
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={mode === "online" ? startOnlineRace : startBotRace}
                  className="btn-pill-primary px-7 py-2.5 text-sm"
                >
                  <RotateCcw className="h-4 w-4" />
                  Race Again
                </button>
                <button
                  type="button"
                  onClick={() => (mode === "online" ? leaveRoom() : setPhase("lobby"))}
                  className="btn-pill-secondary px-6 py-2.5 text-sm"
                >
                  Back to Lobby
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
