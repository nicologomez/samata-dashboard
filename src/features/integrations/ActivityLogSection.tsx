"use client";

import type { IntegrationLogEntry } from "@/types/employerIntegrations";
import {
  ACTIVITY_LOG_FILTERS,
  getActivityLogsByCategory,
} from "@/services/integrationsService";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { IconAction } from "@/components/ui/IconAction";
import { Pill } from "@/components/ui/Pill";
import { useActivityLog } from "./ActivityLogContext";
import { SyncLogDetailsModal } from "./SyncLogDetailsModal";
import styles from "./ActivityLogSection.module.css";

type Props = {
  logs?: readonly IntegrationLogEntry[];
};

/** Filterable 5.5-row scrollable integration activity log table with Sync Log Details modal. */
export function ActivityLogSection({ logs: propLogs }: Props) {
  const {
    activeFilter,
    filteredLogs,
    inspectedLog,
    setActiveFilter,
    openLogDetails,
    closeLogDetails,
  } = useActivityLog();

  const rows = propLogs
    ? getActivityLogsByCategory(propLogs, activeFilter)
    : filteredLogs;

  return (
    <section
      id="activity-log"
      aria-labelledby="activity-log-heading"
      className={styles.section}
    >
      <SectionHeader
        id="activity-log-heading"
        icon="doc-fill"
        title="Activity Log"
      />

      <Card surface="default" padding="none" elevation="xs" className={styles.card}>
        <div className={styles.toolbar}>
          <div className={styles.filters} role="group" aria-label="Log stream">
            {ACTIVITY_LOG_FILTERS.map((filter) => (
              <Button
                key={filter.id}
                variant="pills"
                size="xs"
                state={activeFilter === filter.id ? "pressed" : undefined}
                aria-pressed={activeFilter === filter.id}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}
              </Button>
            ))}
          </div>

          <IconAction
            icon="three-dot"
            size="md"
            aria-label="Activity log actions"
          />
        </div>

        <div className={styles.tableScroll}>
          <div
            className={styles.table}
            role="table"
            aria-label="Activity log entries"
          >
            <div className={styles.headerRow} role="row">
              <div
                className={`${styles.th} type-label-medium-xsmall`}
                role="columnheader"
              >
                DATE &amp; TIME
              </div>
              <div
                className={`${styles.th} type-label-medium-xsmall`}
                role="columnheader"
              >
                TYPE
              </div>
              <div
                className={`${styles.th} type-label-medium-xsmall`}
                role="columnheader"
              >
                RECORDS
              </div>
              <div
                className={`${styles.th} type-label-medium-xsmall`}
                role="columnheader"
              >
                CHANGES
              </div>
              <div
                className={`${styles.th} type-label-medium-xsmall`}
                role="columnheader"
              >
                TREND
              </div>
              <div
                className={styles.th}
                role="columnheader"
                aria-label="Inspect"
              />
            </div>

            <div className={styles.tbodyScroll}>
              <div className={styles.tbody} role="rowgroup">
                {rows.map((row) => (
                  <div
                    key={row.id}
                    role="row"
                    className={styles.bodyRow}
                    onClick={() => openLogDetails(row.id)}
                  >
                    <div
                      className={`${styles.td} type-paragraph-small`}
                      role="cell"
                    >
                      <span className={styles.cellText}>
                        {row.dateLabel} · {row.timeLabel}
                      </span>
                    </div>
                    <div
                      className={`${styles.td} type-paragraph-small`}
                      role="cell"
                    >
                      {row.type}
                    </div>
                    <div
                      className={`${styles.td} type-paragraph-small`}
                      role="cell"
                    >
                      <span className={styles.numeric}>{row.recordsCount}</span>
                    </div>
                    <div
                      className={`${styles.td} type-paragraph-small`}
                      role="cell"
                    >
                      <span className={styles.cellText}>
                        {row.changesSummary}
                      </span>
                    </div>
                    <div className={styles.td} role="cell">
                      <Pill variant="display" tone={row.trendTone}>
                        {row.trendLabel}
                      </Pill>
                    </div>
                    <div className={styles.actionCell} role="cell">
                      <IconAction
                        icon="chevron-right"
                        size="md"
                        aria-label={`Inspect ${row.dateLabel} ${row.timeLabel} log`}
                        onClick={(event) => {
                          event.stopPropagation();
                          openLogDetails(row.id);
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Card>

      <SyncLogDetailsModal log={inspectedLog} onClose={closeLogDetails} />
    </section>
  );
}
