"use client";

import { useMemo, useState } from "react";
import type { SelectOption } from "@/types/common";
import type {
  EmployeeDirectoryFilter,
  EmployeeProfileDetails,
  EmployeeRecord,
  EmployeeStatus,
  EmployeeTimelineEvent,
} from "@/types/employerEmployees";
import {
  ANNUAL_SESSIONS_BOUNDS,
  createDefaultEmployeeFilter,
  filterEmployees,
  isEmployeeFilterActive,
  resolveEmployeeProfile,
} from "@/services/employeesService";
import {
  useAddedEmployees,
  useOpenAddEmployee,
  useShowToast,
} from "@/components/layout/EmployerInviteContext";
import { DataTable, type DataTableColumn } from "@/components/patterns/DataTable";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { IconAction } from "@/components/ui/IconAction";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import { Pill, type PillTone } from "@/components/ui/Pill";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import { SearchInput } from "@/components/ui/SearchInput";
import { EmployeeFilterModal } from "./EmployeeFilterModal";
import { EmployeeProfileModal } from "./EmployeeProfileModal";
import styles from "./EmployeeList.module.css";

type ColumnKey =
  | "employee"
  | "employment"
  | "annualSessions"
  | "location"
  | "status"
  | "renewalDate";

const PAGE_SIZE = 10;

const statusPillMap: Record<
  EmployeeStatus,
  { label: string; tone: PillTone }
> = {
  active: { label: "Active", tone: "success" },
  pending: { label: "Pending", tone: "info" },
  paused: { label: "Paused", tone: "warning" },
  "grace-period": { label: "Grace Period", tone: "warning" },
  deactivated: { label: "Deactivated", tone: "plain" },
};

const columns: readonly DataTableColumn<EmployeeRecord, ColumnKey>[] = [
  {
    key: "employee",
    label: "Employee",
    weight: 1.45,
    sortable: true,
    sortValue: (row) => row.name,
  },
  {
    key: "employment",
    label: "Employment",
    weight: 1,
    sortable: true,
    sortValue: (row) => row.employment,
  },
  {
    key: "annualSessions",
    label: "Annual Sessions",
    weight: 1,
    sortable: true,
    sortValue: (row) => row.annualSessions,
  },
  {
    key: "location",
    label: "Location",
    weight: 1,
    sortable: true,
    sortValue: (row) => row.location,
  },
  {
    key: "status",
    label: "Status",
    weight: 1,
    sortable: true,
    sortValue: (row) => statusPillMap[row.status].label,
  },
  {
    key: "renewalDate",
    label: "Renewal Date",
    weight: 1,
    sortable: true,
    sortValue: (row) =>
      row.renewalDate ? Date.parse(row.renewalDate) : undefined,
  },
];

function renderValueOrFallback(value: string | undefined, fallback: string) {
  if (!value) {
    return (
      <span className={`${styles.fallbackText} type-paragraph-small`}>
        {fallback}
      </span>
    );
  }
  return <span className="type-paragraph-small">{value}</span>;
}

function renderEmployeeCell(row: EmployeeRecord, columnKey: ColumnKey) {
  switch (columnKey) {
    case "employee":
      return (
        <div className={styles.memberCell}>
          {row.avatarSrc ? (
            <Avatar src={row.avatarSrc} name={row.name} size="sm" />
          ) : (
            <InitialsAvatar name={row.name} size="sm" />
          )}
          <div className={styles.memberMeta}>
            <strong className={`${styles.memberName} type-label-medium-medium`}>
              {row.name}
            </strong>
            <span className={`${styles.memberEmail} type-paragraph-xsmall`}>
              {row.email}
            </span>
          </div>
        </div>
      );
    case "employment":
      return renderValueOrFallback(row.employment, "Missing info");
    case "annualSessions":
      return renderValueOrFallback(
        row.annualSessions !== undefined
          ? `${row.annualSessions} sessions`
          : undefined,
        "Pending allocation...",
      );
    case "location":
      return renderValueOrFallback(row.location, "Missing info");
    case "status": {
      const config = statusPillMap[row.status];
      return (
        <Pill
          variant="display"
          tone={config.tone}
          showLeftIcon
          showRightIcon={false}
        >
          {config.label}
        </Pill>
      );
    }
    case "renewalDate":
      return renderValueOrFallback(row.renewalDate, "Pending...");
  }
}

type Props = {
  employees: readonly EmployeeRecord[];
  profilesById?: Readonly<Record<string, EmployeeProfileDetails>>;
  totalEmployees: number;
  locationOptions?: readonly SelectOption[];
};

