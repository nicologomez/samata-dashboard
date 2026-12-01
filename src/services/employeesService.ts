import { employerEmployeesFixture } from "@/data/employerEmployees";
import type {
  AddEmployeeFormOptions,
  EmployeeDirectoryFilter,
  EmployeeProfileDetails,
  EmployeeRecord,
  EmployeeStatus,
  EmployeeTimelineEvent,
  EmployerEmployeesData,
} from "@/types/employerEmployees";

export const ANNUAL_SESSIONS_BOUNDS: readonly [number, number] = [0, 18];

export function createDefaultEmployeeFilter(): EmployeeDirectoryFilter {
  return {
    employments: [],
    sessionsRange: ANNUAL_SESSIONS_BOUNDS,
    location: "",
    statuses: [],
    startDateFrom: null,
    startDateTo: null,
    renewalDateFrom: null,
    renewalDateTo: null,
  };
}

export function isEmployeeFilterActive(
  filter: EmployeeDirectoryFilter,
  maxSessions: number = ANNUAL_SESSIONS_BOUNDS[1],
): boolean {
  return (
    filter.employments.length > 0 ||
    filter.sessionsRange[0] > 0 ||
    filter.sessionsRange[1] < maxSessions ||
    filter.location.trim().length > 0 ||
    filter.statuses.length > 0 ||
    filter.startDateFrom !== null ||
    filter.startDateTo !== null ||
    filter.renewalDateFrom !== null ||
    filter.renewalDateTo !== null
  );
}

function toDayStartMs(date: Date): number {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime();
}

function toDayEndMs(date: Date): number {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    23,
    59,
    59,
    999,
  ).getTime();
}

function parseDateMs(raw?: string): number | null {
  if (!raw) return null;
  const ms = Date.parse(raw);
  return Number.isNaN(ms) ? null : ms;
}

function deriveStartDateMs(row: EmployeeRecord): number | null {
  const explicit = parseDateMs(row.benefitStartDate);
  if (explicit !== null) return explicit;
  const renewalMs = parseDateMs(row.renewalDate);
  if (renewalMs === null) return null;
  const derived = new Date(renewalMs);
  derived.setFullYear(derived.getFullYear() - 1);
  return derived.getTime();
}

/** Single-pass O(n) employee search & filter with precomputed Sets and timestamp bounds. */
export function filterEmployees(
  rows: readonly EmployeeRecord[],
  query: string,
  filter: EmployeeDirectoryFilter,
  maxSessions: number = ANNUAL_SESSIONS_BOUNDS[1],
): readonly EmployeeRecord[] {
  const q = query.trim().toLowerCase();
  const employmentSet =
    filter.employments.length > 0 ? new Set(filter.employments) : null;
  const statusSet =
    filter.statuses.length > 0 ? new Set(filter.statuses) : null;
  const targetLocation = filter.location.trim().toLowerCase();
  const checkSessions =
    filter.sessionsRange[0] > 0 || filter.sessionsRange[1] < maxSessions;

  const startFromMs = filter.startDateFrom
    ? toDayStartMs(filter.startDateFrom)
    : null;
  const startToMs = filter.startDateTo ? toDayEndMs(filter.startDateTo) : null;
  const checkStartRange = startFromMs !== null || startToMs !== null;

  const renewalFromMs = filter.renewalDateFrom
    ? toDayStartMs(filter.renewalDateFrom)
    : null;
  const renewalToMs = filter.renewalDateTo
    ? toDayEndMs(filter.renewalDateTo)
    : null;
  const checkRenewalRange = renewalFromMs !== null || renewalToMs !== null;

  if (
    !q &&
    !employmentSet &&
    !statusSet &&
    !targetLocation &&
    !checkSessions &&
    !checkStartRange &&
    !checkRenewalRange
  ) {
    return rows;
  }

  return rows.filter((row) => {
    if (q) {
      const matchedQuery =
        row.name.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        Boolean(row.location?.toLowerCase().includes(q)) ||
        Boolean(row.employment?.toLowerCase().includes(q));
      if (!matchedQuery) return false;
    }

    if (employmentSet && (!row.employment || !employmentSet.has(row.employment))) {
      return false;
    }

    if (checkSessions) {
      if (row.annualSessions === undefined) return false;
      if (
        row.annualSessions < filter.sessionsRange[0] ||
        row.annualSessions > filter.sessionsRange[1]
      ) {
        return false;
      }
    }

    if (
      targetLocation &&
      (row.location?.trim().toLowerCase() ?? "") !== targetLocation
    ) {
      return false;
    }

    if (statusSet && !statusSet.has(row.status)) {
      return false;
    }

    if (checkStartRange) {
      const ms = deriveStartDateMs(row);
      if (ms === null) return false;
      if (startFromMs !== null && ms < startFromMs) return false;
      if (startToMs !== null && ms > startToMs) return false;
    }

    if (checkRenewalRange) {
      const ms = parseDateMs(row.renewalDate);
      if (ms === null) return false;
      if (renewalFromMs !== null && ms < renewalFromMs) return false;
      if (renewalToMs !== null && ms > renewalToMs) return false;
    }

    return true;
  });
}

