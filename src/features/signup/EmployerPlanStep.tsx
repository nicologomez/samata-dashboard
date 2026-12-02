"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import {
  buildDefaultEligibilityForPlan,
  isEmployerPlanStepValid,
  saveEmployerPlanStep,
} from "@/services/signupService";
import type {
  EligibilityCategoryKey,
  EligibilityCategoryRule,
  EmployerOnboardingConfig,
  EmployerPlanOption,
  EmployerPlanSelectionValues,
} from "@/types/signup";
import { OnboardingStepShell } from "./OnboardingStepShell";
import styles from "./EmployerPlanStep.module.css";

type Props = {
  config: EmployerOnboardingConfig;
  values: EmployerPlanSelectionValues;
  onChange: (next: EmployerPlanSelectionValues) => void;
  onBack: () => void;
  onContinue: () => void;
};

/** Employer Setup Step 3 of 6 ("Pick a session plan") matching Figma 1836:52678 and 2083:42768. */
export function EmployerPlanStep({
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

  const stepConfig = config.planStep;
  const selectedPlan =
    config.plans.find((plan) => plan.id === values.planId) ?? null;
  const canContinue = isEmployerPlanStepValid(values);

  function handleSelectPlan(plan: EmployerPlanOption) {
    setFeedback(null);
    onChange({
      ...values,
      planId: plan.id,
      eligibility: buildDefaultEligibilityForPlan(plan),
    });
  }

  function handleAdjustEligibility(
    rule: EligibilityCategoryRule,
    delta: -1 | 1,
  ) {
    setFeedback(null);
    const current = values.eligibility[rule.key];
    const nextValue = Math.min(rule.max, Math.max(rule.min, current + delta));
    onChange({
      ...values,
      eligibility: {
        ...values.eligibility,
        [rule.key]: nextValue,
      },
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await saveEmployerPlanStep(values);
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

  const leftRules = selectedPlan?.eligibilityRules.slice(0, 2) ?? [];
  const rightRules = selectedPlan?.eligibilityRules.slice(2, 4) ?? [];

  function renderEligibilityRow(rule: EligibilityCategoryRule) {
    const count = values.eligibility[rule.key as EligibilityCategoryKey];
    const displayValue = count === 0 ? "None" : String(count);

    return (
      <div key={rule.key} className={styles.eligibilityRow}>
        <span className={`${styles.eligibilityLabel} type-paragraph-small`}>
          {rule.label}
        </span>

        {!rule.editable ? (
          <span className={`${styles.staticPill} type-label-medium-small`}>
            {count} sessions
          </span>
        ) : (
          <div
            className={styles.stepperPill}
            role="group"
            aria-label={`${rule.label} annual sessions`}
          >
            <button
              type="button"
              className={styles.stepperBtn}
              aria-label={`Decrease ${rule.label} sessions`}
              disabled={count <= rule.min}
              onClick={() => handleAdjustEligibility(rule, -1)}
            >
              <Icon name="minus" size={14} />
            </button>
            <span className={`${styles.stepperValue} type-label-medium-small`}>
              {displayValue}
            </span>
            <button
              type="button"
              className={styles.stepperBtn}
              aria-label={`Increase ${rule.label} sessions`}
              disabled={count >= rule.max}
              onClick={() => handleAdjustEligibility(rule, 1)}
            >
              <Icon name="plus" size={14} />
            </button>
          </div>
        )}
      </div>
    );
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
      <section className={styles.section} aria-labelledby="samata-plans-heading">
        <h3
          id="samata-plans-heading"
          className={`${styles.sectionHeading} type-label-medium-medium`}
        >
          {stepConfig.sectionHeading}
        </h3>

        <div className={styles.plansStack}>
          <div
            className={styles.plansGrid}
            role="radiogroup"
            aria-label={stepConfig.sectionHeading}
          >
            {config.plans.map((plan) => {
              const isSelected = values.planId === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  data-selected={isSelected ? "true" : "false"}
                  className={styles.planCard}
                  onClick={() => handleSelectPlan(plan)}
                >
                  {plan.recommended && (
                    <span
                      className={`${styles.recommendedBadge} type-label-medium-small`}
                    >
                      Recommended
                    </span>
                  )}

                  <div className={styles.planHeader}>
                    <Icon
                      name={plan.icon}
                      size={40}
                      className={styles.planIcon}
                    />
                    <div className={styles.planTitleGroup}>
                      <span
                        className={`${styles.planOverline} type-overlines-medium`}
                      >
                        {plan.overline}
                      </span>
                      <strong
                        className={`${styles.planHeadline} type-heading-alt-regular-h4`}
                      >
                        {plan.headline}
                      </strong>
                      <span
                        className={`${styles.planSubline} type-paragraph-small`}
                      >
                        {plan.subline}
                      </span>
                    </div>
                  </div>

                  <ul className={styles.featureList}>
                    {plan.highlights.map((item) => (
                      <li key={item} className={styles.featureItem}>
                        <span className={styles.checkWrap} aria-hidden="true">
                          <span className={styles.checkCircle}>
                            <Icon name="check" size={12} />
                          </span>
                        </span>
                        <span
                          className={`${styles.featureText} type-paragraph-small`}
                        >
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>

          {selectedPlan && (
            <>
              <div className={styles.pointerRow} aria-hidden="true">
                {config.plans.map((plan) => (
                  <div key={plan.id} className={styles.pointerSlot}>
                    {values.planId === plan.id && (
                      <span className={styles.pointerTriangle} />
                    )}
                  </div>
                ))}
              </div>

              <div className={styles.eligibilityCard}>
                <div className={styles.eligibilityHeader}>
                  <h4
                    className={`${styles.eligibilityTitle} type-label-medium-medium`}
                  >
                    {stepConfig.eligibilityHeading}
                  </h4>
                  <p
                    className={`${styles.eligibilitySubtitle} type-paragraph-small`}
                  >
                    {stepConfig.eligibilitySubheading}
                  </p>
                </div>

                <div className={styles.eligibilityMatrix}>
                  <div className={styles.eligibilityColumn}>
                    {leftRules.map(renderEligibilityRow)}
                  </div>
                  <div className={styles.eligibilityColumn}>
                    {rightRules.map(renderEligibilityRow)}
                  </div>
                </div>
              </div>
            </>
          )}

          <div className={styles.footnoteRow}>
            <Icon name="info" size={16} className={styles.footnoteIcon} />
            <p className={`${styles.footnoteText} type-paragraph-xsmall`}>
              {stepConfig.footnote}
            </p>
          </div>
        </div>
      </section>
    </OnboardingStepShell>
  );
}
