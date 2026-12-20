"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  Download,
  Plus,
  Share2,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import {
  Classroom,
  ClassroomAssignment,
  ClassroomStudent,
  exportClassroomCsv,
  loadLocalClassrooms,
  parseCsvStudents,
  saveLocalClassrooms,
} from "@/lib/classrooms";
import { COURSES } from "@/lib/courses-data";
import { useProgress } from "@/lib/progress-context";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function ClassroomDetailClient({ id }: { id: string }) {
  const { user } = useProgress();
  const [room, setRoom] = useState<Classroom | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<"students" | "assignments" | "share">("students");

  // CSV Import state
  const [csvText, setCsvText] = useState("");
  const [csvOpen, setCsvOpen] = useState(false);
  const [singleName, setSingleName] = useState("");
  const [singleEmail, setSingleEmail] = useState("");

  // Assignment form
  const [assignTitle, setAssignTitle] = useState("");
  const [assignCourse, setAssignCourse] = useState(COURSES[0].slug);
  const [assignWpm, setAssignWpm] = useState(35);
  const [assignAcc, setAssignAcc] = useState(96);
  const [assignDue, setAssignDue] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const all = loadLocalClassrooms();
    const found = all.find((c) => c.id === id) ?? null;
    setRoom(found);
    setHydrated(true);
  }, [id]);

  const persistRoom = (updated: Classroom) => {
    setRoom(updated);
    const all = loadLocalClassrooms();
    const next = all.some((c) => c.id === updated.id)
      ? all.map((c) => (c.id === updated.id ? updated : c))
      : [updated, ...all];
    saveLocalClassrooms(next);
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || !singleName.trim()) return;
    const student: ClassroomStudent = {
      id: `stu-${Date.now()}`,
      name: singleName.trim(),
      email: singleEmail.trim(),
      bestWpm: 0,
      avgAccuracy: 0,
      drillsDone: 0,
      certsCount: 0,
      joinedAt: new Date().toISOString(),
      source: "csv",
    };

    if (user) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase.from("classroom_members").insert({
          classroom_id: room.id,
          display_name: student.name,
          email: student.email,
          role: "student",
        });
      }
    }

    persistRoom({ ...room, students: [...room.students, student] });
    setSingleName("");
    setSingleEmail("");
  };

  const handleImportCsv = async () => {
    if (!room) return;
    const parsed = parseCsvStudents(csvText);
    if (parsed.length === 0) return;

    const newStudents: ClassroomStudent[] = parsed.map((p, idx) => ({
      id: `stu-${Date.now()}-${idx}`,
      name: p.name,
      email: p.email,
      bestWpm: 0,
      avgAccuracy: 0,
      drillsDone: 0,
      certsCount: 0,
      joinedAt: new Date().toISOString(),
      source: "csv",
    }));

    if (user) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase.from("classroom_members").insert(
          newStudents.map((s) => ({
            classroom_id: room.id,
            display_name: s.name,
            email: s.email,
            role: "student",
          }))
        );
      }
    }

    persistRoom({ ...room, students: [...room.students, ...newStudents] });
    setCsvText("");
    setCsvOpen(false);
  };

  const handleCsvFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setCsvText(reader.result);
    };
    reader.readAsText(file);
  };

  const handleRemoveStudent = (sid: string) => {
    if (!room) return;
    persistRoom({ ...room, students: room.students.filter((s) => s.id !== sid) });
  };

  const handleAddAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || !assignTitle.trim()) return;
    const item: ClassroomAssignment = {
      id: `asg-${Date.now()}`,
      title: assignTitle.trim(),
      courseSlug: assignCourse,
      targetWpm: assignWpm,
      targetAccuracy: assignAcc,
      dueDate: assignDue || null,
      createdAt: new Date().toISOString(),
    };

    if (user) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase.from("classroom_assignments").insert({
          classroom_id: room.id,
          title: item.title,
          course_slug: item.courseSlug,
          target_wpm: item.targetWpm,
          target_accuracy: item.targetAccuracy,
          due_date: item.dueDate,
        });
      }
    }

    persistRoom({ ...room, assignments: [item, ...room.assignments] });
    setAssignTitle("");
    setAssignDue("");
  };

  const handleRemoveAssignment = (aid: string) => {
    if (!room) return;
    persistRoom({ ...room, assignments: room.assignments.filter((a) => a.id !== aid) });
  };

  const copyJoinLink = async () => {
    if (!room) return;
    try {
      const link = `${window.location.origin}/join?code=${room.joinCode}`;
      await navigator.clipboard.writeText(link);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1600);
    } catch {
      // ignore
    }
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[var(--text-muted)]">
        Loading classroom…
      </div>
    );
  }

  if (!room) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="surface-card p-10">
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">Classroom Not Found</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Return to the Teachers Hub to view or create a classroom.
          </p>
          <Link href="/teachers" className="btn-pill-primary mt-6 px-6 py-2.5 text-sm">
            Back to Classrooms
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/teachers"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--amber-600)]"
        >
          <ArrowLeft className="h-4 w-4" />
          All Classrooms
        </Link>
        <button
          type="button"
          onClick={() => exportClassroomCsv(room)}
          className="btn-pill-secondary px-4 py-2 text-xs"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV Report
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="rounded-full bg-[var(--bg-amber-soft)] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--amber-700)] dark:text-[var(--amber-400)]">
            {room.gradeLevel}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
            {room.name}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {room.description || "Free classroom dashboard — track student speed and assignments."}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--amber-500)]/50 bg-[var(--bg-amber-soft)] px-5 py-3 text-center">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--amber-700)] dark:text-[var(--amber-400)]">
            Join Code
          </div>
          <div className="font-typing text-2xl font-extrabold tracking-[0.18em] text-[var(--text-primary)]">
            {room.joinCode}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-7 flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
        {[
          { id: "students" as const, label: `Students (${room.students.length})`, icon: Users },
          { id: "assignments" as const, label: `Assignments (${room.assignments.length})`, icon: BookOpen },
          { id: "share" as const, label: "Join & CSV Guide", icon: Share2 },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? "bg-[var(--amber-500)] text-white"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--amber-500)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: STUDENTS */}
      {tab === "students" && (
        <div className="mt-6 space-y-5">
          <div className="surface-card flex flex-col gap-3 p-5 lg:flex-row lg:items-end">
            <form onSubmit={handleAddStudent} className="flex flex-1 flex-wrap items-end gap-2">
              <div className="min-w-[160px] flex-1">
                <label htmlFor="stu-name" className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Student Name
                </label>
                <input
                  id="stu-name"
                  name="stu-name"
                  type="text"
                  required
                  value={singleName}
                  onChange={(e) => setSingleName(e.target.value)}
                  placeholder="Riya Patel"
                  className="mt-1 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2 text-xs font-medium outline-none focus:border-[var(--amber-500)]"
                />
              </div>
              <div className="min-w-[180px] flex-1">
                <label htmlFor="stu-email" className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Email (Optional)
                </label>
                <input
                  id="stu-email"
                  name="stu-email"
                  type="email"
                  value={singleEmail}
                  onChange={(e) => setSingleEmail(e.target.value)}
                  placeholder="riya@school.edu"
                  className="mt-1 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2 text-xs font-medium outline-none focus:border-[var(--amber-500)]"
                />
              </div>
              <button type="submit" className="btn-pill-primary px-5 py-2 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Add Student
              </button>
            </form>
            <button
              type="button"
              onClick={() => setCsvOpen((v) => !v)}
              className="btn-pill-secondary px-4 py-2 text-xs shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              Bulk CSV Import
            </button>
          </div>

          {csvOpen && (
            <div className="surface-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-[var(--text-primary)]">
                  Paste or Upload CSV (<code className="font-typing font-bold">Name, Email</code>)
                </span>
                <label className="btn-pill-subtle px-3.5 py-1.5 text-xs cursor-pointer">
                  Choose CSV File
                  <input type="file" accept=".csv,.txt" className="hidden" onChange={handleCsvFile} />
                </label>
              </div>
              <textarea
                id="csv-roster-input"
                name="csv-roster-input"
                rows={4}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={"Name, Email\nAarav Sharma, aarav@school.edu\nMaya Nair, maya@school.edu"}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 font-typing text-xs outline-none focus:border-[var(--amber-500)]"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setCsvOpen(false)} className="btn-pill-subtle px-4 py-2 text-xs">
                  Cancel
                </button>
                <button type="button" onClick={() => void handleImportCsv()} className="btn-pill-primary px-5 py-2 text-xs">
                  Import {parseCsvStudents(csvText).length} Students
                </button>
              </div>
            </div>
          )}

          <div className="surface-card overflow-hidden">
            {room.students.length === 0 ? (
              <div className="p-10 text-center text-sm text-[var(--text-muted)]">
                No students yet. Add individually, import a CSV roster, or share join code{" "}
                <strong className="font-typing text-[var(--text-primary)]">{room.joinCode}</strong>.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    <tr>
                      <th className="px-5 py-3">Student</th>
                      <th className="px-5 py-3">Email</th>
                      <th className="px-5 py-3">Best WPM</th>
                      <th className="px-5 py-3">Accuracy</th>
                      <th className="px-5 py-3">Drills</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {room.students.map((s) => (
                      <tr key={s.id} className="hover:bg-[var(--bg-amber-soft)]/35">
                        <td className="px-5 py-3.5 font-bold text-[var(--text-primary)]">{s.name}</td>
                        <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                          {s.email || "—"}
                        </td>
                        <td className="px-5 py-3.5 font-extrabold text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                          {s.bestWpm} WPM
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-[var(--success)]">
                          {s.avgAccuracy > 0 ? `${s.avgAccuracy}%` : "—"}
                        </td>
                        <td className="px-5 py-3.5 text-xs font-bold text-[var(--text-muted)]">
                          {s.drillsDone}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            aria-label={`Remove ${s.name}`}
                            onClick={() => handleRemoveStudent(s.id)}
                            className="rounded-full p-1.5 text-[var(--text-muted)] hover:bg-[var(--error-soft)] hover:text-[var(--error)] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ASSIGNMENTS */}
      {tab === "assignments" && (
        <div className="mt-6 space-y-5">
          <form onSubmit={handleAddAssignment} className="surface-card grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
            <div className="lg:col-span-2">
              <label htmlFor="asg-title" className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Assignment Title
              </label>
              <input
                id="asg-title"
                name="asg-title"
                type="text"
                required
                value={assignTitle}
                onChange={(e) => setAssignTitle(e.target.value)}
                placeholder="Week 1: Home Row Mastery"
                className="mt-1 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2 text-xs font-medium outline-none focus:border-[var(--amber-500)]"
              />
            </div>
            <div>
              <label htmlFor="asg-course" className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Course
              </label>
              <select
                id="asg-course"
                name="asg-course"
                value={assignCourse}
                onChange={(e) => setAssignCourse(e.target.value)}
                className="mt-1 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs font-medium outline-none focus:border-[var(--amber-500)]"
              >
                {COURSES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.shortTitle}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <div className="w-1/2">
                <label htmlFor="asg-wpm" className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  WPM
                </label>
                <input
                  id="asg-wpm"
                  type="number"
                  min={10}
                  max={150}
                  value={assignWpm}
                  onChange={(e) => setAssignWpm(Number(e.target.value))}
                  className="mt-1 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs font-bold outline-none"
                />
              </div>
              <div className="w-1/2">
                <label htmlFor="asg-acc" className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Acc %
                </label>
                <input
                  id="asg-acc"
                  type="number"
                  min={70}
                  max={100}
                  value={assignAcc}
                  onChange={(e) => setAssignAcc(Number(e.target.value))}
                  className="mt-1 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs font-bold outline-none"
                />
              </div>
            </div>
            <div>
              <button type="submit" className="btn-pill-primary w-full py-2 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Assign
              </button>
            </div>
            <div className="sm:col-span-2 lg:col-span-2">
              <label htmlFor="asg-due" className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Due Date (Optional)
              </label>
              <input
                id="asg-due"
                type="date"
                value={assignDue}
                onChange={(e) => setAssignDue(e.target.value)}
                className="mt-1 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2 text-xs outline-none"
              />
            </div>
          </form>

          {room.assignments.length === 0 ? (
            <div className="surface-card p-10 text-center text-sm text-[var(--text-muted)]">
              No assignments yet. Assign a course above to set speed and accuracy goals.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {room.assignments.map((a) => {
                const course = COURSES.find((c) => c.slug === a.courseSlug);
                return (
                  <div key={a.id} className="surface-card flex items-start justify-between gap-4 p-5">
                    <div>
                      <span className="rounded-full bg-[var(--bg-amber-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--amber-700)] dark:text-[var(--amber-400)]">
                        {course?.shortTitle ?? a.courseSlug}
                      </span>
                      <h3 className="mt-2 text-lg font-extrabold text-[var(--text-primary)]">
                        {a.title}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Goal: <strong>{a.targetWpm} WPM</strong> · <strong>{a.targetAccuracy}%</strong> accuracy
                        {a.dueDate ? ` · Due ${a.dueDate}` : ""}
                      </p>
                      <Link
                        href={`/courses/${a.courseSlug}`}
                        className="mt-3 inline-block text-xs font-bold text-[var(--amber-600)] hover:underline dark:text-[var(--amber-400)]"
                      >
                        Open course →
                      </Link>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${a.title}`}
                      onClick={() => handleRemoveAssignment(a.id)}
                      className="rounded-full p-1.5 text-[var(--text-muted)] hover:bg-[var(--error-soft)] hover:text-[var(--error)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: JOIN & SHARE */}
      {tab === "share" && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="surface-card p-6">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
              Student Join Link
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Share this link or 6-character code so students can join instantly.
            </p>
            <div className="mt-4 rounded-2xl border border-[var(--amber-500)]/50 bg-[var(--bg-amber-soft)] p-5 text-center">
              <div className="font-typing text-4xl font-extrabold tracking-[0.2em] text-[var(--text-primary)]">
                {room.joinCode}
              </div>
              <button
                type="button"
                onClick={() => void copyJoinLink()}
                className="btn-pill-primary mt-4 px-5 py-2 text-xs"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedLink ? "Join Link Copied!" : "Copy Join Link"}
              </button>
            </div>
          </div>

          <div className="surface-card p-6">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
              Google Classroom Roster Tip
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              Export your class roster from Google Classroom (or any spreadsheet) as a CSV with
              columns <code className="font-typing font-bold">Name, Email</code>, then paste or
              upload it in the <strong>Students</strong> tab using <strong>Bulk CSV Import</strong>.
              Direct Google OAuth sync can be layered on later once your OAuth credentials are
              verified.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
