"use client";

import { useState, type FormEvent } from "react";
import { InputField, SelectField } from "@/components/ui/FormControls";
import {
  isEmployerAccountStepValid,
  saveEmployerAccountStep,
} from "@/services/signupService";
import type {
  EmployerAccountFormValues,
  EmployerOnboardingConfig,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import { PasswordFieldsSection } from "./PasswordFieldsSection";
import styles from "./EmployerAccountStep.module.css";

type Props = {
  config: EmployerOnboardingConfig;
  values: EmployerAccountFormValues;
  onChange: (next: EmployerAccountFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

/** Employer Setup Step 2 of 6 ("Set up your admin account") matching Figma 1836:52180. */
export function EmployerAccountStep({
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

  const stepConfig = config.accountStep;
  const canContinue = isEmployerAccountStepValid(values);

  function updateField<K extends keyof EmployerAccountFormValues>(
    field: K,
    nextValue: EmployerAccountFormValues[K],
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
      const result = await saveEmployerAccountStep(values);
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
      <section className={styles.section} aria-labelledby="employer-admin-info">
        <h3
          id="employer-admin-info"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.adminInfoHeading}
        </h3>

        <div className={styles.rowTwo}>
          <InputField
            id="employer-first-name"
            label="First Name"
            placeholder={stepConfig.firstNamePlaceholder}
            value={values.firstName}
            onChange={(e) => updateField("firstName", e.target.value)}
            autoComplete="given-name"
            required
          />
          <InputField
            id="employer-last-name"
            label="Last Name"
            placeholder={stepConfig.lastNamePlaceholder}
            value={values.lastName}
            onChange={(e) => updateField("lastName", e.target.value)}
            autoComplete="family-name"
            required
          />
        </div>

        <div className={styles.rowTwo}>
          <InputField
            id="employer-work-email"
            type="email"
            label="Company Email"
            placeholder={stepConfig.emailPlaceholder}
            helperText={stepConfig.emailHelperText}
            value={values.workEmail}
            onChange={(e) => updateField("workEmail", e.target.value)}
            autoComplete="email"
            required
          />
          <SelectField
            id="employer-your-role"
            label="Your role"
            value={values.jobTitle}
            options={stepConfig.roles}
            onValueChange={(val) => updateField("jobTitle", val)}
          />
        </div>

        <div className={styles.rowTwo}>
          <InputField
            id="employer-department"
            label="Department"
            placeholder={stepConfig.departmentPlaceholder}
            value={values.department}
            onChange={(e) => updateField("department", e.target.value)}
            required
          />
          <SelectField
            id="employer-admin-location"
            label="Location (City & State)"
            value={values.location}
            options={stepConfig.locations}
            searchable
            onValueChange={(val) => updateField("location", val)}
          />
        </div>
      </section>

      <PasswordFieldsSection
        idPrefix="employer"
        heading={stepConfig.passwordSectionHeading}
        password={values.password}
        confirmPassword={values.confirmPassword}
        passwordPlaceholder={stepConfig.passwordPlaceholder}
        passwordRequirementText={stepConfig.passwordRequirementText}
        confirmPasswordPlaceholder={stepConfig.confirmPasswordPlaceholder}
        confirmPasswordHelperText={stepConfig.confirmPasswordHelperText}
        onPasswordChange={(next) => updateField("password", next)}
        onConfirmPasswordChange={(next) => updateField("confirmPassword", next)}
      />
    </OnboardingStepShell>
  );
}
