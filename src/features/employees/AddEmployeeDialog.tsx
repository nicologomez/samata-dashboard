"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import type {
  AddEmployeeFormOptions,
  BenefitAccessTiming,
  BulkFieldMappingRow,
  EmployeeRecord,
  ParsedUploadFile,
  ReviewEmployeeRecord,
  SamataEmployeeField,
} from "@/types/employerEmployees";
import {
  autoMatchColumns,
  buildReviewEmployees,
  createEmployeeRecord,
  parseEmployeeUploadFile,
  submitBulkInvites,
  summarizeReviewEmployees,
} from "@/services/bulkImportService";
import { FileDropzone } from "@/components/patterns/FileDropzone";
import {
  ProgressUpload,
  type ProgressUploadStatus,
} from "@/components/patterns/ProgressUpload";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { Icon } from "@/components/ui/Icon";
import { InfoNote } from "@/components/ui/InfoNote";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import { Switcher, type SwitcherOption } from "@/components/ui/Switcher";
import { BenefitAccessSelect } from "./BenefitAccessSelect";
import { EmployeeBasicInfoFields } from "@/components/patterns/EmployeeBasicInfoFields";
import { InviteSummaryModal } from "./InviteSummaryModal";
import { ReviewEmployeesSheet } from "./ReviewEmployeesSheet";
import styles from "./AddEmployeeDialog.module.css";

type AddEmployeeMode = "individual" | "bulk";
type DialogStep = "entry" | "mapping" | "review";
type MappingPhase = "matching" | "ready";
type MappingPopover =
  | { readonly kind: "map-source"; readonly rowId: string }
  | { readonly kind: "map-target"; readonly rowId: string }
  | null;

export type AddEmployeeCompletionToast = {
  readonly title: string;
  readonly subtitle?: string;
};

const MODE_OPTIONS: readonly SwitcherOption<AddEmployeeMode>[] = [
  { value: "individual", label: "Individual" },
  { value: "bulk", label: "Bulk" },
];

const SKELETON_ROWS = [0, 1, 2] as const;

type Props = {
  open: boolean;
  onClose: () => void;
  options: AddEmployeeFormOptions;
  /** Hides Individual/Bulk switcher when locked to bulk upload (e.g. /signup Step 5). */
  lockedMode?: AddEmployeeMode;
  /** Optional custom title on the entry modal (e.g. "Upload file"). */
  entryTitle?: string;
  /** Skip ReviewEmployeesSheet + InviteSummaryModal after Field Mapping and apply rows directly (e.g. /signup Step 5 table). */
  skipReviewStep?: boolean;
  /** Optional primary CTA label on InviteSummaryModal (e.g. "Continue"). */
  summaryPrimaryLabel?: string;
  onAddEmployees?: (records: readonly EmployeeRecord[]) => void;
  /** Optional interceptor returning validated pre-invite records (e.g. /signup Step 5 Employee List). */
  onBulkReviewComplete?: (
    records: readonly ReviewEmployeeRecord[],
    benefitAccess: BenefitAccessTiming,
    startDate: Date | null,
  ) => void;
  onComplete?: (toast: AddEmployeeCompletionToast) => void;
};

