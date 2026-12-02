"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { ReviewEmployeesSheet } from "@/features/employees/ReviewEmployeesSheet";
import { summarizeReviewEmployees } from "@/services/bulkImportService";
import {
  isEmployerReviewStepValid,
  reconcileTeamInvites,
  reviewRecordsToTeamInvites,
  submitRoleOnboarding,
  teamInvitesToReviewRecords,
} from "@/services/signupService";
import type { SelectOption } from "@/types/common";
import type { ReviewEmployeeRecord } from "@/types/employerEmployees";
import type {
  EmployerOnboardingConfig,
  EmployerOnboardingDraft,
} from "@/types/signup";
import { AgreementSectionCard } from "./AgreementSectionCard";
import { OnboardingStepShell } from "./OnboardingStepShell";
import { ReviewSummaryCards } from "./ReviewSummaryCards";
import { SignEmployerAgreementModal } from "./SignEmployerAgreementModal";
import styles from "./EmployerReviewStep.module.css";

type Props = {
  config: EmployerOnboardingConfig;
  draft: EmployerOnboardingDraft;
  onChange: (next: EmployerOnboardingDraft) => void;
  onBack: () => void;
  onEditInvites: () => void;
  onSuccess: (redirectPath: string) => void;
};

function findLabel(
  options: readonly SelectOption<string>[],
  value: string,
  fallback = "—",
): string {
  return options.find((item) => item.value === value)?.label ?? (value || fallback);
}

function maskCardNumber(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, "");
  const last4 = digits.slice(-4);
  return last4 ? `•••• •••• •••• ${last4}` : "•••• •••• •••• ••••";
}

function formatDisplayDomain(website: string): string {
  const trimmed = website.trim();
  if (!trimmed) return "—";
  return trimmed.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
}

