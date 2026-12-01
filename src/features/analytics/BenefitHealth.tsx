"use client";

import { useState } from "react";
import type { Period, SelectOption } from "@/types/common";
import type {
  BenefitHealthMetricId,
  BenefitHealthPeriodData,
  BenefitMetricDetailData,
} from "@/types/employerAnalytics";
import { PeriodSelect } from "@/components/ui/PeriodSelect";
import { Pill } from "@/components/ui/Pill";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Select } from "@/components/ui/Select";
import { FunnelChart } from "@/components/patterns/FunnelChart";
import { Sparkline } from "@/components/patterns/Sparkline";
import { BenefitMetricModal } from "./BenefitMetricModal";
import styles from "./BenefitHealth.module.css";

type Props = {
  dateRanges: readonly SelectOption[];
  byPeriod: Record<Period, BenefitHealthPeriodData>;
  details: Record<BenefitHealthMetricId, BenefitMetricDetailData>;
};

/** Benefit conversion funnel and 5-row metric breakdown table with unified detail sheets. */
export function BenefitHealth({ dateRanges, byPeriod, details }: Props) {
  const [period, setPeriod] = useState<Period>("monthly");
  const [dateRange, setDateRange] = useState(dateRanges[0]?.value ?? "jan-jul");
  const [activeMetricId, setActiveMetricId] =
    useState<BenefitHealthMetricId | null>(null);
  const current = byPeriod[period];
  const activeDetail = activeMetricId ? details[activeMetricId] : null;

  return (
    <section aria-labelledby="benefit-health-heading" className={styles.section}>
      <SectionHeader
        id="benefit-health-heading"
        icon="team"
        title="Benefit Health"
        action={
          <PeriodSelect
            label="Benefit Health period"
            value={period}
            onChange={setPeriod}
          />
        }
      />

      <div className={styles.shell}>
        <div className={styles.funnelCard}>
          <div className={styles.funnelHeader}>
            <p className="type-paragraph-small">
              Aggregate access and usage trends across your workforce.
            </p>
            <Select
              label="Benefit Health date range"
              variant="pill"
              leftIcon="calendar"
              value={dateRange}
              options={dateRanges}
              onChange={setDateRange}
            />
          </div>

          <FunnelChart
            stages={current.stages}
            ariaLabel={`${period} benefit conversion funnel`}
            footnote="Percentages show movement from the previous stage."
          />
        </div>

        <div className={`${styles.tableHeader} type-label-medium-small`}>
          <span>METRIC</span>
          <span>CURRENT</span>
          <span>CHANGE</span>
          <span>TREND</span>
          <span aria-hidden="true" />
        </div>

        <div className={styles.tableBody}>
          {current.rows.map((row) => (
            <div className={styles.tableRow} key={row.id}>
              <div className={styles.metricInfo}>
                <strong className="type-label-medium-medium">
                  {row.label}
                </strong>
                <span className="type-paragraph-xsmall">
                  {row.description}
                </span>
              </div>

              <span className={`${styles.currentVal} type-paragraph-small`}>
                {row.current}
              </span>

              <div className={styles.changeCell}>
                <span className="type-paragraph-small">{row.delta}</span>
                <Pill
                  variant="action"
                  tone={row.tone === "negative" ? "error" : "success"}
                  showLeftIcon={false}
                  showRightIcon
                  rightIcon={
                    row.tone === "negative"
                      ? "arrow-down-right"
                      : "arrow-up-right"
                  }
                >
                  {Math.abs(row.changePct)}%
                </Pill>
              </div>

              <div className={styles.trendCell}>
                <Sparkline
                  values={row.sparkline}
                  tone={row.tone}
                  label={`${row.label} trend`}
                />
              </div>

              <RoundedRectangleButton
                icon="chevron-right"
                size="md"
                state="transparent"
                aria-label={`Inspect ${row.label}`}
                onClick={() =>
                  setActiveMetricId(row.id as BenefitHealthMetricId)
                }
              />
            </div>
          ))}
        </div>
      </div>

      <BenefitMetricModal
        detail={activeDetail}
        onClose={() => setActiveMetricId(null)}
      />
    </section>
  );
}
