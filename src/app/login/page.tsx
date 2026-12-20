import React from "react";
import { AuthFormClient } from "@/components/AuthFormClient";

export const metadata = {
  title: "Log In — Typing Master Pro",
  description: "Sign in to sync your typing progress, streaks, coins, and certificates.",
};

export default function LoginPage() {
  return <AuthFormClient mode="login" />;
}
