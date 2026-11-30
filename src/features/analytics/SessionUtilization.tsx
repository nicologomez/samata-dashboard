import type { SessionUtilizationPoint } from "@/types/employerAnalytics";
import { BarChart, type BarChartDatum } from "@/components/patterns/BarChart";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./SessionUtilization.module.css";

type Props = {
  currentMonthLabel: string;
  sessionsUsed: number;
  planAllocated: number;
  monthly: readonly SessionUtilizationPoint[];
};

/** Monthly session utilization bar chart compared against plan allocation. */
export function SessionUtilization({
  currentMonthLabel,
  sessionsUsed,
  planAllocated,
  monthly,
}: Props) {
  const maxAllocated = Math.max(
    1,
    planAllocated,
    ...monthly.map((item) => item.allocated),
  );

  const chartData: readonly BarChartDatum[] = monthly.map((item) => ({
    label: item.month,
    value: item.used,
    trackValue: item.allocated,
    tooltip: `${item.month}: ${item.used} / ${item.allocated} sessions`,
  }));

  return (
    <section
      aria-labelledby="utilization-heading"
      className={styles.section}
    >
      <SectionHeader
        id="utilization-heading"
        icon="bar-chart"
        title="Session Utilization"
      />

      <Card surface="default" elevation="sm" className={styles.card}>
        <div className={styles.summary}>
          <div className={styles.currentMonth}>
            <span className="type-paragraph-small">Current Month</span>
            <strong className="type-heading-h7">{currentMonthLabel}</strong>
          </div>

          <div className={styles.statItem}>
            <span className="type-label-medium-medium">
              <Icon name="dot" size={8} className={styles.usedDot} /> Sessions
              Used
            </span>
            <strong className="type-heading-alt-medium-h4">
              {sessionsUsed}
            </strong>
          </div>

          <div className={styles.statItem}>
            <span className="type-label-medium-medium">
              <Icon name="dot" size={8} className={styles.allocatedDot} /> Plan
              Allocated
            </span>
            <strong className="type-heading-alt-medium-h4">
              {planAllocated}
            </strong>
          </div>
        </div>

        <BarChart
          data={chartData}
          minScale={0}
          maxScale={maxAllocated}
          yTickCount={6}
          size="sm"
          ariaLabel="Monthly sessions used versus allocated plan capacity"
        />
      </Card>
    </section>
  );
}
