"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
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
import styles from "./EmployerCompanyStep.module.css";

type Props = {
  config: EmployerOnboardingConfig;
  values: EmployerCompanyFormValues;
  onChange: (next: EmployerCompanyFormValues) => void;
  onBack: () => void;
};

/** Employer Setup Step 1 of 6 ("Tell us about your company") form view. */
export function EmployerCompanyStep({
  config,
  values,
  onChange,
  onBack,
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
      setFeedback({
        tone: result.ok ? "success" : "error",
        text: result.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.intro}>
        <span className={`${styles.overline} type-overlines-medium`}>
          {config.companyDetailsOverline}
        </span>
        <h1 className={`${styles.heading} type-heading-h4`}>{config.heading}</h1>
        <p className={`${styles.subheading} type-paragraph-medium`}>
          {config.subheading}
        </p>
      </div>

      <section className={styles.section} aria-labelledby="employer-basic-info">
        <h3
          id="employer-basic-info"
          className={`${styles.sectionHeading} type-label-semibold-large`}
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
            onValueChange={(val) => updateField("city", val)}
          />
          <SelectField
            id="employer-state"
            label="State"
            value={values.state}
            options={config.states}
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
          className={`${styles.sectionHeading} type-label-semibold-large`}
        >
          {config.teamBasedHeading}
        </h3>

        <div className={styles.locationGrid} role="group" aria-label={config.teamBasedHeading}>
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

      {feedback && (
        <p
          role="status"
          data-tone={feedback.tone}
          className={`${styles.statusNotice} type-paragraph-small`}
        >
          {feedback.text}
        </p>
      )}

      <footer className={styles.footer}>
        <hr className={styles.footerDivider} />
        <div className={styles.footerActions}>
          <Button
            type="button"
            variant="basic"
            state="transparent"
            size="sm"
            leftIcon="chevron-left"
            showLeftIcon
            onClick={onBack}
          >
            Back
          </Button>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={!canContinue || isSubmitting}
          >
            {isSubmitting ? "Saving..." : "Continue"}
          </Button>
        </div>
      </footer>
    </form>
  );
}
