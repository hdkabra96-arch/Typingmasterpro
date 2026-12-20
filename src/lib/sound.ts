"use client";

export type SoundPackId =
  | "off"
  | "click"
  | "click-hard"
  | "click-low"
  | "click-medium"
  | "typewriter"
  | "morse"
  | "quack"
  | "bubble";

export const SOUND_PACKS: { id: SoundPackId; label: string }[] = [
  { id: "off", label: "Off" },
  { id: "click", label: "Click" },
  { id: "click-hard", label: "Click hard" },
  { id: "click-low", label: "Click low" },
  { id: "click-medium", label: "Click medium" },
  { id: "typewriter", label: "Typewriter" },
  { id: "morse", label: "Morse" },
  { id: "quack", label: "Quack" },
  { id: "bubble", label: "Bubble" },
];

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playKeyClick(enabled: boolean): void {
  if (!enabled) return;
  playSoundPack("click");
}

export function playSoundPack(pack: SoundPackId): void {
  if (pack === "off") return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  switch (pack) {
    case "click": {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(620 + Math.random() * 80, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.03);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      osc.start(now);
      osc.stop(now + 0.04);
      break;
    }
    case "click-hard": {
      osc.type = "square";
      osc.frequency.setValueAtTime(980 + Math.random() * 110, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.035);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.start(now);
      osc.stop(now + 0.045);
      break;
    }
    case "click-low": {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(280 + Math.random() * 30, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.045);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.055);
      break;
    }
    case "click-medium": {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440 + Math.random() * 50, now);
      osc.frequency.exponentialRampToValueAtTime(145, now + 0.035);
      gain.gain.setValueAtTime(0.075, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.start(now);
      osc.stop(now + 0.045);
      break;
    }
    case "typewriter": {
      // Crisp mechanical strike + short ring
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(1250, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.025);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      osc.start(now);
      osc.stop(now + 0.035);

      const bell = ctx.createOscillator();
      const bGain = ctx.createGain();
      bell.type = "sine";
      bell.frequency.setValueAtTime(3200 + Math.random() * 300, now);
      bGain.gain.setValueAtTime(0.02, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      bell.connect(bGain);
      bGain.connect(ctx.destination);
      bell.start(now);
      bell.stop(now + 0.065);
      break;
    }
    case "morse": {
      osc.type = "sine";
      osc.frequency.setValueAtTime(760, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.005);
      gain.gain.setValueAtTime(0.075, now + 0.065);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.start(now);
      osc.stop(now + 0.08);
      break;
    }
    case "quack": {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.12);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.start(now);
      osc.stop(now + 0.14);
      break;
    }
    case "bubble": {
      osc.type = "sine";
      osc.frequency.setValueAtTime(340 + Math.random() * 60, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.075);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      osc.start(now);
      osc.stop(now + 0.09);
      break;
    }
  }
}

export function playErrorSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(185, now);
  osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.095);
}

export function playBlastSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.35);
  gain.gain.setValueAtTime(0.11, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.4);
}

export function playSuccessChime(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + i * 0.09);
    gain.gain.setValueAtTime(0.001, now + i * 0.09);
    gain.gain.linearRampToValueAtTime(0.06, now + i * 0.09 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.09);
    osc.stop(now + i * 0.09 + 0.3);
  });
}
