import type { EmployerSettingsData } from "@/types/employerSettings";

export const employerSettingsFixture: EmployerSettingsData = {
  navGroups: [
    {
      id: "organization",
      label: "Organization",
      items: [
        {
          id: "org-profile",
          group: "organization",
          label: "Organization Profile",
        },
        {
          id: "benefit-config",
          group: "organization",
          label: "Benefit Configuration",
        },
        {
          id: "integrations",
          group: "organization",
          label: "Integrations",
        },
      ],
    },
    {
      id: "access",
      label: "Access",
      items: [
        {
          id: "team-roles",
          group: "access",
          label: "Team & Roles",
        },
        {
          id: "role-permissions",
          group: "access",
          label: "Role Permissions",
        },
      ],
    },
    {
      id: "preferences",
      label: "Preferences",
      items: [
        {
          id: "notifications",
          group: "preferences",
          label: "Notifications",
        },
        {
          id: "localization",
          group: "preferences",
          label: "Localization",
        },
      ],
    },
    {
      id: "compliance",
      label: "Compliance",
      items: [
        {
          id: "audit-log",
          group: "compliance",
          label: "Audit Log",
        },
        {
          id: "danger-zone",
          group: "compliance",
          label: "Danger Zone",
          danger: true,
        },
      ],
    },
  ],
  organizationProfile: {
    displayName: "TrilumenAI",
    legalCompanyName: "TrilumenAI Inc.",
    summarySubtitle: "Software and Technology · 201-500 Employees",
    logoSrc: "/images/support/org-trilumen.svg",
    industry: "Software and Technology",
    industryOptions: [
      "Software and Technology",
      "Healthcare & Life Sciences",
      "Financial Services",
      "Education & Research",
    ],
    companySize: "201-500",
    companySizeOptions: ["1-50", "51-200", "201-500", "501-1000", "1000+"],
    headquarters: "San Francisco, CA, United States",
    headquartersOptions: [
      "San Francisco, CA, United States",
      "New York, NY, United States",
      "Austin, TX, United States",
      "Chicago, IL, United States",
    ],
    hrContactEmail: "isabela@trilumenai.com",
    hrContactHelper:
      "This person receives platform alerts and renewal notices from Samata.",
    portalUrl: "app.samatahealth.com/trilumenai",
    portalUrlHelper:
      "Employees access their portal at this URL. Changing it will require re-sharing the link.",
  },
  benefitConfig: {
    sessionsPerEmployee: "4 sessions / month",
    sessionOptions: [
      "2 sessions / month",
      "4 sessions / month",
      "6 sessions / month",
      "8 sessions / month",
    ],
    allowCouplesAndFamily: false,
    coachingSessions: true,
    eligibilityStart: "Immediately after invite",
    eligibilityStartOptions: [
      "Immediately after invite",
      "First day of employment",
      "After 30-day probationary period",
    ],
    eligibilityOffboarding: "Immediately revoked",
    eligibilityOffboardingOptions: [
      "Immediately revoked",
      "30-day grace period",
      "End of billing cycle",
    ],
    allowB2cContinuation: true,
    sendWelcomeEmail: true,
    includeCompanyLogo: true,
  },
  connections: [
    {
      id: "bamboohr",
      name: "BambooHR",
      subtitle: "Synced 2 hours ago · 247 employees imported",
      logoSrc: "/images/integrations/bamboohr.png",
      tagLabel: "HRIS Integration",
      tagTone: "info",
      statusLabel: "Connected",
      href: "/integrations",
    },
    {
      id: "okta",
      name: "Okta",
      subtitle: "Last auth 5 hours ago · 179 SSO Users",
      logoSrc: "/images/integrations/okta.svg",
      tagLabel: "Identity & SSO",
      tagTone: "warning",
      statusLabel: "Connected",
      href: "/integrations",
    },
    {
      id: "slack",
      name: "#hr-samata-alerts",
      subtitle: "TrilumenAI Workspace",
      logoSrc: "/images/integrations/slack.png",
      logoFull: true,
      statusLabel: "Connected",
      href: "/integrations",
    },
  ],
  teamMembers: [
    {
      id: "tm-1",
      name: "Isabela Castillo",
      email: "isabela@trilumenai.com",
      role: "HR Manager",
      lastActive: "Online now",
    },
    {
      id: "tm-2",
      name: "Devon Brooks",
      email: "devon@trilumenai.com",
      role: "Owner",
      lastActive: "2 hours ago",
    },
    {
      id: "tm-3",
      name: "Priya Nair",
      email: "priya@trilumenai.com",
      role: "Billing Admin",
      lastActive: "Yesterday",
    },
  ],
  rolePermissions: [
    {
      id: "perm-1",
      capability: "Manage employee directory & CSV imports",
      description: "Invite, suspend, and edit employee seat allocations.",
      enabled: true,
    },
    {
      id: "perm-2",
      capability: "View billing invoices & export financial CSVs",
      description: "Access monthly statements and update AP contacts.",
      enabled: true,
    },
    {
      id: "perm-3",
      capability: "Configure HRIS & SSO workspace keys",
      description: "Authorize BambooHR webhooks and Okta SAML metadata.",
      enabled: false,
    },
  ],
  notificationPrefs: [
    {
      id: "notif-1",
      label: "Weekly utilization digest",
      description:
        "Receive a summary of active seat adoption every Monday morning.",
      enabled: true,
    },
    {
      id: "notif-2",
      label: "HRIS sync exception alerts",
      description:
        "Notify HR contacts whenever an automated BambooHR sync requires review.",
      enabled: true,
    },
    {
      id: "notif-3",
      label: "Invoice & renewal reminders",
      description:
        "Send monthly billing notices 5 days prior to statement due dates.",
      enabled: true,
    },
  ],
  localization: {
    timezone: "America/Los_Angeles (PST)",
    timezoneOptions: [
      "America/Los_Angeles (PST)",
      "America/New_York (EST)",
      "America/Chicago (CST)",
      "UTC",
    ],
    dateFormat: "MMM D, YYYY (Mar 31, 2026)",
    dateFormatOptions: [
      "MMM D, YYYY (Mar 31, 2026)",
      "YYYY-MM-DD (2026-03-31)",
      "MM/DD/YYYY (03/31/2026)",
    ],
    language: "English (US)",
    languageOptions: ["English (US)", "English (UK)", "Spanish (ES)"],
  },
  auditLogs: [
    {
      id: "aud-1",
      timestamp: "Mar 31, 2026 · 10:18 AM",
      actor: "Isabela Castillo",
      action: "Updated eligibility on offboarding",
      target: "Immediately revoked",
    },
    {
      id: "aud-2",
      timestamp: "Mar 28, 2026 · 4:42 PM",
      actor: "Devon Brooks",
      action: "Enabled Okta SAML Enforcement",
      target: "Okta SSO",
    },
    {
      id: "aud-3",
      timestamp: "Mar 21, 2026 · 9:05 AM",
      actor: "Priya Nair",
      action: "Downloaded Monthly Invoice",
      target: "INV-2026-002",
    },
  ],
};
