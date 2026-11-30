"use client";

import { useMemo, useState } from "react";
import type {
  EmployeeRecord,
  EmployeeStatus,
} from "@/types/employerEmployees";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import { Button } from "@/components/ui/Button";
import type { DropdownOption } from "@/components/ui/DropdownMenu";
import { FilterMenu } from "@/components/ui/FilterMenu";
import { Pill, type PillTone } from "@/components/ui/Pill";
import { SearchInput } from "@/components/ui/SearchInput";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/patterns/DataTable";
import styles from "./EmployeeList.module.css";

type ColumnKey =
  | "employee"
  | "employment"
  | "annualSessions"
  | "location"
  | "status"
  | "renewalDate";

const statusPillMap: Record<
  EmployeeStatus,
  { label: string; tone: PillTone }
> = {
  active: { label: "Active", tone: "success" },
  pending: { label: "Pending", tone: "info" },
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
          <InitialsAvatar name={row.name} size="sm" />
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
        <Pill variant="display" tone={config.tone} showLeftIcon showRightIcon={false}>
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
  totalEmployees: number;
};

type StatusFilter = "all" | EmployeeStatus;

const statusFilterOptions: readonly DropdownOption<StatusFilter>[] = [
  { value: "all", label: "All Employees" },
  { value: "active", label: "Active" },
  { value: "pending", label: "Pending" },
  { value: "grace-period", label: "Grace Period" },
  { value: "deactivated", label: "Deactivated" },
];

/** Directory table organism composing toolbar actions and the shared DataTable pattern. */
export function EmployeeList({ employees, totalEmployees }: Props) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const visibleEmployees = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        Boolean(row.location?.toLowerCase().includes(q)) ||
        Boolean(row.employment?.toLowerCase().includes(q))
      );
    });
  }, [employees, query, statusFilter]);

  const denominator =
    query.trim() || statusFilter !== "all"
      ? visibleEmployees.length
      : totalEmployees;
  const footerSummary =
    visibleEmployees.length === 0
      ? "No matching employees"
      : `Showing 1-${visibleEmployees.length} of ${denominator} Employees`;

  return (
    <section
      aria-labelledby="employee-list-heading"
      className={styles.section}
    >
      <div className={styles.toolbar}>
        <h2 id="employee-list-heading" className="type-heading-h5">
          Employee List
        </h2>

        <div className={styles.controls}>
          <SearchInput
            label="Search employees"
            placeholder="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={styles.searchField}
          />
          <FilterMenu
            ariaLabel="Filter employees by status"
            label={
              statusFilter === "all"
                ? "Filter"
                : statusPillMap[statusFilter].label
            }
            options={statusFilterOptions}
            value={statusFilter}
            onSelect={setStatusFilter}
          />
          <Button variant="primary" size="xs" showLeftIcon leftIcon="plus">
            Add Employee
          </Button>
        </div>
      </div>

      <DataTable
        tableLabel="Employee list"
        columns={columns}
        rows={visibleEmployees}
        getRowKey={(row) => row.id}
        getRowLabel={(row) => row.name}
        renderCell={renderEmployeeCell}
        selectable
        hasRowAction
        renderRowAction={(row) => (
          <Button
            variant="basic"
            state="transparent"
            size="xl"
            mode="icon"
            leftIcon="three-dot"
            aria-label={`More actions for ${row.name}`}
          />
        )}
        footerSummary={footerSummary}
        showAllLabel="Show All"
      />
    </section>
  );
}
