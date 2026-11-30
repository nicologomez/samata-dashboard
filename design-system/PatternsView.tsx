"use client";

import { useState } from "react";
import type { Metric, TrendPoint } from "@/types/common";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Pill } from "@/components/ui/Pill";
import { Switcher } from "@/components/ui/Switcher";
import { AccountDropdown } from "@/components/patterns/AccountDropdown";
import { ActionBanner } from "@/components/patterns/ActionBanner";
import { BarChart, type BarChartDatum } from "@/components/patterns/BarChart";
import { DataTable, type DataTableColumn } from "@/components/patterns/DataTable";
import { FunnelChart } from "@/components/patterns/FunnelChart";
import { MetricCard } from "@/components/patterns/MetricCard";
import { MetricStrip } from "@/components/patterns/MetricStrip";
import { MetricWideBlock } from "@/components/patterns/MetricWideBlock";
import { QuotaCard } from "@/components/patterns/QuotaCard";
import { Sparkline } from "@/components/patterns/Sparkline";
import { TrendChart } from "@/components/patterns/TrendChart";
import { WorkspaceCard } from "@/components/patterns/WorkspaceCard";
import styles from "./DesignSystemHub.module.css";

const demoMetrics: readonly Metric[] = [
  {
    id: "pm1",
    label: "Benefit Adoption",
    value: 68,
    unit: "%",
    change: 5,
    tone: "positive",
    note: "194 of 300 eligible enrolled",
    progress: 68,
  },
  {
    id: "pm2",
    label: "Completed Sessions",
    value: 142,
    change: 12,
    tone: "positive",
    note: "Sessions this month",
  },
  {
    id: "pm3",
    label: "Coverage Utilization",
    value: 79,
    unit: "%",
    change: -1.25,
    tone: "negative",
    note: "Plan usage rate",
  },
  {
    id: "pm4",
    label: "Avg Sessions",
    value: 1.6,
    change: 2.2,
    tone: "positive",
    note: "Sessions per employee",
  },
];

const demoTrend: readonly TrendPoint[] = [
  { label: "Jan", participants: 112, sessions: 34 },
  { label: "Mar", participants: 124, sessions: 42 },
  { label: "May", participants: 140, sessions: 64 },
  { label: "Jul", participants: 146, sessions: 62 },
  { label: "Sep", participants: 164, sessions: 75 },
  { label: "Dec", participants: 183, sessions: 142 },
];

type DemoRow = {
  id: string;
  name: string;
  module: string;
  seats: number;
  state: "Active" | "Pending";
};

const demoRows: readonly DemoRow[] = [
  { id: "d1", name: "Annual Growth Plan", module: "Billing", seats: 248, state: "Active" },
  { id: "d2", name: "Okta SCIM Sync", module: "Integrations", seats: 183, state: "Active" },
  { id: "d3", name: "Rippling Directory", module: "Integrations", seats: 12, state: "Pending" },
];

const demoCols: readonly DataTableColumn<
  DemoRow,
  "name" | "module" | "seats" | "state"
>[] = [
  { key: "name", label: "Resource", weight: 1.4, sortable: true, sortValue: (r) => r.name },
  { key: "module", label: "Module", weight: 1, sortable: true, sortValue: (r) => r.module },
  { key: "seats", label: "Seats", weight: 1, sortable: true, sortValue: (r) => r.seats },
  { key: "state", label: "State", weight: 1, sortable: true, sortValue: (r) => r.state },
];

type Props = {
  itemId: string;
};

