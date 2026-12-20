import React from "react";
import { ClassroomDetailClient } from "@/components/ClassroomDetailClient";

export const metadata = {
  title: "Classroom Dashboard — Typing Master Pro",
  description: "Manage students, CSV rosters, assignments, and reports for your free typing class.",
};

export default async function ClassroomDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ClassroomDetailClient id={id} />;
}
