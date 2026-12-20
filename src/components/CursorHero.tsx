"use client";

import React from "react";
import { CursorHeroId } from "@/lib/types";

export function HeroIcon({ id, className = "w-5 h-5" }: { id: CursorHeroId; className?: string }) {
  if (id === "spark") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <path
          d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
          fill="#D4912A"
          stroke="#996214"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === "nib") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <path
          d="M12 21L6 11L12 3L18 11L12 21Z"
          fill="#E5A93F"
          stroke="#754A0F"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="11" r="2" fill="#FFFBF5" stroke="#754A0F" strokeWidth="1.2" />
        <path d="M12 13V21" stroke="#754A0F" strokeWidth="1.4" />
      </svg>
    );
  }
  if (id === "fox") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <path
          d="M4 5L9 9H15L20 5L19 14L12 20L5 14L4 5Z"
          fill="#D97724"
          stroke="#7C3F1A"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M8 14L12 19L16 14L12 15.5L8 14Z" fill="#FFFBF5" />
        <circle cx="9.5" cy="12" r="1.1" fill="#1A1714" />
        <circle cx="14.5" cy="12" r="1.1" fill="#1A1714" />
      </svg>
    );
  }
  if (id === "crown") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className}>
        <path
          d="M3 18L5 7L9.5 11.5L12 5L14.5 11.5L19 7L21 18H3Z"
          fill="#E5A93F"
          stroke="#8C5811"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <rect x="4" y="18" width="16" height="2.5" rx="1" fill="#B47319" />
      </svg>
    );
  }
  // default caret
  return (
    <span
      className={`inline-flex items-center justify-center rounded-sm bg-[var(--amber-500)] ${className}`}
      style={{ width: 4, height: 18 }}
    />
  );
}

export function TypingCaret({ heroId }: { heroId: CursorHeroId }) {
  if (heroId === "caret") {
    return (
      <span
        aria-hidden
        className="pointer-events-none absolute -left-[2px] -top-[2px] bottom-[2px] w-[2.5px] rounded-full bg-[var(--amber-500)] animate-caret"
      />
    );
  }
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 transition-all duration-100 z-10"
    >
      <HeroIcon id={heroId} className="w-[18px] h-[18px] drop-shadow-sm" />
    </span>
  );
}
