"use client";

import { useState, type ReactNode } from "react";
import { employerNav, inboxLink, type NavGroup } from "@/config/navigation";
import type { EmployerShellData } from "@/types/employer";
import { QuotaCard } from "@/components/patterns/QuotaCard";
import { AddEmployeeDialog } from "@/features/employees/AddEmployeeDialog";
import { PortalShell } from "./PortalShell";

const primaryGroups: readonly NavGroup[] = ["Overview", "Workspace"];

type Props = {
  children: ReactNode;
  data: EmployerShellData;
};

/** Employer-specific adapter connecting navigation config, session quota card, and AddEmployeeDialog to PortalShell. */
export function EmployerShell({ children, data }: Props) {
  const [inviteOpen, setInviteOpen] = useState(false);

  const groups = primaryGroups.map((group) => ({
    title: group,
    items: employerNav.filter((item) => item.group === group),
  }));

  const footerGroup = {
    title: "General",
    items: employerNav.filter((item) => item.group === "General"),
  };

  const quotaCard = (
    <QuotaCard
      title="Sessions this month"
      value={data.sessionUsage.used}
      progress={data.sessionUsage.used}
      max={data.sessionUsage.limit}
      progressLabel="Sessions used out of monthly allowance"
      progressVariant="circles"
      caption={`${data.sessionUsage.used} of ${data.sessionUsage.limit} used`}
      href="/analytics"
      ctaLabel="View Details"
    />
  );

  return (
    <>
      <PortalShell
        workspace={{
          label: data.profile.plan,
          name: data.profile.company,
          subtitle: data.profile.domain,
          emptyNote: "No other organizations in this demo.",
        }}
        topItem={inboxLink}
        groups={groups}
        footerGroup={footerGroup}
        quotaCard={quotaCard}
        navItems={employerNav}
        profile={{
          user: data.profile.user,
          role: data.profile.role,
          avatarSrc: "/images/settings/avatar-isabela.png",
          menuNote: "Employer demo profile",
        }}
        primaryAction={{
          label: "Add Employees",
          onClick: () => setInviteOpen(true),
        }}
      >
        {children}
      </PortalShell>
      <AddEmployeeDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
      />
    </>
  );
}
