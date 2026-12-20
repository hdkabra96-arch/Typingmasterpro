import React from "react";
import { KeyboardTesterClient } from "@/components/KeyboardTesterClient";

export const metadata = {
  title: "Interactive Keyboard Test — Typing Master Pro",
  description:
    "Test every key on your macOS or Windows keyboard across full-size, TKL, and compact layouts with 9 mechanical sound packs.",
};

export default function KeyboardTestPage() {
  return <KeyboardTesterClient />;
}