/** Figma Add Employees Modal (637:5246 Individual, 646:2716 Bulk, 2087:162779 Field Mapping, 2087:160484 Review Sheet, & 2087:165172 Invite Summary). */
export function AddEmployeeDialog({
  open,
  onClose,
  options,
  lockedMode,
  entryTitle,
  skipReviewStep = false,
  summaryPrimaryLabel,
  onAddEmployees,
  onBulkReviewComplete,
  onComplete,
}: Props) {
  const mappingPopoverId = useId();
  const activeAnchorRef = useRef<HTMLElement | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<AddEmployeeMode>(lockedMode ?? "individual");
  const effectiveMode = lockedMode ?? mode;
  const [step, setStep] = useState<DialogStep>("entry");
  const [mappingPhase, setMappingPhase] = useState<MappingPhase>("matching");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [employment, setEmployment] = useState("");
  const [location, setLocation] = useState("");
  const [benefitAccess, setBenefitAccess] =
    useState<BenefitAccessTiming>("immediate");
  const [startDate, setStartDate] = useState<Date | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedUpload, setParsedUpload] = useState<ParsedUploadFile | null>(
    null,
  );
  const [uploadStatus, setUploadStatus] =
    useState<ProgressUploadStatus>("uploading");
  const [uploadedBytes, setUploadedBytes] = useState(0);

  const [mappingRows, setMappingRows] = useState<readonly BulkFieldMappingRow[]>(
    () => options.bulkMapping.defaultMappings,
  );
  const [reviewRecords, setReviewRecords] = useState<
    readonly ReviewEmployeeRecord[]
  >([]);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [bulkBenefitAccess, setBulkBenefitAccess] =
    useState<BenefitAccessTiming>("immediate");
  const [bulkStartDate, setBulkStartDate] = useState<Date | null>(null);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [mappingPopover, setMappingPopover] = useState<MappingPopover>(null);
  const [popoverRect, setPopoverRect] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  useEffect(() => {
    if (!mappingPopover) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        activeAnchorRef.current?.contains(target)
      ) {
        return;
      }
      setMappingPopover(null);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        setMappingPopover(null);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [mappingPopover]);

  useEffect(() => {
    if (!selectedFile || uploadStatus === "completed") return;
    const total = Math.max(selectedFile.size, 1024);
    let tick = 0;

    const timer = window.setInterval(() => {
      tick += 1;
      if (tick === 1) {
        setUploadedBytes(Math.round(total * 0.5));
      } else if (tick === 2) {
        setUploadedBytes(Math.round(total * 0.85));
      } else {
        setUploadedBytes(total);
        setUploadStatus("completed");
        window.clearInterval(timer);
      }
    }, 280);

    return () => window.clearInterval(timer);
  }, [selectedFile, uploadStatus]);

  useEffect(() => {
    if (step !== "mapping" || mappingPhase !== "matching") return;
    const timer = window.setTimeout(() => {
      setMappingPhase("ready");
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [step, mappingPhase]);

  function openMappingPopover(
    next: Exclude<MappingPopover, null>,
    anchor: HTMLElement | null,
  ) {
    if (
      mappingPopover &&
      mappingPopover.kind === next.kind &&
      mappingPopover.rowId === next.rowId
    ) {
      setMappingPopover(null);
      return;
    }
    if (!anchor) return;
    activeAnchorRef.current = anchor;
    const rect = anchor.getBoundingClientRect();
    setPopoverRect({
      top: rect.bottom + 6,
      left: rect.left,
      width: rect.width,
    });
    setMappingPopover(next);
  }

  function clearSelectedFile() {
    setSelectedFile(null);
    setParsedUpload(null);
    setUploadedBytes(0);
    setUploadStatus("uploading");
  }

  function resetAndClose() {
    setMappingPopover(null);
    setUploadError(null);
    setMode(lockedMode ?? "individual");
    setStep("entry");
    setMappingPhase("matching");
    setMappingRows(options.bulkMapping.defaultMappings);
    setReviewRecords([]);
    setSummaryOpen(false);
    setBulkBenefitAccess("immediate");
    setBulkStartDate(null);
    clearSelectedFile();
    onClose();
  }

  function handleModeChange(nextMode: AddEmployeeMode) {
    setMappingPopover(null);
    setMode(nextMode);
    setUploadError(null);
  }

  function handleIndividualSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim()) return;
    const newRecord = createEmployeeRecord({
      id: `emp-manual-${Date.now()}`,
      firstName,
      lastName,
      email,
      employment,
      location,
      benefitAccess,
      startDate,
    });
    onAddEmployees?.([newRecord]);
    setFirstName("");
    setLastName("");
    setEmail("");
    setEmployment("");
    setLocation("");
    setBenefitAccess("immediate");
    setStartDate(null);
    resetAndClose();
    onComplete?.({ title: "Employee added. Invite sent." });
  }

  function handleBulkContinue() {
    if (!selectedFile || uploadStatus !== "completed" || !parsedUpload) return;
    if (parsedUpload.rows.length === 0) {
      setUploadError(
        parsedUpload.usedFallback
          ? "Could not decode this spreadsheet client-side. Please upload a .csv or standard .xlsx file (or use the sample CSV template)."
          : "The uploaded file contains no employee rows.",
      );
      return;
    }
    setMappingPopover(null);
    const matched = autoMatchColumns(
      parsedUpload.headers,
      options.bulkMapping.targetFieldSpecs,
    );
    setMappingRows(matched);
    setMappingPhase("matching");
    setStep("mapping");
  }

  function handleMappingImport() {
    if (mappingPhase !== "ready" || !parsedUpload) return;
    setMappingPopover(null);
    const projected = buildReviewEmployees(parsedUpload.rows, mappingRows);
    if (skipReviewStep && onBulkReviewComplete) {
      onBulkReviewComplete(projected, bulkBenefitAccess, bulkStartDate);
      resetAndClose();
      return;
    }
    setReviewRecords(projected);
    setStep("review");
  }

  function handleReupload() {
    setSummaryOpen(false);
    setReviewRecords([]);
    clearSelectedFile();
    setMode("bulk");
    setStep("entry");
  }

  async function handleSendBulkInvites() {
    if (onBulkReviewComplete) {
      onBulkReviewComplete(reviewRecords, bulkBenefitAccess, bulkStartDate);
      resetAndClose();
      return;
    }

    const response = await submitBulkInvites({
      records: reviewRecords,
      benefitAccess: bulkBenefitAccess,
      startDate: bulkStartDate?.toISOString(),
    });
    if (response.addedRecords.length > 0) {
      onAddEmployees?.(response.addedRecords);
    }
    resetAndClose();
    onComplete?.({
      title: `${response.totalAdded} ${response.totalAdded === 1 ? "employee" : "employees"} added.`,
      subtitle: `${response.invitesSent} ${response.invitesSent === 1 ? "invite" : "invites"} sent.`,
    });
  }

  function acceptFile(file: File) {
    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      setUploadError(`"${file.name}" exceeds the 10 MB limit.`);
      return;
    }
    setUploadError(null);
    setUploadedBytes(Math.round(Math.max(file.size, 1024) * 0.25));
    setUploadStatus("uploading");
    setSelectedFile(file);
    void parseEmployeeUploadFile(file).then((parsed) => {
      setParsedUpload(parsed);
    });
  }

  function updateMappingRow(
    rowId: string,
    field: "sourceColumn" | "targetField",
    value: string,
  ) {
    setMappingRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? field === "targetField"
            ? { ...row, targetField: value as SamataEmployeeField }
            : { ...row, sourceColumn: value }
          : row,
      ),
    );
  }

  const sourceColumnOptions = useMemo(
    () =>
      parsedUpload?.headers.length
        ? parsedUpload.headers.map((h) => ({ value: h, label: h }))
        : options.bulkMapping.sourceColumns,
    [parsedUpload, options.bulkMapping.sourceColumns],
  );

  const targetFieldLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const item of options.bulkMapping.targetFields) {
      map[item.value] = item.label;
    }
    return map;
  }, [options.bulkMapping.targetFields]);

  const summaryStats = useMemo(
    () => summarizeReviewEmployees(reviewRecords),
    [reviewRecords],
  );

  const isIndividualValid =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    email.trim().length > 0;

  const canContinue =
    step === "mapping"
      ? mappingPhase === "ready"
      : effectiveMode === "individual"
        ? isIndividualValid
        : selectedFile !== null &&
          uploadStatus === "completed" &&
          parsedUpload !== null;

  const primaryLabel =
    step === "mapping"
      ? "Import"
      : effectiveMode === "individual"
        ? "Add and Invite"
        : "Continue";

  const activeMappingRow = mappingPopover
    ? mappingRows.find((r) => r.id === mappingPopover.rowId)
    : undefined;

  if (open && step === "review") {
    return (
      <>
        <ReviewEmployeesSheet
          open={open}
          records={reviewRecords}
          employmentOptions={options.employmentTypes}
          locationOptions={options.locations}
          disableEscape={summaryOpen}
          onClose={resetAndClose}
          onReupload={handleReupload}
          onUpdateRecord={(updated) =>
            setReviewRecords((prev) =>
              prev.map((row) => (row.id === updated.id ? updated : row)),
            )
          }
          onDeleteRecord={(id) =>
            setReviewRecords((prev) => prev.filter((row) => row.id !== id))
          }
          onContinue={() => setSummaryOpen(true)}
        />
        <InviteSummaryModal
          open={summaryOpen}
          stats={summaryStats}
          benefitOptions={options.benefitAccessOptions}
          benefitAccess={bulkBenefitAccess}
          startDate={bulkStartDate}
          primaryLabel={summaryPrimaryLabel}
          onBenefitChange={(timing, nextDate) => {
            setBulkBenefitAccess(timing);
            setBulkStartDate(nextDate);
          }}
          onClose={() => setSummaryOpen(false)}
          onResolveIssues={() => setSummaryOpen(false)}
          onSendInvite={handleSendBulkInvites}
        />
      </>
    );
  }

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      labelledBy="add-employee-modal-title"
      placement="center"
      size="md"
    >
      <ModalTitle
        title={
          step === "mapping"
            ? "Field Mapping"
            : (entryTitle ?? "Add Employee")
        }
        titleId="add-employee-modal-title"
        onClose={resetAndClose}
        closeAriaLabel={
          step === "mapping"
            ? "Close field mapping modal"
            : `Close ${(entryTitle ?? "add employee").toLowerCase()} modal`
        }
      />

      <div className={styles.body}>
        {step === "entry" && !lockedMode && (
          <div className={styles.switcherRow}>
            <Switcher
              variant="sm"
              options={MODE_OPTIONS}
              value={mode}
              onChange={handleModeChange}
              ariaLabel="Add employee method"
            />
          </div>
        )}

        {step === "mapping" ? (
          <div className={styles.mappingStack}>
            <div className={styles.mappingHeader}>
              <h3 className={`${styles.mappingHeading} type-label-medium-large`}>
                {mappingPhase === "matching"
                  ? "Matching your file fields..."
                  : "Match Imported Columns"}
              </h3>
              <p className={`${styles.mappingSub} type-paragraph-small`}>
                {mappingPhase === "matching"
                  ? "Samata is finding the columns needed for employee eligibility."
                  : "Confirm which file columns match Samata’s required fields."}
              </p>
            </div>

            {mappingPhase === "matching" ? (
              <div className={styles.matchingBox} aria-busy="true">
                <div className={styles.skeletonRows} aria-hidden="true">
                  {SKELETON_ROWS.map((row) => (
                    <div key={row} className={styles.skeletonRow}>
                      <span className={styles.skeletonPill} />
                      <Icon
                        name="arrow-right"
                        size={18}
                        className={styles.mappingArrow}
                      />
                      <span className={styles.skeletonPill} />
                    </div>
                  ))}
                </div>
                <Image
                  src="/images/field-mapping-search.png"
                  alt=""
                  width={70}
                  height={70}
                  aria-hidden="true"
                  className={styles.matchingMagnifier}
                />
              </div>
            ) : (
              <div className={styles.mappingBox}>
                {mappingRows.map((row) => {
                  const sourceOpen =
                    mappingPopover?.kind === "map-source" &&
                    mappingPopover.rowId === row.id;
                  const targetOpen =
                    mappingPopover?.kind === "map-target" &&
                    mappingPopover.rowId === row.id;
                  const targetLabel =
                    targetFieldLabelMap[row.targetField] ?? row.targetField;

                  return (
                    <div key={row.id} className={styles.mappingRow}>
                      <button
                        type="button"
                        role="combobox"
                        aria-controls={mappingPopoverId}
                        aria-expanded={sourceOpen}
                        aria-haspopup="listbox"
                        aria-label={`Source column for ${targetLabel}`}
                        data-open={sourceOpen ? "true" : undefined}
                        className={`${styles.selectTrigger} type-paragraph-small`}
                        onClick={(event) =>
                          openMappingPopover(
                            { kind: "map-source", rowId: row.id },
                            event.currentTarget,
                          )
                        }
                      >
                        <span className={styles.selectTriggerText}>
                          {row.sourceColumn || "Select column"}
                        </span>
                        <Icon
                          name={sourceOpen ? "chevron-up" : "chevron-down"}
                          size={20}
                          className={styles.selectChevron}
                        />
                      </button>

                      <Icon
                        name="arrow-right"
                        size={18}
                        className={styles.mappingArrow}
                      />

                      <button
                        type="button"
                        role="combobox"
                        aria-controls={mappingPopoverId}
                        aria-expanded={targetOpen}
                        aria-haspopup="listbox"
                        aria-label={`Samata field for ${row.sourceColumn}`}
                        data-open={targetOpen ? "true" : undefined}
                        className={`${styles.selectTrigger} type-paragraph-small`}
                        onClick={(event) =>
                          openMappingPopover(
                            { kind: "map-target", rowId: row.id },
                            event.currentTarget,
                          )
                        }
                      >
                        <span className={styles.selectTriggerText}>
                          {targetLabel}
                        </span>
                        <Icon
                          name={targetOpen ? "chevron-up" : "chevron-down"}
                          size={20}
                          className={styles.selectChevron}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <InfoNote>
              Samata only imports the fields required for employee eligibility.
              Extra columns in your file will be ignored.
            </InfoNote>
          </div>
        ) : effectiveMode === "individual" ? (
          <form
            id="add-employee-form"
            onSubmit={handleIndividualSubmit}
            className={styles.individualStack}
          >
            <EmployeeBasicInfoFields
              idPrefix="employee"
              heading="Basic Information"
              autoFocusFirstName
              firstName={firstName}
              lastName={lastName}
              email={email}
              employment={employment}
              location={location}
              employmentOptions={options.employmentTypes}
              locationOptions={options.locations}
              onFirstNameChange={(val) => {
                setFirstName(val);
                setUploadError(null);
              }}
              onLastNameChange={(val) => {
                setLastName(val);
                setUploadError(null);
              }}
              onEmailChange={(val) => {
                setEmail(val);
                setUploadError(null);
              }}
              onEmploymentChange={(val) => {
                setEmployment(val);
                setUploadError(null);
              }}
              onLocationChange={(val) => {
                setLocation(val);
                setUploadError(null);
              }}
            />

            <hr className={styles.divider} />

            <BenefitAccessSelect
              options={options.benefitAccessOptions}
              value={benefitAccess}
              startDate={startDate}
              onChange={(timing, nextDate) => {
                setBenefitAccess(timing);
                setStartDate(nextDate);
                setUploadError(null);
              }}
            />
          </form>
        ) : (
          <div className={styles.bulkStack}>
            {selectedFile ? (
              <ProgressUpload
                fileName={selectedFile.name}
                status={uploadStatus}
                uploadedBytes={uploadedBytes}
                totalBytes={selectedFile.size}
                onRemove={clearSelectedFile}
              />
            ) : (
              <FileDropzone
                accept=".xlsx,.xlsm,.csv"
                subtitle="XLSX, XLSM, CSV • up to 10 MB"
                inputAriaLabel="Choose employee roster file"
                onFileSelect={acceptFile}
              />
            )}

            <InfoNote>
              Data is protected by strict{" "}
              <Link href="/privacy-safeguards" onClick={resetAndClose}>
                privacy safeguards
              </Link>
              . Required fields are first name, last name, company email,
              employment type, and location or you can{" "}
              <a
                href="/templates/trilumenai-employees-sample.csv"
                download="trilumenai-employees-sample.csv"
              >
                download our template
              </a>
              .
            </InfoNote>
          </div>
        )}

        {uploadError && (
          <p
            role="status"
            data-tone="error"
            className={`${styles.feedback} type-paragraph-xsmall`}
          >
            {uploadError}
          </p>
        )}
      </div>

      <ModalAction
        secondaryLabel="Cancel"
        onSecondary={resetAndClose}
        primaryLabel={primaryLabel}
        primaryType={
          step === "entry" && effectiveMode === "individual" ? "submit" : "button"
        }
        primaryForm={
          step === "entry" && effectiveMode === "individual"
            ? "add-employee-form"
            : undefined
        }
        primaryDisabled={!canContinue}
        onPrimary={
          step === "mapping"
            ? handleMappingImport
            : effectiveMode === "bulk"
              ? handleBulkContinue
              : undefined
        }
      />

      {open &&
        mappingPopover &&
        popoverRect &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            id={mappingPopoverId}
            className={styles.floatingPopover}
            style={{
              top: popoverRect.top,
              left: popoverRect.left,
              width: popoverRect.width,
            }}
          >
            {mappingPopover.kind === "map-source" && activeMappingRow && (
              <DropdownMenu
                ariaLabel="Imported column"
                options={sourceColumnOptions}
                value={activeMappingRow.sourceColumn}
                onSelect={(next) => {
                  updateMappingRow(mappingPopover.rowId, "sourceColumn", next);
                  setMappingPopover(null);
                }}
              />
            )}

            {mappingPopover.kind === "map-target" && activeMappingRow && (
              <DropdownMenu
                ariaLabel="Samata required field"
                options={options.bulkMapping.targetFields}
                value={activeMappingRow.targetField}
                onSelect={(next) => {
                  updateMappingRow(mappingPopover.rowId, "targetField", next);
                  setMappingPopover(null);
                }}
              />
            )}
          </div>,
          document.body,
        )}
    </Modal>
  );
}
