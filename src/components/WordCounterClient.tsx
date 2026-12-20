"use client";

import React, { useMemo, useState } from "react";
import { Check, ClipboardPaste, Copy, FileText, Sparkles, Trash2 } from "lucide-react";

const SAMPLE_TEXT =
  "Touch typing is a practical skill that quietly saves hours every week. When you anchor your fingers on the home row and trust your muscle memory, your ideas move from thought to screen without interruption. Practice ten focused minutes a day, prioritize accuracy before speed, and watch your words per minute rise naturally.";

const STOP_WORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "your", "are", "was",
  "were", "have", "has", "had", "not", "but", "you", "all", "can", "into",
  "one", "our", "out", "will", "just", "over", "then", "than", "when", "they",
]);

export function WordCounterClient() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const wordsArr = trimmed ? trimmed.split(/\s+/) : [];
    const words = wordsArr.length;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s+/g, "").length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n+/).filter((p) => p.trim().length > 0).length
      : 0;
    const readMin = Math.max(words > 0 ? 1 : 0, Math.ceil(words / 225));
    const typingMin = words > 0 ? (words / 45).toFixed(1) : "0";

    const freq = new Map<string, number>();
    wordsArr.forEach((raw) => {
      const w = raw.toLowerCase().replace(/[^a-z0-9\u00C0-\u024F]/g, "");
      if (w.length >= 3 && !STOP_WORDS.has(w)) {
        freq.set(w, (freq.get(w) ?? 0) + 1);
      }
    });
    const topKeywords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return { words, chars, charsNoSpaces, sentences, paragraphs, readMin, typingMin, topKeywords };
  }, [text]);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) setText(clip);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const toTitleCase = () =>
    setText((prev) =>
      prev.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase())
    );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="text-center">
        <span className="eyebrow-pill">Writing Utility</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Word & Character <span className="text-[var(--amber-500)]">Counter</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
          Paste or type any draft to inspect live word count, characters, reading time, and top
          keywords instantly.
        </p>
      </div>

      {/* Metrics Strip */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Words", value: stats.words, highlight: true },
          { label: "Characters", value: stats.chars },
          { label: "No Spaces", value: stats.charsNoSpaces },
          { label: "Sentences", value: stats.sentences },
          { label: "Paragraphs", value: stats.paragraphs },
          { label: "Read Time", value: `${stats.readMin} min` },
        ].map((m) => (
          <div
            key={m.label}
            className={`rounded-2xl border px-4 py-3.5 text-center ${
              m.highlight
                ? "border-[var(--amber-500)]/60 bg-[var(--bg-amber-soft)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            }`}
          >
            <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              {m.label}
            </div>
            <div
              className={`mt-1 text-2xl font-extrabold tabular-nums ${
                m.highlight
                  ? "text-[var(--amber-700)] dark:text-[var(--amber-400)]"
                  : "text-[var(--text-primary)]"
              }`}
            >
              {m.value}
            </div>
          </div>
        ))}
      </div>

      {/* Editor Card */}
      <div className="surface-card mt-5 overflow-hidden p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePaste}
              className="btn-pill-subtle px-3.5 py-1.5 text-xs"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
              Paste
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!text}
              className="btn-pill-subtle px-3.5 py-1.5 text-xs disabled:opacity-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--success)]" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setText(SAMPLE_TEXT)}
              className="btn-pill-subtle px-3.5 py-1.5 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--amber-500)]" />
              Sample
            </button>
          </div>

          <button
            type="button"
            onClick={() => setText("")}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-[var(--error)] hover:bg-[var(--error-soft)] disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>

        <textarea
          id="word-counter-textarea"
          name="word-counter-textarea"
          aria-label="Text to count words and characters"
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing or paste your text here..."
          className="w-full resize-y rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-5 text-[15.5px] leading-relaxed text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--amber-500)]"
        />

        {/* Quick Text Transform Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setText((t) => t.toUpperCase())}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-[11px] font-bold hover:border-[var(--amber-500)] cursor-pointer"
            >
              UPPERCASE
            </button>
            <button
              type="button"
              onClick={() => setText((t) => t.toLowerCase())}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-[11px] font-bold hover:border-[var(--amber-500)] cursor-pointer"
            >
              lowercase
            </button>
            <button
              type="button"
              onClick={toTitleCase}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-[11px] font-bold hover:border-[var(--amber-500)] cursor-pointer"
            >
              Title Case
            </button>
            <button
              type="button"
              onClick={() => setText((t) => t.replace(/[ \t]+/g, " ").trim())}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-[11px] font-bold hover:border-[var(--amber-500)] cursor-pointer"
            >
              Clean Spaces
            </button>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
            <FileText className="h-3.5 w-3.5" />
            Est. typing time at 45 WPM: <strong>{stats.typingMin} min</strong>
          </span>
        </div>
      </div>

      {/* Top Keywords */}
      {stats.topKeywords.length > 0 && (
        <div className="surface-card mt-5 p-5 sm:p-6">
          <h2 className="text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Top Keywords
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {stats.topKeywords.map(([word, count]) => (
              <span
                key={word}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-amber-soft)] px-3.5 py-1.5 text-xs font-bold text-[var(--text-primary)]"
              >
                {word}
                <span className="rounded-full bg-[var(--amber-500)] px-2 py-0.5 text-[10px] text-white">
                  {count}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
