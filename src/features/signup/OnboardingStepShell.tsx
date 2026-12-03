import type { FormEvent, ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import styles from "./OnboardingStepShell.module.css";

type Props = {
  overline: string;
  heading: string;
  subheading: string;
  canContinue: boolean;
  isSubmitting?: boolean;
  continueLabel?: string;
  continueVariant?: "primary" | "secondary";
  submittingLabel?: string;
  feedback?: {
    tone: "success" | "error";
    text: string;
  } | null;
  onBack: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
};

/** Shared onboarding step frame owning intro copy, status feedback, and the Figma 1836:52115 Back/Continue footer. */
export function OnboardingStepShell({
  overline,
  heading,
  subheading,
  canContinue,
  isSubmitting = false,
  continueLabel = "Continue",
  continueVariant = "primary",
  submittingLabel = "Saving...",
  feedback = null,
  onBack,
  onSubmit,
  children,
}: Props) {
  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <div className={styles.intro}>
        <span className={`${styles.overline} type-overlines-medium`}>
          {overline}
        </span>
        <h1 className={`${styles.heading} type-heading-h4`}>{heading}</h1>
        <p className={`${styles.subheading} type-paragraph-medium`}>
          {subheading}
        </p>
      </div>

      <div className={styles.body}>{children}</div>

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
            variant={continueVariant}
            size="sm"
            disabled={!canContinue || isSubmitting}
          >
            {isSubmitting ? submittingLabel : continueLabel}
          </Button>
        </div>
      </footer>
    </form>
  );
}
