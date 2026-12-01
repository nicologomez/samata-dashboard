"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { employerNav, inboxLink, type NavGroup } from "@/config/navigation";
import type { EmployerShellData } from "@/types/employer";
import type { EmployeeRecord } from "@/types/employerEmployees";
import { QuotaCard } from "@/components/patterns/QuotaCard";
import { Toast, ToastViewport } from "@/components/patterns/Toast";
import {
  GenerateReportDialog,
  triggerBlankSampleDownload,
  type GeneratedReportRequest,
  type ReportDialogVariant,
} from "@/features/dashboard/GenerateReportDialog";
import {
  AddEmployeeDialog,
  type AddEmployeeCompletionToast,
} from "@/features/employees/AddEmployeeDialog";
import { InboxModal } from "@/features/inbox/InboxModal";
import { useInboxNotifications } from "@/features/inbox/useInboxNotifications";
import { EmployerInviteProvider } from "./EmployerInviteContext";
import { PortalShell } from "./PortalShell";

const primaryGroups: readonly NavGroup[] = ["Overview", "Workspace"];

type ShellToast =
  | ({ readonly kind: "message"; readonly id: number } & AddEmployeeCompletionToast)
  | {
      readonly kind: "report-progress";
      readonly id: number;
      readonly progress: number;
      readonly title: string;
    }
  | { readonly kind: "report-done"; readonly id: number; readonly title: string };

type Props = {
  children: ReactNode;
  data: EmployerShellData;
};

/** Employer-specific adapter connecting navigation config, TrilumenAI workspace card, InboxModal, Global Search, AddEmployeeDialog, and GenerateReportDialog to PortalShell. */
export function EmployerShell({ children, data }: Props) {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [reportVariant, setReportVariant] =
    useState<ReportDialogVariant | null>(null);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [addedEmployees, setAddedEmployees] = useState<readonly EmployeeRecord[]>(
    [],
  );
  const [toast, setToast] = useState<ShellToast | null>(null);
  const reportTimerRef = useRef<number | null>(null);

  const { notifications, unreadCount, markAsRead, toggleRead, markAllAsRead } =
    useInboxNotifications(data.inboxNotifications);

  function clearReportTimer() {
    if (reportTimerRef.current !== null) {
      window.clearInterval(reportTimerRef.current);
      reportTimerRef.current = null;
    }
  }

  useEffect(() => clearReportTimer, []);

  function dismissToast() {
    clearReportTimer();
    setToast(null);
  }

  function handleStartGenerateReport(request: GeneratedReportRequest) {
    clearReportTimer();
    const toastId = Date.now();
    let progress = 8;
    setToast({
      kind: "report-progress",
      id: toastId,
      progress,
      title: request.progressTitle,
    });

    reportTimerRef.current = window.setInterval(() => {
      progress = Math.min(100, progress + 14);
      if (progress >= 100) {
        clearReportTimer();
        triggerBlankSampleDownload(request);
        setToast({
          kind: "report-done",
          id: toastId + 1,
          title: request.completedTitle,
        });
        return;
      }
      setToast({
        kind: "report-progress",
        id: toastId,
        progress,
        title: request.progressTitle,
      });
    }, 180);
  }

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
      <EmployerInviteProvider
        onOpen={() => setInviteOpen(true)}
        onOpenGenerateReport={() => setReportVariant("report")}
        onOpenEmployerSummary={() => setReportVariant("employer-summary")}
        onShowToast={(nextToast) => {
          clearReportTimer();
          setToast({ kind: "message", id: Date.now(), ...nextToast });
        }}
        addedEmployees={addedEmployees}
      >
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
      </EmployerInviteProvider>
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
        options={data.addEmployeeOptions}
        onAddEmployees={(records) =>
          setAddedEmployees((prev) => [...records, ...prev])
        }
        onComplete={(nextToast) => {
          clearReportTimer();
          setToast({ kind: "message", id: Date.now(), ...nextToast });
        }}
      />
      <GenerateReportDialog
        open={reportVariant !== null}
        variant={reportVariant ?? "report"}
        onClose={() => setReportVariant(null)}
        onGenerate={handleStartGenerateReport}
      />
      {toast && (
        <ToastViewport>
          {toast.kind === "report-progress" ? (
            <Toast
              key={toast.id}
              variant="progress"
              icon="loading"
              title={toast.title}
              subtitle={`Processing... ${toast.progress}%`}
              progress={toast.progress}
              durationMs={null}
              onDismiss={dismissToast}
            />
          ) : toast.kind === "report-done" ? (
            <Toast
              key={toast.id}
              variant="compact"
              icon="check-circle"
              title={toast.title}
              onDismiss={dismissToast}
            />
          ) : (
            <Toast
              key={toast.id}
              variant={toast.subtitle ? "subtitle" : "compact"}
              title={toast.title}
              subtitle={toast.subtitle}
              onDismiss={dismissToast}
            />
          )}
        </ToastViewport>
      )}
    </>
  );
}
