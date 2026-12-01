"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { downloadCsv } from "@/lib/exportCsv";
import type {
  EmployeeProfileDetails,
  EmployeeRecord,
  EmployeeStatus,
} from "@/types/employerEmployees";
import { resolveEmployeeStartDate } from "@/services/employeesService";
import { useShowToast } from "@/components/layout/EmployerInviteContext";
import { ComplianceBanner } from "@/components/patterns/ComplianceBanner";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { DropdownMenu, type DropdownOption } from "@/components/ui/DropdownMenu";
import { Icon, type IconName } from "@/components/ui/Icon";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import { Pill, type PillTone } from "@/components/ui/Pill";
import { TileButtonVertical } from "@/components/ui/TileButtonVertical";
import styles from "./EmployeeProfileModal.module.css";

const PROFILE_STATUS_META: Record<
  EmployeeStatus,
  { readonly label: string; readonly tone: PillTone }
> = {
  active: { label: "Active", tone: "success" },
  pending: { label: "Pending", tone: "info" },
  paused: { label: "Paused", tone: "warning" },
  "grace-period": { label: "Grace Period", tone: "warning" },
  deactivated: { label: "Deactivated", tone: "error" },
};

const TIMELINE_ICON: Record<
  EmployeeProfileDetails["timeline"][number]["tone"],
  IconName
> = {
  success: "check",
  warning: "warning",
  info: "clock",
};

const ALLOCATION_PRESETS = [3, 6, 12, 18] as const;

type MoreMenuAction = "copy-email" | "export" | "support";

const MORE_MENU_OPTIONS: readonly DropdownOption<MoreMenuAction>[] = [
  { value: "copy-email", label: "Copy Work Email", leftIcon: "clipboard" },
  { value: "export", label: "Export Employee Record", leftIcon: "download-01" },
  { value: "support", label: "Contact Support", leftIcon: "help-circle" },
];

type Props = {
  employee: EmployeeRecord | null;
  profile: EmployeeProfileDetails | null;
  onClose: () => void;
  onChangeStatus: (employee: EmployeeRecord, nextStatus: EmployeeStatus) => void;
  onAdjustAllocation: (employee: EmployeeRecord, nextSessions: number) => void;
  onToggleAutoRenew: (employee: EmployeeRecord, nextAutoRenew: boolean) => void;
};

function escapeCsvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

