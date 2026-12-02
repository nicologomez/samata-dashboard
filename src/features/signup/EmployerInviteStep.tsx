"use client";

import Image from "next/image";
import { useMemo, useState, type FormEvent } from "react";
import {
  EditReviewEmployeeModal,
  type EditableEmployeeDraft,
} from "@/components/patterns/EditReviewEmployeeModal";
import { EmployeeBasicInfoFields } from "@/components/patterns/EmployeeBasicInfoFields";
import { Button } from "@/components/ui/Button";
import { AddEmployeeDialog } from "@/features/employees/AddEmployeeDialog";
import { InviteSummaryModal } from "@/features/employees/InviteSummaryModal";
import { ReviewEmployeesSheet } from "@/features/employees/ReviewEmployeesSheet";
import {
  evaluateReviewEmployee,
  summarizeReviewEmployees,
} from "@/services/bulkImportService";
import {
  appendTeamInvites,
  createTeamInviteEntry,
  isEmployerInviteStepValid,
  reconcileTeamInvites,
  reviewRecordsToTeamInvites,
  saveEmployerInviteStep,
  teamInvitesToReviewRecords,
} from "@/services/signupService";
import type {
  BenefitAccessTiming,
  ReviewEmployeeRecord,
} from "@/types/employerEmployees";
import type {
  EmployerInviteFormValues,
  EmployerOnboardingConfig,
  TeamInviteEntry,
} from "@/types/signup";
import {
  ConnectHrisModal,
  type HrisSyncConfirmPayload,
} from "./ConnectHrisModal";
import { InviteEmployeeTable } from "./InviteEmployeeTable";
import { OnboardingStepShell } from "./OnboardingStepShell";
import styles from "./EmployerInviteStep.module.css";

