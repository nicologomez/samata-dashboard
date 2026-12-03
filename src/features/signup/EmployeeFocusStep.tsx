"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/FormControls";
import { TileButtonVertical } from "@/components/ui/TileButtonVertical";
import {
  isEmployeeFocusStepValid,
  saveEmployeeFocusStep,
} from "@/services/signupService";
import type {
  EmployeeFocusFormValues,
  EmployeeOnboardingConfig,
  EmployeeSupportStyleId,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import styles from "./EmployeeSignupSteps.module.css";

type Props = {
  config: EmployeeOnboardingConfig;
  values: EmployeeFocusFormValues;
  onChange: (next: EmployeeFocusFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

function toggleListValue<T extends string>(
  list: readonly T[],
  value: T,
): readonly T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

/** Employee Setup Step 3 of 6 ("What you're looking for") matching Figma 1913:139283. */
export function EmployeeFocusStep({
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

  const stepConfig = config.focusStep;
  const canContinue = isEmployeeFocusStepValid(values);
  const hasOtherSelected = values.focusAreas.includes("other");

  function handleToggleFocusArea(area: string) {
    if (feedback) {
      setFeedback(null);
    }
    const nextAreas = toggleListValue(values.focusAreas, area);
    onChange({
      ...values,
      focusAreas: nextAreas,
      otherFocusArea: nextAreas.includes("other") ? values.otherFocusArea : "",
    });
  }

  function handleToggleSupportStyle(styleId: EmployeeSupportStyleId) {
    if (feedback) {
      setFeedback(null);
    }
    onChange({
      ...values,
      supportStyles: toggleListValue(values.supportStyles, styleId),
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await saveEmployeeFocusStep(values);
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
      <section className={styles.section} aria-labelledby="employee-focus-areas">
        <h3
          id="employee-focus-areas"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.focusAreasLabel}
        </h3>

        <div
          className={styles.pillGroup}
          role="group"
          aria-label={stepConfig.focusAreasLabel}
        >
          {stepConfig.focusAreaOptions.map((option) => {
            const selected = values.focusAreas.includes(option.value);
            return (
              <Button
                key={option.value}
                type="button"
                variant="pills"
                size="sm"
                state={selected ? "pressed" : undefined}
                aria-pressed={selected}
                onClick={() => handleToggleFocusArea(option.value)}
              >
                {option.label}
              </Button>
            );
          })}
        </div>

        {hasOtherSelected && (
          <div className={styles.otherInputWrap}>
            <InputField
              id="employee-focus-other"
              label="Other focus area"
              showLabel={false}
              placeholder={stepConfig.otherPlaceholder}
              value={values.otherFocusArea}
              onChange={(e) => {
                if (feedback) setFeedback(null);
                onChange({ ...values, otherFocusArea: e.target.value });
              }}
              required
            />
          </div>
        )}
      </section>

      <section
        className={styles.section}
        aria-labelledby="employee-support-style"
      >
        <h3
          id="employee-support-style"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.supportStyleLabel}
        </h3>

        <div
          className={styles.supportGrid}
          role="group"
          aria-label={stepConfig.supportStyleLabel}
        >
          {stepConfig.supportOptions.map((option) => {
            const selected = values.supportStyles.includes(option.id);
            return (
              <TileButtonVertical
                key={option.id}
                icon={option.icon}
                title={option.title}
                subtitle={option.subtitle}
                state={selected ? "pressed" : "default"}
                aria-pressed={selected}
                onClick={() => handleToggleSupportStyle(option.id)}
              />
            );
          })}
        </div>
      </section>
    </OnboardingStepShell>
  );
}
