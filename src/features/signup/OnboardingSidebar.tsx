import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { OnboardingStepItem } from "@/types/signup";
import styles from "./OnboardingSidebar.module.css";

type Props = {
  flowOverline: string;
  currentStep: number;
  totalSteps: number;
  stepTitle: string;
  steps: readonly OnboardingStepItem[];
  copyrightText: string;
  privacyLabel: string;
  privacyHref: string;
  termsLabel: string;
  termsHref: string;
};

/** Left onboarding progress rail displaying flow step progress, step list, and legal links. */
export function OnboardingSidebar({
  flowOverline,
  currentStep,
  totalSteps,
  stepTitle,
  steps,
  copyrightText,
  privacyLabel,
  privacyHref,
  termsLabel,
  termsHref,
}: Props) {
  return (
    <aside className={styles.sidebar} aria-label="Onboarding steps">
      <div className={styles.topBlock}>
        <div className={styles.headerGroup}>
          <span className={`${styles.overline} type-overlines-medium`}>
            {flowOverline}
          </span>
          <div className={styles.progressRow}>
            <span className={`${styles.stepCounter} type-heading-alt-medium-h6`}>
              Step {currentStep} of {totalSteps}
            </span>
            <ProgressBar
              label={`Step ${currentStep} of ${totalSteps}`}
              value={currentStep}
              max={totalSteps}
              trackTone="muted"
              className={styles.progressBar}
            />
          </div>
          <h2 className={`${styles.title} type-heading-h4`}>{stepTitle}</h2>
        </div>

        <ol className={styles.stepList}>
          {steps.map((step) => {
            const status =
              step.stepNumber < currentStep
                ? "completed"
                : step.stepNumber === currentStep
                  ? "active"
                  : "upcoming";

            return (
              <li key={step.stepNumber} className={styles.stepItem}>
                <span
                  className={`${styles.stepBadge} type-label-medium-semibold`}
                  data-status={status}
                  aria-current={status === "active" ? "step" : undefined}
                >
                  {status === "completed" ? (
                    <Icon name="check" size={14} />
                  ) : (
                    step.stepNumber
                  )}
                </span>
                <span
                  className={`${styles.stepLabel} type-label-medium-regular`}
                  data-status={status}
                >
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <footer className={styles.footer}>
        <p className={`${styles.copyright} type-paragraph-xsmall`}>
          {copyrightText}
        </p>
        <div className={styles.legalLinks}>
          <Link
            href={privacyHref}
            className={`${styles.legalLink} type-paragraph-xsmall`}
          >
            {privacyLabel}
          </Link>
          <Link
            href={termsHref}
            className={`${styles.legalLink} type-paragraph-xsmall`}
          >
            {termsLabel}
          </Link>
        </div>
      </footer>
    </aside>
  );
}
