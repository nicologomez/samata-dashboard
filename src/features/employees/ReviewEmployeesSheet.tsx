"use client";

import { useMemo, useState } from "react";
import type { SelectOption } from "@/types/common";
import type { ReviewEmployeeRecord } from "@/types/employerEmployees";
import {
  evaluateReviewEmployee,
  REVIEW_STATUS_PILL,
} from "@/services/bulkImportService";
import { DataTable, type DataTableColumn } from "@/components/patterns/DataTable";
import {
  EditReviewEmployeeModal,
  type EditableEmployeeDraft,
} from "@/components/patterns/EditReviewEmployeeModal";
import { Button } from "@/components/ui/Button";
import { DropdownMenu, type DropdownOption } from "@/components/ui/DropdownMenu";
import { IconAction } from "@/components/ui/IconAction";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import { Pill } from "@/components/ui/Pill";
import styles from "./ReviewEmployeesSheet.module.css";

type ReviewColumnKey = "employee" | "employmentLocation" | "status";
type SheetMenuAction = "toggle-issues" | "reupload";

const PAGE_SIZE = 10;

type Props = {
  open: boolean;
  records: readonly ReviewEmployeeRecord[];
  employmentOptions: readonly SelectOption[];
  locationOptions: readonly SelectOption[];
  disableEscape?: boolean;
  reuploadLabel?: string;
  onClose: () => void;
  onReupload: () => void;
  onUpdateRecord: (updated: ReviewEmployeeRecord) => void;
  onDeleteRecord: (id: string) => void;
  onContinue: () => void;
};

/** Figma Review Employees right-side sheet (node 2087:160484) reusing Modal, DataTable, Pill, IconAction, and EditReviewEmployeeModal. */
export function ReviewEmployeesSheet({
  open,
  records,
  employmentOptions,
  locationOptions,
  disableEscape = false,
  reuploadLabel = "Reupload file",
  onClose,
  onReupload,
  onUpdateRecord,
  onDeleteRecord,
  onContinue,
}: Props) {
  const [issuesOnly, setIssuesOnly] = useState(false);
  const [editing, setEditing] = useState<ReviewEmployeeRecord | null>(null);

  const filteredRecords = useMemo(
    () =>
      issuesOnly
        ? records.filter((item) => item.status !== "ready")
        : records,
    [records, issuesOnly],
  );

  const columns: readonly DataTableColumn<
    ReviewEmployeeRecord,
    ReviewColumnKey
  >[] = useMemo(
    () => [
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
        weight: 1.4,
        sortable: true,
        sortValue: (row) => `${row.employment ?? ""} ${row.location ?? ""}`,
      },
      {
        key: "status",
        label: "Status",
        weight: 0.9,
        sortable: true,
        sortValue: (row) => row.status,
      },
    ],
    [],
  );

  const menuOptions: readonly DropdownOption<SheetMenuAction>[] = [
    {
      value: "toggle-issues",
      label: issuesOnly ? "Show all rows" : "Filter: Issues only",
      leftIcon: "filter-lines",
    },
    {
      value: "reupload",
      label: reuploadLabel,
      leftIcon: "reverse-right",
    },
  ];

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        closeOnEscape={!disableEscape && editing === null}
        labelledBy="review-employees-title"
        placement="right-sheet"
        size="sheet"
      >
        <ModalTitle
          title="Review Employees"
          titleId="review-employees-title"
          showMoreButton
          moreAriaLabel="Review actions"
          renderMoreMenu={(closeMenu) => (
            <DropdownMenu
              ariaLabel="Review employees actions"
              options={menuOptions}
              showLeftIcon
              onSelect={(action) => {
                closeMenu();
                if (action === "toggle-issues") {
                  setIssuesOnly((prev) => !prev);
                } else {
                  onReupload();
                }
              }}
            />
          )}
          onClose={onClose}
          closeAriaLabel="Close review employees"
        />

        <div className={styles.body}>
          <div className={styles.listHeader}>
            <h3 className={`${styles.listTitle} type-label-medium-large`}>
              Employee List ({records.length})
            </h3>
            <Button
              type="button"
              variant="secondary"
              size="xs"
              showLeftIcon
              leftIcon="reverse-right"
              onClick={onReupload}
            >
              {reuploadLabel}
            </Button>
          </div>

          <DataTable
            tableLabel="Imported employees review"
            fillHeight
            pageSize={PAGE_SIZE}
            columns={columns}
            rows={filteredRecords}
            getRowKey={(row) => row.id}
            getRowLabel={(row) =>
              `${row.firstName} ${row.lastName}`.trim() || row.email || row.id
            }
            hasRowAction
            twoRowActions
            showActionHeaderLabel
            actionHeaderLabel="Actions"
            actionColumnWidth="96px"
            renderCell={(row, colKey) => {
              if (colKey === "employee") {
                const fullName = `${row.firstName} ${row.lastName}`.trim();
                return (
                  <div className={styles.cellStack}>
                    <span className={`${styles.cellPrimary} type-label-medium-medium`}>
                      {fullName || "—"}
                    </span>
                    <span className={`${styles.cellSecondary} type-paragraph-xsmall`}>
                      {row.email || "—"}
                    </span>
                  </div>
                );
              }
              if (colKey === "employmentLocation") {
                return (
                  <div className={styles.cellStack}>
                    <span className={`${styles.cellPrimaryRegular} type-paragraph-small`}>
                      {row.employment || "—"}
                    </span>
                    <span className={`${styles.cellSecondary} type-paragraph-xsmall`}>
                      {row.location || "—"}
                    </span>
                  </div>
                );
              }
              const pill = REVIEW_STATUS_PILL[row.status];
              return (
                <Pill variant="display" tone={pill.tone} showLeftIcon>
                  {pill.label}
                </Pill>
              );
            }}
            renderRowAction={(row) => (
              <IconAction
                icon="edit-02"
                size="md"
                aria-label={`Edit ${row.firstName} ${row.lastName}`.trim()}
                onClick={() => setEditing(row)}
              />
            )}
            renderSecondaryRowAction={(row) => (
              <IconAction
                icon="trash-03"
                size="md"
                aria-label={`Remove ${row.firstName} ${row.lastName}`.trim()}
                onClick={() => onDeleteRecord(row.id)}
              />
            )}
          />
        </div>

        <ModalAction
          showSecondary={false}
          primaryLabel="Continue"
          primaryDisabled={records.length === 0}
          onPrimary={onContinue}
        />
      </Modal>

      <EditReviewEmployeeModal
        record={editing}
        employmentOptions={employmentOptions}
        locationOptions={locationOptions}
        onClose={() => setEditing(null)}
        onSave={(draft: EditableEmployeeDraft) =>
          onUpdateRecord(evaluateReviewEmployee(draft))
        }
      />
    </>
  );
}
