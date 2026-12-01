"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { SelectOption } from "@/types/common";
import type {
  ReviewEmployeeRecord,
  ReviewEmployeeStatus,
} from "@/types/employerEmployees";
import { evaluateReviewEmployee } from "@/services/bulkImportService";
import { DataTable, type DataTableColumn } from "@/components/patterns/DataTable";
import { Button } from "@/components/ui/Button";
import { DropdownMenu, type DropdownOption } from "@/components/ui/DropdownMenu";
import { IconAction } from "@/components/ui/IconAction";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import { Pill, type PillTone } from "@/components/ui/Pill";
import { EmployeeBasicInfoFields } from "./EmployeeBasicInfoFields";
import styles from "./ReviewEmployeesSheet.module.css";

type ReviewColumnKey = "employee" | "employmentLocation" | "status";
type SheetMenuAction = "toggle-issues" | "reupload";

const REVIEW_STATUS_PILL: Record<
  ReviewEmployeeStatus,
  { readonly label: string; readonly tone: PillTone }
> = {
  ready: { label: "Ready", tone: "success" },
  "missing-info": { label: "Missing Info", tone: "warning" },
  "needs-email": { label: "Needs Email", tone: "error" },
};

const PAGE_SIZE = 10;

type Props = {
  open: boolean;
  records: readonly ReviewEmployeeRecord[];
  employmentOptions: readonly SelectOption[];
  locationOptions: readonly SelectOption[];
  disableEscape?: boolean;
  onClose: () => void;
  onReupload: () => void;
  onUpdateRecord: (updated: ReviewEmployeeRecord) => void;
  onDeleteRecord: (id: string) => void;
  onContinue: () => void;
};

/** Figma Review Employees right-side sheet (node 2087:160484) reusing Modal, DataTable, Pill, IconAction, and EmployeeBasicInfoFields. */
export function ReviewEmployeesSheet({
  open,
  records,
  employmentOptions,
  locationOptions,
  disableEscape = false,
  onClose,
  onReupload,
  onUpdateRecord,
  onDeleteRecord,
  onContinue,
}: Props) {
  const [issuesOnly, setIssuesOnly] = useState(false);
  const [editing, setEditing] = useState<ReviewEmployeeRecord | null>(null);

  const [editFirst, setEditFirst] = useState("");
  const [editLast, setEditLast] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editEmployment, setEditEmployment] = useState("");
  const [editLocation, setEditLocation] = useState("");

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
      label: "Reupload file",
      leftIcon: "reverse-right",
    },
  ];

  function openEditor(row: ReviewEmployeeRecord) {
    setEditing(row);
    setEditFirst(row.firstName);
    setEditLast(row.lastName);
    setEditEmail(row.email);
    setEditEmployment(row.employment ?? "");
    setEditLocation(row.location ?? "");
  }

  function handleSaveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const updated = evaluateReviewEmployee({
      id: editing.id,
      firstName: editFirst,
      lastName: editLast,
      email: editEmail,
      employment: editEmployment,
      location: editLocation,
    });
    onUpdateRecord(updated);
    setEditing(null);
  }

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
              Reupload file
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
                onClick={() => openEditor(row)}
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

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        labelledBy="edit-review-employee-title"
        placement="center"
        size="md"
      >
        <ModalTitle
          title="Edit Employee"
          titleId="edit-review-employee-title"
          onClose={() => setEditing(null)}
          closeAriaLabel="Close edit employee"
        />
        <form
          id="edit-review-employee-form"
          onSubmit={handleSaveEdit}
          className={styles.editBody}
        >
          <EmployeeBasicInfoFields
            idPrefix="edit-emp"
            heading="Basic Information"
            autoFocusFirstName
            firstName={editFirst}
            lastName={editLast}
            email={editEmail}
            employment={editEmployment}
            location={editLocation}
            employmentOptions={employmentOptions}
            locationOptions={locationOptions}
            onFirstNameChange={setEditFirst}
            onLastNameChange={setEditLast}
            onEmailChange={setEditEmail}
            onEmploymentChange={setEditEmployment}
            onLocationChange={setEditLocation}
          />
        </form>
        <ModalAction
          secondaryLabel="Cancel"
          onSecondary={() => setEditing(null)}
          primaryLabel="Save"
          primaryType="submit"
          primaryForm="edit-review-employee-form"
        />
      </Modal>
    </>
  );
}