type Props = {
  config: EmployerOnboardingConfig;
  values: EmployerInviteFormValues;
  onChange: (next: EmployerInviteFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Employer Setup Step 5 of 6 matching Figma 1867:103292, 2086:50766, 1942:120815, 1943:140733, & 2042:52272. */
export function EmployerInviteStep({
  config,
  values,
  onChange,
  onBack,
  onContinue,
}: Props) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [employment, setEmployment] = useState("");
  const [location, setLocation] = useState("");

  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [hrisOpen, setHrisOpen] = useState(false);
  const [hrisReviewOpen, setHrisReviewOpen] = useState(false);
  const [hrisSummaryOpen, setHrisSummaryOpen] = useState(false);
  const [hrisStartDate, setHrisStartDate] = useState<Date | null>(null);
  const [editingEntry, setEditingEntry] = useState<TeamInviteEntry | null>(
    null,
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const stepConfig = config.inviteStep;
  const canAddEmployee =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    EMAIL_REGEX.test(email.trim());
  const canContinue = isEmployerInviteStepValid(values);

  const activeProviderMeta =
    stepConfig.hrisDirectory.find((p) => p.id === values.hrisProvider) ?? null;

  const reviewRecords = useMemo(
    () => teamInvitesToReviewRecords(values.invites),
    [values.invites],
  );

  const summaryStats = useMemo(
    () => summarizeReviewEmployees(reviewRecords),
    [reviewRecords],
  );

  const editingRecord: ReviewEmployeeRecord | null = editingEntry
    ? teamInvitesToReviewRecords([editingEntry])[0]
    : null;

  function handleAddEmployee() {
    if (!canAddEmployee) return;
    setFeedback(null);

    const entry = createTeamInviteEntry({
      firstName,
      lastName,
      email,
      employmentType: employment || "Full-time",
      location: location || "San Francisco, CA",
    });

    onChange({
      ...values,
      inviteMethod: values.inviteMethod ?? "manual",
      invites: appendTeamInvites(values.invites, [entry]),
    });

    setFirstName("");
    setLastName("");
    setEmail("");
    setEmployment("");
    setLocation("");
  }

  function handleRemoveInvite(id: string) {
    setFeedback(null);
    onChange({
      ...values,
      invites: reconcileTeamInvites(
        values.invites.filter((entry) => entry.id !== id),
      ),
    });
  }

  function handleUpdateRecord(updated: ReviewEmployeeRecord) {
    const mapped = reviewRecordsToTeamInvites([updated])[0];
    onChange({
      ...values,
      invites: reconcileTeamInvites(
        values.invites.map((item) => (item.id === mapped.id ? mapped : item)),
      ),
    });
  }

  function handleBulkReviewComplete(
    records: readonly ReviewEmployeeRecord[],
    benefitAccess: BenefitAccessTiming,
  ) {
    const nextInvites = reviewRecordsToTeamInvites(records);
    onChange({
      ...values,
      inviteMethod: "csv",
      hasCsvUpload: true,
      benefitAccess,
      invites: appendTeamInvites(values.invites, nextInvites),
    });
    setFeedback(null);
  }

  function handleHrisConfirm(payload: HrisSyncConfirmPayload) {
    const syncedInvites = reviewRecordsToTeamInvites(payload.syncedRecords);
    onChange({
      ...values,
      inviteMethod: "hris",
      hrisProvider: payload.providerId,
      hrisSyncSchedule: payload.syncSchedule,
      invites: appendTeamInvites(values.invites, syncedInvites),
    });
    setHrisOpen(false);
    setHrisSummaryOpen(true);
    setFeedback(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await saveEmployerInviteStep(values);
      if (!result.ok) {
        setFeedback({ tone: "error", text: result.message });
        return;
      }
      setFeedback(null);
      onContinue();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <OnboardingStepShell
        overline={stepConfig.overline}
        heading={stepConfig.heading}
        subheading={stepConfig.subheading}
        canContinue={canContinue}
        isSubmitting={isSubmitting}
        feedback={feedback}
        onBack={onBack}
        onSubmit={handleSubmit}
      >
        <section
          className={styles.section}
          aria-labelledby="invite-add-employees"
        >
          <div className={styles.headerRow}>
            <h3
              id="invite-add-employees"
              className={`${styles.sectionHeading} type-label-medium-medium`}
            >
              {stepConfig.addEmployeesHeading}
            </h3>

            <div className={styles.headerActions}>
              <Button
                type="button"
                variant="secondary"
                size="xs"
                showLeftIcon
                leftIcon="upload-o1"
                onClick={() => setUploadDialogOpen(true)}
              >
                {stepConfig.uploadButtonLabel}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="xs"
                showLeftIcon
                leftIcon="transform"
                onClick={() => setHrisOpen(true)}
              >
                {stepConfig.connectHrisButtonLabel}
              </Button>
            </div>
          </div>

          {activeProviderMeta && (
            <div className={styles.hrisConnectedBanner} role="status">
              <div className={styles.hrisConnectedCopy}>
                <span className={styles.hrisLogoBadge}>
                  <Image
                    src={activeProviderMeta.logoSrc}
                    alt=""
                    width={activeProviderMeta.logoFullBleed ? 32 : 22}
                    height={activeProviderMeta.logoFullBleed ? 32 : 22}
                    data-full={
                      activeProviderMeta.logoFullBleed ? "true" : "false"
                    }
                    className={styles.hrisLogoImg}
                  />
                </span>
                <p className={`${styles.hrisConnectedText} type-paragraph-small`}>
                  <strong className="type-label-medium-medium">
                    {activeProviderMeta.name}
                  </strong>{" "}
                  connected for HRIS directory sync.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="xs"
                onClick={() => setHrisOpen(true)}
              >
                Change
              </Button>
            </div>
          )}

          <EmployeeBasicInfoFields
            idPrefix="invite-step"
            columns={3}
            firstName={firstName}
            lastName={lastName}
            email={email}
            employment={employment}
            location={location}
            firstNamePlaceholder="Emily"
            lastNamePlaceholder="Johnson"
            emailPlaceholder="name@company.com"
            employmentOptions={stepConfig.employmentTypes}
            locationOptions={stepConfig.locations}
            onFirstNameChange={setFirstName}
            onLastNameChange={setLastName}
            onEmailChange={setEmail}
            onEmploymentChange={setEmployment}
            onLocationChange={setLocation}
          />

          <div className={styles.addEmployeeRow}>
            <Button
              type="button"
              variant="basic"
              size="xs"
              showLeftIcon
              leftIcon="plus"
              disabled={!canAddEmployee}
              onClick={handleAddEmployee}
            >
              {stepConfig.addEmployeeButtonLabel}
            </Button>
          </div>
        </section>

        <InviteEmployeeTable
          stepConfig={stepConfig}
          invites={values.invites}
          hasCsvUpload={Boolean(values.hasCsvUpload)}
          hrisProvider={values.hrisProvider}
          onOpenUpload={() => setUploadDialogOpen(true)}
          onOpenHris={() => setHrisOpen(true)}
          onEdit={(entry) => setEditingEntry(entry)}
          onRemove={handleRemoveInvite}
        />
      </OnboardingStepShell>

      <AddEmployeeDialog
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        options={stepConfig.bulkImportOptions}
        lockedMode="bulk"
        entryTitle={stepConfig.uploadButtonLabel}
        skipReviewStep
        summaryPrimaryLabel="Continue"
        onBulkReviewComplete={handleBulkReviewComplete}
      />

      <ConnectHrisModal
        open={hrisOpen}
        initialProviderId={values.hrisProvider}
        config={stepConfig}
        onClose={() => setHrisOpen(false)}
        onConfirm={handleHrisConfirm}
      />

      <ReviewEmployeesSheet
        open={hrisReviewOpen}
        records={reviewRecords}
        employmentOptions={stepConfig.employmentTypes}
        locationOptions={stepConfig.locations}
        disableEscape={hrisSummaryOpen}
        reuploadLabel={stepConfig.syncAgainButtonLabel}
        onClose={() => setHrisReviewOpen(false)}
        onReupload={() => {
          setHrisReviewOpen(false);
          setHrisOpen(true);
        }}
        onUpdateRecord={handleUpdateRecord}
        onDeleteRecord={handleRemoveInvite}
        onContinue={() => {
          setHrisReviewOpen(false);
          setHrisSummaryOpen(true);
        }}
      />

      <InviteSummaryModal
        open={hrisSummaryOpen}
        stats={summaryStats}
        benefitOptions={stepConfig.bulkImportOptions.benefitAccessOptions}
        benefitAccess={values.benefitAccess ?? "immediate"}
        startDate={hrisStartDate}
        primaryLabel="Continue"
        onBenefitChange={(timing, nextDate) => {
          setHrisStartDate(nextDate);
          onChange({
            ...values,
            benefitAccess: timing,
          });
        }}
        onClose={() => setHrisSummaryOpen(false)}
        onResolveIssues={() => {
          setHrisSummaryOpen(false);
          setHrisReviewOpen(true);
        }}
        onSendInvite={() => {
          setHrisSummaryOpen(false);
          setFeedback(null);
        }}
      />

      <EditReviewEmployeeModal
        record={editingRecord}
        employmentOptions={stepConfig.employmentTypes}
        locationOptions={stepConfig.locations}
        onClose={() => setEditingEntry(null)}
        onSave={(draft: EditableEmployeeDraft) =>
          handleUpdateRecord(evaluateReviewEmployee(draft))
        }
      />
    </>
  );
}
