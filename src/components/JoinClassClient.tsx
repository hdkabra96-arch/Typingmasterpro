"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, GraduationCap } from "lucide-react";
import { loadLocalClassrooms, saveLocalClassrooms } from "@/lib/classrooms";
import { useProgress } from "@/lib/progress-context";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function JoinClassClient() {
  const { progress, user } = useProgress();
  const [code, setCode] = useState("");
  const [studentName, setStudentName] = useState("");
  const [status, setStatus] = useState<"idle" | "joined" | "error">("idle");
  const [message, setMessage] = useState("");
  const [joinedRoomName, setJoinedRoomName] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get("code");
    if (c) setCode(c.toUpperCase());
  }, []);

  useEffect(() => {
    if (progress.settings.displayName && progress.settings.displayName !== "Learner") {
      setStudentName(progress.settings.displayName);
    }
  }, [progress.settings.displayName]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("idle");
    const cleanCode = code.trim().toUpperCase();
    const cleanName = studentName.trim() || progress.settings.displayName || "Student";
    if (cleanCode.length < 4) {
      setStatus("error");
      setMessage("Please enter a valid 6-character class code.");
      return;
    }

    // Try Supabase first if signed in
    if (user) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data: cls } = await supabase
          .from("classrooms")
          .select("id, name")
          .eq("join_code", cleanCode)
          .maybeSingle();

        if (cls) {
          await supabase.from("classroom_members").insert({
            classroom_id: cls.id,
            user_id: user.id,
            display_name: cleanName,
            email: user.email ?? "",
            role: "student",
          });
          setJoinedRoomName(cls.name);
          setStatus("joined");
          setMessage(`You joined ${cls.name}!`);
          return;
        }
      }
    }

    // Fallback to local classrooms
    const rooms = loadLocalClassrooms();
    const match = rooms.find((r) => r.joinCode.toUpperCase() === cleanCode);
    if (!match) {
      setStatus("error");
      setMessage("No classroom found with that join code in this browser or Supabase.");
      return;
    }

    const updated = rooms.map((r) =>
      r.id === match.id
        ? {
            ...r,
            students: [
              ...r.students,
              {
                id: `stu-${Date.now()}`,
                name: cleanName,
                email: user?.email ?? "",
                bestWpm: Math.max(0, ...progress.testHistory.map((t) => t.wpm)),
                avgAccuracy: 0,
                drillsDone: Object.values(progress.exerciseResults).filter((x) => x.completed)
                  .length,
                certsCount: progress.certificates.length,
                joinedAt: new Date().toISOString(),
                source: "joined" as const,
              },
            ],
          }
        : r
    );
    saveLocalClassrooms(updated);
    setJoinedRoomName(match.name);
    setStatus("joined");
    setMessage(`You joined ${match.name}!`);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="text-center">
        <span className="eyebrow-pill">Student Portal</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Join a <span className="text-[var(--amber-500)]">Classroom</span>
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Enter the 6-character code shared by your teacher to connect to your class.
        </p>
      </div>

      <div className="surface-card mt-7 p-7">
        {status === "joined" ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[var(--success)]" />
            <h2 className="mt-3 text-xl font-extrabold text-[var(--text-primary)]">
              Welcome to {joinedRoomName}!
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{message}</p>
            <div className="mt-6 flex flex-col gap-2">
              <Link href="/courses" className="btn-pill-primary py-3 text-sm">
                Start Practising Courses
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/typing-test" className="btn-pill-secondary py-2.5 text-sm">
                Take Speed Test
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleJoin} className="space-y-4">
            <div className="flex justify-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-amber-soft)] text-[var(--amber-600)]">
                <GraduationCap className="h-6 w-6" />
              </span>
            </div>

            <div>
              <label
                htmlFor="join-code"
                className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Class Join Code
              </label>
              <input
                id="join-code"
                name="join-code"
                type="text"
                required
                maxLength={8}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="ABC123"
                className="mt-1.5 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-5 py-3 text-center font-typing text-lg font-extrabold uppercase tracking-[0.2em] outline-none focus:border-[var(--amber-500)]"
              />
            </div>

            <div>
              <label
                htmlFor="join-name"
                className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Your Name
              </label>
              <input
                id="join-name"
                name="join-name"
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Your full name"
                className="mt-1.5 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-5 py-3 text-sm font-semibold outline-none focus:border-[var(--amber-500)]"
              />
            </div>

            {status === "error" && (
              <div className="rounded-xl border border-[var(--error)]/40 bg-[var(--error-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--error)]">
                {message}
              </div>
            )}

            <button type="submit" className="btn-pill-primary w-full py-3 text-sm">
              Join Classroom
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
