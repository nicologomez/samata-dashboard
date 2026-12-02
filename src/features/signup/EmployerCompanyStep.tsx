"use client";

import { useState, type FormEvent } from "react";
import { InputField, SelectField } from "@/components/ui/FormControls";
import { TileButtonVertical } from "@/components/ui/TileButtonVertical";
import {
  isEmployerCompanyStepValid,
  saveEmployerCompanyStep,
} from "@/services/signupService";
import type {
  EmployerCompanyFormValues,
  EmployerOnboardingConfig,
  TeamLocationMode,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import styles from "./EmployerCompanyStep.module.css";

type Props = {
  config: EmployerOnboardingConfig;
  values: EmployerCompanyFormValues;
  onChange: (next: EmployerCompanyFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

/** Employer Setup Step 1 of 6 ("Tell us about your company") form view. */
export function EmployerCompanyStep({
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

  const canContinue = isEmployerCompanyStepValid(values);

  function updateField<K extends keyof EmployerCompanyFormValues>(
    field: K,
    nextValue: EmployerCompanyFormValues[K],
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
      const result = await saveEmployerCompanyStep(values);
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
      overline={config.companyDetailsOverline}
      heading={config.heading}
      subheading={config.subheading}
      canContinue={canContinue}
      isSubmitting={isSubmitting}
      feedback={feedback}
      onBack={onBack}
      onSubmit={handleSubmit}
    >
      <section className={styles.section} aria-labelledby="employer-basic-info">
        <h3
          id="employer-basic-info"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {config.basicInfoHeading}
        </h3>

        <InputField
          id="employer-company-name"
          label="Company Name"
          placeholder={config.companyNamePlaceholder}
          value={values.companyName}
          onChange={(e) => updateField("companyName", e.target.value)}
          required
        />

        <div className={styles.rowTwo}>
          <SelectField
            id="employer-company-size"
            label="Company size"
            value={values.companySize}
            options={config.companySizes}
            onValueChange={(val) => updateField("companySize", val)}
          />
          <SelectField
            id="employer-industry"
            label="Industry"
            value={values.industry}
            options={config.industries}
            onValueChange={(val) => updateField("industry", val)}
          />
        </div>

        <InputField
          id="employer-company-website"
          label="Company website (optional)"
          placeholder={config.websitePlaceholder}
          value={values.companyWebsite}
          onChange={(e) => updateField("companyWebsite", e.target.value)}
        />

        <div className={styles.rowThree}>
          <SelectField
            id="employer-city"
            label="City"
            value={values.city}
            options={config.cities}
            searchable
            onValueChange={(val) => updateField("city", val)}
          />
          <SelectField
            id="employer-state"
            label="State"
            value={values.state}
            options={config.states}
            searchable
            onValueChange={(val) => updateField("state", val)}
          />
          <InputField
            id="employer-postal-code"
            label="ZIP/Postal"
            placeholder={config.postalCodePlaceholder}
            value={values.postalCode}
            onChange={(e) => updateField("postalCode", e.target.value)}
            required
          />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="employer-team-based">
        <h3
          id="employer-team-based"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {config.teamBasedHeading}
        </h3>

        <div
          className={styles.locationGrid}
          role="group"
          aria-label={config.teamBasedHeading}
        >
          {config.teamLocations.map((option) => {
            const isSelected = values.teamLocation === option.id;
            return (
              <TileButtonVertical
                key={option.id}
                icon={option.icon}
                title={option.title}
                subtitle={option.subtitle}
                state={isSelected ? "pressed" : "default"}
                aria-pressed={isSelected}
                onClick={() =>
                  updateField("teamLocation", option.id as TeamLocationMode)
                }
              />
            );
          })}
        </div>
      </section>
    </OnboardingStepShell>
  );
}
