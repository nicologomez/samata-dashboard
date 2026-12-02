"use client";

import { DataTable, type DataTableColumn } from "@/components/patterns/DataTable";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconAction } from "@/components/ui/IconAction";
import { Pill } from "@/components/ui/Pill";
import { REVIEW_STATUS_PILL } from "@/services/bulkImportService";
import type {
  EmployerInviteStepConfig,
  TeamInviteEntry,
} from "@/types/signup";
import styles from "./EmployerInviteStep.module.css";

type InviteColumnKey = "employee" | "employmentLocation" | "status";

const TABLE_COLUMNS: readonly DataTableColumn<
  TeamInviteEntry,
  InviteColumnKey
>[] = [
  {
    key: "employee",
    label: "Employee",
    weight: 1.5,
    sortable: true,
    sortValue: (row) => `${row.firstName} ${row.lastName}`.trim(),
  },
  {
    key: "employmentLocation",
    label: "Employment & Location",
    weight: 1.35,
    sortable: true,
    sortValue: (row) => `${row.employmentType} ${row.location}`.trim(),
  },
  {
    key: "status",
    label: "Status",
    weight: 0.9,
    sortable: true,
    sortValue: (row) => row.status,
  },
];

type Props = {
  stepConfig: EmployerInviteStepConfig;
  invites: readonly TeamInviteEntry[];
  hasCsvUpload: boolean;
  hrisProvider?: string;
  onOpenUpload: () => void;
  onOpenHris: () => void;
  onEdit: (entry: TeamInviteEntry) => void;
  onRemove: (id: string) => void;
};

/** Step 5 Employee List card rendering the skeleton empty state or sortable DataTable with additive source actions. */
export function InviteEmployeeTable({
  stepConfig,
  invites,
  hasCsvUpload,
  hrisProvider,
  onOpenUpload,
  onOpenHris,
  onEdit,
  onRemove,
}: Props) {
  const listHeadingText =
    invites.length > 0
      ? `${stepConfig.employeeListHeading} (${invites.length})`
      : stepConfig.employeeListHeading;

  return (
    <section
      className={styles.section}
      aria-labelledby="invite-employee-list"
    >
      <div className={styles.headerRow}>
        <h3
          id="invite-employee-list"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {listHeadingText}
        </h3>

        {invites.length > 0 && (hasCsvUpload || hrisProvider) && (
          <div className={styles.headerActions}>
            {hasCsvUpload && (
              <Button
                type="button"
                variant="secondary"
                size="xs"
                showLeftIcon
                leftIcon="reverse-right"
                onClick={onOpenUpload}
              >
                {stepConfig.reuploadButtonLabel}
              </Button>
            )}

            {hrisProvider && (
              <Button
                type="button"
                variant="secondary"
                size="xs"
                showLeftIcon
                leftIcon="refresh-cw-02"
                onClick={onOpenHris}
              >
                {stepConfig.syncAgainButtonLabel}
              </Button>
            )}
          </div>
        )}
      </div>

      {invites.length === 0 ? (
        <div className={styles.emptyTableCard}>
          <div className={styles.emptyTableHead}>
            <div className={`${styles.emptyHeadCell} type-label-medium-small`}>
              Employee <Icon name="chevron-down" size={12} />
            </div>
            <div className={`${styles.emptyHeadCell} type-label-medium-small`}>
              Employment &amp; Location <Icon name="chevron-down" size={12} />
            </div>
            <div className={`${styles.emptyHeadCell} type-label-medium-small`}>
              Status <Icon name="chevron-down" size={12} />
            </div>
            <div className={`${styles.emptyHeadCell} type-label-medium-small`}>
              Actions
            </div>
          </div>

          <div className={styles.emptySkeletonBody} aria-hidden="true">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className={styles.emptySkeletonRow}>
                <div className={styles.skeletonCell}>
                  <span className={styles.skeletonBar} />
                  <span className={styles.skeletonBarShort} />
                </div>
                <div className={styles.skeletonCell}>
                  <span className={styles.skeletonBar} />
                </div>
                <div className={styles.skeletonCell}>
                  <span className={styles.skeletonBarShort} />
                </div>
                <div className={styles.skeletonCell}>
                  <span className={styles.skeletonBarShort} />
                </div>
              </div>
            ))}
          </div>

          <div className={styles.emptyOverlay}>
            <strong className={`${styles.emptyTitle} type-label-medium-medium`}>
              {stepConfig.emptyTitle}
            </strong>
            <span
              className={`${styles.emptySubtitle} type-paragraph-xsmall`}
            >
              {stepConfig.emptySubtitle}
            </span>
          </div>
        </div>
      ) : (
        <DataTable
          tableLabel={listHeadingText}
          columns={TABLE_COLUMNS}
          rows={invites}
          pageSize={10}
          getRowKey={(row) => row.id}
          getRowLabel={(row) =>
            `${row.firstName} ${row.lastName}`.trim() || row.email || row.id
          }
          hasRowAction
          twoRowActions
          actionColumnWidth="96px"
          showActionHeaderLabel
          actionHeaderLabel="Actions"
          renderCell={(row, colKey) => {
            if (colKey === "employee") {
              const fullName = `${row.firstName} ${row.lastName}`.trim();
              return (
                <div className={styles.cellStack}>
                  <strong
                    className={`${styles.cellPrimary} type-label-medium-medium`}
                  >
                    {fullName || "—"}
                  </strong>
                  <span
                    className={`${styles.cellSecondary} type-paragraph-xsmall`}
                  >
                    {row.email || "—"}
                  </span>
                </div>
              );
            }

            if (colKey === "employmentLocation") {
              return (
                <div className={styles.cellStack}>
                  <span
                    className={`${styles.cellPrimaryRegular} type-paragraph-small`}
                  >
                    {row.employmentType || "—"}
                  </span>
                  <span
                    className={`${styles.cellSecondary} type-paragraph-xsmall`}
                  >
                    {row.location || "—"}
                  </span>
                </div>
              );
            }

            const pill = REVIEW_STATUS_PILL[row.status];
            return (
              <Pill
                variant="display"
                tone={pill.tone}
                showLeftIcon
                leftIcon="dot-small"
                showRightIcon={false}
              >
                {pill.label}
              </Pill>
            );
          }}
          renderRowAction={(row) => (
            <IconAction
              icon="edit-02"
              size="md"
              aria-label={`Edit ${row.firstName} ${row.lastName}`.trim()}
              onClick={() => onEdit(row)}
            />
          )}
          renderSecondaryRowAction={(row) => (
            <IconAction
              icon="trash-03"
              size="md"
              aria-label={`Remove ${row.firstName} ${row.lastName}`.trim()}
              onClick={() => onRemove(row.id)}
            />
          )}
        />
      )}
    </section>
  );
}
