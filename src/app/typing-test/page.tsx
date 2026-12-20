import React from "react";
import { TypingTestClient } from "@/components/TypingTestClient";

export const metadata = {
  title: "Typing Speed Test — Typing Master Pro",
  description:
    "Measure your WPM, CPM, and accuracy with 1, 2, or 5 minute typing tests across multiple languages and layouts.",
};

export default function TypingTestPage() {
  return <TypingTestClient />;
}
