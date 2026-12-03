"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/FormControls";
import {
  isEmployeeAboutStepValid,
  saveEmployeeAboutStep,
} from "@/services/signupService";
import type {
  EmployeeAboutFormValues,
  EmployeeOnboardingConfig,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import styles from "./EmployeeSignupSteps.module.css";

type Props = {
  config: EmployeeOnboardingConfig;
  values: EmployeeAboutFormValues;
  onChange: (next: EmployeeAboutFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

/** Employee Setup Step 2 of 6 ("About you") matching Figma 1949:40446. */
export function EmployeeAboutStep({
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

  const stepConfig = config.aboutStep;
  const canContinue = isEmployeeAboutStepValid(values);

  function updateField<K extends keyof EmployeeAboutFormValues>(
    field: K,
    nextValue: EmployeeAboutFormValues[K],
  ) {
    if (feedback) {
      setFeedback(null);
    }
    onChange({ ...values, [field]: nextValue });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await saveEmployeeAboutStep(values);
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
      canContinue={canContinue}
      isSubmitting={isSubmitting}
      feedback={feedback}
      onBack={onBack}
      onSubmit={handleSubmit}
    >
      <section className={styles.section} aria-labelledby="employee-pronouns">
        <h3
          id="employee-pronouns"
          className={`${styles.fieldLabel} type-label-medium-medium`}
        >
          {stepConfig.pronounsLabel}
        </h3>
        <div
          className={styles.pillGroup}
          role="radiogroup"
          aria-label={stepConfig.pronounsLabel}
        >
          {stepConfig.pronounsOptions.map((option) => {
            const selected = values.pronouns === option.value;
            return (
              <Button
                key={option.value}
                type="button"
                variant="pills"
                size="sm"
                state={selected ? "pressed" : undefined}
                role="radio"
                aria-checked={selected}
                onClick={() => updateField("pronouns", option.value)}
              >
                {option.label}
              </Button>
            );
          })}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="employee-feeling">
        <h3
          id="employee-feeling"
          className={`${styles.fieldLabel} type-label-medium-medium`}
        >
          {stepConfig.feelingLabel}
        </h3>
        <div
          className={styles.pillGroup}
          role="radiogroup"
          aria-label={stepConfig.feelingLabel}
        >
          {stepConfig.feelingOptions.map((option) => {
            const selected = values.feeling === option.value;
            return (
              <Button
                key={option.value}
                type="button"
                variant="pills"
                size="sm"
                state={selected ? "pressed" : undefined}
                role="radio"
                aria-checked={selected}
                onClick={() => updateField("feeling", option.value)}
              >
                {option.label}
              </Button>
            );
          })}
        </div>
      </section>

      <section className={styles.section} aria-label="Personal notes">
        <InputField
          id="employee-short-bio"
          multiline
          rows={4}
          label={stepConfig.bioLabel}
          placeholder={stepConfig.bioPlaceholder}
          helperText={stepConfig.bioHelperText}
          maxLength={stepConfig.bioMaxLength}
          value={values.shortBio}
          onChange={(e) => updateField("shortBio", e.target.value)}
        />

        <InputField
          id="employee-therapist-note"
          multiline
          rows={3}
          label={stepConfig.noteLabel}
          placeholder={stepConfig.notePlaceholder}
          helperText={stepConfig.noteHelperText}
          maxLength={stepConfig.noteMaxLength}
          value={values.therapistNote}
          onChange={(e) => updateField("therapistNote", e.target.value)}
        />
      </section>
    </OnboardingStepShell>
  );
}