/** Renders individual single-subject specimen pages for each Molecule / Pattern. */
export function PatternsView({ itemId }: Props) {
  const [barRange, setBarRange] = useState<"12m" | "6m">("12m");
  const [showYAxis, setShowYAxis] = useState(true);
  const [showXAxis, setShowXAxis] = useState(true);
  const [showGridLines, setShowGridLines] = useState(true);
  const [showBackgroundBars, setShowBackgroundBars] = useState(true);
  const [twoTableActions, setTwoTableActions] = useState(true);

  const demoBars: readonly BarChartDatum[] = [
    { label: "Apr", value: 8550, trackValue: 8770 },
    { label: "May", value: 8670, trackValue: 8920 },
    { label: "Jun", value: 8440, trackValue: 8610 },
    { label: "Jul", value: 8580, trackValue: 8810 },
    { label: "Aug", value: 8700, trackValue: 8610 },
    { label: "Sep", value: 8640, trackValue: 8880 },
    { label: "Oct", value: 8550, trackValue: 8770 },
    { label: "Nov", value: 8650, trackValue: 8810 },
    { label: "Dec", value: 8610, trackValue: 8770 },
    { label: "Jan", value: 8540, trackValue: 8840 },
    { label: "Feb", value: 8670, trackValue: 8920 },
    { label: "Mar", value: 8905, trackValue: 8730 },
  ];

  switch (itemId) {
    case "m-barchart": {
      const visibleBars = barRange === "6m" ? demoBars.slice(-6) : demoBars;
      return (
        <div className={styles.stage}>
          <div className={styles.docHeaderTop}>
            <h3 className="type-heading-h6">
              BarChart — Adaptable Gradient Columns, Capacity Tracks &amp; Axes
            </h3>
            <div className={styles.flexWrap}>
              <Switcher
                variant="xs"
                value={barRange}
                onChange={setBarRange}
                options={[
                  { value: "12m", label: "12 bars" },
                  { value: "6m", label: "6 bars" },
                ]}
              />
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={showYAxis}
                  onChange={(e) => setShowYAxis(e.target.checked)}
                  label="Y Axis"
                />
                <span className="type-paragraph-xsmall">showYAxis</span>
              </label>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={showXAxis}
                  onChange={(e) => setShowXAxis(e.target.checked)}
                  label="X Axis"
                />
                <span className="type-paragraph-xsmall">showXAxis</span>
              </label>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={showGridLines}
                  onChange={(e) => setShowGridLines(e.target.checked)}
                  label="Gridlines"
                />
                <span className="type-paragraph-xsmall">showGridLines</span>
              </label>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={showBackgroundBars}
                  onChange={(e) => setShowBackgroundBars(e.target.checked)}
                  label="Track Bars"
                />
                <span className="type-paragraph-xsmall">showBackgroundBars</span>
              </label>
            </div>
          </div>
          <div className={styles.canvasLight}>
            <BarChart
              data={visibleBars}
              minScale={8000}
              maxScale={9000}
              yTickCount={6}
              formatYTick={(v) => `$${v.toLocaleString("en-US")}`}
              showYAxis={showYAxis}
              showXAxis={showXAxis}
              showGridLines={showGridLines}
              showBackgroundBars={showBackgroundBars}
              minBarPct={8}
              minTrackPct={10}
              ariaLabel="Design system BarChart live specimen"
            />
          </div>
        </div>
      );
    }
    case "m-accountdropdown":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            AccountDropdown (666:9476) — TopNavBar Profile Menu Molecule
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap}>
              <AccountDropdown
                name="Isabela Castillo"
                email="isabela@trilumenai.com"
                role="HR Manager"
                badge="Admin"
                avatarSrc="/images/settings/avatar-isabela.png"
                menuItems={[
                  {
                    label: "Give Feedback",
                    icon: "annotation-info",
                    href: "/support#support-tickets",
                  },
                  {
                    label: "Help Center",
                    icon: "help-circle",
                    href: "/support",
                  },
                  {
                    label: "Chat With Us",
                    icon: "message-dots-square",
                    href: "/support#csm-rail",
                  },
                ]}
                footerLinks={[
                  { label: "Terms", href: "/settings" },
                  { label: "Privacy", href: "/settings" },
                  { label: "Blog", href: "/support" },
                ]}
                logoutHref="/login"
              />
            </div>
          </div>
        </div>
      );

    case "m-actionbanner":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            ActionBanner Variants (compact &amp; wide)
          </h3>
          <div className={styles.canvasLight}>
            <div style={{ maxWidth: 270 }}>
              <ActionBanner
                variant="compact"
                artwork="flower"
                title="Promote Availability"
                description="Share available booking windows with eligible employees."
                ctaLabel="Send Reminder"
                href="/employees"
              />
            </div>
            <ActionBanner
              variant="wide"
              artwork="summary"
              title="Download Employer Summary"
              description="Export aggregate benefit performance for internal reporting."
              ctaLabel="Download Summary"
              href="/analytics"
            />
          </div>
        </div>
      );

    case "m-datatable":
      return (
        <div className={styles.stage}>
          <div className={styles.docHeaderTop}>
            <h3 className="type-heading-h6">
              DataTable — Weighted Tracks (weight), Single / Dual Action Modes &amp; Pager Alignment
            </h3>
            <div className={styles.flexWrap}>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={twoTableActions}
                  onChange={(e) => setTwoTableActions(e.target.checked)}
                  label="Two row actions"
                />
                <span className="type-paragraph-xsmall">twoRowActions</span>
              </label>
            </div>
          </div>
          <DataTable
            tableLabel="Sample resource table"
            columns={demoCols}
            rows={demoRows}
            getRowKey={(r) => r.id}
            getRowLabel={(r) => r.name}
            selectable
            hasRowAction
            twoRowActions={twoTableActions}
            showActionHeaderLabel={twoTableActions}
            actionHeaderLabel="Actions"
            footerSummary="Showing 1-3 of 3 Items"
            showAllLabel="Show All"
            renderCell={(row, key) => {
              if (key === "name") {
                return <strong className="type-label-medium-medium">{row.name}</strong>;
              }
              if (key === "module") return row.module;
              if (key === "seats") return `${row.seats} seats`;
              return (
                <Pill
                  variant="display"
                  tone={row.state === "Active" ? "success" : "info"}
                  showLeftIcon
                  showRightIcon={false}
                >
                  {row.state}
                </Pill>
              );
            }}
            renderRowAction={(row) => (
              <Button
                variant="basic"
                state="transparent"
                size="sm"
                mode="icon"
                leftIcon={twoTableActions ? "download-01" : "three-dot"}
                aria-label={
                  twoTableActions
                    ? `Download ${row.name}`
                    : `Actions for ${row.name}`
                }
              />
            )}
            renderSecondaryRowAction={(row) => (
              <Button
                variant="basic"
                state="transparent"
                size="sm"
                mode="icon"
                leftIcon="three-dot"
                aria-label={`More actions for ${row.name}`}
              />
            )}
          />
        </div>
      );

    case "m-funnelchart":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            FunnelChart — Stepped Blue-50 to Blue-500 Conversion Funnel
          </h3>
          <div className={styles.canvasLight}>
            <FunnelChart
              stages={[
                { label: "Total Employees", value: 248, conversionPct: 73.8 },
                { label: "Active Employees", value: 183, conversionPct: 64.5 },
                { label: "Completed Sessions", value: 118, conversionPct: 62.7 },
                { label: "Engaged Employees", value: 74, conversionPct: 6.8 },
                { label: "Full Benefit Utilization", value: 5 },
              ]}
              footnote="Percentages show movement from the previous stage."
            />
          </div>
        </div>
      );

    case "m-metriccard":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            MetricCard — Single KPI Specimen
          </h3>
          <div className={styles.canvasLight}>
            <div style={{ maxWidth: 320 }}>
              <MetricCard metric={demoMetrics[0]} period="monthly" />
            </div>
          </div>
        </div>
      );

    case "m-metricstrip":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            MetricStrip — 3-Column KPI Grid
          </h3>
          <div className={styles.canvasLight}>
            <MetricStrip metrics={demoMetrics.slice(0, 3)} period="monthly" />
          </div>
        </div>
      );

    case "m-metricwideblock":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            MetricWideBlock — 4-Column Gradient Banner (--space-6xl)
          </h3>
          <div className={styles.canvasLight}>
            <MetricWideBlock
              heading="TrilumenAI"
              subtitle="Manage eligibility, onboarding status, and session"
              metrics={demoMetrics}
            />
          </div>
        </div>
      );

    case "m-quotacard":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            QuotaCard — Cross-Portal Sidebar Usage &amp; Earnings Pattern
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap} style={{ alignItems: "stretch" }}>
              <div style={{ width: 248 }}>
                <QuotaCard
                  title="Sessions this month"
                  value={142}
                  progress={142}
                  max={200}
                  progressLabel="Employer monthly sessions"
                  caption="142 of 200 used"
                  href="/analytics"
                />
              </div>
              <div style={{ width: 248 }}>
                <QuotaCard
                  title="Current usage"
                  value="8 Sessions"
                  progress={8}
                  max={12}
                  progressLabel="Employee benefit usage"
                  caption="8 of 12 used"
                  href="/analytics"
                />
              </div>
              <div style={{ width: 248 }}>
                <QuotaCard
                  title="Earnings this month"
                  value="$2,451"
                  progress={79}
                  max={100}
                  progressLabel="Therapist monthly utilization"
                  caption="19 sessions · 79% utilization"
                  href="/billing"
                />
              </div>
              <div style={{ width: 248 }}>
                <QuotaCard
                  title="Payments this month"
                  value="$24,123"
                  progress={75}
                  max={100}
                  progressLabel="Group practice payments"
                  caption="187 sessions · 9 therapists"
                  href="/billing"
                  ctaLabel="View Payments"
                />
              </div>
            </div>
          </div>
        </div>
      );

    case "m-sparkline":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Sparkline — Positive, Negative &amp; Neutral Tones
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap}>
              <div style={{ width: 124 }}>
                <Sparkline
                  values={[14, 18, 17, 25, 29, 38]}
                  tone="positive"
                  label="Positive sparkline"
                />
                <span className="type-paragraph-xsmall">positive</span>
              </div>
              <div style={{ width: 124 }}>
                <Sparkline
                  values={[38, 30, 31, 22, 19, 14]}
                  tone="negative"
                  label="Negative sparkline"
                />
                <span className="type-paragraph-xsmall">negative</span>
              </div>
              <div style={{ width: 124 }}>
                <Sparkline
                  values={[20, 22, 21, 20, 21, 22]}
                  tone="neutral"
                  label="Neutral sparkline"
                />
                <span className="type-paragraph-xsmall">neutral</span>
              </div>
            </div>
          </div>
        </div>
      );

    case "m-workspacecard":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            WorkspaceCard (374:845) — Cross-Portal Sidebar Workspace Switcher
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap}>
              <div style={{ width: 248 }}>
                <WorkspaceCard
                  name="TrilumenAI"
                  subtitle="trilumenai.com"
                  logoSrc="/images/org-trilumen.svg"
                  onClick={() => {}}
                />
              </div>
              <div style={{ width: 248 }}>
                <WorkspaceCard
                  name="Harbor Practice"
                  subtitle="harborcare.org"
                  onClick={() => {}}
                />
              </div>
            </div>
          </div>
        </div>
      );

    default:
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            TrendChart — Dynamic Vertical Lines, Area Fill &amp; Unified X/Y Axes
          </h3>
          <div className={styles.canvasLight}>
            <TrendChart
              data={demoTrend}
              labelKey="label"
              series={[
                { key: "participants", label: "Active Employees", tone: "blue" },
                { key: "sessions", label: "Sessions Completed", tone: "brand" },
              ]}
              title="Detailed Trend Chart"
              ariaLabel="TrendChart with Y-axis and area fill"
              showYAxis
              showArea
            />
          </div>
        </div>
      );
  }
}
