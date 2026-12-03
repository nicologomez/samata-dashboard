"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/FormControls";
import { TileButtonVertical } from "@/components/ui/TileButtonVertical";
import {
  isEmployeePreferencesStepValid,
  saveEmployeePreferencesStep,
} from "@/services/signupService";
import type {
  EmployeeOnboardingConfig,
  EmployeePreferencesFormValues,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import styles from "./EmployeeSignupSteps.module.css";

type Props = {
  config: EmployeeOnboardingConfig;
  values: EmployeePreferencesFormValues;
  onChange: (next: EmployeePreferencesFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

/** Employee Setup Step 4 of 6 ("Your therapist preferences") matching Figma 1918:139591. */
export function EmployeePreferencesStep({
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

  const stepConfig = config.preferencesStep;
  const canContinue = isEmployeePreferencesStepValid(values);

  function updateField<K extends keyof EmployeePreferencesFormValues>(
    field: K,
    nextValue: EmployeePreferencesFormValues[K],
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
      const result = await saveEmployeePreferencesStep(values);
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
      <section
        className={styles.section}
        aria-labelledby="employee-therapist-gender"
      >
        <h3
          id="employee-therapist-gender"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.genderLabel}
        </h3>

        <div
          className={styles.pillGroup}
          role="radiogroup"
          aria-label={stepConfig.genderLabel}
        >
          {stepConfig.genderOptions.map((option) => {
            const selected = values.therapistGender === option.value;
            return (
              <Button
                key={option.value}
                type="button"
                variant="pills"
                size="sm"
                state={selected ? "pressed" : undefined}
                role="radio"
                aria-checked={selected}
                onClick={() => updateField("therapistGender", option.value)}
              >
                {option.label}
              </Button>
            );
          })}
        </div>
      </section>

      <section
        className={styles.section}
        aria-labelledby="employee-session-preferences"
      >
        <h3
          id="employee-session-preferences"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.sessionPreferencesHeading}
        </h3>

        <div className={styles.rowTwo}>
          <SelectField
            id="employee-languages"
            label={stepConfig.languagesLabel}
            placeholder={stepConfig.languagesPlaceholder}
            values={values.languages}
            options={stepConfig.languageOptions}
            searchable
            searchPlaceholder="Search languages"
            onValuesChange={(next) => updateField("languages", next)}
          />
          <SelectField
            id="employee-preferred-times"
            label={stepConfig.preferredTimesLabel}
            placeholder={stepConfig.preferredTimesPlaceholder}
            values={values.preferredTimes}
            options={stepConfig.preferredTimeOptions}
            onValuesChange={(next) => updateField("preferredTimes", next)}
          />
        </div>
      </section>

      <section
        className={styles.section}
        aria-labelledby="employee-session-format"
      >
        <h3
          id="employee-session-format"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.sessionFormatLabel}
        </h3>

        <div
          className={styles.formatGrid}
          role="radiogroup"
          aria-label={stepConfig.sessionFormatLabel}
        >
          {stepConfig.sessionFormatOptions.map((option) => {
            const selected = values.sessionFormat === option.id;
            return (
              <TileButtonVertical
                key={option.id}
                icon={option.icon}
                title={option.title}
                showSubtitle={false}
                state={selected ? "pressed" : "default"}
                role="radio"
                aria-checked={selected}
                onClick={() => updateField("sessionFormat", option.id)}
              />
            );
          })}
        </div>
      </section>
    </OnboardingStepShell>
  );
}
