import React from "react";
import type { Metadata } from "next";
import { CertificateViewerClient } from "@/components/CertificateViewerClient";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { CertificateRecord, CertificateTier } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Certificate ${id.toUpperCase()} — Typing Master Pro`,
    description: `Verify Typing Master Pro certificate ${id.toUpperCase()}.`,
  };
}

export default async function CertificateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let serverCert: CertificateRecord | null = null;

  const supabase = await getSupabaseServerClient();
  if (supabase) {
    const { data } = await supabase
      .from("certificates")
      .select("*")
      .eq("id", id.toUpperCase())
      .maybeSingle();

    if (data) {
      serverCert = {
        id: data.id,
        recipientName: data.recipient_name,
        tier: (data.tier as CertificateTier) ?? "bronze",
        wpm: data.wpm,
        cpm: data.cpm,
        accuracy: Number(data.accuracy),
        durationSec: data.duration_sec,
        errors: data.errors,
        languageLabel: data.language_label,
        layoutLabel: data.layout_label,
        issuedAt: data.issued_at,
      };
    }
  }

  return <CertificateViewerClient id={id} serverCert={serverCert} />;
}
