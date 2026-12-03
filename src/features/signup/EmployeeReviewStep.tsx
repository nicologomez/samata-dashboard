"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { Pill } from "@/components/ui/Pill";
import {
  isEmployeeReviewStepValid,
  submitRoleOnboarding,
} from "@/services/signupService";
import type { SelectOption } from "@/types/common";
import type {
  EmployeeOnboardingConfig,
  EmployeeOnboardingDraft,
} from "@/types/signup";
import { EmployeeBenefitDetailsBox } from "./EmployeeBenefitDetailsBox";
import { OnboardingStepShell } from "./OnboardingStepShell";
import { ProfileIdentityHeader } from "./ReviewSummaryCards";
import reviewStyles from "./EmployerReviewStep.module.css";
import styles from "./EmployeeSignupSteps.module.css";

type Props = {
  config: EmployeeOnboardingConfig;
  draft: EmployeeOnboardingDraft;
  onChange: (next: EmployeeOnboardingDraft) => void;
  onBack: () => void;
  onSuccess: (redirectPath: string) => void;
};

function findOptionLabel(
  options: readonly SelectOption<string>[],
  value: string | null,
): string {
  if (!value) return "—";
  return options.find((item) => item.value === value)?.label ?? value;
}

/** Employee Setup Step 6 of 6 ("Review & submit") matching Figma 1922:141282. */
export function EmployeeReviewStep({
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
  const { activate, about, focus, preferences, review } = draft;
  const canContinue = isEmployeeReviewStepValid(review);

  const fullName = activate.verifiedBenefit?.fullName ?? "Employee Member";
  const benefit = activate.verifiedBenefit ?? {
    fullName,
    benefitStatus: "Active",
    companyEmail: activate.companyEmail || "—",
    companyName: "—",
    employmentType: "—",
    location: "—",
  };

  const focusAreaLabels = focus.focusAreas.map((area) => {
    if (area === "other" && focus.otherFocusArea.trim()) {
      return focus.otherFocusArea.trim();
    }
    return findOptionLabel(config.focusStep.focusAreaOptions, area);
  });

  const supportLabels = focus.supportStyles.map(
    (styleId) =>
      config.focusStep.supportOptions.find((opt) => opt.id === styleId)
        ?.title ?? styleId,
  );

  const sessionFormatLabel =
    config.preferencesStep.sessionFormatOptions.find(
      (opt) => opt.id === preferences.sessionFormat,
    )?.title ?? "—";

  const languageLabels = preferences.languages.map((lang) =>
    findOptionLabel(config.preferencesStep.languageOptions, lang),
  );

  const preferredTimeLabels = preferences.preferredTimes.map((time) =>
    findOptionLabel(config.preferencesStep.preferredTimeOptions, time),
  );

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
    try {
      const result = await submitRoleOnboarding("employee", {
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
      onSuccess(result.redirectPath ?? "/employee");
    } finally {
      setIsSubmitting(false);
    }
  }

  const preferenceGroups: readonly {
    label: string;
    items: readonly string[];
  }[] = [
    {
      label: "Pronouns",
      items: [findOptionLabel(config.aboutStep.pronounsOptions, about.pronouns)],
    },
    {
      label: "Feeling lately",
      items: [findOptionLabel(config.aboutStep.feelingOptions, about.feeling)],
    },
    {
      label: "Focus Areas",
      items: focusAreaLabels.length > 0 ? focusAreaLabels : ["—"],
    },
    {
      label: "Kind of Support",
      items: supportLabels.length > 0 ? supportLabels : ["—"],
    },
    {
      label: "Therapist Gender",
      items: [
        findOptionLabel(
          config.preferencesStep.genderOptions,
          preferences.therapistGender,
        ),
      ],
    },
    {
      label: "Session Format",
      items: [sessionFormatLabel],
    },
    {
      label: "Languages",
      items: languageLabels.length > 0 ? languageLabels : ["—"],
    },
    {
      label: "Preferred Times",
      items: preferredTimeLabels.length > 0 ? preferredTimeLabels : ["—"],
    },
  ];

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
        aria-labelledby="employee-review-profile"
      >
        <h3
          id="employee-review-profile"
          className={`${reviewStyles.sectionHeading} type-label-medium-medium`}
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

        {(about.shortBio.trim() || about.therapistNote.trim()) && (
          <div className={styles.bioBlock}>
            {about.shortBio.trim() && (
              <p className={`${styles.bioText} type-paragraph-small`}>
                {about.shortBio}
              </p>
            )}
            {about.therapistNote.trim() && (
              <p className={`${styles.noteText} type-paragraph-small`}>
                {about.therapistNote}
              </p>
            )}
          </div>
        )}

        <div className={styles.benefitBlock}>
          <h4 className={`${styles.benefitHeading} type-label-medium-small`}>
            {stepConfig.benefitDetailsHeading}
          </h4>
          <EmployeeBenefitDetailsBox
            benefit={benefit}
            supportPrompt={config.activateStep.supportPrompt}
            supportLinkLabel={config.activateStep.supportLinkLabel}
            supportHref={config.activateStep.supportHref}
          />
        </div>

        <div className={styles.prefsGrid}>
          {preferenceGroups.map((group) => (
            <div key={group.label} className={styles.prefGroup}>
              <span className={`${styles.prefLabel} type-label-medium-small`}>
                {group.label}
              </span>
              <div className={styles.prefPills}>
                {group.items.map((item) => (
                  <Pill
                    key={`${group.label}-${item}`}
                    variant="display"
                    tone="plain"
                    showLeftIcon={false}
                    className={styles.summaryPill}
                  >
                    {item}
                  </Pill>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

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
