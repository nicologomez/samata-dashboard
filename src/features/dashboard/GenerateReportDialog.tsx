"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { DateRangeField } from "@/components/ui/DateRangeField";
import { Icon } from "@/components/ui/Icon";
import { Modal, ModalAction, ModalTitle } from "@/components/ui/Modal";
import styles from "./GenerateReportDialog.module.css";

export type ReportFormat = "CSV" | "XLSX" | "PDF";
export type ReportDialogVariant = "report" | "employer-summary";

export type GeneratedReportRequest = {
  readonly variant: ReportDialogVariant;
  readonly reportType: string;
  readonly format: ReportFormat;
  readonly fromDate: Date;
  readonly toDate: Date;
  readonly fileName: string;
  readonly progressTitle: string;
  readonly completedTitle: string;
};

type ReportTypeOption = {
  readonly value: string;
  readonly label: string;
};

type DialogPreset = {
  readonly modalTitle: string;
  readonly primaryLabel: string;
  readonly notice?: string;
  readonly filePrefix: string;
  readonly progressTitle: string;
  readonly completedTitle: string;
  readonly reportTypes: readonly ReportTypeOption[];
};

const DIALOG_PRESETS: Record<ReportDialogVariant, DialogPreset> = {
  report: {
    modalTitle: "Generate Report (Anonymized)",
    primaryLabel: "Generate & Download",
    filePrefix: "samata",
    progressTitle: "Generating Report",
    completedTitle: "Report Generated!",
    reportTypes: [
      { value: "usage-summary", label: "📊 Usage Summary" },
      { value: "workforce-overview", label: "🏢 Workforce Overview" },
      { value: "benefit-adoption", label: "🌱 Benefit Adoption" },
      { value: "coverage-utilization", label: "📋 Coverage Utilization" },
    ],
  },
  "employer-summary": {
    modalTitle: "Employer Summary (Aggregated & Anonymized)",
    primaryLabel: "Download Summary",
    notice:
      "Reports include aggregate, anonymized data only. Individual activity and groups that do not meet reporting thresholds are excluded.",
    filePrefix: "samata-employer-summary",
    progressTitle: "Preparing Employer Summary",
    completedTitle: "Employer Summary Downloaded!",
    reportTypes: [
      { value: "benefit-overview", label: "📊 Benefit Overview" },
      { value: "access-summary", label: "👥 Access Summary" },
      { value: "completed-sessions", label: "🌱 Completed Sessions" },
      { value: "coverage-utilization", label: "📋 Coverage Utilization" },
      { value: "full-utilization", label: "🎯 Full Utilization" },
    ],
  },
};

const REPORT_FORMAT_OPTIONS: readonly ReportFormat[] = ["CSV", "XLSX", "PDF"];

const DEFAULT_FROM_DATE = () => new Date(2026, 0, 1);
const DEFAULT_TO_DATE = () => new Date(2026, 2, 12);

const MIME_TYPES: Record<ReportFormat, string> = {
  CSV: "text/csv;charset=utf-8",
  XLSX: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  PDF: "application/pdf",
};

/** Triggers a blank sample file download matching the selected format with no data dependencies. */
export function triggerBlankSampleDownload({
  fileName,
  format,
}: Pick<GeneratedReportRequest, "fileName" | "format">): void {
  if (typeof document === "undefined") return;
  const blob = new Blob([""], { type: MIME_TYPES[format] });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

type Props = {
  open: boolean;
  variant?: ReportDialogVariant;
  onClose: () => void;
  onGenerate: (request: GeneratedReportRequest) => void;
};

/** Unified anonymized export modal for Figma Generate Report (717:19605) & Employer Summary (2116:38669). */
export function GenerateReportDialog({
  open,
  variant = "report",
  onClose,
  onGenerate,
}: Props) {
  const titleId = useId();
  const formId = useId();
  const preset = DIALOG_PRESETS[variant];

  const [reportType, setReportType] = useState<string | null>(null);
  const [fromDate, setFromDate] = useState<Date | null>(DEFAULT_FROM_DATE);
  const [toDate, setToDate] = useState<Date | null>(DEFAULT_TO_DATE);
  const [format, setFormat] = useState<ReportFormat | null>(null);

  function resetState() {
    setReportType(null);
    setFromDate(DEFAULT_FROM_DATE);
    setToDate(DEFAULT_TO_DATE);
    setFormat(null);
  }

  function handleClose() {
    resetState();
    onClose();
  }

  const canGenerate =
    reportType !== null &&
    format !== null &&
    fromDate !== null &&
    toDate !== null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reportType || !format || !fromDate || !toDate) return;
    const ext = format.toLowerCase();
    const payload: GeneratedReportRequest = {
      variant,
      reportType,
      format,
      fromDate,
      toDate,
      fileName: `${preset.filePrefix}-${reportType}-sample.${ext}`,
      progressTitle: preset.progressTitle,
      completedTitle: preset.completedTitle,
    };
    resetState();
    onClose();
    onGenerate(payload);
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="md"
      placement="center"
      labelledBy={titleId}
    >
      <ModalTitle
        titleId={titleId}
        title={preset.modalTitle}
        onClose={handleClose}
      />

      <form id={formId} className={styles.body} onSubmit={handleSubmit}>
        <section className={styles.section} aria-label="Report Type">
          <p className={`${styles.sectionTitle} type-label-medium-medium`}>
            Report Type
          </p>
          <div className={styles.pillGroup} role="group" aria-label="Report Type">
            {preset.reportTypes.map((option) => {
              const selected = reportType === option.value;
              return (
                <Button
                  key={option.value}
                  type="button"
                  variant="pills"
                  size="sm"
                  state={selected ? "pressed" : undefined}
                  aria-pressed={selected}
                  onClick={() =>
                    setReportType(selected ? null : option.value)
                  }
                >
                  {option.label}
                </Button>
              );
            })}
          </div>
        </section>

        <hr className={styles.divider} />

        <section className={styles.section} aria-label="Date Range">
          <p className={`${styles.sectionTitle} type-label-medium-medium`}>
            Date Range
          </p>
          <DateRangeField
            fromDate={fromDate}
            toDate={toDate}
            onChange={(nextFrom, nextTo) => {
              setFromDate(nextFrom);
              setToDate(nextTo);
            }}
          />
        </section>

        <hr className={styles.divider} />

        <section className={styles.section} aria-label="Format">
          <p className={`${styles.sectionTitle} type-label-medium-medium`}>
            Format
          </p>
          <div className={styles.pillGroup} role="group" aria-label="Format">
            {REPORT_FORMAT_OPTIONS.map((fmt) => {
              const selected = format === fmt;
              return (
                <Button
                  key={fmt}
                  type="button"
                  variant="pills"
                  size="sm"
                  state={selected ? "pressed" : undefined}
                  aria-pressed={selected}
                  onClick={() => setFormat(selected ? null : fmt)}
                >
                  {fmt}
                </Button>
              );
            })}
          </div>
        </section>

        {preset.notice && (
          <div className={styles.noticeRow}>
            <Icon name="info" size={16} className={styles.noticeIcon} />
            <p className={`${styles.noticeText} type-paragraph-xsmall`}>
              {preset.notice}
            </p>
          </div>
        )}
      </form>

      <ModalAction
        secondaryLabel="Cancel"
        onSecondary={handleClose}
        primaryLabel={preset.primaryLabel}
        primaryType="submit"
        primaryForm={formId}
        primaryDisabled={!canGenerate}
      />
    </Modal>
  );
}
