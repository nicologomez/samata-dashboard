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

export type TeamRoleName = "Admin" | "Manager" | "Finance" | "Viewer";

export interface TeamRoleMember {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly avatarSrc: string;
  readonly role: TeamRoleName;
  readonly status: "active" | "pending";
}

export interface RolePermissionItem {
  readonly id: string;
  readonly feature: string;
  readonly admin: boolean;
  readonly manager: boolean;
  readonly finance: boolean;
  readonly viewer: boolean;
}

export interface NotificationPreferenceItem {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly email: boolean;
  readonly inApp: boolean;
  readonly slack: boolean;
}

export interface LocalizationSettingsData {
  readonly language: string;
  readonly languageOptions: readonly string[];
  readonly timezone: string;
  readonly timezoneOptions: readonly string[];
  readonly dateFormat: string;
  readonly dateFormatOptions: readonly string[];
  readonly currency: string;
  readonly currencyOptions: readonly string[];
}

export interface AuditLogRow {
  readonly id: string;
  readonly summary: string;
  readonly timestampLabel: string;
  readonly actor: string;
}

export interface DangerZoneAction {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly actionLabel: string;
  readonly confirmedLabel: string;
  readonly tone: "aqua" | "danger";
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
  readonly dangerActions: readonly DangerZoneAction[];
}
