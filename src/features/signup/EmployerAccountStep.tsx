"use client";

import { useState, type FormEvent } from "react";
import { InputField, SelectField } from "@/components/ui/FormControls";
import {
  evaluatePasswordStrength,
  isEmployerAccountStepValid,
  saveEmployerAccountStep,
} from "@/services/signupService";
import type {
  EmployerAccountFormValues,
  EmployerOnboardingConfig,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import styles from "./EmployerAccountStep.module.css";

type Props = {
  config: EmployerOnboardingConfig;
  values: EmployerAccountFormValues;
  onChange: (next: EmployerAccountFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

const STRENGTH_TONE_BY_SCORE = {
  0: "empty",
  1: "weak",
  2: "fair",
  3: "good",
  4: "strong",
} as const;

/** Employer Setup Step 2 of 6 ("Set up your admin account") matching Figma 1836:52180. */
export function EmployerAccountStep({
  config,
  values,
  onChange,
  onBack,
  onContinue,
}: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const stepConfig = config.accountStep;
  const strength = evaluatePasswordStrength(values.password);
  const strengthTone = STRENGTH_TONE_BY_SCORE[strength.score];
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

      <section
        className={styles.section}
        aria-labelledby="employer-password-section"
      >
        <h3
          id="employer-password-section"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.passwordSectionHeading}
        </h3>

        <div className={styles.rowTwo}>
          <div className={styles.passwordFieldGroup}>
            <InputField
              id="employer-password"
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder={stepConfig.passwordPlaceholder}
              value={values.password}
              onChange={(e) => updateField("password", e.target.value)}
              showRightIcon
              rightIcon={showPassword ? "eye-off" : "eye"}
              rightIconLabel={showPassword ? "Hide password" : "Show password"}
              onRightIconClick={() => setShowPassword((prev) => !prev)}
              autoComplete="new-password"
              required
            />
            <div className={styles.strengthBars} aria-hidden="true">
              {[1, 2, 3, 4].map((segment) => (
                <span
                  key={segment}
                  className={styles.strengthBar}
                  data-tone={
                    segment <= strength.score ? strengthTone : "empty"
                  }
                />
              ))}
            </div>
            <p className={`${styles.passwordHint} type-paragraph-small`}>
              {stepConfig.passwordRequirementText}
            </p>
          </div>

          <InputField
            id="employer-confirm-password"
            label="Confirm Password"
            type={showConfirmPassword ? "text" : "password"}
            placeholder={stepConfig.confirmPasswordPlaceholder}
            helperText={stepConfig.confirmPasswordHelperText}
            value={values.confirmPassword}
            onChange={(e) => updateField("confirmPassword", e.target.value)}
            showRightIcon
            rightIcon={showConfirmPassword ? "eye-off" : "eye"}
            rightIconLabel={
              showConfirmPassword
                ? "Hide confirm password"
                : "Show confirm password"
            }
            onRightIconClick={() => setShowConfirmPassword((prev) => !prev)}
            autoComplete="new-password"
            required
          />
        </div>
      </section>
    </OnboardingStepShell>
  );
}
