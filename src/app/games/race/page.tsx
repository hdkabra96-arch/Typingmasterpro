import React from "react";
import { SpeedRaceClient } from "@/components/SpeedRaceClient";

export const metadata = {
  title: "Speed Race Game — Typing Master Pro",
  description:
    "Race against pacer bots at Easy, Medium, or Hard WPM speeds to boost your typing rhythm.",
};

export default function SpeedRacePage() {
  return <SpeedRaceClient />;
}
