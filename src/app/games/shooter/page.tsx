import React from "react";
import { WordShooterClient } from "@/components/WordShooterClient";

export const metadata = {
  title: "Word Shooter Game — Typing Master Pro",
  description:
    "Fast-paced arcade typing game. Shoot down incoming words, chain golden bonus streaks, and trigger Blast Waves.",
};

export default function WordShooterPage() {
  return <WordShooterClient />;
}
