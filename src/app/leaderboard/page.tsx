import React from "react";
import { LeaderboardClient, LeaderboardRow } from "@/components/LeaderboardClient";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Global Leaderboard — Typing Master Pro",
  description: "Top verified typing speeds and accuracy scores powered by Supabase.",
};

export default async function LeaderboardPage() {
  const supabaseReady = isSupabaseConfigured();
  let serverRows: LeaderboardRow[] = [];

  if (supabaseReady) {
    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("public_leaderboard")
        .select("*")
        .order("wpm", { ascending: false })
        .limit(50);
      if (data) serverRows = data as LeaderboardRow[];
    }
  }

  return <LeaderboardClient serverRows={serverRows} supabaseReady={supabaseReady} />;
}
