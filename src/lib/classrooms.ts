"use client";

export interface ClassroomStudent {
  id: string;
  name: string;
  email: string;
  bestWpm: number;
  avgAccuracy: number;
  drillsDone: number;
  certsCount: number;
  joinedAt: string;
  source: "csv" | "joined";
}

export interface ClassroomAssignment {
  id: string;
  title: string;
  courseSlug: string;
  targetWpm: number;
  targetAccuracy: number;
  dueDate: string | null;
  createdAt: string;
}

export interface Classroom {
  id: string;
  name: string;
  gradeLevel: string;
  description: string;
  joinCode: string;
  students: ClassroomStudent[];
  assignments: ClassroomAssignment[];
  createdAt: string;
}

export const CLASSROOMS_STORAGE_KEY = "typing-master-pro-classrooms-v1";

export function makeJoinCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function loadLocalClassrooms(): Classroom[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CLASSROOMS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalClassrooms(rooms: Classroom[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CLASSROOMS_STORAGE_KEY, JSON.stringify(rooms));
  } catch {
    // ignore
  }
}

export function parseCsvStudents(csvText: string): { name: string; email: string }[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const out: { name: string; email: string }[] = [];

  lines.forEach((line, idx) => {
    const parts = line.split(/[,\t;]+/).map((p) => p.replace(/^"|"$/g, "").trim());
    if (!parts[0]) return;
    // Skip header row
    if (
      idx === 0 &&
      (parts[0].toLowerCase() === "name" ||
        parts[0].toLowerCase() === "student" ||
        parts[0].toLowerCase() === "student name")
    ) {
      return;
    }
    const name = parts[0];
    const email = parts[1] ?? "";
    out.push({ name, email });
  });

  return out;
}

export function exportClassroomCsv(room: Classroom): void {
  const header = ["Name", "Email", "Best WPM", "Avg Accuracy %", "Drills Done", "Certificates"];
  const rows = room.students.map((s) => [
    `"${s.name.replace(/"/g, '""')}"`,
    `"${s.email.replace(/"/g, '""')}"`,
    String(s.bestWpm),
    String(s.avgAccuracy),
    String(s.drillsDone),
    String(s.certsCount),
  ]);
  const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${room.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-report.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
