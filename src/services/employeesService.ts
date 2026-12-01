import { employerEmployeesFixture } from "@/data/employerEmployees";
import type {
  AddEmployeeFormOptions,
  EmployeeDirectoryFilter,
  EmployeeRecord,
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
