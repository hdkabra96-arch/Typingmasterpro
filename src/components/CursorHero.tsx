"use client";

import React from "react";
import { CursorHeroId } from "@/lib/types";

export function HeroIcon({ id, className = "w-6 h-6" }: { id: CursorHeroId; className?: string }) {
  if (id === "spark") {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <path
          d="M16 2L19.8 12.2L30 16L19.8 19.8L16 30L12.2 19.8L2 16L12.2 12.2L16 2Z"
          fill="#F5B942"
          stroke="#996214"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="13.5" cy="15.2" r="1.4" fill="#1A1714" />
        <circle cx="18.5" cy="15.2" r="1.4" fill="#1A1714" />
        <path d="M13.5 18.8C14.8 20 17.2 20 18.5 18.8" stroke="#754A0F" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "scout") {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <line x1="16" y1="3" x2="16" y2="8" stroke="#1E6B52" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="16" cy="3.5" r="2.2" fill="#E5A93F" />
        <rect x="6" y="8" width="20" height="17" rx="5.5" fill="#2D8A62" stroke="#174D37" strokeWidth="1.6" />
        <rect x="9.5" y="12.5" width="13" height="7" rx="2.5" fill="#E6F6ED" />
        <circle cx="13" cy="16" r="1.6" fill="#174D37" />
        <circle cx="19" cy="16" r="1.6" fill="#174D37" />
        <path d="M11 27.5H21" stroke="#174D37" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "nib") {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <path
          d="M16 29L7 15L16 3L25 15L16 29Z"
          fill="#E5A93F"
          stroke="#754A0F"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="15" r="2.6" fill="#FFFBF5" stroke="#754A0F" strokeWidth="1.5" />
        <path d="M16 17.8V28.5" stroke="#754A0F" strokeWidth="1.6" />
        <path d="M11 11L16 6L21 11" stroke="#FFFBF5" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.65" />
      </svg>
    );
  }
  if (id === "fox") {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <path
          d="M5 6L12 11.5H20L27 6L25.5 19.5L16 27.5L6.5 19.5L5 6Z"
          fill="#E07A22"
          stroke="#7C3F1A"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M10.5 19.5L16 26.5L21.5 19.5L16 21.5L10.5 19.5Z" fill="#FFFBF5" />
        <circle cx="12.5" cy="16" r="1.6" fill="#1A1714" />
        <circle cx="19.5" cy="16" r="1.6" fill="#1A1714" />
        <path d="M14.5 21.2L16 23L17.5 21.2H14.5Z" fill="#1A1714" />
      </svg>
    );
  }
  if (id === "owl") {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <path d="M7 8L11 10.5M25 8L21 10.5" stroke="#4C3375" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="16" cy="17.5" rx="10.5" ry="11" fill="#6B4E9B" stroke="#3F2B63" strokeWidth="1.6" />
        <circle cx="12" cy="15.5" r="4" fill="#FFFBF5" stroke="#3F2B63" strokeWidth="1.2" />
        <circle cx="20" cy="15.5" r="4" fill="#FFFBF5" stroke="#3F2B63" strokeWidth="1.2" />
        <circle cx="12.5" cy="15.5" r="1.8" fill="#1A1714" />
        <circle cx="19.5" cy="15.5" r="1.8" fill="#1A1714" />
        <path d="M14 20.5L16 23.5L18 20.5H14Z" fill="#E5A93F" stroke="#996214" strokeWidth="1" />
      </svg>
    );
  }
  if (id === "rocket") {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <path d="M16 3C21 7 23 13 23 19L16 24L9 19C9 13 11 7 16 3Z" fill="#3B82F6" stroke="#1E40AF" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M9 17L5 22L9.5 21.5" fill="#E5A93F" stroke="#996214" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M23 17L27 22L22.5 21.5" fill="#E5A93F" stroke="#996214" strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="16" cy="13" r="3" fill="#E0F2FE" stroke="#1E40AF" strokeWidth="1.3" />
        <path d="M13.5 24.5L16 29.5L18.5 24.5Z" fill="#F59E0B" />
      </svg>
    );
  }
  if (id === "crown") {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <path
          d="M4 22L6.5 9L12.5 15L16 6.5L19.5 15L25.5 9L28 22H4Z"
          fill="#F5B942"
          stroke="#8C5811"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="17.5" r="1.8" fill="#C73636" />
        <circle cx="10.5" cy="18.2" r="1.3" fill="#16804A" />
        <circle cx="21.5" cy="18.2" r="1.3" fill="#2563EB" />
        <rect x="5" y="22.5" width="22" height="3.5" rx="1.6" fill="#C4821E" stroke="#754A0F" strokeWidth="1.2" />
      </svg>
    );
  }
  // default caret
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <rect x="13" y="4" width="6" height="24" rx="3" fill="#D4912A" stroke="#8C5811" strokeWidth="1.4" />
      <rect x="9" y="5" width="14" height="3" rx="1.5" fill="#F5C66D" />
      <rect x="9" y="24" width="14" height="3" rx="1.5" fill="#F5C66D" />
    </svg>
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
