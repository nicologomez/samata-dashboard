"use client";

import { useState, type ReactNode } from "react";
import { employerNav, inboxLink, type NavGroup } from "@/config/navigation";
import type { EmployerShellData } from "@/types/employer";
import { QuotaCard } from "@/components/patterns/QuotaCard";
import { AddEmployeeDialog } from "@/features/employees/AddEmployeeDialog";
import { InboxModal } from "@/features/inbox/InboxModal";
import { useInboxNotifications } from "@/features/inbox/useInboxNotifications";
import { PortalShell } from "./PortalShell";

const primaryGroups: readonly NavGroup[] = ["Overview", "Workspace"];

type Props = {
  children: ReactNode;
  data: EmployerShellData;
};

/** Employer-specific adapter connecting navigation config, TrilumenAI workspace card, InboxModal, Global Search, and AddEmployeeDialog to PortalShell. */
export function EmployerShell({ children, data }: Props) {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, toggleRead, markAllAsRead } =
    useInboxNotifications(data.inboxNotifications);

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
          logoSrc: "/images/org-trilumen.svg",
        }}
        topItem={{
          ...inboxLink,
          badge: unreadCount > 0 ? unreadCount : undefined,
        }}
        topItemActive={inboxOpen}
        onTopItemClick={() => setInboxOpen((prev) => !prev)}
        groups={groups}
        footerGroup={footerGroup}
        quotaCard={quotaCard}
        navItems={employerNav}
        profile={{
          user: data.profile.user,
          role: data.profile.role,
          email: data.profile.email,
          badge: data.profile.badge,
          avatarSrc: "/images/settings/avatar-isabela.png",
        }}
        searchItems={data.searchItems}
        primaryAction={{
          label: "Add Employees",
          onClick: () => setInviteOpen(true),
        }}
      >
        {children}
      </PortalShell>
      <InboxModal
        open={inboxOpen}
        onClose={() => setInboxOpen(false)}
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkAllRead={markAllAsRead}
        onMarkAsRead={markAsRead}
        onToggleRead={toggleRead}
      />
      <AddEmployeeDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
      />
    </>
  );
}