const TIMELINE_NOW_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** Directory table organism composing search/filter/selection actions, EmployeeFilterModal, EmployeeProfileModal, and root DataTable pagination. */
export function EmployeeList({
  employees,
  profilesById,
  totalEmployees,
  locationOptions = [],
}: Props) {
  const openAddEmployee = useOpenAddEmployee();
  const showToast = useShowToast();
  const addedEmployees = useAddedEmployees();

  const [query, setQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterSession, setFilterSession] = useState(0);
  const [appliedFilter, setAppliedFilter] = useState<EmployeeDirectoryFilter>(
    createDefaultEmployeeFilter,
  );
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(
    () => new Set(),
  );
  const [statusOverrides, setStatusOverrides] = useState<
    Readonly<Record<string, EmployeeStatus>>
  >({});
  const [allocationOverrides, setAllocationOverrides] = useState<
    Readonly<Record<string, number>>
  >({});
  const [autoRenewOverrides, setAutoRenewOverrides] = useState<
    Readonly<Record<string, boolean>>
  >({});
  const [extraTimelineById, setExtraTimelineById] = useState<
    Readonly<Record<string, readonly EmployeeTimelineEvent[]>>
  >({});
  const [activeProfileEmployeeId, setActiveProfileEmployeeId] = useState<
    string | null
  >(null);

  const allEmployees = useMemo(() => {
    const merged =
      addedEmployees.length > 0 ? [...addedEmployees, ...employees] : employees;
    if (
      Object.keys(statusOverrides).length === 0 &&
      Object.keys(allocationOverrides).length === 0
    ) {
      return merged;
    }
    return merged.map((row) => {
      const nextStatus = statusOverrides[row.id];
      const nextSessions = allocationOverrides[row.id];
      if (nextStatus === undefined && nextSessions === undefined) return row;
      return {
        ...row,
        status: nextStatus ?? row.status,
        annualSessions: nextSessions ?? row.annualSessions,
      };
    });
  }, [addedEmployees, employees, statusOverrides, allocationOverrides]);

  const mergedLocations = useMemo<readonly SelectOption[]>(() => {
    const unique = new Map<string, SelectOption>();
    for (const opt of locationOptions) {
      unique.set(opt.value.toLowerCase(), opt);
    }
    for (const row of allEmployees) {
      if (row.location) {
        const key = row.location.trim().toLowerCase();
        if (!unique.has(key)) {
          unique.set(key, { value: row.location, label: row.location });
        }
      }
    }
    return [...unique.values()].sort((a, b) => a.label.localeCompare(b.label));
  }, [locationOptions, allEmployees]);

  const maxSessions = useMemo(() => {
    const highest = allEmployees.reduce(
      (max, row) => Math.max(max, row.annualSessions ?? 0),
      ANNUAL_SESSIONS_BOUNDS[1],
    );
    return Math.max(ANNUAL_SESSIONS_BOUNDS[1], highest);
  }, [allEmployees]);

  const hasActiveFilter = useMemo(
    () => isEmployeeFilterActive(appliedFilter, maxSessions),
    [appliedFilter, maxSessions],
  );

  const visibleEmployees = useMemo(
    () => filterEmployees(allEmployees, query, appliedFilter, maxSessions),
    [allEmployees, query, appliedFilter, maxSessions],
  );

  const selectedRows = useMemo(
    () => visibleEmployees.filter((row) => selectedKeys.has(row.id)),
    [visibleEmployees, selectedKeys],
  );

  const selectionFlags = useMemo(() => {
    let hasActive = false;
    let hasPaused = false;
    let hasPending = false;
    let hasGracePeriod = false;
    let hasDeactivated = false;

    for (const row of selectedRows) {
      if (row.status === "active") hasActive = true;
      else if (row.status === "paused") hasPaused = true;
      else if (row.status === "pending") hasPending = true;
      else if (row.status === "grace-period") hasGracePeriod = true;
      else if (row.status === "deactivated") hasDeactivated = true;
    }

    return {
      canResendInvite: hasPending,
      canPauseBenefit: hasActive || hasGracePeriod,
      canResumeBenefit: hasPaused || hasDeactivated,
      canDeactivate: hasActive || hasPaused || hasGracePeriod,
    };
  }, [selectedRows]);

  function handleOpenFilter() {
    setFilterSession((s) => s + 1);
    setFilterOpen(true);
  }

  function handleApplyFilter(next: EmployeeDirectoryFilter) {
    setAppliedFilter(next);
    setFilterOpen(false);
    setSelectedKeys(new Set());
    if (isEmployeeFilterActive(next, maxSessions)) {
      showToast?.({ title: "Filter applied" });
    }
  }

  function handleClearFilter() {
    setAppliedFilter(createDefaultEmployeeFilter());
    setSelectedKeys(new Set());
  }

  function applyBulkStatusChange(
    eligibleStatuses: readonly EmployeeStatus[],
    nextStatus: EmployeeStatus,
    toastVerb: string,
  ) {
    const targets = selectedRows.filter((row) =>
      eligibleStatuses.includes(row.status),
    );
    if (targets.length === 0) return;

    setStatusOverrides((prev) => {
      const next = { ...prev };
      for (const row of targets) {
        next[row.id] = nextStatus;
      }
      return next;
    });
    setSelectedKeys(new Set());
    showToast?.({
      title: `${toastVerb} (${targets.length} ${targets.length === 1 ? "employee" : "employees"})`,
    });
  }

  function handleResendInvite() {
    const targets = selectedRows.filter((row) => row.status === "pending");
    if (targets.length === 0) return;
    setSelectedKeys(new Set());
    showToast?.({
      title: `Invite resent to ${targets.length} ${targets.length === 1 ? "employee" : "employees"}.`,
    });
  }

  function appendTimelineEvent(
    employeeId: string,
    title: string,
    description: string,
    tone: EmployeeTimelineEvent["tone"],
  ) {
    const entry: EmployeeTimelineEvent = {
      id: `${employeeId}-evt-${Date.now()}`,
      timestamp: TIMELINE_NOW_FORMATTER.format(new Date()),
      title,
      description,
      tone,
    };
    setExtraTimelineById((prev) => ({
      ...prev,
      [employeeId]: [...(prev[employeeId] ?? []), entry],
    }));
  }

  function handleProfileStatusChange(
    employee: EmployeeRecord,
    nextStatus: EmployeeStatus,
  ) {
    setStatusOverrides((prev) => ({ ...prev, [employee.id]: nextStatus }));
    if (nextStatus === "paused") {
      appendTimelineEvent(
        employee.id,
        "Benefit Paused",
        `Benefit access for ${employee.name} was paused by HR administration.`,
        "warning",
      );
      showToast?.({ title: `Benefit paused for ${employee.name}` });
    } else if (nextStatus === "deactivated") {
      appendTimelineEvent(
        employee.id,
        "Benefit Deactivated",
        `Benefit access for ${employee.name} was deactivated.`,
        "warning",
      );
      showToast?.({ title: `Deactivated ${employee.name}` });
    } else {
      appendTimelineEvent(
        employee.id,
        "Benefit Resumed",
        `Benefit access for ${employee.name} was restored to Active.`,
        "success",
      );
      showToast?.({ title: `Benefit resumed for ${employee.name}` });
    }
  }

  function handleProfileAdjustAllocation(
    employee: EmployeeRecord,
    nextSessions: number,
  ) {
    setAllocationOverrides((prev) => ({
      ...prev,
      [employee.id]: nextSessions,
    }));
    appendTimelineEvent(
      employee.id,
      "Allocation Updated",
      `Covered annual sessions updated to ${nextSessions} sessions.`,
      "success",
    );
    showToast?.({
      title: `Updated annual allocation to ${nextSessions} sessions`,
    });
  }

  function handleProfileToggleAutoRenew(
    employee: EmployeeRecord,
    nextAutoRenew: boolean,
  ) {
    setAutoRenewOverrides((prev) => ({
      ...prev,
      [employee.id]: nextAutoRenew,
    }));
    appendTimelineEvent(
      employee.id,
      nextAutoRenew ? "Auto-Renew Enabled" : "Auto-Renew Disabled",
      nextAutoRenew
        ? "Annual renewal will occur automatically on the renewal date."
        : "Automatic annual renewal was turned off by HR administration.",
      "info",
    );
    showToast?.({
      title: `Auto-renew ${nextAutoRenew ? "enabled" : "disabled"} for ${employee.name}`,
    });
  }

  const activeProfileEmployee = useMemo(
    () =>
      activeProfileEmployeeId
        ? allEmployees.find((row) => row.id === activeProfileEmployeeId) ?? null
        : null,
    [allEmployees, activeProfileEmployeeId],
  );

  const activeProfileDetails = useMemo(() => {
    if (!activeProfileEmployee) return null;
    const base = resolveEmployeeProfile(activeProfileEmployee, profilesById);
    const autoRenewOverride = autoRenewOverrides[activeProfileEmployee.id];
    const extraTimeline = extraTimelineById[activeProfileEmployee.id];
    return {
      ...base,
      autoRenew: autoRenewOverride ?? base.autoRenew,
      timeline: extraTimeline ? [...base.timeline, ...extraTimeline] : base.timeline,
    };
  }, [
    activeProfileEmployee,
    profilesById,
    autoRenewOverrides,
    extraTimelineById,
  ]);

  const denominator =
    query.trim() || hasActiveFilter
      ? visibleEmployees.length
      : totalEmployees + addedEmployees.length;

  const selectionCount = selectedRows.length;

  return (
    <section
      aria-labelledby="employee-list-heading"
      className={styles.section}
    >
      <div className={styles.toolbar}>
        <h2 id="employee-list-heading" className="type-heading-h5">
          {selectionCount > 0 ? `${selectionCount} Selected` : "Employee List"}
        </h2>

        {selectionCount > 0 ? (
          <div className={styles.controls}>
            {selectionFlags.canResendInvite && (
              <Button
                variant="secondary"
                size="xs"
                showLeftIcon
                leftIcon="reverse-right"
                onClick={handleResendInvite}
              >
                Resend Invite
              </Button>
            )}
            {selectionFlags.canPauseBenefit && (
              <Button
                variant="secondary"
                size="xs"
                showLeftIcon
                leftIcon="pause-2"
                onClick={() =>
                  applyBulkStatusChange(
                    ["active", "grace-period"],
                    "paused",
                    "Benefit paused",
                  )
                }
              >
                Pause Benefit
              </Button>
            )}
            {selectionFlags.canResumeBenefit && (
              <Button
                variant="secondary"
                size="xs"
                showLeftIcon
                leftIcon="arrow-circle-broken-right"
                onClick={() =>
                  applyBulkStatusChange(
                    ["paused", "deactivated"],
                    "active",
                    "Benefit resumed",
                  )
                }
              >
                Resume Benefit
              </Button>
            )}
            {selectionFlags.canDeactivate && (
              <Button
                variant="danger"
                size="xs"
                showLeftIcon
                leftIcon="slash-octagon"
                onClick={() =>
                  applyBulkStatusChange(
                    ["active", "paused", "grace-period"],
                    "deactivated",
                    "Deactivated",
                  )
                }
              >
                Deactivate
              </Button>
            )}
            <RoundedRectangleButton
              icon="close"
              size="md"
              state="transparent"
              aria-label="Clear selected employees"
              onClick={() => setSelectedKeys(new Set())}
            />
          </div>
        ) : (
          <div className={styles.controls}>
            <SearchInput
              label="Search employees"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={styles.searchField}
            />
            {hasActiveFilter ? (
              <Button
                variant="secondary"
                size="xs"
                showLeftIcon={false}
                showRightIcon
                rightIcon="close"
                aria-label={`Clear ${visibleEmployees.length} filtered results`}
                onClick={handleClearFilter}
              >
                {`Clear Filter (${visibleEmployees.length})`}
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="xs"
                showLeftIcon
                leftIcon="filter-lines"
                aria-label="Filter employees"
                onClick={handleOpenFilter}
              >
                Filter
              </Button>
            )}
            <Button
              variant="primary"
              size="xs"
              showLeftIcon
              leftIcon="plus"
              onClick={openAddEmployee ?? undefined}
            >
              Add Employee
            </Button>
          </div>
        )}
      </div>

      <DataTable
        tableLabel="Employee list"
        columns={columns}
        rows={visibleEmployees}
        getRowKey={(row) => row.id}
        getRowLabel={(row) => row.name}
        renderCell={renderEmployeeCell}
        onRowClick={(row) => setActiveProfileEmployeeId(row.id)}
        selectable
        selectedKeys={selectedKeys}
        onSelectionChange={setSelectedKeys}
        hasRowAction
        renderRowAction={(row) => (
          <IconAction
            icon="three-dot"
            size="lg"
            aria-label={`View profile for ${row.name}`}
            onClick={() => setActiveProfileEmployeeId(row.id)}
          />
        )}
        pageSize={PAGE_SIZE}
        totalCount={denominator}
        entityLabel="Employees"
        emptySummary="No matching employees"
      />

      <EmployeeProfileModal
        employee={activeProfileEmployee}
        profile={activeProfileDetails}
        onClose={() => setActiveProfileEmployeeId(null)}
        onChangeStatus={handleProfileStatusChange}
        onAdjustAllocation={handleProfileAdjustAllocation}
        onToggleAutoRenew={handleProfileToggleAutoRenew}
      />

      <EmployeeFilterModal
        key={filterSession}
        open={filterOpen}
        appliedFilter={appliedFilter}
        locationOptions={mergedLocations}
        maxSessions={maxSessions}
        onClose={() => setFilterOpen(false)}
        onApply={handleApplyFilter}
      />
    </section>
  );
}
