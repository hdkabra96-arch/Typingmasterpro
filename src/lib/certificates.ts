import { CertificateRecord, CertificateTier } from "./types";

export const TIER_RULES: Record<
  CertificateTier,
  {
    label: string;
    title: string;
    minWpm: number;
    minCpm: number;
    minAccuracy: number;
    accent: string;
    gradientFrom: string;
    gradientTo: string;
    badgeBg: string;
    badgeText: string;
    description: string;
  }
> = {
  platinum: {
    label: "Platinum",
    title: "Expert Level",
    minWpm: 70,
    minCpm: 350,
    minAccuracy: 99.5,
    accent: "#5C6B7A",
    gradientFrom: "#4B5563",
    gradientTo: "#1F2937",
    badgeBg: "#E5E7EB",
    badgeText: "#1F2937",
    description: "Top-tier precision and effortless speed suited for executive and high-volume roles.",
  },
  gold: {
    label: "Gold",
    title: "Professional Level",
    minWpm: 50,
    minCpm: 250,
    minAccuracy: 98.7,
    accent: "#D4912A",
    gradientFrom: "#E5A93F",
    gradientTo: "#B37416",
    badgeBg: "#FDF1DC",
    badgeText: "#8C5811",
    description: "Fast, reliable fluency ideal for software engineers, writers, and analysts.",
  },
  silver: {
    label: "Silver",
    title: "Confident Level",
    minWpm: 40,
    minCpm: 200,
    minAccuracy: 96,
    accent: "#8A94A0",
    gradientFrom: "#9CA3AF",
    gradientTo: "#6B7280",
    badgeBg: "#F3F4F6",
    badgeText: "#374151",
    description: "Solid touch-typing command for everyday communication and office workflows.",
  },
  bronze: {
    label: "Bronze",
    title: "Foundation Level",
    minWpm: 0,
    minCpm: 0,
    minAccuracy: 0,
    accent: "#B46A3B",
    gradientFrom: "#C98251",
    gradientTo: "#945026",
    badgeBg: "#F8E5D8",
    badgeText: "#7C3F1A",
    description: "Verified completion milestone — keep practicing to reach Silver, Gold, and Platinum.",
  },
};

export function evaluateTier(wpm: number, accuracy: number): CertificateTier {
  if (wpm >= 70 && accuracy >= 99.5) return "platinum";
  if (wpm >= 50 && accuracy >= 98.7) return "gold";
  if (wpm >= 40 && accuracy >= 96) return "silver";
  return "bronze";
}

export function generateCertificateId(langCode: string): string {
  const num = Math.floor(100000 + Math.random() * 899999);
  return `TMP-${num}-${langCode.toUpperCase()}`;
}

export function formatDateLong(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export function downloadCertificatePng(cert: CertificateRecord): void {
  const width = 1600;
  const height = 1130;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const tier = TIER_RULES[cert.tier];

  // Cream background
  ctx.fillStyle = "#FFFBF5";
  ctx.fillRect(0, 0, width, height);

  // Subtle corner glow
  const grad = ctx.createRadialGradient(width / 2, 120, 40, width / 2, 120, 800);
  grad.addColorStop(0, "rgba(229, 169, 63, 0.16)");
  grad.addColorStop(1, "rgba(255, 251, 245, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Outer ornate border
  ctx.strokeStyle = "#D4912A";
  ctx.lineWidth = 8;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  ctx.strokeStyle = "#E9DFD0";
  ctx.lineWidth = 3;
  ctx.strokeRect(68, 68, width - 136, height - 136);

  // Top brand pill
  ctx.fillStyle = "#D4912A";
  ctx.beginPath();
  ctx.roundRect(width / 2 - 42, 120, 84, 84, 18);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 36px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TM", width / 2, 163);

  ctx.fillStyle = "#1A1714";
  ctx.font = "800 26px sans-serif";
  ctx.fillText("TYPING MASTER PRO", width / 2, 244);

  // Tier pill
  ctx.fillStyle = tier.badgeBg;
  ctx.beginPath();
  ctx.roundRect(width / 2 - 140, 282, 280, 48, 24);
  ctx.fill();
  ctx.fillStyle = tier.badgeText;
  ctx.font = "700 20px sans-serif";
  ctx.fillText(`${tier.label.toUpperCase()} CERTIFICATE`, width / 2, 307);

  // Heading
  ctx.fillStyle = "#1A1714";
  ctx.font = "800 56px sans-serif";
  ctx.fillText("Certificate of Typing Speed", width / 2, 410);

  ctx.fillStyle = "#6C6458";
  ctx.font = "500 24px sans-serif";
  ctx.fillText("This officially certifies that", width / 2, 476);

  // Recipient name
  ctx.fillStyle = "#D4912A";
  ctx.font = "800 68px sans-serif";
  ctx.fillText(cert.recipientName || "Dedicated Learner", width / 2, 560);

  // Divider line
  ctx.strokeStyle = "#E9DFD0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(420, 616);
  ctx.lineTo(width - 420, 616);
  ctx.stroke();

  ctx.fillStyle = "#524B42";
  ctx.font = "500 23px sans-serif";
  ctx.fillText(
    `completed the ${cert.languageLabel} (${cert.layoutLabel}) touch-typing test with verified results`,
    width / 2,
    662
  );

  // Metrics row
  const stats = [
    { label: "SPEED", value: `${cert.wpm} WPM` },
    { label: "CHAR / MIN", value: `${cert.cpm} CPM` },
    { label: "ACCURACY", value: `${cert.accuracy}%` },
    { label: "DURATION", value: `${Math.round(cert.durationSec / 60)} min` },
  ];
  const cardW = 240;
  const gap = 32;
  const startX = (width - (cardW * 4 + gap * 3)) / 2;
  stats.forEach((s, idx) => {
    const x = startX + idx * (cardW + gap);
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#E9DFD0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, 725, cardW, 130, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#7C7368";
    ctx.font = "700 16px sans-serif";
    ctx.fillText(s.label, x + cardW / 2, 764);

    ctx.fillStyle = "#1A1714";
    ctx.font = "800 34px sans-serif";
    ctx.fillText(s.value, x + cardW / 2, 815);
  });

  // Footer signatures
  ctx.textAlign = "left";
  ctx.fillStyle = "#7C7368";
  ctx.font = "600 16px sans-serif";
  ctx.fillText("ISSUED ON", 160, 960);
  ctx.fillStyle = "#1A1714";
  ctx.font = "700 22px sans-serif";
  ctx.fillText(formatDateLong(cert.issuedAt), 160, 995);

  ctx.textAlign = "center";
  ctx.fillStyle = "#7C7368";
  ctx.font = "600 16px sans-serif";
  ctx.fillText("CERTIFICATE ID", width / 2, 960);
  ctx.fillStyle = "#D4912A";
  ctx.font = "700 22px monospace";
  ctx.fillText(cert.id, width / 2, 995);

  ctx.textAlign = "right";
  ctx.fillStyle = "#7C7368";
  ctx.font = "600 16px sans-serif";
  ctx.fillText("VERIFIED BY", width - 160, 960);
  ctx.fillStyle = "#1A1714";
  ctx.font = "italic 700 24px Georgia, serif";
  ctx.fillText("Typing Master Pro", width - 160, 995);

  const link = document.createElement("a");
  link.download = `typing-certificate-${cert.id}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
