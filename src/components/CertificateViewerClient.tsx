"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Award, Cloud, Download, Printer, ShieldCheck } from "lucide-react";
import { TIER_RULES, downloadCertificatePng, formatDateLong } from "@/lib/certificates";
import { useProgress } from "@/lib/progress-context";
import { CertificateRecord } from "@/lib/types";

export function CertificateViewerClient({
  id,
  serverCert,
}: {
  id: string;
  serverCert?: CertificateRecord | null;
}) {
  const { progress, hydrated } = useProgress();
  const localCert = progress.certificates.find((c) => c.id.toUpperCase() === id.toUpperCase());
  const cert = serverCert ?? localCert;

  if (!serverCert && !hydrated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm text-[var(--text-muted)]">
        Checking certificate record…
      </div>
    );
  }

  if (!cert) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="surface-card p-10">
          <Award className="mx-auto h-10 w-10 text-[var(--amber-500)]" />
          <h1 className="mt-4 text-2xl font-extrabold text-[var(--text-primary)]">
            Certificate Not Found
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            No record with ID <span className="font-typing font-bold">{id}</span> was found in the
            public Supabase registry or this browser.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/certificates" className="btn-pill-secondary px-5 py-2.5 text-sm">
              <ArrowLeft className="h-4 w-4" />
              All Certificates
            </Link>
            <Link href="/typing-test" className="btn-pill-primary px-5 py-2.5 text-sm">
              Take Speed Test
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tier = TIER_RULES[cert.tier];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/certificates"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--amber-600)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Certificates
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {serverCert && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--success-soft)] px-3 py-1.5 text-xs font-bold text-[var(--success)]">
              <Cloud className="h-3.5 w-3.5" />
              Verified in Supabase
            </span>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-pill-secondary px-5 py-2.5 text-xs"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={() => downloadCertificatePng(cert)}
            className="btn-pill-primary px-5 py-2.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Download PNG
          </button>
        </div>
      </div>

      {/* Ornate Printable Certificate */}
      <div
        id="printable-certificate"
        className="mt-6 rounded-[2rem] border-4 border-[var(--amber-500)] bg-[#FFFBF5] p-6 text-[#1A1714] shadow-[var(--shadow-card)] sm:p-12"
      >
        <div className="rounded-3xl border border-[#E9DFD0] p-6 text-center sm:p-10">
          <div className="flex flex-col items-center">
            <span
              className="flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-extrabold text-white shadow-md"
              style={{
                background: "linear-gradient(135deg, #e5a93f 0%, #c4821e 100%)",
              }}
            >
              TM
            </span>
            <span className="mt-3 text-sm font-extrabold tracking-[0.2em] text-[#1A1714]">
              TYPING MASTER PRO
            </span>
            <span
              className="mt-5 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.14em]"
              style={{ backgroundColor: tier.badgeBg, color: tier.badgeText }}
            >
              <ShieldCheck className="h-4 w-4" />
              {tier.label} Certificate · {tier.title}
            </span>
          </div>

          <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Certificate of Typing Speed
          </h1>
          <p className="mt-4 text-sm font-medium text-[#6C6458]">
            This officially certifies that
          </p>
          <div className="mt-2 text-4xl font-extrabold text-[#D4912A] sm:text-6xl">
            {cert.recipientName}
          </div>
          <div className="mx-auto mt-5 h-px max-w-md bg-[#E9DFD0]" />
          <p className="mx-auto mt-4 max-w-xl text-sm text-[#524B42]">
            successfully completed the{" "}
            <strong>
              {cert.languageLabel} ({cert.layoutLabel})
            </strong>{" "}
            timed touch-typing examination with verified accuracy and speed.
          </p>

          <div className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Speed", value: `${cert.wpm} WPM` },
              { label: "Char / Min", value: `${cert.cpm}` },
              { label: "Accuracy", value: `${cert.accuracy}%` },
              { label: "Duration", value: `${Math.round(cert.durationSec / 60)} min` },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-[#E9DFD0] bg-white px-4 py-4 shadow-sm"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#7C7368]">
                  {s.label}
                </div>
                <div className="mt-1 text-2xl font-extrabold text-[#1A1714]">{s.value}</div>
              </div>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#E9DFD0] pt-6 text-left sm:grid-cols-3 sm:text-center">
            <div className="sm:text-left">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#7C7368]">
                Issued On
              </div>
              <div className="mt-1 text-sm font-bold text-[#1A1714]">
                {formatDateLong(cert.issuedAt)}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#7C7368]">
                Verification ID
              </div>
              <div className="mt-1 font-typing text-sm font-bold text-[#D4912A]">{cert.id}</div>
            </div>
            <div className="sm:text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#7C7368]">
                Authorized By
              </div>
              <div className="mt-1 font-serif text-base font-bold italic text-[#1A1714]">
                Typing Master Pro
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
