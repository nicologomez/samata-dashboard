import type { Metric, Period, SelectOption } from "./common";
import type { EmployerDashboardData } from "./employer";

export type EmployeeStatus =
  | "active"
  | "pending"
  | "paused"
  | "grace-period"
  | "deactivated";

export interface EmployeeDirectoryFilter {
  readonly employments: readonly string[];
  readonly sessionsRange: readonly [number, number];
  readonly location: string;
  readonly statuses: readonly EmployeeStatus[];
  readonly startDateFrom: Date | null;
  readonly startDateTo: Date | null;
  readonly renewalDateFrom: Date | null;
  readonly renewalDateTo: Date | null;
}

export type BenefitAccessTiming =
  | "immediate"
  | "wait-30"
  | "wait-60"
  | "custom-date";

export type SamataEmployeeField =
  | "firstName"
  | "lastName"
  | "email"
  | "employment"
  | "location";

export interface BulkTargetFieldSpec {
  readonly field: SamataEmployeeField;
  readonly label: string;
  readonly required: boolean;
  readonly aliases: readonly string[];
}

export interface BulkFieldMappingRow {
  readonly id: string;
  readonly sourceColumn: string;
  readonly targetField: SamataEmployeeField;
}

export interface BulkMappingConfig {
  readonly sourceColumns: readonly SelectOption[];
  readonly targetFields: readonly SelectOption<SamataEmployeeField>[];
  readonly targetFieldSpecs: readonly BulkTargetFieldSpec[];
  readonly defaultMappings: readonly BulkFieldMappingRow[];
}

export interface ParsedUploadFile {
  readonly fileName: string;
  readonly fileSize: number;
  readonly headers: readonly string[];
  readonly rows: readonly Record<string, string>[];
  readonly usedFallback?: boolean;
}

export type ReviewEmployeeStatus =
  | "ready"
  | "missing-info"
  | "needs-email"
  | "duplicate";

export interface ReviewEmployeeRecord {
  readonly id: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly employment?: string;
  readonly location?: string;
  readonly status: ReviewEmployeeStatus;
  readonly issueMessage?: string;
}

export interface InviteSummaryStats {
  readonly totalCount: number;
  readonly readyCount: number;
  readonly missingInfoCount: number;
  readonly onHoldCount: number;
  readonly issues: readonly ReviewEmployeeRecord[];
}

export interface BulkInvitePayload {
  readonly records: readonly ReviewEmployeeRecord[];
  readonly benefitAccess: BenefitAccessTiming;
  readonly startDate?: string;
}

export interface BulkInviteResult {
  readonly totalAdded: number;
  readonly invitesSent: number;
  readonly addedRecords: readonly EmployeeRecord[];
}

export interface AddEmployeeFormOptions {
  readonly employmentTypes: readonly SelectOption[];
  readonly locations: readonly SelectOption[];
  readonly benefitAccessOptions: readonly SelectOption<BenefitAccessTiming>[];
  readonly bulkMapping: BulkMappingConfig;
}

export type EmployeeTimelineTone = "success" | "warning" | "info";

export interface EmployeeTimelineEvent {
  readonly id: string;
  readonly timestamp: string;
  readonly title: string;
  readonly description: string;
  readonly tone: EmployeeTimelineTone;
}

export interface EmployeeProfileDetails {
  readonly employeeId: string;
  readonly avatarSrc?: string;
  readonly about: string;
  readonly statusNote: string;
  readonly autoRenew: boolean;
  readonly timeline: readonly EmployeeTimelineEvent[];
}

export interface EmployeeRecord {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly avatarSrc?: string;
  readonly employment?: string;
  readonly annualSessions?: number;
  readonly location?: string;
  readonly status: EmployeeStatus;
  readonly benefitStartDate?: string;
  readonly renewalDate?: string;
}

export type AccessSummaryData = Pick<
  EmployerDashboardData,
  "care" | "averageSetupDays"
>;

export interface EmployerEmployeesData {
  readonly companyName: string;
  readonly summaryNote: string;
  readonly metricsByPeriod: Record<Period, readonly Metric[]>;
  readonly accessSummary: AccessSummaryData;
  readonly employees: readonly EmployeeRecord[];
  readonly profilesById: Readonly<Record<string, EmployeeProfileDetails>>;
  readonly totalEmployees: number;
  readonly addEmployeeOptions: AddEmployeeFormOptions;
}
