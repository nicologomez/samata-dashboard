"use client";

import { useState } from "react";
import {
  employerNav,
  employerQuickActions,
  inboxLink,
  type NavGroup,
} from "@/config/navigation";
import { employerAnalyticsFixture } from "@/data/employerAnalytics";
import { employerDashboardFixture } from "@/data/employerDashboard";
import { employerEmployeesFixture } from "@/data/employerEmployees";
import { buildEmployerSearchItems } from "@/services/dashboardService";
import type { PortalSearchCategory } from "@/types/search";
import { Header } from "@/components/layout/Header";
import { PlaceholderPage } from "@/components/layout/PlaceholderPage";
import { Sidebar } from "@/components/layout/Sidebar";
import { QuotaCard } from "@/components/patterns/QuotaCard";
import { Toast, ToastViewport } from "@/components/patterns/Toast";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { GlobalSearchView } from "@/features/search/GlobalSearchView";
import { BenefitHealth } from "@/features/analytics/BenefitHealth";
import { BookingPatterns } from "@/features/analytics/BookingPatterns";
import { FocusAreas } from "@/features/analytics/FocusAreas";
import { ProgramSignals } from "@/features/analytics/ProgramSignals";
import { SessionUtilization } from "@/features/analytics/SessionUtilization";
import { AtAGlance } from "@/features/dashboard/AtAGlance";
import { CareAccess } from "@/features/dashboard/CareAccess";
import { EmployeeParticipation } from "@/features/dashboard/EmployeeParticipation";
import { QuickActions } from "@/features/dashboard/QuickActions";
import { TaskList } from "@/features/dashboard/TaskList";
import { employerBillingFixture } from "@/data/employerBilling";
import { employerInboxFixture } from "@/data/employerInbox";
import { loginPageFixture } from "@/data/authLogin";
import { signupPageFixture } from "@/data/signup";
import { employerIntegrationsFixture } from "@/data/employerIntegrations";
import { employerSettingsFixture } from "@/data/employerSettings";
import { employerSupportFixture } from "@/data/employerSupport";
import { LoginForm } from "@/features/auth/LoginForm";
import { OnboardingSidebar } from "@/features/signup/OnboardingSidebar";
import { AccessSummary } from "@/features/employees/AccessSummary";
import {
  AddEmployeeDialog,
  type AddEmployeeCompletionToast,
} from "@/features/employees/AddEmployeeDialog";
import { EmployeeList } from "@/features/employees/EmployeeList";
import { InboxFeed } from "@/features/inbox/InboxFeed";
import { BillingOverviewCard } from "@/features/billing/BillingOverviewCard";
import { SeatUtilizationCard } from "@/features/billing/SeatUtilizationCard";
import { SpendTrendSection } from "@/features/billing/SpendTrendSection";
import { IntegrationConnectionCard } from "@/features/integrations/IntegrationConnectionCard";
import { IntegrationsQuickActions } from "@/features/integrations/IntegrationsQuickActions";
import { BenefitConfigCard } from "@/features/settings/BenefitConfigCard";
import { OrganizationProfileCard } from "@/features/settings/OrganizationProfileCard";
import { SettingsConnectionsCard } from "@/features/settings/SettingsConnectionsCard";
import { CustomerSuccessCard } from "@/features/support/CustomerSuccessCard";
import { SupportProvider } from "@/features/support/SupportContext";
import {
  AccountHealthPanel,
  StatusHealthPanel,
} from "@/features/support/SupportHealthRails";
import { SupportHeroBanner } from "@/features/support/SupportHeroBanner";
import styles from "./DesignSystemHub.module.css";

type Props = {
  itemId: string;
};

const chromeNavGroups: readonly {
  title: NavGroup;
  items: typeof employerNav;
}[] = (["Overview", "Workspace"] as const).map((group) => ({
  title: group,
  items: employerNav.filter((item) => item.group === group) as unknown as typeof employerNav,
}));

const chromeFooterGroup = {
  title: "General",
  items: employerNav.filter((item) => item.group === "General"),
};

const chromeSearchItems = buildEmployerSearchItems();

