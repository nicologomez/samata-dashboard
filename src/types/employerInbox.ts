import type { IconName } from "@/components/ui/Icon";

export type InboxSourceCategory =
  | "Employees"
  | "Integration"
  | "Analytics"
  | "Settings"
  | "Support";

export type InboxFilterTab = "all" | "unread";

export type InboxNotification = {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly timestampLabel: string;
  readonly source: InboxSourceCategory;
  readonly icon: IconName;
  readonly unread: boolean;
  readonly href: string;
};

export type EmployerInboxData = {
  readonly notifications: readonly InboxNotification[];
};
