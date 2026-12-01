import type { EmployerPrivacySafeguardsData } from "@/types/employerPrivacy";

export const employerPrivacyFixture: EmployerPrivacySafeguardsData = {
  heading: "Employee Data Privacy & Security Safeguards",
  subtitle:
    "How Samata Health protects roster uploads, employee invitations, and anonymized care utilization telemetry.",
  updatedAt: "Effective May 2026 · Reviewed quarterly",
  complianceBadges: [
    { label: "HIPAA Compliant", tone: "success" },
    { label: "SOC 2 Type II Audited", tone: "info" },
    { label: "TLS 1.3 & AES-256", tone: "plain" },
  ],
  controls: [
    {
      id: "ctrl-encryption",
      title: "Encrypted Roster Ingestion",
      summary:
        "All individual invitations and bulk XLSX, XLSM, or CSV uploads are encrypted in transit via TLS 1.3 and encrypted at rest using AES-256 with managed key rotation.",
      badge: "In Transit & At Rest",
      tone: "success",
      icon: "lock",
    },
    {
      id: "ctrl-anonymity",
      title: "Strict Care Confidentiality",
      summary:
        "Employer dashboards receive aggregate utilization metrics only. Individual therapy notes, clinical intake responses, and session details are never exposed to employers.",
      badge: "Zero PHI Exposure",
      tone: "info",
      icon: "check-verified-01",
    },
    {
      id: "ctrl-access",
      title: "Role-Based Access & Audit Trail",
      summary:
        "Roster changes, HRIS sync runs, and invitation triggers are scoped to authorized workspace admins and logged in immutable audit records.",
      badge: "Least Privilege",
      tone: "plain",
      icon: "clipboard",
    },
    {
      id: "ctrl-validation",
      title: "Schema & Integrity Validation",
      summary:
        "Uploaded roster files are validated for required fields (first name, last name, email, employment type, location) and sanitized before provisioning benefits.",
      badge: "Automated Checks",
      tone: "success",
      icon: "check-done-01",
    },
  ],
  handlingRules: [
    {
      id: "rule-roster",
      scope: "Employee Directory & Roster CSVs",
      protection: "Validated, encrypted at rest, scoped to workspace admins",
      retention: "Retained while employee record is active or in grace period",
    },
    {
      id: "rule-invites",
      scope: "Activation & Benefit Start Dates",
      protection: "Signed single-use onboarding tokens with automatic expiry",
      retention: "Token expires upon activation or after 30 days",
    },
    {
      id: "rule-clinical",
      scope: "Clinical Care & Session Records",
      protection: "Isolated in HIPAA-covered care store; never shared with HR",
      retention: "Governed by clinical recordkeeping standards",
    },
  ],
};
