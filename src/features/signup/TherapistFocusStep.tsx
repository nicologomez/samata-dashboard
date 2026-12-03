"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/InputField";
import { TileButtonVertical } from "@/components/ui/TileButtonVertical";
import {
  isTherapistFocusStepValid,
  saveTherapistFocusStep,
} from "@/services/signupService";
import type {
  TherapistClientTypeId,
  TherapistFocusFormValues,
  TherapistOnboardingConfig,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import styles from "./TherapistSignupSteps.module.css";

type Props = {
  config: TherapistOnboardingConfig;
  values: TherapistFocusFormValues;
  onChange: (next: TherapistFocusFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

function toggleListItem<T extends string>(list: readonly T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

/** Therapist Setup Step 3 of 6 ("Clinical focus") matching Figma 1889:121826. */
export function TherapistFocusStep({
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
  const canContinue = isTherapistFocusStepValid(values);
  const showOtherSpecialty = values.specialties.includes("other");
  const showOtherApproach = values.therapeuticApproaches.includes("other");

  function handleToggleSpecialty(value: string) {
    setFeedback(null);
    const next = toggleListItem(values.specialties, value);
    onChange({
      ...values,
      specialties: next,
      otherSpecialty: next.includes("other") ? values.otherSpecialty : "",
    });
  }

  function handleToggleApproach(value: string) {
    setFeedback(null);
    const next = toggleListItem(values.therapeuticApproaches, value);
    onChange({
      ...values,
      therapeuticApproaches: next,
      otherApproach: next.includes("other") ? values.otherApproach : "",
    });
  }

  function handleToggleClientType(id: TherapistClientTypeId) {
    setFeedback(null);
    onChange({
      ...values,
      clientTypes: toggleListItem(values.clientTypes, id),
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue || isSubmitting) return;

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const result = await saveTherapistFocusStep(values);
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
      <section className={styles.subSection} aria-labelledby="specialties-heading">
        <h2
          id="specialties-heading"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.specialtiesLabel}
        </h2>

        <div
          className={styles.pillGroup}
          role="group"
          aria-label={stepConfig.specialtiesLabel}
        >
          {stepConfig.specialtyOptions.map((option) => {
            const isSelected = values.specialties.includes(option.value);
            return (
              <Button
                key={option.value}
                type="button"
                variant="pills"
                size="sm"
                state={isSelected ? "pressed" : undefined}
                aria-pressed={isSelected}
                onClick={() => handleToggleSpecialty(option.value)}
              >
                {option.label}
              </Button>
            );
          })}
        </div>

        {showOtherSpecialty && (
          <div className={styles.otherInputWrap}>
            <InputField
              id="therapist-other-specialty"
              label={stepConfig.specialtiesLabel}
              showLabel={false}
              placeholder={stepConfig.otherPlaceholder}
              value={values.otherSpecialty}
              onChange={(event) => {
                setFeedback(null);
                onChange({ ...values, otherSpecialty: event.target.value });
              }}
              showHelperText={false}
            />
          </div>
        )}
      </section>

      <section className={styles.subSection} aria-labelledby="approaches-heading">
        <h2
          id="approaches-heading"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.approachesLabel}
        </h2>

        <div
          className={styles.pillGroup}
          role="group"
          aria-label={stepConfig.approachesLabel}
        >
          {stepConfig.approachOptions.map((option) => {
            const isSelected = values.therapeuticApproaches.includes(option.value);
            return (
              <Button
                key={option.value}
                type="button"
                variant="pills"
                size="sm"
                state={isSelected ? "pressed" : undefined}
                aria-pressed={isSelected}
                onClick={() => handleToggleApproach(option.value)}
              >
                {option.label}
              </Button>
            );
          })}
        </div>

        {showOtherApproach && (
          <div className={styles.otherInputWrap}>
            <InputField
              id="therapist-other-approach"
              label={stepConfig.approachesLabel}
              showLabel={false}
              placeholder={stepConfig.otherPlaceholder}
              value={values.otherApproach}
              onChange={(event) => {
                setFeedback(null);
                onChange({ ...values, otherApproach: event.target.value });
              }}
              showHelperText={false}
            />
          </div>
        )}
      </section>

      <section className={styles.subSection} aria-labelledby="client-types-heading">
        <h2
          id="client-types-heading"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.clientTypesLabel}
        </h2>

        <div
          className={styles.rowThree}
          role="group"
          aria-label={stepConfig.clientTypesLabel}
        >
          {stepConfig.clientTypeOptions.map((option) => {
            const isSelected = values.clientTypes.includes(option.id);
            return (
              <TileButtonVertical
                key={option.id}
                icon={option.icon}
                title={option.title}
                showSubtitle={false}
                state={isSelected ? "pressed" : "default"}
                aria-pressed={isSelected}
                onClick={() => handleToggleClientType(option.id)}
              />
            );
          })}
        </div>
      </section>
    </OnboardingStepShell>
  );
}