/** Full payload for the Employer Employees route. */
export async function getEmployerEmployees(): Promise<EmployerEmployeesData> {
  return structuredClone(employerEmployeesFixture);
}

/** Form dropdown options for AddEmployeeDialog (employment types, locations, benefit access). */
export async function getAddEmployeeOptions(): Promise<AddEmployeeFormOptions> {
  return structuredClone(employerEmployeesFixture.addEmployeeOptions);
}

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
});

const STATUS_NOTE_BY_STATUS: Record<EmployeeStatus, string> = {
  active: "Eligible for care use",
  pending: "Awaiting activation",
  paused: "Access temporarily suspended",
  "grace-period": "Coverage ending soon",
  deactivated: "Access revoked by HR",
};

/** Derives a human-readable Benefit Start Date (explicit or 1 year prior to renewal). */
export function resolveEmployeeStartDate(employee: EmployeeRecord): string | undefined {
  if (employee.benefitStartDate) return employee.benefitStartDate;
  if (!employee.renewalDate) return undefined;
  const parsed = Date.parse(employee.renewalDate);
  if (Number.isNaN(parsed)) return undefined;
  const start = new Date(parsed);
  start.setFullYear(start.getFullYear() - 1);
  return DATE_FORMATTER.format(start);
}

/** Deterministic Employee Profile contract resolver backed by seeded profiles + algorithmic fallbacks for all directory records. */
export function resolveEmployeeProfile(
  employee: EmployeeRecord,
  profilesById: Readonly<Record<string, EmployeeProfileDetails>> = employerEmployeesFixture.profilesById,
): EmployeeProfileDetails {
  const seeded = profilesById[employee.id];
  const derivedStart = resolveEmployeeStartDate(employee);
  const defaultStatusNote =
    derivedStart && employee.status === "active"
      ? `Since ${derivedStart}`
      : STATUS_NOTE_BY_STATUS[employee.status];

  if (seeded) {
    return {
      ...seeded,
      avatarSrc: employee.avatarSrc ?? seeded.avatarSrc,
      statusNote:
        employee.status === "active"
          ? derivedStart
            ? `Since ${derivedStart}`
            : seeded.statusNote
          : STATUS_NOTE_BY_STATUS[employee.status],
    };
  }

  const firstName = employee.name.trim().split(/\s+/)[0] || employee.name;
  const missingFields: string[] = [];
  if (!employee.employment) missingFields.push("employment type");
  if (!employee.location) missingFields.push("location");

  const timeline: EmployeeTimelineEvent[] = [
    {
      id: `${employee.id}-added`,
      timestamp: derivedStart ? `${derivedStart}, 09:00 AM` : "Recently added",
      title: "Profile Added",
      description: `${firstName} was added to the ${employerEmployeesFixture.companyName} benefit roster.`,
      tone: "success",
    },
  ];

  if (missingFields.length > 0) {
    timeline.push({
      id: `${employee.id}-missing`,
      timestamp: "Action Required",
      title: `${!employee.employment ? "Employment Type" : "Location"} Missing`,
      description: `Missing ${missingFields.join(" and ")} needs HR confirmation to finalize benefit eligibility.`,
      tone: "warning",
    });
  }

  if (employee.status === "pending") {
    timeline.push({
      id: `${employee.id}-pending`,
      timestamp: "Awaiting Onboarding",
      title: "Activation Pending",
      description: `${firstName} has been invited and is pending benefit activation.`,
      tone: "info",
    });
  } else {
    timeline.push({
      id: `${employee.id}-activated`,
      timestamp: derivedStart ? `${derivedStart}, 09:15 AM` : "Activated",
      title: "Benefit Activated",
      description: `${firstName} received benefit access${
        employee.annualSessions !== undefined
          ? ` with ${employee.annualSessions} annual sessions.`
          : "."
      }`,
      tone: "success",
    });
  }

  if (employee.status === "paused") {
    timeline.push({
      id: `${employee.id}-paused`,
      timestamp: "Current Status",
      title: "Benefit Paused",
      description: `Access was temporarily paused by workspace HR administration.`,
      tone: "warning",
    });
  } else if (employee.status === "deactivated") {
    timeline.push({
      id: `${employee.id}-deactivated`,
      timestamp: "Current Status",
      title: "Benefit Deactivated",
      description: `Benefit eligibility was deactivated for this directory record.`,
      tone: "warning",
    });
  } else if (employee.renewalDate && employee.status === "active") {
    timeline.push({
      id: `${employee.id}-renewal`,
      timestamp: `${employee.renewalDate}, 12:00 AM`,
      title: "Renewal Scheduled",
      description: `Benefit access is scheduled to renew with ${employee.annualSessions ?? 0} annual sessions.`,
      tone: "info",
    });
  }

  return {
    employeeId: employee.id,
    avatarSrc: employee.avatarSrc,
    about: `${employee.name} is part of ${employerEmployeesFixture.companyName}${
      employee.location ? ` in ${employee.location}` : ""
    }${employee.employment ? ` (${employee.employment})` : ""}.`,
    statusNote: defaultStatusNote,
    autoRenew: employee.status === "active",
    timeline,
  };
}
