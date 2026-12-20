"use client";

import React from "react";
import { Database, Terminal } from "lucide-react";

export function SupabaseNotice({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="rounded-2xl border border-[var(--amber-500)]/40 bg-[var(--bg-amber-soft)] px-4 py-3 text-xs text-[var(--text-primary)]">
        <div className="flex flex-wrap items-center gap-2">
          <Database className="h-4 w-4 shrink-0 text-[var(--amber-600)] dark:text-[var(--amber-400)]" />
          <span className="font-bold">Supabase not connected yet — running in Local Mode.</span>
          <span className="text-[var(--text-secondary)]">
            Add keys to <code className="font-typing font-bold">.env.local</code> and run{" "}
            <code className="font-typing font-bold">supabase/schema.sql</code> to enable cloud
            sync, auth, and live multiplayer.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--amber-500)]/50 bg-[var(--bg-amber-soft)] p-5 text-left">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--amber-500)] text-white">
          <Database className="h-4 w-4" />
        </span>
        <div>
          <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
            Connect Supabase to activate Cloud Mode
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            Local progress, tests, games, and certificates keep working seamlessly while Supabase
            keys are absent. To enable live auth, Postgres sync, public verification, and
            multiplayer rooms:
          </p>
          <ol className="mt-3 space-y-1.5 text-xs text-[var(--text-primary)]">
            <li>
              <strong>1.</strong> Create a free project at{" "}
              <a
                href="https://supabase.com"
                target="_blank"
                rel="noreferrer"
                className="font-bold text-[var(--amber-700)] underline dark:text-[var(--amber-400)]"
              >
                supabase.com
              </a>
              .
            </li>
            <li>
              <strong>2.</strong> Run <code className="font-typing font-bold">supabase/schema.sql</code>{" "}
              in the SQL Editor.
            </li>
            <li>
              <strong>3.</strong> Copy <code className="font-typing font-bold">.env.example</code>{" "}
              to <code className="font-typing font-bold">.env.local</code>, add your URL &amp; anon
              key, and restart the server.{" "}
              <Terminal className="inline h-3.5 w-3.5 align-text-bottom text-[var(--amber-600)]" />
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
