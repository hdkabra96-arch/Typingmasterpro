import React from "react";
import { AuthFormClient } from "@/components/AuthFormClient";

export const metadata = {
  title: "Sign Up — Typing Master Pro",
  description: "Create a free Typing Master Pro account to sync your progress across devices.",
};

export default function SignupPage() {
  return <AuthFormClient mode="signup" />;
}
