"use client";

import { useState, type FormEvent } from "react";
import { SelectField } from "@/components/ui/FormControls";
import { InfoNote } from "@/components/ui/InfoNote";
import { saveTherapistIdentityStep } from "@/services/signupService";
import type {
  TherapistIdentityFormValues,
  TherapistOnboardingConfig,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import styles from "./TherapistSignupSteps.module.css";

type Props = {
  config: TherapistOnboardingConfig;
  values: TherapistIdentityFormValues;
  onChange: (next: TherapistIdentityFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

/** Therapist Setup Step 4 of 6 ("Identity & cultural fit") matching Figma 1889:122255. */
export function TherapistIdentityStep({
  config,
  values,
  onChange,
  onBack,
  onContinue,
}: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const stepConfig = config.identityStep;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const result = await saveTherapistIdentityStep(values);
      if (!result.ok) {
        setFeedback({ tone: "error", text: result.message });
        return;
      }
      if (result.savedDraft) {
        onChange(result.savedDraft);
      }
      onContinue();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <OnboardingStepShell
      overline={stepConfig.overline}
      heading={stepConfig.heading}
      subheading={stepConfig.subheading}
      canContinue
      isSubmitting={isSubmitting}
      feedback={feedback}
      onBack={onBack}
      onSubmit={handleSubmit}
    >
      <InfoNote>{stepConfig.privacyNotice}</InfoNote>

      <section
        className={styles.section}
        aria-labelledby="profile-identity-heading"
      >
        <h2
          id="profile-identity-heading"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.profileIdentityHeading}
        </h2>

        <SelectField
          id="therapist-languages"
          label={stepConfig.languagesLabel}
          placeholder={stepConfig.languagesPlaceholder}
          options={stepConfig.languageOptions}
          values={values.languages}
          searchable
          onValuesChange={(next) => onChange({ ...values, languages: next })}
        />

        <SelectField
          id="therapist-cultural-identity"
          label={stepConfig.culturalIdentityLabel}
          placeholder={stepConfig.culturalIdentityPlaceholder}
          options={stepConfig.culturalIdentityOptions}
          values={values.culturalIdentities}
          onValuesChange={(next) =>
            onChange({ ...values, culturalIdentities: next })
          }
        />

        <SelectField
          id="therapist-supported-communities"
          label={stepConfig.supportedCommunitiesLabel}
          placeholder={stepConfig.supportedCommunitiesPlaceholder}
          options={stepConfig.supportedCommunityOptions}
          values={values.supportedCommunities}
          onValuesChange={(next) =>
            onChange({ ...values, supportedCommunities: next })
          }
        />
      </section>
    </OnboardingStepShell>
  );
}
