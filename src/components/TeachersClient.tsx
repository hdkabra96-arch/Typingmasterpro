"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  GraduationCap,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  Classroom,
  loadLocalClassrooms,
  makeJoinCode,
  saveLocalClassrooms,
} from "@/lib/classrooms";
import { useProgress } from "@/lib/progress-context";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { SupabaseNotice } from "./SupabaseNotice";

export function TeachersClient() {
  const { user, supabaseReady } = useProgress();
  const [rooms, setRooms] = useState<Classroom[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [gradeLevel, setGradeLevel] = useState("Middle School");
  const [description, setDescription] = useState("");

  useEffect(() => {
    setRooms(loadLocalClassrooms());
    setHydrated(true);
  }, []);

  // Load cloud classrooms when signed into Supabase
  useEffect(() => {
    if (!user) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    supabase
      .from("classrooms")
      .select("*, classroom_members(*), classroom_assignments(*)")
      .eq("teacher_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!data) return;
        const mapped: Classroom[] = data.map((row) => ({
          id: row.id,
          name: row.name,
          gradeLevel: row.grade_level ?? "All Levels",
          description: row.description ?? "",
          joinCode: row.join_code,
          createdAt: row.created_at,
          students: (row.classroom_members ?? []).map(
            (m: {
              id: string;
              display_name: string;
              email: string;
              best_wpm: number;
              avg_accuracy: number;
              drills_done: number;
              certs_count: number;
              joined_at: string;
              user_id: string | null;
            }) => ({
              id: m.id,
              name: m.display_name,
              email: m.email ?? "",
              bestWpm: m.best_wpm ?? 0,
              avgAccuracy: Number(m.avg_accuracy ?? 0),
              drillsDone: m.drills_done ?? 0,
              certsCount: m.certs_count ?? 0,
              joinedAt: m.joined_at,
              source: m.user_id ? "joined" : "csv",
            })
          ),
          assignments: (row.classroom_assignments ?? []).map(
            (a: {
              id: string;
              title: string;
              course_slug: string;
              target_wpm: number;
              target_accuracy: number;
              due_date: string | null;
              created_at: string;
            }) => ({
              id: a.id,
              title: a.title,
              courseSlug: a.course_slug,
              targetWpm: a.target_wpm,
              targetAccuracy: a.target_accuracy,
              dueDate: a.due_date,
              createdAt: a.created_at,
            })
          ),
        }));
        setRooms(mapped);
        saveLocalClassrooms(mapped);
      });
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;

    const joinCode = makeJoinCode();
    let newRoom: Classroom = {
      id: `cls-${Date.now()}`,
      name: cleanName,
      gradeLevel,
      description: description.trim(),
      joinCode,
      students: [],
      assignments: [],
      createdAt: new Date().toISOString(),
    };

    if (user) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data } = await supabase
          .from("classrooms")
          .insert({
            teacher_id: user.id,
            name: newRoom.name,
            grade_level: newRoom.gradeLevel,
            description: newRoom.description,
            join_code: joinCode,
          })
          .select()
          .single();
        if (data?.id) {
          newRoom = { ...newRoom, id: data.id };
        }
      }
    }

    const next = [newRoom, ...rooms];
    setRooms(next);
    saveLocalClassrooms(next);
    setName("");
    setDescription("");
    setCreateOpen(false);
  };

  const handleDelete = async (id: string) => {
    const next = rooms.filter((r) => r.id !== id);
    setRooms(next);
    saveLocalClassrooms(next);

    if (user) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase.from("classrooms").delete().eq("id", id);
      }
    }
  };

  const copyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore
    }
  };

  const totalStudents = rooms.reduce((s, r) => s + r.students.length, 0);
  const totalAssignments = rooms.reduce((s, r) => s + r.assignments.length, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow-pill">100% Free For Schools</span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Teacher <span className="text-[var(--amber-500)]">Classrooms</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
            Create unlimited free classes, bulk-import student rosters via CSV, assign typing
            courses, and export progress reports — zero subscriptions required.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/join" className="btn-pill-secondary px-5 py-2.5 text-sm">
            Student Join
          </Link>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="btn-pill-primary px-6 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" />
            Create Classroom
          </button>
        </div>
      </div>

      {!supabaseReady && (
        <div className="mt-6">
          <SupabaseNotice compact />
        </div>
      )}

      {/* Summary strip */}
      <div className="mt-8 grid grid-cols-3 gap-4">
        {[
          { icon: GraduationCap, label: "Active Classes", value: rooms.length },
          { icon: Users, label: "Total Students", value: totalStudents },
          { icon: BookOpen, label: "Assignments", value: totalAssignments },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="surface-card flex items-center gap-4 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--bg-amber-soft)] text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <div className="text-2xl font-extrabold text-[var(--text-primary)]">{stat.value}</div>
                <div className="text-xs font-semibold text-[var(--text-muted)]">{stat.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Classroom cards */}
      {!hydrated ? (
        <div className="surface-card mt-8 p-10 text-center text-sm text-[var(--text-muted)]">
          Loading classrooms…
        </div>
      ) : rooms.length === 0 ? (
        <div className="surface-card mt-8 p-12 text-center">
          <GraduationCap className="mx-auto h-12 w-12 text-[var(--amber-500)]" />
          <h2 className="mt-4 text-xl font-extrabold text-[var(--text-primary)]">
            No classrooms created yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-secondary)]">
            Set up your first class in seconds to get a 6-character join code, import a CSV
            student roster, and track course completion.
          </p>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="btn-pill-primary mt-6 px-7 py-3 text-sm"
          >
            <Plus className="h-4 w-4" />
            Create First Classroom
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <div key={room.id} className="surface-card flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-[var(--bg-amber-soft)] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--amber-700)] dark:text-[var(--amber-400)]">
                    {room.gradeLevel}
                  </span>
                  <button
                    type="button"
                    aria-label={`Delete ${room.name}`}
                    onClick={() => void handleDelete(room.id)}
                    className="rounded-full p-1.5 text-[var(--text-muted)] hover:bg-[var(--error-soft)] hover:text-[var(--error)] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h2 className="mt-4 text-xl font-extrabold text-[var(--text-primary)]">
                  {room.name}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {room.description || "Structured touch-typing practice group."}
                </p>

                <div className="mt-4 flex items-center gap-4 text-xs font-bold text-[var(--text-muted)]">
                  <span>
                    {room.students.length} {room.students.length === 1 ? "student" : "students"}
                  </span>
                  <span>·</span>
                  <span>
                    {room.assignments.length}{" "}
                    {room.assignments.length === 1 ? "assignment" : "assignments"}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
                <button
                  type="button"
                  onClick={() => void copyCode(room.id, room.joinCode)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 font-typing text-xs font-bold text-[var(--text-primary)] hover:border-[var(--amber-500)] cursor-pointer"
                >
                  {copiedId === room.id ? (
                    <Check className="h-3 w-3 text-[var(--success)]" />
                  ) : (
                    <Copy className="h-3 w-3 text-[var(--text-muted)]" />
                  )}
                  {room.joinCode}
                </button>
                <Link
                  href={`/teachers/${room.id}`}
                  className="btn-pill-secondary px-4 py-1.5 text-xs"
                >
                  Manage
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Classroom Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="surface-card w-full max-w-md p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[var(--text-primary)]">
                Create Free Classroom
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setCreateOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="cls-name"
                  className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Class Name
                </label>
                <input
                  id="cls-name"
                  name="cls-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Grade 8 Computer Lab A"
                  className="mt-1.5 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-sm font-medium outline-none focus:border-[var(--amber-500)]"
                />
              </div>
              <div>
                <label
                  htmlFor="cls-grade"
                  className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Level
                </label>
                <select
                  id="cls-grade"
                  name="cls-grade"
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                  className="mt-1.5 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-sm font-medium outline-none focus:border-[var(--amber-500)]"
                >
                  <option>Elementary School</option>
                  <option>Middle School</option>
                  <option>High School</option>
                  <option>College / Bootcamp</option>
                  <option>Team / Corporate</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="cls-desc"
                  className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Description (Optional)
                </label>
                <textarea
                  id="cls-desc"
                  name="cls-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Morning typing warm-up group"
                  className="mt-1.5 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-sm font-medium outline-none focus:border-[var(--amber-500)]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="btn-pill-subtle px-5 py-2.5 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-pill-primary px-6 py-2.5 text-xs">
                  Create Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