/** Renders live dedicated pages for Chrome, Features (Organisms), and Portal Views (Templates). */
export function OrganismsTemplatesView({ itemId }: Props) {
  const [dialogToast, setDialogToast] =
    useState<AddEmployeeCompletionToast | null>(null);
  const [glanceMode, setGlanceMode] = useState<"strip" | "wide" | "static">(
    "wide",
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [chromeSearchActive, setChromeSearchActive] = useState(false);
  const [chromeSearchQuery, setChromeSearchQuery] = useState("Kiley");
  const [chromeSearchTab, setChromeSearchTab] =
    useState<PortalSearchCategory>("All");
  const [globalSearchSampleQuery, setGlobalSearchSampleQuery] =
    useState("Kiley");
  const [globalSearchSampleTab, setGlobalSearchSampleTab] =
    useState<PortalSearchCategory>("All");

  switch (itemId) {
    case "o-chrome":
      return (
        <div className={styles.stage}>
          <div className={styles.docHeaderTop}>
            <h3 className="type-heading-h6">
              Live Portal Chrome — Sidebar &amp; Top Navbar (Header)
            </h3>
            <div className={styles.flexWrap}>
              <Button
                variant={!chromeSearchActive ? "primary" : "secondary"}
                size="xs"
                onClick={() => setChromeSearchActive(false)}
              >
                Default Header
              </Button>
              <Button
                variant={chromeSearchActive ? "primary" : "secondary"}
                size="xs"
                onClick={() => setChromeSearchActive(true)}
              >
                Inline Search Header (663:7745)
              </Button>
            </div>
          </div>

          <div className={styles.chromeShellPreview}>
            <div className={styles.chromeSidebarSlot}>
              <Sidebar
                workspace={{
                  label: employerDashboardFixture.profile.plan,
                  name: employerDashboardFixture.profile.company,
                  subtitle: employerDashboardFixture.profile.domain,
                  logoSrc: "/images/org-trilumen.svg",
                }}
                topItem={inboxLink}
                groups={chromeNavGroups}
                footerGroup={chromeFooterGroup}
                quotaCard={
                  <QuotaCard
                    title="Sessions this month"
                    value={employerDashboardFixture.sessionUsage.used}
                    progress={employerDashboardFixture.sessionUsage.used}
                    max={employerDashboardFixture.sessionUsage.limit}
                    progressLabel="Sessions used out of monthly allowance"
                    progressVariant="circles"
                    caption={`${employerDashboardFixture.sessionUsage.used} of ${employerDashboardFixture.sessionUsage.limit} used`}
                    href="/analytics"
                    ctaLabel="View Details"
                  />
                }
                open={false}
                onClose={() => {}}
              />
            </div>

            <div className={styles.chromeMainSlot}>
              <div className={styles.chromeHeaderWrap}>
                <Header
                  navItems={employerNav}
                  profile={{
                    user: employerDashboardFixture.profile.user,
                    role: employerDashboardFixture.profile.role,
                    email: employerDashboardFixture.profile.email,
                    badge: employerDashboardFixture.profile.badge,
                    avatarSrc: "/images/settings/avatar-isabela.png",
                  }}
                  primaryAction={{
                    label: "Add Employees",
                    onClick: () => {},
                  }}
                  searchActive={chromeSearchActive}
                  searchQuery={chromeSearchQuery}
                  onSearchQueryChange={setChromeSearchQuery}
                  onSearchSubmit={() => setChromeSearchActive(true)}
                  onSearchFilterToggle={() => {
                    const order: readonly PortalSearchCategory[] = [
                      "All",
                      "Analytics",
                      "Employees",
                      "Integrations",
                      "Billing",
                      "Support",
                      "Settings",
                    ];
                    const nextIdx =
                      (order.indexOf(chromeSearchTab) + 1) % order.length;
                    setChromeSearchTab(order[nextIdx]);
                  }}
                  onSearchClick={() => setChromeSearchActive(true)}
                  onSearchClose={() => setChromeSearchActive(false)}
                  onOpenMenu={() => {}}
                />
              </div>

              <div className={styles.chromeSearchCanvas}>
                {chromeSearchActive ? (
                  <GlobalSearchView
                    query={chromeSearchQuery}
                    activeTab={chromeSearchTab}
                    onTabChange={setChromeSearchTab}
                    items={chromeSearchItems}
                    onClearSearch={() => setChromeSearchQuery("")}
                    onCloseSearch={() => setChromeSearchActive(false)}
                  />
                ) : (
                  <PlaceholderPage title="Sample Portal Route" />
                )}
              </div>
            </div>
          </div>

          <div className={styles.docHeaderTop}>
            <h3 className="type-heading-h6">
              Global Search Workspace (663:7745 Empty &amp; 663:8099 Results)
            </h3>
            <div className={styles.flexWrap}>
              <Button
                variant={globalSearchSampleQuery === "" ? "primary" : "secondary"}
                size="xs"
                onClick={() => setGlobalSearchSampleQuery("")}
              >
                Empty State
              </Button>
              <Button
                variant={
                  globalSearchSampleQuery === "Kiley" ? "primary" : "secondary"
                }
                size="xs"
                onClick={() => setGlobalSearchSampleQuery("Kiley")}
              >
                Query: &quot;Kiley&quot;
              </Button>
              <Button
                variant={
                  globalSearchSampleQuery === "HRIS" ? "primary" : "secondary"
                }
                size="xs"
                onClick={() => setGlobalSearchSampleQuery("HRIS")}
              >
                Query: &quot;HRIS&quot;
              </Button>
            </div>
          </div>
          <div className={styles.canvasLight}>
            <GlobalSearchView
              query={globalSearchSampleQuery}
              activeTab={globalSearchSampleTab}
              onTabChange={setGlobalSearchSampleTab}
              items={chromeSearchItems}
              onClearSearch={() => setGlobalSearchSampleQuery("")}
              onCloseSearch={() => setGlobalSearchSampleQuery("")}
            />
          </div>

          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Portal Chrome Layers (Universal Shell + Role Adapter)
          </h3>
          <div className={styles.gridCards}>
            <article className={styles.archCard}>
              <Pill variant="hash">PortalShell + Sidebar + Header</Pill>
              <p className="type-paragraph-small">
                Accepts <code>workspace</code>, <code>topItem</code>,{" "}
                <code>groups</code>, <code>footerGroup</code>,{" "}
                <code>quotaCard</code>, and <code>primaryAction</code> props.
                Zero Employer hardcoded strings.
              </p>
            </article>
            <article className={styles.archCard}>
              <Pill variant="hash">EmployerShell (Adapter)</Pill>
              <p className="type-paragraph-small">
                Connects <code>employerNav</code>, <code>EmployerShellData</code>,
                and <code>AddEmployeeDialog</code> into{" "}
                <code>PortalShell</code> inside{" "}
                <code>src/app/(employer)/layout.tsx</code>.
              </p>
            </article>
          </div>
          <div className={styles.canvasLight}>
            <strong className="type-label-medium-small">
              PlaceholderPage (Used by unbuilt inner routes)
            </strong>
            <PlaceholderPage title="Sample Placeholder Route" />
          </div>
        </div>
      );

    case "o-ataglance":
      return (
        <div className={styles.stage}>
          <div className={styles.docHeaderTop}>
            <h3 className="type-heading-h6">
              AtAGlance (strip, wide &amp; static showPeriodSelect=false)
            </h3>
            <div className={styles.flexWrap}>
              <Button
                variant={glanceMode === "strip" ? "primary" : "secondary"}
                size="xs"
                onClick={() => setGlanceMode("strip")}
              >
                strip (Home)
              </Button>
              <Button
                variant={glanceMode === "wide" ? "primary" : "secondary"}
                size="xs"
                onClick={() => setGlanceMode("wide")}
              >
                wide (Analytics &amp; Employees)
              </Button>
              <Button
                variant={glanceMode === "static" ? "primary" : "secondary"}
                size="xs"
                onClick={() => setGlanceMode("static")}
              >
                static (Integrations)
              </Button>
            </div>
          </div>
          <div className={styles.canvasLight}>
            {glanceMode === "static" ? (
              <AtAGlance
                metrics={employerIntegrationsFixture.atAGlance.metrics}
                layout="wide"
                heading={employerIntegrationsFixture.atAGlance.heading}
                subtitle={employerIntegrationsFixture.atAGlance.subtitle}
                showPeriodSelect={false}
              />
            ) : (
              <AtAGlance
                metricsByPeriod={
                  glanceMode === "wide"
                    ? employerEmployeesFixture.metricsByPeriod
                    : employerDashboardFixture.metricsByPeriod
                }
                layout={glanceMode}
                heading={employerEmployeesFixture.companyName}
                subtitle={employerEmployeesFixture.summaryNote}
              />
            )}
          </div>
        </div>
      );

    case "o-careaccess":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            CareAccess (Home &amp; Analytics) vs. AccessSummary (Employees)
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap} style={{ alignItems: "stretch" }}>
              <div style={{ width: 270 }}>
                <CareAccess data={employerDashboardFixture} showBookmark />
              </div>
              <div style={{ width: 270 }}>
                <AccessSummary data={employerEmployeesFixture.accessSummary} />
              </div>
            </div>
          </div>
        </div>
      );

    case "o-participation":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            EmployeeParticipation (Transparent Surface + Tabs + Department)
          </h3>
          <div className={styles.canvasLight}>
            <EmployeeParticipation
              tabs={employerAnalyticsFixture.participation.tabs}
              departments={employerAnalyticsFixture.participation.departments}
              showYAxis
              showArea
            />
          </div>
        </div>
      );

    case "o-employeelist":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            EmployeeList (Full Directory Organism)
          </h3>
          <div className={styles.canvasLight}>
            <EmployeeList
              employees={employerEmployeesFixture.employees.slice(0, 4)}
              totalEmployees={employerEmployeesFixture.totalEmployees}
            />
          </div>
        </div>
      );

    case "o-homewidgets":
      return (
        <div className={styles.stage}>
          <div className={styles.docHeaderTop}>
            <h3 className="type-heading-h6">
              QuickActions, TaskList &amp; AddEmployeeDialog
            </h3>
            <Button
              variant="primary"
              size="xs"
              showLeftIcon
              leftIcon="plus"
              onClick={() => setDialogOpen(true)}
            >
              Preview AddEmployeeDialog
            </Button>
          </div>
          <div className={styles.canvasLight}>
            <div className={styles.gridCards}>
              <QuickActions actions={employerQuickActions} />
              <TaskList tasks={employerDashboardFixture.tasks} />
            </div>
          </div>
          <AddEmployeeDialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            options={employerEmployeesFixture.addEmployeeOptions}
            onComplete={(nextToast) => setDialogToast(nextToast)}
          />
          {dialogToast && (
            <ToastViewport>
              <Toast
                variant={dialogToast.subtitle ? "subtitle" : "compact"}
                title={dialogToast.title}
                subtitle={dialogToast.subtitle}
                onDismiss={() => setDialogToast(null)}
              />
            </ToastViewport>
          )}
        </div>
      );

    case "o-analyticswidgets":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Analytics Feature Suite (5 Organisms)
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap} style={{ alignItems: "stretch" }}>
              <div style={{ width: 270 }}>
                <ProgramSignals signals={employerAnalyticsFixture.programSignals} />
              </div>
              <div style={{ width: 270 }}>
                <BookingPatterns
                  patternsByPeriod={employerAnalyticsFixture.bookingPatterns}
                />
              </div>
              <div style={{ width: 270 }}>
                <FocusAreas byPeriod={employerAnalyticsFixture.focusAreas} />
              </div>
            </div>
            <SessionUtilization
              {...employerAnalyticsFixture.sessionUtilization}
            />
            <BenefitHealth
              dateRanges={employerAnalyticsFixture.benefitHealth.dateRanges}
              byPeriod={employerAnalyticsFixture.benefitHealth.byPeriod}
              details={employerAnalyticsFixture.benefitHealthDetails}
            />
          </div>
        </div>
      );

    case "o-integrations":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Integrations Organisms (QuickActions + Layered Connection Shelves)
          </h3>
          <div className={styles.canvasLight}>
            <div style={{ maxWidth: 270 }}>
              <IntegrationsQuickActions
                data={employerIntegrationsFixture.quickActions}
              />
            </div>
            <div className={styles.gridCards}>
              {employerIntegrationsFixture.connections.map((conn) => (
                <IntegrationConnectionCard key={conn.id} data={conn} />
              ))}
            </div>
          </div>
        </div>
      );

    case "o-billing":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Billing Suite (SpendTrend Chart + Overview &amp; Seat Utilization Rails)
          </h3>
          <div className={styles.canvasLight}>
            <SpendTrendSection data={employerBillingFixture.spendTrend} />
            <div className={styles.gridCards}>
              <BillingOverviewCard data={employerBillingFixture.overview} />
              <SeatUtilizationCard
                data={employerBillingFixture.seatUtilization}
              />
            </div>
          </div>
        </div>
      );

    case "o-support":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Support Suite (Search Hero, CSM Card with Photo Avatar &amp; Health Rails)
          </h3>
          <SupportProvider>
            <div className={styles.canvasLight}>
              <SupportHeroBanner data={employerSupportFixture.hero} />
              <div className={styles.flexWrap} style={{ alignItems: "stretch" }}>
                <div style={{ width: 270 }}>
                  <CustomerSuccessCard data={employerSupportFixture.csm} />
                </div>
                <div style={{ width: 270 }}>
                  <StatusHealthPanel
                    statuses={employerSupportFixture.systemStatuses}
                    lastCheckedLabel={employerSupportFixture.lastCheckedLabel}
                  />
                </div>
                <div style={{ width: 270 }}>
                  <AccountHealthPanel
                    rows={employerSupportFixture.accountHealth}
                  />
                </div>
              </div>
            </div>
          </SupportProvider>
        </div>
      );

    case "o-settings":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Settings Forms &amp; Connections (Organization, Benefit Policy, Connected Platforms)
          </h3>
          <div className={styles.canvasLight}>
            <OrganizationProfileCard
              initialData={employerSettingsFixture.organizationProfile}
            />
            <BenefitConfigCard
              initialData={employerSettingsFixture.benefitConfig}
            />
            <SettingsConnectionsCard
              connections={employerSettingsFixture.connections}
            />
          </div>
        </div>
      );

    case "o-auth":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Universal Authentication (LoginForm — Role-Agnostic Entry)
          </h3>
          <div className={styles.canvasLight}>
            <LoginForm data={loginPageFixture} />
          </div>
        </div>
      );

    case "o-signup":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Universal Onboarding Rail (OnboardingSidebar — 6-Step Progress Rail)
          </h3>
          <div className={styles.canvasLight}>
            <OnboardingSidebar
              flowOverline={signupPageFixture.employerSetup.flowOverline}
              currentStep={1}
              totalSteps={signupPageFixture.employerSetup.totalSteps}
              stepTitle={signupPageFixture.employerSetup.stepTitle}
              steps={signupPageFixture.employerSetup.steps}
              copyrightText={signupPageFixture.copyrightText}
              privacyLabel={signupPageFixture.privacyLabel}
              privacyHref={signupPageFixture.privacyHref}
              termsLabel={signupPageFixture.termsLabel}
              termsHref={signupPageFixture.termsHref}
            />
          </div>
        </div>
      );

    case "o-inbox":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Inbox Suite (Switcher xs + DropdownMenu Filter + InitialsAvatar Subtle Badges)
          </h3>
          <div className={styles.canvasLight}>
            <InboxFeed initialNotifications={employerInboxFixture.notifications} />
          </div>
        </div>
      );

    case "t-built":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Built Views (/login, /signup + 8 Employer Views) &amp; Breakpoint Standards
          </h3>
          <div className={styles.gridCards}>
            <article className={styles.archCard}>
              <Pill variant="hash">/login</Pill>
              <strong className="type-label-medium-medium">LoginView</strong>
              <p className="type-paragraph-xsmall">
                Universal split-screen portal entry (photo + Value Card on
                aqua wash, LoginForm, and legal notice); backend resolves role.
              </p>
              <Button variant="secondary" size="xs" href="/login">
                Open /login
              </Button>
            </article>
            <article className={styles.archCard}>
              <Pill variant="hash">/signup</Pill>
              <strong className="type-label-medium-medium">SignupView</strong>
              <p className="type-paragraph-xsmall">
                Universal Create Account path chooser (4 TileButtonsBig cards)
                plus sliding onboarding sheet with Employer Setup Step 1 of 6.
              </p>
              <Button variant="secondary" size="xs" href="/signup">
                Open /signup
              </Button>
            </article>
            <article className={styles.archCard}>
              <Pill variant="hash">/</Pill>
              <strong className="type-label-medium-medium">
                EmployerDashboardView
              </strong>
              <p className="type-paragraph-xsmall">
                Row 1: AtAGlance (strip) + QuickActions (248px). Row 2:
                EmployeeParticipation (span 2) + CareAccess + TaskList.
              </p>
              <Button variant="secondary" size="xs" href="/">
                Open /
              </Button>
            </article>
            <article className={styles.archCard}>
              <Pill variant="hash">/analytics</Pill>
              <strong className="type-label-medium-medium">
                EmployerAnalyticsView
              </strong>
              <p className="type-paragraph-xsmall">
                4 uniform bands using minmax(0, 1fr) + 270px right rail;
                collapses &lt;=1280px; centers max-width 1440px &gt;=1921px.
              </p>
              <Button variant="secondary" size="xs" href="/analytics">
                Open /analytics
              </Button>
            </article>
            <article className={styles.archCard}>
              <Pill variant="hash">/employees</Pill>
              <strong className="type-label-medium-medium">
                EmployerEmployeesView
              </strong>
              <p className="type-paragraph-xsmall">
                Band 1: AtAGlance (wide) + AccessSummary (270px). Band 2:
                Full-width EmployeeList table with horizontal scroll safety.
              </p>
              <Button variant="secondary" size="xs" href="/employees">
                Open /employees
              </Button>
            </article>
            <article className={styles.archCard}>
              <Pill variant="hash">/integrations</Pill>
              <strong className="type-label-medium-medium">
                EmployerIntegrationsView
              </strong>
              <p className="type-paragraph-xsmall">
                4 bands: AtAGlance + QuickActions, 2 layered connection shelves,
                ActivityLog + LatestLog rail, and AvailableIntegrations 3-col tabs.
              </p>
              <Button variant="secondary" size="xs" href="/integrations">
                Open /integrations
              </Button>
            </article>
            <article className={styles.archCard}>
              <Pill variant="hash">/billing</Pill>
              <strong className="type-label-medium-medium">
                EmployerBillingView
              </strong>
              <p className="type-paragraph-xsmall">
                Band 1: AtAGlance + Overview (270px). Band 2: SpendTrend +
                SeatUtilization (270px). Band 3: Tabbed Invoice History DataTable.
              </p>
              <Button variant="secondary" size="xs" href="/billing">
                Open /billing
              </Button>
            </article>
            <article className={styles.archCard}>
              <Pill variant="hash">/support</Pill>
              <strong className="type-label-medium-medium">
                EmployerSupportView
              </strong>
              <p className="type-paragraph-xsmall">
                Band 1: Search Hero + CSM Rail. Band 2: Tickets DataTable +
                Status/Account Health. Band 3: Searchable FAQ + Resources Rail.
              </p>
              <Button variant="secondary" size="xs" href="/support">
                Open /support
              </Button>
            </article>
            <article className={styles.archCard}>
              <Pill variant="hash">/settings</Pill>
              <strong className="type-label-medium-medium">
                EmployerSettingsView
              </strong>
              <p className="type-paragraph-xsmall">
                Sticky 250px category sidebar + Organization Profile, Benefit
                Configuration, Integrations, Access, Preferences, and Compliance.
              </p>
              <Button variant="secondary" size="xs" href="/settings">
                Open /settings
              </Button>
            </article>
            <article className={styles.archCard}>
              <Pill variant="hash">/inbox</Pill>
              <strong className="type-label-medium-medium">
                EmployerInboxView
              </strong>
              <p className="type-paragraph-xsmall">
                Notification toolbar (xs Switcher, Mark all as read,
                DropdownMenu filter, Settings shortcut) + feed with unread surface
                tints and status dots.
              </p>
              <Button variant="secondary" size="xs" href="/inbox">
                Open /inbox
              </Button>
            </article>
          </div>
        </div>
      );

    default:
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Employer Complete (8/8 Routes) &amp; Multi-Portal Blueprint
          </h3>
          <div className={styles.gridCards}>
            <article className={styles.archCard}>
              <Pill variant="hash">(employee) &amp; (therapist)</Pill>
              <p className="type-paragraph-small">
                Follow <code>tutorials/README-5STEPS.md</code>; reuse{" "}
                <code>PortalShell</code>, <code>DataTable</code>,{" "}
                <code>Switcher</code>, and all 22 canonical UI primitives when
                launching Employee and Therapist portals.
              </p>
            </article>
          </div>
        </div>
      );
  }
}
