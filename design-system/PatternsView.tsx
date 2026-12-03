"use client";

import { useState } from "react";
import type { Metric, TrendPoint } from "@/types/common";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { IconAction } from "@/components/ui/IconAction";
import { Pill } from "@/components/ui/Pill";
import { Switcher } from "@/components/ui/Switcher";
import { AccountDropdown } from "@/components/patterns/AccountDropdown";
import { ActionBanner } from "@/components/patterns/ActionBanner";
import { BarChart, type BarChartDatum } from "@/components/patterns/BarChart";
import { ComplianceBanner } from "@/components/patterns/ComplianceBanner";
import { DataTable, type DataTableColumn } from "@/components/patterns/DataTable";
import {
  EditReviewEmployeeModal,
  type EditableEmployeeDraft,
} from "@/components/patterns/EditReviewEmployeeModal";
import { EmployeeBasicInfoFields } from "@/components/patterns/EmployeeBasicInfoFields";
import { FileDropzone } from "@/components/patterns/FileDropzone";
import { FunnelChart } from "@/components/patterns/FunnelChart";
import { LineChart } from "@/components/patterns/LineChart";
import { MetricCard } from "@/components/patterns/MetricCard";
import { MetricStrip } from "@/components/patterns/MetricStrip";
import { MetricWideBlock } from "@/components/patterns/MetricWideBlock";
import { PieChart } from "@/components/patterns/PieChart";
import { ProgressUpload } from "@/components/patterns/ProgressUpload";
import { QuotaCard } from "@/components/patterns/QuotaCard";
import { RailCard } from "@/components/patterns/RailCard";
import { Sparkline } from "@/components/patterns/Sparkline";
import { TherapistCard } from "@/components/patterns/TherapistCard";
import { Toast, ToastViewport } from "@/components/patterns/Toast";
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
  const [toastPrimaryOn, setToastPrimaryOn] = useState(true);
  const [toastSecondaryOn, setToastSecondaryOn] = useState(true);
  const [liveToastOpen, setLiveToastOpen] = useState(false);
  const [droppedFileName, setDroppedFileName] = useState<string | null>(null);
  const [showXAxis, setShowXAxis] = useState(true);
  const [editEmpRecord, setEditEmpRecord] =
    useState<EditableEmployeeDraft | null>(null);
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
    case "m-toast": {
      const primaryAction = toastPrimaryOn
        ? { label: "Button", onClick: () => {} }
        : undefined;
      const secondaryAction = toastSecondaryOn
        ? { label: "Button", onClick: () => {} }
        : undefined;

      return (
        <div className={styles.stage}>
          <div className={styles.docHeaderTop}>
            <h3 className="type-heading-h6">
              Toast (644:3534) — Compact, Progress &amp; Subtitle Variants
            </h3>
            <div className={styles.flexWrap}>
              <Checkbox
                size="sm"
                checked={toastPrimaryOn}
                onChange={(e) => setToastPrimaryOn(e.target.checked)}
                label="Primary Button"
              />
              <Checkbox
                size="sm"
                checked={toastSecondaryOn}
                onChange={(e) => setToastSecondaryOn(e.target.checked)}
                label="Secondary Button"
              />
              <Button
                variant="primary"
                size="xs"
                onClick={() => setLiveToastOpen(true)}
              >
                Preview Lower-Right Toast (4s)
              </Button>
            </div>
          </div>
          <div className={styles.canvasLight}>
            <div className={styles.stackLg} style={{ alignItems: "flex-start" }}>
              <div className={styles.stackMd}>
                <span className="type-label-medium-small">
                  variant=&quot;compact&quot; (Figma with Button)
                </span>
                <Toast
                  variant="compact"
                  title="Toast Title"
                  primaryAction={primaryAction}
                  secondaryAction={secondaryAction}
                  durationMs={null}
                  onDismiss={() => {}}
                />
              </div>

              <div className={styles.stackMd}>
                <span className="type-label-medium-small">
                  variant=&quot;progress&quot; (Figma Type3 — 60% progress)
                </span>
                <Toast
                  variant="progress"
                  title="Toast Title"
                  subtitle="Subtitle"
                  progress={60}
                  primaryAction={primaryAction}
                  secondaryAction={secondaryAction}
                  durationMs={null}
                  onDismiss={() => {}}
                />
              </div>

              <div className={styles.stackMd}>
                <span className="type-label-medium-small">
                  variant=&quot;subtitle&quot; (Figma Toast-Subtitle)
                </span>
                <Toast
                  variant="subtitle"
                  title="Toast Title"
                  subtitle="Subtitle"
                  primaryAction={primaryAction}
                  secondaryAction={secondaryAction}
                  durationMs={null}
                  onDismiss={() => {}}
                />
              </div>
            </div>
          </div>

          {liveToastOpen && (
            <ToastViewport>
              <Toast
                variant="compact"
                title="Employee added. Invite sent."
                durationMs={4000}
                onDismiss={() => setLiveToastOpen(false)}
              />
            </ToastViewport>
          )}
        </div>
      );
    }

    case "m-employeebasicinfofields":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            EmployeeBasicInfoFields — Member Form &amp; Searchable Pill Dropdowns
          </h3>
          <div className={styles.canvasLight}>
            <EmployeeBasicInfoFields
              idPrefix="ds-member-fields"
              columns={3}
              firstName=""
              lastName=""
              email=""
              employment=""
              location=""
              employmentOptions={[
                { value: "Full-time", label: "Full-time" },
                { value: "Part-time", label: "Part-time" },
                { value: "Contract", label: "Contract" },
                { value: "Content Moderator", label: "Content Moderator" },
              ]}
              locationOptions={[
                { value: "San Francisco, CA", label: "San Francisco, CA" },
                { value: "New York, NY", label: "New York, NY" },
                { value: "Austin, TX", label: "Austin, TX" },
              ]}
              onFirstNameChange={() => {}}
              onLastNameChange={() => {}}
              onEmailChange={() => {}}
              onEmploymentChange={() => {}}
              onLocationChange={() => {}}
            />
          </div>
        </div>
      );

    case "m-filedropzone":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            FileDropzone — Drag &amp; Drop Upload Surface
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.stackLg} style={{ maxWidth: 560 }}>
              <FileDropzone
                accept=".xlsx,.xlsm,.csv"
                subtitle="XLSX, XLSM, CSV • up to 10 MB"
                onFileSelect={(file) => setDroppedFileName(file.name)}
              />
              {droppedFileName && (
                <p className="type-paragraph-xsmall">
                  Selected: <strong>{droppedFileName}</strong>
                </p>
              )}
            </div>
          </div>
        </div>
      );

    case "m-progressupload":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            ProgressUpload (646:3808 &amp; 646:7583) — Uploading &amp; Completed
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.stackLg} style={{ maxWidth: 560 }}>
              <div className={styles.stackMd}>
                <span className="type-label-medium-small">
                  status=&quot;uploading&quot; (with rotating loading icon)
                </span>
                <ProgressUpload
                  fileName="TrilumenAI-Employees-2026.xlsx"
                  status="uploading"
                  uploadedBytes={60 * 1024}
                  totalBytes={120 * 1024}
                  onRemove={() => {}}
                />
              </div>

              <div className={styles.stackMd}>
                <span className="type-label-medium-small">
                  status=&quot;completed&quot;
                </span>
                <ProgressUpload
                  fileName="TrilumenAI-Employees-2026.xlsx"
                  status="completed"
                  onRemove={() => {}}
                />
              </div>
            </div>
          </div>
        </div>
      );

    case "m-linechart":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            LineChart (2312:95699) — Color- &amp; Scale-Agnostic Comparison Variant
          </h3>
          <div className={styles.canvasLight}>
            <LineChart
              ariaLabel="Sample comparison line chart"
              labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
              yMax={100}
              yTicks={[100, 80, 60, 40, 20, 0]}
              yUnit="%"
              series={[
                {
                  id: "2026",
                  label: "2026",
                  color: "var(--color-blue-500)",
                  values: [35, 42, 52, 50, 65, 66, 67, 68, 70, 83, 84, 89],
                },
                {
                  id: "2025",
                  label: "2025",
                  color: "var(--color-blue-200)",
                  dashed: true,
                  values: [22, 29, 22, 31, 34, 39, 39, 50, 44, 46, 61, 63],
                },
              ]}
            />
          </div>
        </div>
      );

    case "m-piechart":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            PieChart (2311:94230) — Color-Agnostic Rounded Annular Donut
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.gridCards}>
              <PieChart
                value={248}
                valueLabel="Total Employees"
                showLegend={false}
                segments={[
                  { id: "ft", label: "Full-time", value: 154, color: "var(--color-blue-800)" },
                  { id: "pt", label: "Part-time", value: 46, color: "var(--color-blue-500)" },
                  { id: "ct", label: "Contract", value: 32, color: "var(--color-blue-300)" },
                  { id: "cm", label: "Content Moderator", value: 16, color: "var(--color-blue-100)" },
                ]}
              />
              <PieChart
                value={183}
                valueLabel="Active Employees"
                segments={[
                  { id: "ft", label: "Full-time", value: 128, displayValue: "128 (70%)", color: "var(--color-success-800)" },
                  { id: "pt", label: "Part-time", value: 33, displayValue: "33 (18%)", color: "var(--color-success-500)" },
                  { id: "ct", label: "Contract", value: 18, displayValue: "18 (10%)", color: "var(--color-success-300)" },
                  { id: "cm", label: "Content Moderator", value: 4, displayValue: "4 (2%)", color: "var(--color-success-100)" },
                ]}
              />
            </div>
          </div>
        </div>
      );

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
              <IconAction
                icon={twoTableActions ? "download-01" : "three-dot"}
                size="md"
                aria-label={
                  twoTableActions
                    ? `Download ${row.name}`
                    : `Actions for ${row.name}`
                }
              />
            )}
            renderSecondaryRowAction={(row) => (
              <IconAction
                icon="three-dot"
                size="md"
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

    case "m-railcard":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            RailCard — Pure Card Block Molecule (Overview, Actions &amp; Status Variants)
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.gridCards}>
              <RailCard
                variant="overview"
                subtitle="Enterprise Benefit Agreement"
                rows={[
                  { label: "Contract type", value: "Usage-based" },
                  { label: "Billing Cycle", value: "March 2026" },
                  { label: "Due Date", value: "Mar 31, 2026" },
                ]}
                actions={[
                  { id: "secondary", label: "View Benefits", variant: "secondary", onClick: () => {} },
                  { id: "primary", label: "Contact Us", variant: "primary", onClick: () => {} },
                ]}
              />
              <RailCard
                variant="actions"
                statusBanner={{
                  message: "All systems operational",
                  icon: "check-circle",
                  tone: "success",
                }}
                actions={[
                  { id: "activity", label: "View Activity", variant: "secondary", onClick: () => {} },
                  { id: "contact", label: "Contact Us", variant: "primary", onClick: () => {} },
                ]}
              >
                <p className="type-paragraph-small" style={{ color: "var(--text-secondary)" }}>
                  Custom toggle &amp; connection controls slot cleanly here; SectionHeader sits in the
                  Organism wrapper above.
                </p>
              </RailCard>
              <RailCard
                variant="status"
                rows={[
                  { label: "Booking & scheduling", value: "Operational", dotTone: "success" },
                  { label: "HRIS sync (BambooHR)", value: "Minor delays", dotTone: "warning" },
                ]}
                footerNote="Last checked 4 min ago"
              />
            </div>
          </div>
        </div>
      );

    case "m-compliancebanner":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            ComplianceBanner — HIPAA Privacy Notice &amp; Action CTA (/privacy-safeguards)
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.stackLg} style={{ maxWidth: 672 }}>
              <div className={styles.stackMd}>
                <span className="type-label-medium-small">
                  BenefitMetricModal Default (Aggregated Analytics Notice + Learn More)
                </span>
                <ComplianceBanner />
              </div>

              <div className={styles.stackMd}>
                <span className="type-label-medium-small">
                  EmployeeProfileModal Override (Individual Administrative Record Notice)
                </span>
                <ComplianceBanner
                  description="Clinical notes, session content, and therapist communications are never visible in employer views. This profile shows administrative benefit eligibility and allocation data only."
                />
              </div>
            </div>
          </div>
        </div>
      );

    case "m-editreviewemployeemodal":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            EditReviewEmployeeModal — Domain-Blind Employee Draft Editor
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.stackMd}>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                showLeftIcon
                leftIcon="edit-02"
                onClick={() =>
                  setEditEmpRecord({
                    id: "demo-edit-1",
                    firstName: "Kiley",
                    lastName: "Nicholson",
                    email: "kiley@trilumenai.com",
                    employment: "Full-time",
                    location: "San Francisco, CA",
                  })
                }
              >
                Open EditReviewEmployeeModal
              </Button>
              <code className="type-paragraph-xsmall">
                Domain-blind draft editor returning EditableEmployeeDraft to callers
              </code>
            </div>
          </div>

          <EditReviewEmployeeModal
            record={editEmpRecord}
            employmentOptions={[
              { value: "Full-time", label: "Full-time" },
              { value: "Part-time", label: "Part-time" },
              { value: "Contract", label: "Contract" },
            ]}
            locationOptions={[
              { value: "San Francisco, CA", label: "San Francisco, CA" },
              { value: "New York, NY", label: "New York, NY" },
            ]}
            onClose={() => setEditEmpRecord(null)}
            onSave={() => setEditEmpRecord(null)}
          />
        </div>
      );

    case "m-therapistcard":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            TherapistCard (2443:17551) — Therapist Summary &amp; Modality Pills Molecule
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.stackLg} style={{ maxWidth: 680 }}>
              <TherapistCard
                name="Amara Okafor"
                subtitle="Licensed Psychologist, PhD"
                avatarSrc="/images/settings/avatar-aisha.png"
                nextAvailable="Tomorrow 2:00 PM"
                tags={["Stress", "Work-Life"]}
                modalities={["in-person", "video"]}
                onView={() => {}}
                onBook={() => {}}
              />
              <TherapistCard
                name="Jordan Reyes"
                subtitle="Licensed Professional Counselor, LPC"
                avatarSrc="/images/settings/avatar-isabela.png"
                nextAvailable="Thu 11:00 AM"
                tags={["Career", "Work-Life", "Anxiety"]}
                modalities={["video", "in-person", "call"]}
                onView={() => {}}
                onBook={() => {}}
              />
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
