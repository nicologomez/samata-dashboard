"use client";

import { useState, type FormEvent } from "react";
import { InputField } from "@/components/ui/FormControls";
import { Icon } from "@/components/ui/Icon";
import {
  isEmployeeActivateStepValid,
  saveEmployeeActivateStep,
  verifyEmployeeBenefitInvite,
} from "@/services/signupService";
import type {
  EmployeeActivateFormValues,
  EmployeeOnboardingConfig,
} from "@/types/signup";
import { EmployeeBenefitDetailsBox } from "./EmployeeBenefitDetailsBox";
import { OnboardingStepShell } from "./OnboardingStepShell";
import { PasswordFieldsSection } from "./PasswordFieldsSection";
import styles from "./EmployeeSignupSteps.module.css";

type Props = {
  config: EmployeeOnboardingConfig;
  values: EmployeeActivateFormValues;
  onChange: (next: EmployeeActivateFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

/** Employee Setup Step 1 of 6 ("Activate account") matching Figma 1910:138161 & 1910:138565. */
export function EmployeeActivateStep({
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

  const stepConfig = config.activateStep;
  const canContinue = isEmployeeActivateStepValid(values);

  function handleIdentityChange(
    field: "companyEmail" | "invitationCode",
    nextValue: string,
  ) {
    if (feedback) {
      setFeedback(null);
    }
    const nextEmail =
      field === "companyEmail" ? nextValue : values.companyEmail;
    const nextCode =
      field === "invitationCode" ? nextValue : values.invitationCode;
    const verifiedBenefit = verifyEmployeeBenefitInvite(
      nextEmail,
      nextCode,
      config.invitedRecords,
    );

    onChange({
      ...values,
      [field]: nextValue,
      verifiedBenefit,
    });
  }

  function updatePasswordField(
    field: "password" | "confirmPassword",
    nextValue: string,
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
      const result = await saveEmployeeActivateStep(values);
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
      <section className={styles.section} aria-labelledby="employee-basic-info">
        <h3
          id="employee-basic-info"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.basicInfoHeading}
        </h3>

        <div className={styles.rowTwo}>
          <InputField
            id="employee-company-email"
            type="email"
            label={stepConfig.emailLabel}
            placeholder={stepConfig.emailPlaceholder}
            value={values.companyEmail}
            onChange={(e) =>
              handleIdentityChange("companyEmail", e.target.value)
            }
            autoComplete="email"
            required
          />
          <InputField
            id="employee-invitation-code"
            label={stepConfig.codeLabel}
            placeholder={stepConfig.codePlaceholder}
            helperText={stepConfig.codeHelperText}
            value={values.invitationCode}
            onChange={(e) =>
              handleIdentityChange("invitationCode", e.target.value)
            }
            required
          />
        </div>

        <div className={styles.verifyCard} aria-live="polite">
          <div className={styles.verifyHeader}>
            <div className={styles.verifyTitleRow}>
              <Icon
                name="check-circle"
                size={18}
                className={styles.verifyIcon}
              />
              <h4 className={`${styles.verifyTitle} type-label-medium-medium`}>
                {values.verifiedBenefit
                  ? stepConfig.verifiedTitle
                  : stepConfig.verifyPromptTitle}
              </h4>
            </div>
            <p className={`${styles.verifySubtitle} type-paragraph-small`}>
              {values.verifiedBenefit
                ? stepConfig.verifiedSubtitle
                : stepConfig.verifyPromptSubtitle}
            </p>
          </div>

          {values.verifiedBenefit && (
            <EmployeeBenefitDetailsBox
              benefit={values.verifiedBenefit}
              supportPrompt={stepConfig.supportPrompt}
              supportLinkLabel={stepConfig.supportLinkLabel}
              supportHref={stepConfig.supportHref}
            />
          )}
        </div>
      </section>

      <PasswordFieldsSection
        idPrefix="employee"
        heading={stepConfig.passwordSectionHeading}
        password={values.password}
        confirmPassword={values.confirmPassword}
        passwordPlaceholder={stepConfig.passwordPlaceholder}
        passwordRequirementText={stepConfig.passwordRequirementText}
        confirmPasswordPlaceholder={stepConfig.confirmPasswordPlaceholder}
        confirmPasswordHelperText={stepConfig.confirmPasswordHelperText}
        confirmPasswordMatchedText={stepConfig.confirmPasswordMatchedText}
        onPasswordChange={(next) => updatePasswordField("password", next)}
        onConfirmPasswordChange={(next) =>
          updatePasswordField("confirmPassword", next)
        }
      />

      <div className={styles.privacyBanner} role="note">
        <div className={styles.privacyTitleRow}>
          <Icon name="lock" size={14} className={styles.privacyIcon} />
          <strong className={`${styles.privacyTitle} type-label-medium-medium`}>
            {stepConfig.privacyTitle}
          </strong>
        </div>
        <p className={`${styles.privacyDesc} type-paragraph-small`}>
          {stepConfig.privacyDescription}
        </p>
      </div>
    </OnboardingStepShell>
  );
}
