import React from "react";
import { CertificatesHubClient } from "@/components/CertificatesHubClient";

export const metadata = {
  title: "Typing Certificates — Typing Master Pro",
  description:
    "View, verify, print, and download your Bronze, Silver, Gold, and Platinum typing speed certificates.",
};

export default function CertificatesPage() {
  return <CertificatesHubClient />;
}
