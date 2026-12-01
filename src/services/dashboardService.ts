import { employerBillingFixture } from "@/data/employerBilling";
import { employerDashboardFixture } from "@/data/employerDashboard";
import { employerEmployeesFixture } from "@/data/employerEmployees";
import { employerInboxFixture } from "@/data/employerInbox";
import { employerIntegrationsFixture } from "@/data/employerIntegrations";
import { employerSupportFixture } from "@/data/employerSupport";
import type {
  EmployerDashboardData,
  EmployerShellData,
} from "@/types/employer";
import type { PortalSearchItem } from "@/types/search";

export function buildEmployerSearchItems(): PortalSearchItem[] {
  const employeeItems: PortalSearchItem[] =
    employerEmployeesFixture.employees.map((employee, index) => ({
      id: `search-${employee.id}`,
      category: "Employees",
      title: employee.name,
      subtitle: `${employee.email}${employee.location ? ` · ${employee.location}` : ""}`,
      href: "/employees",
      avatarTone: index % 2 === 0 ? "blue" : "orange",
    }));

  const supportItems: PortalSearchItem[] = employerSupportFixture.tickets.map(
    (ticket) => ({
      id: `search-${ticket.id}`,
      category: "Support",
      title: ticket.subject,
      subtitle: ticket.latestReply,
      code: ticket.ticketCode,
      href: "/support",
      avatarTone: "subtle",
      initials: "TK",
    }),
  );

  const integrationItems: PortalSearchItem[] = [
    {
      id: "search-bamboohr",
      category: "Integrations",
      title: `${employerIntegrationsFixture.quickActions.autoSyncTitle} · HRIS AutoSync`,
      subtitle: employerIntegrationsFixture.quickActions.statusMessage,
      href: "/integrations",
      avatarTone: "blue",
      initials: "HR",
    },
    {
      id: "search-okta",
      category: "Integrations",
      title: `${employerIntegrationsFixture.quickActions.testTitle} · Enterprise SSO / SAML`,
      subtitle: "Configure Okta SCIM attribute mapping and directory sync",
      href: "/integrations",
      avatarTone: "orange",
      initials: "SS",
    },
  ];

  const billingItems: PortalSearchItem[] = [
    {
      id: "search-billing-charges",
      category: "Billing",
      title: "Current Billing Charges · Enterprise Benefit Agreement",
      subtitle: `${employerBillingFixture.atAGlance.metricsByPeriod.monthly[0]?.displayValue ?? "$8,820"} this cycle · Pay only for completed sessions`,
      href: "/billing",
      avatarTone: "subtle",
      initials: "BL",
    },
    {
      id: "search-billing-payment",
      category: "Billing",
      title: "Payment Methods & Invoice Recipients",
      subtitle: "Visa Signature Business · Mastercard Corporate · Billing Contact",
      href: "/billing",
      avatarTone: "blue",
      initials: "PM",
    },
  ];

  const analyticsItems: PortalSearchItem[] = [
    {
      id: "search-analytics-overview",
      category: "Analytics",
      title: "Employee Participation & Session Utilization",
      subtitle: "194 active participants · 142 completed sessions this month",
      href: "/analytics",
      avatarTone: "blue",
      initials: "AN",
    },
  ];

  const settingsItems: PortalSearchItem[] = [
    {
      id: "search-settings-admin",
      category: "Settings",
      title: "Organization Profile & Notification Preferences",
      subtitle: "TrilumenAI workspace defaults, admin roles, and alerts",
      href: "/settings",
      avatarTone: "subtle",
      initials: "ST",
    },
  ];

  return [
    ...employeeItems,
    ...supportItems,
    ...integrationItems,
    ...billingItems,
    ...analyticsItems,
    ...settingsItems,
  ];
}

/** Lightweight shell payload for Sidebar, Header, Inbox Modal, and Global Search across all employer routes. */
export async function getEmployerShellData(): Promise<EmployerShellData> {
  return structuredClone({
    profile: employerDashboardFixture.profile,
    sessionUsage: employerDashboardFixture.sessionUsage,
    inboxNotifications: employerInboxFixture.notifications,
    searchItems: buildEmployerSearchItems(),
    addEmployeeOptions: employerEmployeesFixture.addEmployeeOptions,
  });
}

/** Full payload for the Employer Home dashboard route. */
export async function getEmployerDashboard(): Promise<EmployerDashboardData> {
  return structuredClone(employerDashboardFixture);
}
