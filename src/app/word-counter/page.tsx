import React from "react";
import { WordCounterClient } from "@/components/WordCounterClient";

export const metadata = {
  title: "Word & Character Counter — Typing Master Pro",
  description:
    "Count words, characters with and without spaces, sentences, paragraphs, reading time, and top keywords in real time.",
};

export default function WordCounterPage() {
  return <WordCounterClient />;
}