/** Right-sheet Employee Profile detail modal aligned with Figma 840:86114 using Modal, ComplianceBanner, and TileButtonVertical. */
export function EmployeeProfileModal({
  employee,
  profile,
  onClose,
  onChangeStatus,
  onAdjustAllocation,
  onToggleAutoRenew,
}: Props) {
  const titleId = useId();
  const router = useRouter();
  const showToast = useShowToast();
  const [allocationOpen, setAllocationOpen] = useState(false);

  function handleExportData() {
    if (!employee || !profile) return;
    const statusLabel = PROFILE_STATUS_META[employee.status].label;
    const startDate = resolveEmployeeStartDate(employee) ?? "Pending";
    const row = [
      employee.name,
      employee.email,
      employee.employment ?? "Missing info",
      employee.location ?? "Missing info",
      statusLabel,
      employee.annualSessions !== undefined
        ? `${employee.annualSessions}`
        : "Pending",
      startDate,
      employee.renewalDate ?? "Pending",
      profile.autoRenew ? "Yes" : "No",
    ]
      .map(escapeCsvCell)
      .join(",");

    const slug = employee.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    downloadCsv(
      `${slug || "employee"}-benefit-profile.csv`,
      "Name,Email,Employment Type,Location,Benefit Status,Annual Sessions,Benefit Start Date,Benefit Renewal Date,Auto-Renew",
      [row],
    );
    showToast?.({ title: `Exported administrative record for ${employee.name}` });
  }

  function handleContactSupport() {
    onClose();
    router.push("/support");
  }

  function handleMoreSelect(action: MoreMenuAction, closeMenu: () => void) {
    closeMenu();
    if (!employee) return;
    if (action === "copy-email") {
      void navigator.clipboard?.writeText(employee.email);
      showToast?.({ title: `Copied ${employee.email}` });
      return;
    }
    if (action === "export") {
      handleExportData();
      return;
    }
    handleContactSupport();
  }

  const statusMeta = employee
    ? PROFILE_STATUS_META[employee.status]
    : PROFILE_STATUS_META.active;
  const benefitStartDate = employee
    ? resolveEmployeeStartDate(employee)
    : undefined;
  const isPausedOrOff =
    employee?.status === "paused" || employee?.status === "deactivated";

  return (
    <Modal
      open={employee !== null && profile !== null}
      onClose={() => {
        setAllocationOpen(false);
        onClose();
      }}
      placement="right-sheet"
      size="sheet"
      labelledBy={titleId}
    >
      {employee && profile && (
        <>
          <ModalTitle
            titleId={titleId}
            title="Employee Profile"
            showMoreButton
            moreAriaLabel={`More actions for ${employee.name}`}
            closeAriaLabel={`Close ${employee.name} profile`}
            onClose={() => {
              setAllocationOpen(false);
              onClose();
            }}
            renderMoreMenu={(closeMenu) => (
              <DropdownMenu
                ariaLabel={`${employee.name} actions`}
                options={MORE_MENU_OPTIONS}
                showLeftIcon
                showRightIcon={false}
                onSelect={(val) => handleMoreSelect(val, closeMenu)}
              />
            )}
          />

          <div className={styles.body}>
            <div className={styles.bodyStack}>
              <section className={styles.section} aria-label="Overview">
                <h3 className={`${styles.sectionTitle} type-label-medium-medium`}>
                  Overview
                </h3>

                <div className={styles.identityHeading}>
                  <h4
                    className={`${styles.employeeName} type-heading-alt-regular-h3`}
                  >
                    {employee.name}
                  </h4>
                  <span
                    className={`${styles.employeeEmail} type-label-medium-medium`}
                  >
                    {employee.email}
                  </span>
                </div>

                <div className={styles.overviewCard}>
                  <div className={styles.badgeStage}>
                    <div className={styles.badgeCard}>
                      <div className={styles.badgeTopRow}>
                        <Image
                          src="/images/org-trilumen.svg"
                          alt="TrilumenAI"
                          width={24}
                          height={24}
                          className={styles.orgLogo}
                        />
                        <Pill
                          variant="display"
                          tone={statusMeta.tone}
                          showLeftIcon
                          showRightIcon={false}
                        >
                          {statusMeta.label}
                        </Pill>
                      </div>
                    </div>

                    <div className={styles.avatarRing}>
                      {profile.avatarSrc ? (
                        <Avatar
                          src={profile.avatarSrc}
                          name={employee.name}
                          size="4xl"
                          className={styles.avatarFill}
                        />
                      ) : (
                        <InitialsAvatar
                          name={employee.name}
                          size="xl"
                          className={styles.avatarFill}
                        />
                      )}
                    </div>
                  </div>

                  <div className={styles.metaList}>
                    <div className={styles.metaRow}>
                      <span
                        className={`${styles.metaLabel} type-paragraph-small`}
                      >
                        Employment type
                      </span>
                      <span
                        className={`${
                          employee.employment
                            ? styles.metaValue
                            : styles.metaFallback
                        } type-paragraph-small`}
                      >
                        {employee.employment ?? "Missing info"}
                      </span>
                    </div>

                    <hr className={styles.metaDivider} />

                    <div className={styles.metaRow}>
                      <span
                        className={`${styles.metaLabel} type-paragraph-small`}
                      >
                        Location
                      </span>
                      <span
                        className={`${
                          employee.location
                            ? styles.metaValue
                            : styles.metaFallback
                        } type-paragraph-small`}
                      >
                        {employee.location ?? "Missing info"}
                      </span>
                    </div>

                    <hr className={styles.metaDivider} />

                    <div className={styles.metaRow}>
                      <span
                        className={`${styles.metaLabel} type-paragraph-small`}
                      >
                        Benefit start date
                      </span>
                      <span
                        className={`${
                          benefitStartDate
                            ? styles.metaValue
                            : styles.metaFallback
                        } type-paragraph-small`}
                      >
                        {benefitStartDate ?? "Pending..."}
                      </span>
                    </div>

                    <hr className={styles.metaDivider} />

                    <div className={styles.metaRow}>
                      <span
                        className={`${styles.metaLabel} type-paragraph-small`}
                      >
                        Benefit renewal date
                      </span>
                      <span
                        className={`${
                          employee.renewalDate
                            ? styles.metaValue
                            : styles.metaFallback
                        } type-paragraph-small`}
                      >
                        {employee.renewalDate ?? "Pending..."}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={styles.aboutBlock}>
                  <h4
                    className={`${styles.sectionTitle} type-label-medium-medium`}
                  >
                    About
                  </h4>
                  <p className={`${styles.aboutCopy} type-paragraph-small`}>
                    {profile.about}
                  </p>
                </div>
              </section>

              <section
                className={styles.kpiGrid}
                aria-label="Benefit allocation summary"
              >
                <div className={styles.kpiCard}>
                  <span className={`${styles.kpiLabel} type-paragraph-small`}>
                    Benefit Status
                  </span>
                  <div className={styles.kpiMetric}>
                    <strong
                      className={`${styles.kpiValue} type-heading-alt-medium-h4`}
                    >
                      {statusMeta.label}
                    </strong>
                    <span
                      className={`${styles.kpiCaption} type-paragraph-xsmall`}
                    >
                      {profile.statusNote}
                    </span>
                  </div>
                </div>

                <div className={styles.kpiCard}>
                  <span className={`${styles.kpiLabel} type-paragraph-small`}>
                    Annual Sessions
                  </span>
                  <div className={styles.kpiMetric}>
                    <strong
                      className={`${styles.kpiValue} type-heading-alt-medium-h4`}
                    >
                      {employee.annualSessions !== undefined
                        ? `${employee.annualSessions} Sessions`
                        : "Pending"}
                    </strong>
                    <span
                      className={`${styles.kpiCaption} type-paragraph-xsmall`}
                    >
                      {employee.employment ?? "Awaiting allocation"}
                    </span>
                  </div>
                </div>

                <div className={styles.kpiCard}>
                  <span className={`${styles.kpiLabel} type-paragraph-small`}>
                    Auto-renew
                  </span>
                  <div className={styles.kpiMetric}>
                    <strong
                      className={`${styles.kpiValue} type-heading-alt-medium-h4`}
                    >
                      {profile.autoRenew ? "Yes" : "No"}
                    </strong>
                    <button
                      type="button"
                      className={`${styles.inlineLink} type-link-12`}
                      onClick={() =>
                        onToggleAutoRenew(employee, !profile.autoRenew)
                      }
                    >
                      Configure
                    </button>
                  </div>
                </div>
              </section>

              <hr className={styles.divider} />

              <section
                className={styles.sectionCompact}
                aria-label="Benefit Timeline"
              >
                <h3 className={`${styles.sectionTitle} type-label-medium-medium`}>
                  Benefit Timeline
                </h3>

                <div className={styles.timelineList}>
                  {profile.timeline.map((event, idx) => {
                    const isLast = idx === profile.timeline.length - 1;
                    return (
                      <div key={event.id} className={styles.timelineItem}>
                        <div className={styles.timelineRail}>
                          <span
                            className={styles.timelineDot}
                            data-tone={event.tone}
                            aria-hidden="true"
                          >
                            <Icon
                              name={TIMELINE_ICON[event.tone]}
                              size={event.tone === "success" ? 12 : 14}
                            />
                          </span>
                          {!isLast && (
                            <span
                              className={styles.timelineLine}
                              aria-hidden="true"
                            />
                          )}
                        </div>

                        <div className={styles.timelineBody}>
                          <span
                            className={`${styles.timelineMeta} type-paragraph-small`}
                          >
                            {event.timestamp}
                          </span>
                          <strong
                            className={`${styles.timelineTitle} type-label-medium-medium`}
                          >
                            {event.title}
                          </strong>
                          <p
                            className={`${styles.timelineMeta} type-paragraph-small`}
                          >
                            {event.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <hr className={styles.divider} />

              <section
                className={styles.sectionCompact}
                aria-label="Quick Actions"
              >
                <h3 className={`${styles.sectionTitle} type-label-medium-medium`}>
                  Quick Actions
                </h3>

                <div className={styles.quickGrid}>
                  <TileButtonVertical
                    icon={
                      isPausedOrOff ? "arrow-circle-broken-right" : "pause-2"
                    }
                    title={isPausedOrOff ? "Resume Benefit" : "Pause Benefit"}
                    subtitle={
                      isPausedOrOff ? "Restore access" : "Suspend access"
                    }
                    onClick={() =>
                      onChangeStatus(
                        employee,
                        isPausedOrOff ? "active" : "paused",
                      )
                    }
                  />
                  <TileButtonVertical
                    icon="slash-octagon"
                    title="Deactivate"
                    subtitle="Revoke benefit access"
                    disabled={employee.status === "deactivated"}
                    onClick={() => onChangeStatus(employee, "deactivated")}
                  />
                  <TileButtonVertical
                    icon="edit-02"
                    title="Adjust Allocation"
                    subtitle="Modify covered sessions"
                    onClick={() => setAllocationOpen((prev) => !prev)}
                  />
                </div>

                {allocationOpen && (
                  <div className={styles.allocationBar}>
                    <span
                      className={`${styles.allocationLabel} type-label-medium-small`}
                    >
                      Covered annual sessions
                    </span>
                    <div className={styles.allocationPills}>
                      {ALLOCATION_PRESETS.map((sessions) => {
                        const active = employee.annualSessions === sessions;
                        return (
                          <Button
                            key={sessions}
                            variant={active ? "primary" : "secondary"}
                            size="xs"
                            onClick={() => {
                              onAdjustAllocation(employee, sessions);
                              setAllocationOpen(false);
                            }}
                          >
                            {`${sessions} sessions`}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>

              <hr className={styles.divider} />

              <ComplianceBanner
                description="Clinical notes, session content, and therapist communications are never visible in employer views. This profile shows administrative benefit eligibility and allocation data only."
                onCtaClick={() => {
                  setAllocationOpen(false);
                  onClose();
                }}
              />
            </div>
          </div>

          <ModalAction
            secondaryLabel="Contact Support"
            onSecondary={handleContactSupport}
            primaryLabel="Export Data"
            onPrimary={handleExportData}
          />
        </>
      )}
    </Modal>
  );
}
