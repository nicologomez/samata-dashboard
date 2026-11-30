export type PortalSearchCategory =
  | "All"
  | "Analytics"
  | "Employees"
  | "Integrations"
  | "Billing"
  | "Support"
  | "Settings";

export type PortalSearchItem = {
  readonly id: string;
  readonly category: Exclude<PortalSearchCategory, "All">;
  readonly title: string;
  readonly subtitle?: string;
  readonly code?: string;
  readonly href: string;
  readonly avatarTone?: "blue" | "orange" | "subtle";
  readonly initials?: string;
};
