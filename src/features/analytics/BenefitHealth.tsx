"use client";

import { useState } from "react";
import Link from "next/link";
import type { Period, SelectOption } from "@/types/common";
import type { BenefitHealthPeriodData } from "@/types/employerAnalytics";
import { Icon } from "@/components/ui/Icon";
import { PeriodSelect } from "@/components/ui/PeriodSelect";
import { Pill } from "@/components/ui/Pill";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Select } from "@/components/ui/Select";
import { FunnelChart } from "@/components/patterns/FunnelChart";
import { Sparkline } from "@/components/patterns/Sparkline";
import styles from "./BenefitHealth.module.css";

type Props = {
  dateRanges: readonly SelectOption[];
  byPeriod: Record<Period, BenefitHealthPeriodData>;
};

/** Benefit conversion funnel and 5-row metric breakdown table. */
export function BenefitHealth({ dateRanges, byPeriod }: Props) {
  const [period, setPeriod] = useState<Period>("monthly");
  const [dateRange, setDateRange] = useState(dateRanges[0]?.value ?? "jan-jul");
  const current = byPeriod[period];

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

              <Link
                href={row.href ?? "/analytics"}
                className={styles.rowLink}
                aria-label={`Inspect ${row.label}`}
              >
                <Icon name="chevron-right" size={18} />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
