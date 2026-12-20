import React from "react";
import { CoursesCatalogClient } from "@/components/CoursesCatalogClient";

export const metadata = {
  title: "Typing Courses — Typing Master Pro",
  description:
    "Explore structured touch-typing courses across QWERTY, AZERTY, Dvorak, QWERTZ, and code symbols.",
};

export default function CoursesPage() {
  return <CoursesCatalogClient />;
}
