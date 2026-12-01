"use client";

import { useOpenEmployerSummary } from "@/components/layout/EmployerInviteContext";
import { ActionBanner } from "@/components/patterns/ActionBanner";

/** Client trigger connecting Analytics' Download Employer Summary banner to the shell export modal. */
export function EmployerSummaryBanner() {
  const openEmployerSummary = useOpenEmployerSummary();

  return (
    <ActionBanner
      title="Download Employer Summary"
      description="Export aggregate benefit performance for internal reporting."
      ctaLabel="Download Summary"
      onClick={openEmployerSummary ?? undefined}
      href="/analytics"
      variant="wide"
      artwork="summary"
    />
  );
}
