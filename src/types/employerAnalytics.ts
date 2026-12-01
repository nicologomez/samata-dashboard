import type { IconName } from "@/components/ui/Icon";
import type {
  DonutSlice,
  FunnelStage,
  Metric,
  MetricTableRow,
  Period,
  SegmentedBarSegment,
  SelectOption,
  TrendPoint,
} from "./common";
import type { CareStatus } from "./employer";

export type BenefitHealthMetricId =
  | "total"
  | "active"
  | "completed"
  | "engaged"
  | "full";

export interface MetricDetailOverviewRow {
  readonly label: string;
  readonly value: string;
  readonly hasInfo?: boolean;
}

export interface MetricPieChartSection {
  readonly title: string;
  readonly centerValue: string;
  readonly centerLabel: string;
  readonly caption: string;
  readonly segments: readonly {
    readonly id: string;
    readonly label: string;
    readonly value: number;
    readonly displayValue: string;
    readonly color: string;
  }[];
}

export interface MetricLineChartSection {
  readonly title: string;
  readonly yMax: number;
  readonly yTicks: readonly number[];
  readonly yUnit?: string;
  readonly seriesByPeriod: Record<
    Period,
    {
      readonly labels: readonly string[];
      readonly series: readonly {
        readonly id: string;
        readonly label: string;
        readonly color: string;
        readonly dashed?: boolean;
        readonly values: readonly number[];
      }[];
    }
  >;
}

export interface MetricDetailTableSection {
  readonly title: string;
  readonly columns: readonly string[];
  readonly rows: readonly {
    readonly id: string;
    readonly cells: readonly string[];
    readonly hasChevron?: boolean;
    readonly href?: string;
  }[];
}

export interface MetricModalitySection {
  readonly title: string;
  readonly items: readonly {
    readonly id: string;
    readonly icon: IconName;
    readonly value: string;
    readonly label: string;
  }[];
}

export interface MetricAdoptionDepthSection {
  readonly title: string;
  readonly totalLabel: string;
  readonly caption: string;
  readonly segments: readonly {
    readonly id: string;
    readonly headerLabel: string;
    readonly label: string;
    readonly countLabel: string;
    readonly pct: number;
    readonly color: string;
  }[];
}

export interface MetricDetailQuickAction {
  readonly id: string;
  readonly icon: IconName;
  readonly title: string;
  readonly subtitle: string;
  readonly href?: string;
  readonly actionId?: "invite-employees" | "employer-summary";
}

export interface BenefitMetricDetailData {
  readonly id: BenefitHealthMetricId;
  readonly modalTitle: string;
  readonly overviewLabel: string;
  readonly overviewValue: string;
  readonly overviewDelta: string;
  readonly overviewRows: readonly MetricDetailOverviewRow[];
  readonly privacyThresholdNote?: string;
  readonly pieSection?: MetricPieChartSection;
  readonly lineSection?: MetricLineChartSection;
  readonly tableSection?: MetricDetailTableSection;
  readonly modalitySection?: MetricModalitySection;
  readonly adoptionSection?: MetricAdoptionDepthSection;
  readonly quickActions: readonly MetricDetailQuickAction[];
}

export interface ProgramSignalView {
  readonly id: string;
  readonly label: string;
  readonly total: number;
  readonly caption: string;
  readonly segments: readonly SegmentedBarSegment[];
}

export type ParticipationTabId = "employees-sessions" | "new-returning";

export interface ParticipationTabData {
  readonly id: ParticipationTabId;
  readonly label: string;
  readonly primaryLabel: string;
  readonly secondaryLabel: string;
  readonly trendsByPeriod: Record<Period, readonly TrendPoint[]>;
}

export interface BenefitHealthPeriodData {
  readonly stages: readonly FunnelStage[];
  readonly rows: readonly MetricTableRow[];
}

export interface BookingSlotGrid {
  readonly peakLabel: string;
  readonly caption: string;
  readonly days: readonly string[];
  readonly hours: readonly string[];
  /** Intensity levels 0..4 per [hourIndex][dayIndex]. */
  readonly intensities: readonly (readonly number[])[];
  readonly maxLabel: string;
}

export interface SessionUtilizationPoint {
  readonly month: string;
  readonly used: number;
  readonly allocated: number;
}

export interface EmployerAnalyticsData {
  readonly wideMetricsByPeriod: Record<Period, readonly Metric[]>;
  readonly programSignals: readonly ProgramSignalView[];
  readonly participation: {
    readonly departments: readonly SelectOption[];
    readonly tabs: readonly ParticipationTabData[];
  };
  readonly care: readonly CareStatus[];
  readonly averageSetupDays: number;
  readonly activationRate: number;
  readonly onboardRate: number;
  readonly benefitHealth: {
    readonly dateRanges: readonly SelectOption[];
    readonly byPeriod: Record<Period, BenefitHealthPeriodData>;
  };
  readonly benefitHealthDetails: Record<
    BenefitHealthMetricId,
    BenefitMetricDetailData
  >;
  readonly bookingPatterns: Record<Period, BookingSlotGrid>;
  readonly sessionUtilization: {
    readonly currentMonthLabel: string;
    readonly sessionsUsed: number;
    readonly planAllocated: number;
    readonly monthly: readonly SessionUtilizationPoint[];
  };
  readonly focusAreas: Record<Period, readonly DonutSlice[]>;
}
