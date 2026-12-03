"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TileButtonVertical } from "@/components/ui/TileButtonVertical";
import {
  isTherapistPreferencesStepValid,
  saveTherapistPreferencesStep,
} from "@/services/signupService";
import type {
  TherapistOnboardingConfig,
  TherapistPreferencesFormValues,
  TherapistSessionFormatId,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import styles from "./TherapistSignupSteps.module.css";

type Props = {
  config: TherapistOnboardingConfig;
  values: TherapistPreferencesFormValues;
  onChange: (next: TherapistPreferencesFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

function toggleSessionFormat(
  current: readonly TherapistSessionFormatId[],
  clicked: TherapistSessionFormatId,
): TherapistSessionFormatId[] {
  if (clicked === "all") {
    return current.includes("all") ? [] : ["all"];
  }
  const withoutAll = current.filter((item) => item !== "all");
  return withoutAll.includes(clicked)
    ? withoutAll.filter((item) => item !== clicked)
    : [...withoutAll, clicked];
}

/** Therapist Setup Step 5 of 6 ("Session preferences") matching Figma 1949:40047. */
export function TherapistPreferencesStep({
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
  const canContinue = isTherapistPreferencesStepValid(values);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue || isSubmitting) return;

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const result = await saveTherapistPreferencesStep(values);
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
      continueLabel={stepConfig.continueLabel}
      feedback={feedback}
      onBack={onBack}
      onSubmit={handleSubmit}
    >
      <section className={styles.subSection} aria-labelledby="session-format-heading">
        <h2
          id="session-format-heading"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.sessionFormatLabel}
        </h2>

        <div
          className={styles.rowFour}
          role="group"
          aria-label={stepConfig.sessionFormatLabel}
        >
          {stepConfig.sessionFormatOptions.map((option) => {
            const isSelected = values.sessionFormats.includes(option.id);
            return (
              <TileButtonVertical
                key={option.id}
                icon={option.icon}
                title={option.title}
                showSubtitle={false}
                state={isSelected ? "pressed" : "default"}
                aria-pressed={isSelected}
                onClick={() => {
                  setFeedback(null);
                  onChange({
                    ...values,
                    sessionFormats: toggleSessionFormat(
                      values.sessionFormats,
                      option.id,
                    ),
                  });
                }}
              />
            );
          })}
        </div>
      </section>

      <div className={styles.availabilityRateRow}>
        <section
          className={styles.availabilityCol}
          aria-labelledby="availability-heading"
        >
          <h2
            id="availability-heading"
            className={`${styles.sectionHeading} type-label-medium-medium`}
          >
            {stepConfig.availabilityHeading}
          </h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon="calendar"
            onClick={() => {}}
          >
            {stepConfig.setAvailabilityLabel}
          </Button>
        </section>

        <section className={styles.rateCol} aria-labelledby="session-rate-heading">
          <h2
            id="session-rate-heading"
            className={`${styles.sectionHeading} type-label-medium-medium`}
          >
            {stepConfig.rateHeading}
          </h2>
          <div className={styles.rateDetails}>
            <p className={styles.rateLine}>
              <span className="type-heading-alt-regular-h5">
                ${values.sessionRateUsd}
              </span>
              <span className="type-paragraph-medium">
                {stepConfig.rateUnitLabel}
              </span>
            </p>
            <p className={`${styles.rateNoteRow} type-paragraph-xsmall`}>
              <span>{stepConfig.ratePayoutNote}</span>
              <Icon
                name="info"
                size={16}
                className={styles.noteIcon}
                aria-hidden="true"
              />
            </p>
          </div>
        </section>
      </div>

      <section
        className={styles.subSection}
        aria-labelledby="client-capacity-heading"
      >
        <h2
          id="client-capacity-heading"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.clientCapacityHeading}
        </h2>

        <div
          className={styles.rowFour}
          role="radiogroup"
          aria-label={stepConfig.clientCapacityHeading}
        >
          {stepConfig.clientCapacityOptions.map((option) => {
            const isSelected = values.clientCapacity === option.id;
            return (
              <TileButtonVertical
                key={option.id}
                icon={option.icon}
                title={option.title}
                showSubtitle={false}
                role="radio"
                aria-checked={isSelected}
                state={isSelected ? "pressed" : "default"}
                onClick={() => {
                  setFeedback(null);
                  onChange({ ...values, clientCapacity: option.id });
                }}
              />
            );
          })}
        </div>

        <p className={`${styles.helperCaption} type-paragraph-xsmall`}>
          {stepConfig.clientCapacityHelperText}
        </p>
      </section>
    </OnboardingStepShell>
  );
}
