"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { FileIcons, resolveFileIconType } from "@/components/ui/FileIcons";
import { Icon } from "@/components/ui/Icon";
import { InfoNote } from "@/components/ui/InfoNote";
import { Pill } from "@/components/ui/Pill";
import {
  isTherapistReviewStepValid,
  submitRoleOnboarding,
} from "@/services/signupService";
import type { SelectOption } from "@/types/common";
import type {
  TherapistOnboardingConfig,
  TherapistOnboardingDraft,
  TherapistSessionFormatId,
  TherapistUploadedDoc,
} from "@/types/signup";
import empStyles from "./EmployeeSignupSteps.module.css";
import reviewStyles from "./EmployerReviewStep.module.css";
import { OnboardingStepShell } from "./OnboardingStepShell";
import { ProfileIdentityHeader, ReviewDetailRows } from "./ReviewSummaryCards";
import styles from "./TherapistSignupSteps.module.css";

type Props = {
  config: TherapistOnboardingConfig;
  draft: TherapistOnboardingDraft;
  onChange: (next: TherapistOnboardingDraft) => void;
  onBack: () => void;
  onSuccess: (redirectPath: string) => void;
};

const LONG_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
});

function findOptionLabel(
  options: readonly SelectOption<string>[],
  value: string,
): string {
  if (!value) return "\u2014";
  return options.find((item) => item.value === value)?.label ?? value;
}

function formatReviewDate(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "\u2014";
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return trimmed;
  return LONG_DATE_FORMATTER.format(parsed);
}

function formatSessionFormats(
  formats: readonly TherapistSessionFormatId[],
  options: readonly { id: TherapistSessionFormatId; title: string }[],
): string {
  if (formats.includes("all")) {
    return "Virtual (Video & Call), In-Person";
  }
  const hasVideo = formats.includes("video");
  const hasCall = formats.includes("call");
  const hasInPerson = formats.includes("in-person");
  if (hasVideo && hasCall) {
    return hasInPerson
      ? "Virtual (Video & Call), In-Person"
      : "Virtual (Video & Call)";
  }
  const labels = formats
    .map((id) => options.find((opt) => opt.id === id)?.title ?? id)
    .filter(Boolean);
  return labels.length > 0 ? labels.join(", ") : "\u2014";
}

