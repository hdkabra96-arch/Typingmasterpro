import React from "react";
import { AccountClient } from "@/components/AccountClient";

export const metadata = {
  title: "Account & Cloud Sync — Typing Master Pro",
  description: "Manage your Typing Master Pro profile, stats, and Supabase cloud sync.",
};

export default function AccountPage() {
  return <AccountClient />;
}
