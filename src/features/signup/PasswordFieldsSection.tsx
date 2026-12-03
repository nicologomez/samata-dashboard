"use client";

import { useState } from "react";
import { InputField } from "@/components/ui/FormControls";
import { evaluatePasswordStrength } from "@/services/signupService";
import styles from "./EmployerAccountStep.module.css";

const STRENGTH_TONE_BY_SCORE = {
  0: "empty",
  1: "weak",
  2: "fair",
  3: "good",
  4: "strong",
} as const;

type Props = {
  idPrefix: string;
  heading: string;
  password: string;
  confirmPassword: string;
  passwordPlaceholder: string;
  passwordRequirementText: string;
  confirmPasswordPlaceholder: string;
  confirmPasswordHelperText: string;
  confirmPasswordMatchedText?: string;
  onPasswordChange: (next: string) => void;
  onConfirmPasswordChange: (next: string) => void;
};

/** Shared Create a password + 4-bar strength section reused across Employer Step 2 and Employee Step 1. */
export function PasswordFieldsSection({
  idPrefix,
  heading,
  password,
  confirmPassword,
  passwordPlaceholder,
  passwordRequirementText,
  confirmPasswordPlaceholder,
  confirmPasswordHelperText,
  confirmPasswordMatchedText,
  onPasswordChange,
  onConfirmPasswordChange,
}: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const strength = evaluatePasswordStrength(password);
  const strengthTone = STRENGTH_TONE_BY_SCORE[strength.score];
  const isMatched =
    confirmPassword.length > 0 && password === confirmPassword;
  const confirmHelper =
    isMatched && confirmPasswordMatchedText
      ? confirmPasswordMatchedText
      : confirmPasswordHelperText;

  return (
    <section
      className={styles.section}
      aria-labelledby={`${idPrefix}-password-section`}
    >
      <h3
        id={`${idPrefix}-password-section`}
        className={`${styles.sectionHeading} type-label-medium-medium`}
      >
        {heading}
      </h3>

      <div className={styles.rowTwo}>
        <div className={styles.passwordFieldGroup}>
          <InputField
            id={`${idPrefix}-password`}
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder={passwordPlaceholder}
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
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
            {passwordRequirementText}
          </p>
        </div>

        <InputField
          id={`${idPrefix}-confirm-password`}
          label="Confirm Password"
          type={showConfirmPassword ? "text" : "password"}
          placeholder={confirmPasswordPlaceholder}
          helperText={confirmHelper}
          value={confirmPassword}
          onChange={(e) => onConfirmPasswordChange(e.target.value)}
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
  );
}
