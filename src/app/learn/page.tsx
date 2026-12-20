import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Eye, Hand, Keyboard, Layers } from "lucide-react";
import { FINGER_META } from "@/lib/keyboard-data";
import { VirtualKeyboard } from "@/components/VirtualKeyboard";
import { FingerId } from "@/lib/types";

export const metadata = {
  title: "Touch Typing Guide — Typing Master Pro",
  description:
    "Learn ergonomic sitting posture, home-row finger placement, color-coded hand zones, and touch-typing habits.",
};

const FINGER_GUIDE: { id: FingerId; keys: string }[] = [
  { id: "l-pinky", keys: "1 Q A Z · Tab / Shift" },
  { id: "l-ring", keys: "2 W S X" },
  { id: "l-middle", keys: "3 E D C" },
  { id: "l-index", keys: "4 5 R T F G V B" },
  { id: "thumb", keys: "Spacebar" },
  { id: "r-index", keys: "6 7 Y U H J N M" },
  { id: "r-middle", keys: "8 I K ," },
  { id: "r-ring", keys: "9 O L ." },
  { id: "r-pinky", keys: "0 P ; / · Enter / Shift" },
];

export default function LearnGuidePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="eyebrow-pill">Ten-Finger Method</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          How to <span className="text-[var(--amber-500)]">touch type</span> properly
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
          Good posture and reliable finger zones let you write faster with less strain — and never
          glance down at the keyboard again.
        </p>
      </div>

      {/* Posture & Core Principles */}
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Layers,
            title: "1. Balanced Posture",
            points: [
              "Sit upright with your back supported and feet flat on the floor.",
              "Keep elbows bent roughly at 90° and shoulders relaxed.",
              "Place the screen top near eye level, 50–70 cm away.",
            ],
          },
          {
            icon: Hand,
            title: "2. Home Row Anchor",
            points: [
              "Rest left fingers lightly on A, S, D, F and right on J, K, L, ;.",
              "Feel the raised bumps on F and J with your index fingers.",
              "Float both thumbs effortlessly above the Spacebar.",
            ],
          },
          {
            icon: Eye,
            title: "3. Eyes on the Screen",
            points: [
              "Resist looking down — let small slips guide your muscle memory.",
              "Always return fingers back to the home row after each reach.",
              "Prioritize 98%+ accuracy first; speed rises automatically.",
            ],
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="surface-card p-6 sm:p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--bg-amber-soft)] text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-xl font-extrabold text-[var(--text-primary)]">
                {card.title}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-secondary)]">
                {card.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Color-Coded Keyboard Map */}
      <div className="surface-card mt-10 p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[var(--text-primary)]">
              <Keyboard className="h-6 w-6 text-[var(--amber-500)]" />
              Color-Coded Finger Zone Map
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Each bottom border matches the exact finger assigned to that key (shown highlighting
              anchor key <strong>F</strong>).
            </p>
          </div>
          <Link href="/courses/english-qwerty" className="btn-pill-primary px-5 py-2.5 text-sm">
            Practice Lesson 1
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <VirtualKeyboard layout="qwerty" targetChar="f" showFingerHint />

        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FINGER_GUIDE.map((item) => {
            const meta = FINGER_META[item.id];
            return (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3"
              >
                <span className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: meta.border }}
                  />
                  {meta.label}
                </span>
                <span className="font-typing text-xs font-semibold text-[var(--text-secondary)]">
                  {item.keys}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Opposite Shift & Rhythm Callout */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="surface-card p-6 sm:p-7">
          <h3 className="text-xl font-extrabold text-[var(--text-primary)]">
            The Opposite-Shift Rule
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            Hold <strong>Right Shift</strong> with your right pinky when typing capitals with your
            left hand (like <code className="font-typing font-bold">A, E, R, T</code>). Hold{" "}
            <strong>Left Shift</strong> with your left pinky for right-hand capitals (like{" "}
            <code className="font-typing font-bold">H, J, M, N</code>).
          </p>
        </div>
        <div className="surface-card p-6 sm:p-7">
          <h3 className="text-xl font-extrabold text-[var(--text-primary)]">
            Daily 10-Minute Habit
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            Short, consistent sessions outperform long cramming. Aim for{" "}
            <strong>10–15 minutes per day</strong> with steady metronome-like pacing, then finish
            each session with a 1-minute speed test to log your trend.
          </p>
        </div>
      </div>
    </div>
  );
}
