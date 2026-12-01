"use client";

import { useId } from "react";
import type {
  ActivityTrendTone,
  IntegrationLogEntry,
} from "@/types/employerIntegrations";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import { Pill } from "@/components/ui/Pill";
import styles from "./SyncLogDetailsModal.module.css";

const STATUS_ICON_BY_TONE: Record<ActivityTrendTone, IconName> = {
  success: "check-circle",
  warning: "warning",
  error: "slash-octagon",
};

type Props = {
  log: IntegrationLogEntry | null;
  onClose: () => void;
};

/** Centered 600px Sync Log Details modal matching Figma 930:37693. */
export function SyncLogDetailsModal({ log, onClose }: Props) {
  const titleId = useId();

  return (
    <Modal
      open={log !== null}
      onClose={onClose}
      placement="center"
      size="md"
      labelledBy={titleId}
    >
      {log && (
        <>
          <ModalTitle
            titleId={titleId}
            title="Sync Log Details"
            showMoreButton={false}
            closeAriaLabel="Close sync log details"
            onClose={onClose}
          />

          <div className={styles.body}>
            <div className={styles.bodyStack}>
              <div className={styles.metaGrid}>
                <div className={styles.metaBlock}>
                  <span
                    className={`${styles.metaLabel} type-label-medium-xsmall`}
                  >
                    DATE &amp; TIME
                  </span>
                  <div className={styles.metaValues}>
                    <span
                      className={`${styles.metaPrimary} type-label-medium-medium`}
                    >
                      {log.dateLabel}
                    </span>
                    <span
                      className={`${styles.metaSecondary} type-paragraph-xsmall`}
                    >
                      {log.timeLabel}
                    </span>
                  </div>
                </div>

                <div className={styles.metaBlock}>
                  <span
                    className={`${styles.metaLabel} type-label-medium-xsmall`}
                  >
                    TYPE
                  </span>
                  <div className={styles.metaValues}>
                    <span
                      className={`${styles.metaPrimary} type-label-medium-medium`}
                    >
                      {log.type}
                    </span>
                    <span
                      className={`${styles.metaSecondary} type-paragraph-xsmall`}
                    >
                      {log.timeLabel}
                    </span>
                  </div>
                </div>
              </div>

              <hr className={styles.divider} />

              <div
                className={styles.statusBanner}
                data-tone={log.trendTone}
                role="status"
              >
                <Icon
                  name={STATUS_ICON_BY_TONE[log.trendTone]}
                  size={16}
                  className={styles.statusIcon}
                  aria-hidden="true"
                />
                <div className={styles.statusCopy}>
                  <strong
                    className={`${styles.metaPrimary} type-label-medium-medium`}
                  >
                    {log.statusSummaryTitle}
                  </strong>
                  <span
                    className={`${styles.metaSecondary} type-paragraph-xsmall`}
                  >
                    {log.statusSummaryDetail}
                  </span>
                </div>
              </div>

              <div className={styles.tableCard}>
                <div className={`${styles.tableHeader} type-label-medium-xsmall`}>
                  <span>EMPLOYEE</span>
                  <span>POSITION</span>
                  <span>DETAILS</span>
                </div>

                <div className={styles.tableBody}>
                  {log.employeeDeltas.length > 0 ? (
                    log.employeeDeltas.map((delta) => (
                      <div key={delta.id} className={styles.tableRow}>
                        <span
                          className={`${styles.cellText} type-paragraph-small`}
                        >
                          {delta.name}
                        </span>
                        <span
                          className={`${styles.cellText} type-paragraph-small`}
                        >
                          {delta.employmentType}
                        </span>
                        <div className={styles.badgeCell}>
                          <Pill variant="display" tone={delta.tone}>
                            {delta.changeLabel}
                          </Pill>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className={`${styles.emptyState} type-paragraph-xsmall`}>
                      No employee roster additions or removals in this event.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <ModalAction
            showPrimary={false}
            secondaryLabel="Close"
            onSecondary={onClose}
          />
        </>
      )}
    </Modal>
  );
}
