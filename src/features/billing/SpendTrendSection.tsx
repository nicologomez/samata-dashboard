"use client";

import { useMemo, useState } from "react";
import type {
  SpendTrendData,
  SpendTrendRange,
} from "@/types/employerBilling";
import { BarChart, type BarChartDatum } from "@/components/patterns/BarChart";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Select } from "@/components/ui/Select";
import styles from "./SpendTrendSection.module.css";

type Props = {
  data: SpendTrendData;
};

function formatCurrency(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

/** Interactive monthly billing vs. budget limit column chart for /billing. */
export function SpendTrendSection({ data }: Props) {
  const [range, setRange] = useState<SpendTrendRange>("12m");

  const visiblePoints = useMemo(
    () => (range === "6m" ? data.points.slice(-6) : data.points),
    [data.points, range],
  );

  const chartData = useMemo<readonly BarChartDatum[]>(
    () =>
      visiblePoints.map((point) => ({
        label: point.month,
        value: point.spend,
        trackValue: point.budget,
        tooltip: `${point.month}: Spend ${formatCurrency(point.spend)} · Budget ${formatCurrency(point.budget)}`,
      })),
    [visiblePoints],
  );

  return (
    <section
      aria-labelledby="spend-trend-heading"
      className={styles.section}
    >
      <SectionHeader
        id="spend-trend-heading"
        icon="bar-chart"
        title="Spend Trend"
      />

      <div className={styles.canvas}>
        <div className={styles.topRow}>
          <div className={styles.legends}>
            <div className={styles.legendItem}>
              <span className={`${styles.legendLabel} type-label-medium-medium`}>
                <Icon name="dot" size={8} className={styles.billingDot} />
                {data.monthlyBillingLabel}
              </span>
              <strong
                className={`${styles.legendValue} type-heading-alt-medium-h4`}
              >
                {data.monthlyBillingAmount}
              </strong>
            </div>

            <div className={styles.legendItem}>
              <span className={`${styles.legendLabel} type-label-medium-medium`}>
                <Icon name="dot" size={8} className={styles.budgetDot} />
                {data.budgetLimitLabel}
              </span>
              <strong
                className={`${styles.legendValue} type-heading-alt-medium-h4`}
              >
                {data.budgetLimitAmount}
              </strong>
            </div>
          </div>

          <Select
            label="Spend trend period"
            variant="pill"
            value={range}
            options={data.rangeOptions}
            onChange={(value) => setRange(value as SpendTrendRange)}
          />
        </div>

        <BarChart
          data={chartData}
          yTicks={data.yTicks}
          minScale={data.minScale}
          maxScale={data.maxScale}
          formatYTick={formatCurrency}
          minBarPct={8}
          minTrackPct={10}
          height={224}
          ariaLabel="Monthly billing spend versus budget limit bar chart"
        />

        <div className={styles.bottomMetrics}>
          {data.bottomStats.map((stat) => (
            <div key={stat.label} className={styles.bottomItem}>
              <span className={`${styles.bottomLabel} type-label-medium-small`}>
                {stat.label}
              </span>
              <strong
                className={`${styles.bottomValue} type-heading-alt-medium-h5`}
              >
                {stat.value}
              </strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
