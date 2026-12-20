import React from "react";
import { TeachersClient } from "@/components/TeachersClient";

export const metadata = {
  title: "Teacher Classrooms — Typing Master Pro",
  description:
    "Create unlimited free typing classes, import student CSV rosters, assign courses, and export progress reports.",
};

export default function TeachersPage() {
  return <TeachersClient />;
}