/** Employer Setup Step 6 of 6 ("Complete your employer setup") matching Figma 1922:141604. */
export function EmployerReviewStep({
  config,
  draft,
  onChange,
  onBack,
  onEditInvites,
  onSuccess,
}: Props) {
  const [resolveSheetOpen, setResolveSheetOpen] = useState(false);
  const [signModalOpen, setSignModalOpen] = useState(false);
  const [benefitStartDate, setBenefitStartDate] = useState<Date | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const stepConfig = config.reviewStep;
  const { company, account, plan, billing, invite, review } = draft;

  const selectedPlan =
    config.plans.find((item) => item.id === plan.planId) ?? null;
  const teamLabel =
    config.teamLocations.find((item) => item.id === company.teamLocation)
      ?.title ?? "—";
  const hrisName =
    config.inviteStep.hrisDirectory.find(
      (item) => item.id === invite.hrisProvider,
    )?.name ??
    (invite.inviteMethod === "csv"
      ? "CSV Upload"
      : invite.inviteMethod === "manual"
        ? "Manual Invites"
        : "Not connected");

  const companyLocation = [
    findLabel(config.cities, company.city, ""),
    findLabel(config.states, company.state, ""),
  ]
    .filter(Boolean)
    .join(", ");

  const billingLocation = [
    findLabel(config.cities, billing.city, ""),
    findLabel(config.states, billing.state, ""),
    billing.postalCode,
  ]
    .filter(Boolean)
    .join(", ");

  const adminName = `${account.firstName} ${account.lastName}`.trim() || "Admin User";
  const adminRoleLabel = findLabel(config.accountStep.roles, account.jobTitle);
  const adminLocationLabel = findLabel(
    config.accountStep.locations,
    account.location,
  );
  const planSummary = selectedPlan
    ? `${selectedPlan.name} (${selectedPlan.sessionsIncludedPerYear} sessions each / year)`
    : "—";

  const reviewRecords = useMemo(
    () => teamInvitesToReviewRecords(invite.invites),
    [invite.invites],
  );
  const summaryStats = useMemo(
    () => summarizeReviewEmployees(reviewRecords),
    [reviewRecords],
  );

  const canContinue = isEmployerReviewStepValid(review);

  function handleAvatarUpload(
    field: "companyAvatarDataUrl" | "adminAvatarDataUrl",
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      onChange({
        ...draft,
        review: {
          ...review,
          [field]: reader.result,
        },
      });
    };
    reader.readAsDataURL(file);
  }

  function handleUpdateInviteRecord(updated: ReviewEmployeeRecord) {
    const mapped = reviewRecordsToTeamInvites([updated])[0];
    onChange({
      ...draft,
      invite: {
        ...invite,
        invites: reconcileTeamInvites(
          invite.invites.map((item) => (item.id === mapped.id ? mapped : item)),
        ),
      },
    });
  }

  function handleDeleteInvite(id: string) {
    onChange({
      ...draft,
      invite: {
        ...invite,
        invites: reconcileTeamInvites(
          invite.invites.filter((item) => item.id !== id),
        ),
      },
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await submitRoleOnboarding("employer", {
        ...draft,
        review: {
          ...review,
          signedDateIso: new Date().toISOString(),
        },
      });
      if (!result.ok) {
        setFeedback({ tone: "error", text: result.message });
        return;
      }
      onSuccess(result.redirectPath ?? "/");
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
        continueLabel={stepConfig.submitButtonLabel}
        feedback={feedback}
        onBack={onBack}
        onSubmit={handleSubmit}
      >
        <ReviewSummaryCards
          config={config}
          draft={draft}
          displayDomain={formatDisplayDomain(company.companyWebsite)}
          companySizeLabel={findLabel(config.companySizes, company.companySize)}
          industryLabel={findLabel(config.industries, company.industry)}
          teamLabel={teamLabel}
          companyLocation={companyLocation}
          planSummary={planSummary}
          hrisName={hrisName}
          maskedCardNumber={maskCardNumber(billing.cardNumber)}
          billingLocation={billingLocation}
          adminName={adminName}
          adminRoleLabel={adminRoleLabel}
          adminLocationLabel={adminLocationLabel}
          summaryStats={summaryStats}
          benefitStartDate={benefitStartDate}
          onAvatarUpload={handleAvatarUpload}
          onBenefitChange={(timing, nextDate) => {
            setBenefitStartDate(nextDate);
            onChange({
              ...draft,
              invite: {
                ...invite,
                benefitAccess: timing,
              },
            });
          }}
          onOpenResolve={() => setResolveSheetOpen(true)}
          onEditInvites={onEditInvites}
        />

        <AgreementSectionCard
          stepConfig={stepConfig}
          agreementSigned={review.agreementSigned}
          onOpenModal={() => setSignModalOpen(true)}
        />

        <label className={styles.confirmBanner}>
          <Checkbox
            size="sm"
            label={stepConfig.confirmationTitle}
            checked={review.agreedToAccuracy}
            className={styles.confirmCheckbox}
            onChange={(event) =>
              onChange({
                ...draft,
                review: {
                  ...review,
                  agreedToAccuracy: event.target.checked,
                },
              })
            }
          />
          <span className={styles.confirmCopy}>
            <span className={`${styles.confirmTitle} type-label-medium-medium`}>
              {stepConfig.confirmationTitle}
            </span>
            <span className={`${styles.confirmSub} type-paragraph-small`}>
              {stepConfig.confirmationSubtitle}
            </span>
          </span>
        </label>
      </OnboardingStepShell>

      <ReviewEmployeesSheet
        open={resolveSheetOpen}
        records={reviewRecords}
        employmentOptions={config.inviteStep.employmentTypes}
        locationOptions={config.inviteStep.locations}
        reuploadLabel={config.inviteStep.syncAgainButtonLabel}
        onClose={() => setResolveSheetOpen(false)}
        onReupload={() => {
          setResolveSheetOpen(false);
          onEditInvites();
        }}
        onUpdateRecord={handleUpdateInviteRecord}
        onDeleteRecord={handleDeleteInvite}
        onContinue={() => setResolveSheetOpen(false)}
      />

      <SignEmployerAgreementModal
        open={signModalOpen}
        modalTitle={stepConfig.agreementModalTitle}
        draft={draft}
        planName={selectedPlan?.name ?? "Samata Plan"}
        onClose={() => setSignModalOpen(false)}
        onComplete={(payload) => {
          onChange({
            ...draft,
            review: {
              ...review,
              authorizedSignerName: payload.signerName,
              authorizedSignerTitle: payload.signerTitle,
              agreementSigned: true,
              agreementSignatureDataUrl: payload.signatureDataUrl,
              agreementSignedDateIso: new Date().toISOString(),
              agreedToServiceAgreement: true,
              agreedToHipaaNotice: true,
            },
          });
          setSignModalOpen(false);
        }}
      />
    </>
  );
}
