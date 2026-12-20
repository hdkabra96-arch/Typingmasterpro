"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  Check,
  Download,
  ExternalLink,
  Lock,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  TIER_RULES,
  downloadCertificatePng,
  formatDateLong,
  generateCertificateId,
} from "@/lib/certificates";
import { LANGUAGE_OPTIONS } from "@/lib/passages-data";
import { LAYOUT_LABELS } from "@/lib/keyboard-data";
import { useProgress } from "@/lib/progress-context";
import { CertificateRecord, TestRecord } from "@/lib/types";

export function CertificatesHubClient() {
  const { progress, hydrated, user, saveCertificate } = useProgress();
  const router = useRouter();
  const [lookupId, setLookupId] = useState("");
  const [pendingTest, setPendingTest] = useState<TestRecord | null>(null);
  const [claimName, setClaimName] = useState("");
  const [claimedNow, setClaimedNow] = useState<CertificateRecord | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("tmp-pending-cert");
      if (raw) {
        setPendingTest(JSON.parse(raw) as TestRecord);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (progress.settings.displayName && progress.settings.displayName !== "Learner") {
      setClaimName(progress.settings.displayName);
    }
  }, [progress.settings.displayName]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupId.trim().toUpperCase();
    if (!cleaned) return;
    router.push(`/certificates/${cleaned}`);
  };

  const handleClaimPending = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingTest || !user) return;
    const langObj = LANGUAGE_OPTIONS.find((l) => l.code === pendingTest.language);
    const cert: CertificateRecord = {
      id: generateCertificateId(pendingTest.language),
      recipientName: claimName.trim() || progress.settings.displayName || "Dedicated Learner",
      tier: pendingTest.tier,
      wpm: pendingTest.wpm,
      cpm: pendingTest.cpm,
      accuracy: pendingTest.accuracy,
      durationSec: pendingTest.durationSec,
      errors: pendingTest.errors,
      languageLabel: langObj?.label ?? "English",
      layoutLabel: LAYOUT_LABELS[pendingTest.layout],
      issuedAt: new Date().toISOString(),
    };
    const ok = saveCertificate(cert);
    if (ok) {
      setClaimedNow(cert);
      setPendingTest(null);
      try {
        sessionStorage.removeItem("tmp-pending-cert");
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="eyebrow-pill">100% Free · Account Required</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Typing Speed <span className="text-[var(--amber-500)]">Certificates</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
          Sign in to claim free, downloadable, and publicly verifiable certificates after completing
          any timed typing test.
        </p>

        {/* Verify lookup form */}
        <form
          onSubmit={handleLookup}
          className="mx-auto mt-8 flex max-w-md items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 shadow-sm"
        >
          <Search className="ml-3 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          <input
            id="verify-cert-id"
            name="verify-cert-id"
            type="text"
            aria-label="Certificate ID to verify"
            value={lookupId}
            onChange={(e) => setLookupId(e.target.value)}
            placeholder="Verify ID (e.g. TMP-482910-EN)"
            className="w-full bg-transparent px-1 py-2 text-sm font-medium text-[var(--text-primary)] outline-none"
          />
          <button type="submit" className="btn-pill-primary shrink-0 px-5 py-2 text-xs">
            Verify
          </button>
        </form>
      </div>

      {/* Pending Certificate Claim (after user signs in!) */}
      {user && pendingTest && (
        <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-[var(--amber-500)]/60 bg-[var(--bg-amber-soft)] p-6">
          <form onSubmit={handleClaimPending} className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--amber-700)] dark:text-[var(--amber-400)]">
                Claim your recent {TIER_RULES[pendingTest.tier].label} result ({pendingTest.wpm} WPM · {pendingTest.accuracy}%)
              </div>
              <input
                id="claim-pending-name"
                name="claim-pending-name"
                type="text"
                required
                value={claimName}
                onChange={(e) => setClaimName(e.target.value)}
                placeholder="Full name for certificate"
                className="mt-2 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold outline-none focus:border-[var(--amber-500)]"
              />
            </div>
            <button type="submit" className="btn-pill-primary px-6 py-2.5 text-sm">
              <Award className="h-4 w-4" />
              Issue Now
            </button>
          </form>
        </div>
      )}

      {claimedNow && (
        <div className="mx-auto mt-6 max-w-3xl flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--success)]/50 bg-[var(--success-soft)] px-5 py-4">
          <div className="flex items-center gap-2.5 text-sm font-bold text-[var(--success)]">
            <Check className="h-4 w-4" />
            Certificate {claimedNow.id} issued for {claimedNow.recipientName}!
          </div>
          <Link href={`/certificates/${claimedNow.id}`} className="btn-pill-primary px-4 py-2 text-xs">
            View Certificate
          </Link>
        </div>
      )}

      {/* Login reminder banner for guests */}
      {hydrated && !user && (
        <div className="mx-auto mt-8 flex max-w-4xl flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--amber-500)]/45 bg-[var(--bg-amber-soft)] px-5 py-4 sm:flex-row sm:flex-nowrap sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--amber-500)] text-white">
              <Lock className="h-4 w-4" />
            </span>
            <div className="text-sm">
              <strong className="text-[var(--text-primary)]">Login required to earn certificates.</strong>{" "}
              <span className="text-[var(--text-secondary)]">
                All certificates are 100% free once you sign in.
              </span>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/login" className="btn-pill-primary px-5 py-2 text-xs">
              Log In
            </Link>
            <Link href="/signup" className="btn-pill-secondary px-5 py-2 text-xs">
              Sign Up Free
            </Link>
          </div>
        </div>
      )}

      {/* Tier Cards */}
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {(["bronze", "silver", "gold", "platinum"] as const).map((tierKey) => {
          const t = TIER_RULES[tierKey];
          return (
            <div key={tierKey} className="surface-card flex flex-col justify-between p-6">
              <div>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider"
                  style={{ backgroundColor: t.badgeBg, color: t.badgeText }}
                >
                  <Award className="h-3.5 w-3.5" />
                  {t.label}
                </span>
                <h2 className="mt-4 text-xl font-extrabold text-[var(--text-primary)]">
                  {t.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {t.description}
                </p>
              </div>
              <div className="mt-5 border-t border-[var(--border-subtle)] pt-3 text-sm font-extrabold text-[var(--amber-600)] dark:text-[var(--amber-400)]">
                {t.minWpm === 0
                  ? "Any completed test"
                  : `${t.minWpm}+ WPM · ${t.minAccuracy}% acc`}
              </div>
            </div>
          );
        })}
      </div>

      {/* Earned Certificates */}
      <div className="mt-14">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">
            Your Earned Certificates
          </h2>
          <Link href="/typing-test" className="btn-pill-primary px-5 py-2.5 text-sm">
            Take Speed Test
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {!hydrated ? (
          <div className="surface-card mt-5 p-8 text-center text-sm text-[var(--text-muted)]">
            Loading saved certificates…
          </div>
        ) : progress.certificates.length === 0 ? (
          <div className="surface-card mt-5 p-10 text-center">
            <Award className="mx-auto h-10 w-10 text-[var(--amber-500)]" />
            <h3 className="mt-3 text-lg font-extrabold text-[var(--text-primary)]">
              No certificates yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-secondary)]">
              {user
                ? "Complete a 1, 2, or 5 minute typing test and enter your name on the results screen to issue your first free certificate."
                : "Sign in first, then complete a 1, 2, or 5 minute typing test to earn your first free verified certificate."}
            </p>
            <Link
              href={user ? "/typing-test" : "/login"}
              className="btn-pill-secondary mt-6 px-6 py-2.5 text-sm"
            >
              {user ? "Start First Test" : "Log In to Get Started"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {progress.certificates.map((cert) => {
              const t = TIER_RULES[cert.tier];
              return (
                <div key={cert.id} className="surface-card flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider"
                        style={{ backgroundColor: t.badgeBg, color: t.badgeText }}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {t.label}
                      </span>
                      <span className="font-typing text-xs font-bold text-[var(--text-muted)]">
                        {cert.id}
                      </span>
                    </div>
                    <h3 className="mt-3 text-xl font-extrabold text-[var(--text-primary)]">
                      {cert.recipientName}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {cert.languageLabel} ({cert.layoutLabel}) · {formatDateLong(cert.issuedAt)}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3 text-sm font-extrabold">
                      <span>{cert.wpm} WPM</span>
                      <span className="text-[var(--border-subtle)]">|</span>
                      <span>{cert.cpm} CPM</span>
                      <span className="text-[var(--border-subtle)]">|</span>
                      <span className="text-[var(--success)]">{cert.accuracy}%</span>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
                    <button
                      type="button"
                      onClick={() => downloadCertificatePng(cert)}
                      className="btn-pill-primary px-4 py-2 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download PNG
                    </button>
                    <Link
                      href={`/certificates/${cert.id}`}
                      className="btn-pill-secondary px-4 py-2 text-xs"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      View / Print
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
