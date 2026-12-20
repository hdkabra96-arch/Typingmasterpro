"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Should I use Caps Lock or Shift for capital letters?",
    a: "Always use the Shift key with the pinky of the opposite hand. For example, press Right Shift when typing capital A, and Left Shift when typing capital K. Caps Lock breaks your hand position and slows you down when typing normal sentences.",
  },
  {
    q: "What do the Star, Target, and Lightning awards mean?",
    a: "Every exercise awards up to three badges: Star for completing the drill, Target for finishing with zero typos (100% accuracy), and Lightning for hitting or beating the exercise's target WPM.",
  },
  {
    q: "Can I skip ahead to harder lessons?",
    a: "Yes. All courses and lessons are completely free and unlocked so you can jump directly to punctuation, code symbols, Dvorak, or AZERTY anytime — though beginners see the fastest gains by starting at Lesson 1.",
  },
  {
    q: "Which keyboard layouts and languages are supported?",
    a: "Typing Master Pro supports QWERTY, AZERTY, Dvorak, and QWERTZ keyboard layouts, with tests and starter courses in English, Spanish, French, German, Portuguese, Italian, and Dutch.",
  },
  {
    q: "How do typing speed certificates work?",
    a: "Sign in or create a free account, then finish any timed typing test (1, 2, or 5 minutes) to receive a tier rating: Bronze, Silver (40+ WPM, 96%+), Gold (50+ WPM, 98.7%+), or Platinum (70+ WPM, 99.5%+). Every certificate includes a unique ID for public verification, printing, and PNG download.",
  },
  {
    q: "What is Strict Typo Mode vs. Flexible Mode?",
    a: "In Strict Mode (like classic touch-typing tutors), the cursor stays on the mistaken letter until you type the right key — reinforcing clean muscle memory. You can toggle Flexible Mode anytime in the test toolbar to continue past errors and fix them with Backspace.",
  },
  {
    q: "Where is my progress saved?",
    a: "When you are signed in with Supabase, your streaks, coins, unlocked cursor heroes, completed drills, test history, classrooms, and verified certificates sync across devices. Without logging in, practice progress stays saved locally in your browser.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[var(--bg-amber-soft)]/50 cursor-pointer"
            >
              <span className="text-[15.5px] font-bold text-[var(--text-primary)]">{item.q}</span>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] transition-transform duration-200 ${
                  isOpen ? "rotate-180 border-[var(--amber-500)] bg-[var(--bg-amber-soft)]" : ""
                }`}
              >
                <ChevronDown className="h-4 w-4 text-[var(--text-primary)]" />
              </span>
            </button>
            {isOpen && (
              <div className="px-6 pb-5 pr-12 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
