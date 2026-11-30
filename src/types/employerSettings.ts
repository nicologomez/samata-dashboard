import type { PillTone } from "@/components/ui/Pill";

export type SettingsGroupId =
  | "organization"
  | "access"
  | "preferences"
  | "compliance";

export type SettingsNavItemId =
  | "org-profile"
  | "benefit-config"
  | "integrations"
  | "team-roles"
  | "role-permissions"
  | "notifications"
  | "localization"
  | "audit-log"
  | "danger-zone";

export interface SettingsNavItem {
  readonly id: SettingsNavItemId;
  readonly group: SettingsGroupId;
  readonly label: string;
  readonly danger?: boolean;
}

export interface SettingsNavGroup {
  readonly id: SettingsGroupId;
  readonly label: string;
  readonly items: readonly SettingsNavItem[];
}

export interface OrganizationProfileData {
  readonly displayName: string;
  readonly legalCompanyName: string;
  readonly summarySubtitle: string;
  readonly logoSrc: string;
  readonly industry: string;
  readonly industryOptions: readonly string[];
  readonly companySize: string;
  readonly companySizeOptions: readonly string[];
  readonly headquarters: string;
  readonly headquartersOptions: readonly string[];
  readonly hrContactEmail: string;
  readonly hrContactHelper: string;
  readonly portalUrl: string;
  readonly portalUrlHelper: string;
}

export interface BenefitConfigurationData {
  readonly sessionsPerEmployee: string;
  readonly sessionOptions: readonly string[];
  readonly allowCouplesAndFamily: boolean;
  readonly coachingSessions: boolean;
  readonly eligibilityStart: string;
  readonly eligibilityStartOptions: readonly string[];
  readonly eligibilityOffboarding: string;
  readonly eligibilityOffboardingOptions: readonly string[];
  readonly allowB2cContinuation: boolean;
  readonly sendWelcomeEmail: boolean;
  readonly includeCompanyLogo: boolean;
}

export interface SettingsConnectionRow {
  readonly id: string;
  readonly name: string;
  readonly subtitle: string;
  readonly logoSrc: string;
  readonly logoFull?: boolean;
  readonly tagLabel?: string;
  readonly tagTone?: PillTone;
  readonly statusLabel: string;
  readonly href: string;
}

export interface TeamRoleMember {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: "Owner" | "HR Manager" | "Billing Admin" | "Read-Only Analyst";
  readonly lastActive: string;
}

export interface RolePermissionItem {
  readonly id: string;
  readonly capability: string;
  readonly description: string;
  readonly enabled: boolean;
}

export interface NotificationPreferenceItem {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly enabled: boolean;
}

export interface LocalizationSettingsData {
  readonly timezone: string;
  readonly timezoneOptions: readonly string[];
  readonly dateFormat: string;
  readonly dateFormatOptions: readonly string[];
  readonly language: string;
  readonly languageOptions: readonly string[];
}

export interface AuditLogRow {
  readonly id: string;
  readonly timestamp: string;
  readonly actor: string;
  readonly action: string;
  readonly target: string;
}

export interface EmployerSettingsData {
  readonly navGroups: readonly SettingsNavGroup[];
  readonly organizationProfile: OrganizationProfileData;
  readonly benefitConfig: BenefitConfigurationData;
  readonly connections: readonly SettingsConnectionRow[];
  readonly teamMembers: readonly TeamRoleMember[];
  readonly rolePermissions: readonly RolePermissionItem[];
  readonly notificationPrefs: readonly NotificationPreferenceItem[];
  readonly localization: LocalizationSettingsData;
  readonly auditLogs: readonly AuditLogRow[];
}