/** Therapist Setup Step 6 of 6 ("Review & submit") matching Figma 1901:140144. */
export function TherapistReviewStep({
  config,
  draft,
  onChange,
  onBack,
  onSuccess,
}: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const stepConfig = config.reviewStep;
  const { practice, licensing, focus, identity, preferences, review } = draft;
  const canContinue = isTherapistReviewStepValid(review);

  const fullName =
    `${practice.firstName.trim()} ${practice.lastName.trim()}`.trim() ||
    "Therapist Applicant";

  const cityLabel = findOptionLabel(config.practiceStep.cities, practice.city);
  const stateLabel = findOptionLabel(config.practiceStep.states, practice.state);
  const locationDisplay = [cityLabel, stateLabel, practice.postalCode.trim()]
    .filter((part) => part && part !== "\u2014")
    .join(", ") || "\u2014";

  const specialtyLabels = focus.specialties.map((value) => {
    if (value === "other" && focus.otherSpecialty.trim()) {
      return focus.otherSpecialty.trim();
    }
    return findOptionLabel(config.focusStep.specialtyOptions, value);
  });

  const approachLabels = focus.therapeuticApproaches.map((value) => {
    if (value === "other" && focus.otherApproach.trim()) {
      return focus.otherApproach.trim();
    }
    return findOptionLabel(config.focusStep.approachOptions, value);
  });

  const clientTypeLabels = focus.clientTypes.map(
    (id) =>
      config.focusStep.clientTypeOptions.find((opt) => opt.id === id)?.title ??
      id,
  );

  const uploadedDocs: TherapistUploadedDoc[] = [
    licensing.licenseCertificate,
    licensing.malpracticeInsurance,
  ].filter((doc): doc is TherapistUploadedDoc => doc !== null);

  const capacityLabel =
    config.preferencesStep.clientCapacityOptions.find(
      (opt) => opt.id === preferences.clientCapacity,
    )?.title ?? "\u2014";

  const pillGroups: ReadonlyArray<{
    label: string;
    items: readonly string[];
  }> = [
    {
      label: "SPECIALTIES",
      items: specialtyLabels.length > 0 ? specialtyLabels : ["\u2014"],
    },
    {
      label: "THERAPEUTIC APPROACHES",
      items: approachLabels.length > 0 ? approachLabels : ["\u2014"],
    },
    {
      label: "CLIENT TYPES",
      items: clientTypeLabels.length > 0 ? clientTypeLabels : ["\u2014"],
    },
    {
      label: "LANGUAGES",
      items: identity.languages.length > 0 ? identity.languages : ["None listed"],
    },
    {
      label: "CULTURAL IDENTITY",
      items:
        identity.culturalIdentities.length > 0
          ? identity.culturalIdentities
          : ["None listed"],
    },
    {
      label: "SUPPORTED COMMUNITIES",
      items:
        identity.supportedCommunities.length > 0
          ? identity.supportedCommunities
          : ["None listed"],
    },
  ];

  function handleAvatarUpload(event: ChangeEvent<HTMLInputElement>) {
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
          avatarDataUrl: reader.result,
        },
      });
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue || isSubmitting) return;

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const result = await submitRoleOnboarding("therapist", {
        ...draft,
        review: {
          ...review,
          submittedAtIso: new Date().toISOString(),
        },
      });
      if (!result.ok) {
        setFeedback({ tone: "error", text: result.message });
        return;
      }
      onSuccess(result.redirectPath ?? "/therapist");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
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
      <section
        className={reviewStyles.card}
        aria-labelledby="therapist-review-profile"
      >
        <h3
          id="therapist-review-profile"
          className={`${reviewStyles.sectionHeading} type-label-medium-large`}
        >
          {stepConfig.profileCardHeading}
        </h3>

        <ProfileIdentityHeader
          avatarUrl={review.avatarDataUrl}
          name={fullName}
          subtitle={stepConfig.roleSubtitle}
          uploadAriaLabel="Upload profile photo"
          avatarTone="blue"
          onUpload={handleAvatarUpload}
        />

        {(practice.headline.trim() || practice.bio.trim()) && (
          <div className={styles.headlineBioBlock}>
            {practice.headline.trim() && (
              <p className={`${styles.headlineText} type-label-medium-medium`}>
                {practice.headline}
              </p>
            )}
            {practice.bio.trim() && (
              <p className={`${styles.bioText} type-paragraph-small`}>
                {practice.bio}
              </p>
            )}
          </div>
        )}

        <div className={empStyles.benefitBlock}>
          <h4 className={`${empStyles.benefitHeading} type-label-medium-small`}>
            {stepConfig.basicInfoHeading}
          </h4>
          <ReviewDetailRows
            rows={[
              [
                { label: "EMAIL", value: practice.email || "\u2014" },
                {
                  label: "DATE OF BIRTH",
                  value: formatReviewDate(practice.dateOfBirth),
                },
              ],
              [
                { label: "LOCATION", value: locationDisplay },
                {
                  label: "PREFERRED PRONOUNS",
                  value: findOptionLabel(
                    config.practiceStep.pronounsOptions,
                    practice.pronouns,
                  ),
                },
              ],
            ]}
          />
        </div>

        <div className={empStyles.benefitBlock}>
          <h4 className={`${empStyles.benefitHeading} type-label-medium-small`}>
            {stepConfig.licenseInfoHeading}
          </h4>
          <ReviewDetailRows
            rows={[
              [
                {
                  label: "HIGHEST DEGREE",
                  value: findOptionLabel(
                    config.licensingStep.highestDegreeOptions,
                    licensing.highestDegree,
                  ),
                },
                {
                  label: "LICENSE TYPE",
                  value: findOptionLabel(
                    config.licensingStep.licenseTypeOptions,
                    licensing.licenseType,
                  ),
                },
              ],
              [
                {
                  label: "LICENSE NUMBER",
                  value: licensing.licenseNumber || "\u2014",
                },
                {
                  label: "STATE OF LICENSURE",
                  value: findOptionLabel(
                    config.licensingStep.licenseStateOptions,
                    licensing.licenseState,
                  ),
                },
              ],
              [
                {
                  label: "NPI NUMBER",
                  value: licensing.npiNumber.trim() || "Not provided",
                },
                {
                  label: "LICENSE STATUS",
                  value: findOptionLabel(
                    config.licensingStep.licenseStatusOptions,
                    licensing.licenseStatus,
                  ),
                },
              ],
            ]}
          />
        </div>

        <div className={styles.documentsBlock}>
          <h4 className={`${styles.documentsLabel} type-label-medium-small`}>
            {stepConfig.documentsHeading}
          </h4>
          {uploadedDocs.map((doc) => (
            <div key={doc.fileName} className={styles.documentRow}>
              <FileIcons
                type={resolveFileIconType(doc.fileName)}
                size="md"
              />
              <p className={`${styles.documentName} type-label-medium-large`}>
                {doc.fileName}
              </p>
            </div>
          ))}
        </div>

        <hr className={reviewStyles.divider} />

        <div className={empStyles.prefsGrid}>
          {pillGroups.map((group) => (
            <div key={group.label} className={empStyles.prefGroup}>
              <span className={`${empStyles.prefLabel} type-label-medium-small`}>
                {group.label}
              </span>
              <div className={empStyles.prefPills}>
                {group.items.map((item) => (
                  <Pill
                    key={`${group.label}-${item}`}
                    variant="outline"
                    showLeftIcon={false}
                  >
                    {item}
                  </Pill>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        className={reviewStyles.card}
        aria-labelledby="therapist-session-setup"
      >
        <h3
          id="therapist-session-setup"
          className={`${reviewStyles.sectionHeading} type-label-medium-large`}
        >
          {stepConfig.sessionSetupHeading}
        </h3>

        <div className={empStyles.prefsGrid}>
          <div className={empStyles.prefGroup}>
            <span className={`${empStyles.prefLabel} type-label-medium-small`}>
              RATE
            </span>
            <p className={`${styles.rateNoteRow} type-label-medium-medium`}>
              <span className={styles.headlineText}>
                ${preferences.sessionRateUsd} {config.preferencesStep.rateUnitLabel}
              </span>
              <Icon
                name="info"
                size={16}
                className={styles.noteIcon}
                aria-hidden="true"
              />
            </p>
          </div>

          <div className={empStyles.prefGroup}>
            <span className={`${empStyles.prefLabel} type-label-medium-small`}>
              FORMAT
            </span>
            <span className={`${styles.headlineText} type-label-medium-medium`}>
              {formatSessionFormats(
                preferences.sessionFormats,
                config.preferencesStep.sessionFormatOptions,
              )}
            </span>
          </div>

          <div className={empStyles.prefGroup}>
            <span className={`${empStyles.prefLabel} type-label-medium-small`}>
              AVAILABILITY
            </span>
            <span className={`${styles.headlineText} type-label-medium-medium`}>
              {preferences.availabilitySummary}
            </span>
            <button
              type="button"
              className={`${styles.inlineLinkBtn} type-label-medium-small`}
              onClick={() => {}}
            >
              {stepConfig.fullAvailabilityLinkLabel}
            </button>
          </div>

          <div className={empStyles.prefGroup}>
            <span className={`${empStyles.prefLabel} type-label-medium-small`}>
              NEW CLIENT AVAILABILITY
            </span>
            <span className={`${styles.headlineText} type-label-medium-medium`}>
              {capacityLabel}
            </span>
          </div>
        </div>
      </section>

      <InfoNote>{stepConfig.pandaDocNotice}</InfoNote>

      <label className={reviewStyles.confirmBanner}>
        <Checkbox
          size="sm"
          label={stepConfig.confirmationTitle}
          checked={review.agreedToAccuracy}
          className={reviewStyles.confirmCheckbox}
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
        <span className={reviewStyles.confirmCopy}>
          <span
            className={`${reviewStyles.confirmTitle} type-label-medium-medium`}
          >
            {stepConfig.confirmationTitle}
          </span>
          <span className={`${reviewStyles.confirmSub} type-paragraph-small`}>
            {stepConfig.confirmationSubtitle}
          </span>
        </span>
      </label>
    </OnboardingStepShell>
  );
}
