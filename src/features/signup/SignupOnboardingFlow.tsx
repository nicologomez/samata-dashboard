"use client";

import { useEffect, useRef, useState, type WheelEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Icon, IconIllustration } from "@/components/ui/Icon";
import { TileButtonsBig } from "@/components/ui/TileButtonsBig";
import type {
  EmployerOnboardingDraft,
  SignupPageData,
  SignupPathOption,
  SignupRoleId,
} from "@/types/signup";
import { EmployerAccountStep } from "./EmployerAccountStep";
import { EmployerBillingStep } from "./EmployerBillingStep";
import { EmployerCompanyStep } from "./EmployerCompanyStep";
import { EmployerInviteStep } from "./EmployerInviteStep";
import { EmployerPlanStep } from "./EmployerPlanStep";
import { EmployerReviewStep } from "./EmployerReviewStep";
import { OnboardingSidebar } from "./OnboardingSidebar";
import styles from "./SignupOnboardingFlow.module.css";

type SignupStage = "select" | "employer-onboarding" | "employer-success";

type Props = {
  data: SignupPageData;
};

/** Interactive Create Account landing and pinned-sidebar multi-step onboarding drawer. */
export function SignupOnboardingFlow({ data }: Props) {
  const [selectedRole, setSelectedRole] = useState<SignupRoleId | null>(null);
  const [stage, setStage] = useState<SignupStage>("select");
  const [successRedirectHref, setSuccessRedirectHref] = useState("/");
  const [employerDraft, setEmployerDraft] = useState<EmployerOnboardingDraft>(
    () => ({
      ...data.initialDrafts.employer,
    }),
  );

  const mainPaneRef = useRef<HTMLDivElement>(null);
  const isExpanded = stage === "employer-onboarding";
  const currentStep = employerDraft.currentStep;

  useEffect(() => {
    if (isExpanded && mainPaneRef.current) {
      mainPaneRef.current.scrollTop = 0;
    }
  }, [currentStep, isExpanded]);

  function handleSelectPath(path: SignupPathOption) {
    setSelectedRole(path.id);

    if (path.id === "employer" && path.onboardingReady) {
      setStage("employer-onboarding");
    }
  }

  function handleExpandFromCue() {
    if (selectedRole === "employer") {
      setStage("employer-onboarding");
    }
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    if (!isExpanded && selectedRole === "employer" && event.deltaY > 24) {
      setStage("employer-onboarding");
    }
  }

  function goToStep(step: EmployerOnboardingDraft["currentStep"]) {
    setEmployerDraft((prev) => ({ ...prev, currentStep: step }));
  }

  const activeStepMeta =
    data.employerSetup.steps.find((s) => s.stepNumber === currentStep) ??
    data.employerSetup.steps[0];

  if (stage === "employer-success") {
    const reviewStepConfig = data.employerSetup.reviewStep;
    return (
      <div className={styles.workspace}>
        <section
          className={styles.successStage}
          aria-labelledby="signup-success-heading"
        >
          <div className={styles.successCard}>
            <div className={styles.successHero}>
              <IconIllustration
                name={reviewStepConfig.successIllustration}
                size={172}
              />
              <div className={styles.successCopy}>
                <h1
                  id="signup-success-heading"
                  className={`${styles.successTitle} type-heading-alt-regular-h2`}
                >
                  {reviewStepConfig.successHeading}
                </h1>
                <p className={`${styles.successSubtitle} type-paragraph-medium`}>
                  {reviewStepConfig.successSubheading}
                </p>
              </div>
            </div>

            <div className={styles.successActions}>
              <Button href={successRedirectHref} variant="primary" size="md">
                {reviewStepConfig.successPrimaryLabel}
              </Button>
              <Button href="/support" variant="secondary" size="md">
                {reviewStepConfig.successSecondaryLabel}
              </Button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={styles.workspace} onWheel={handleWheel}>
      <div
        className={styles.stage}
        data-expanded={isExpanded ? "true" : "false"}
      >
        <section
          className={styles.heroSection}
          aria-labelledby="signup-hero-title"
          aria-hidden={isExpanded}
          inert={isExpanded ? true : undefined}
        >
          <div className={styles.heroMain}>
            <div className={styles.heroHeader}>
              <h1 id="signup-hero-title" className={styles.heroTitle}>
                <span className="type-display-small">
                  {data.heroTitleLead}{" "}
                </span>
                <em className={`${styles.heroAccent} type-display-alt-small`}>
                  {data.heroTitleAccent}
                </em>
              </h1>
              <p className={`${styles.heroSubtitle} type-paragraph-large`}>
                {data.heroSubtitle}
              </p>
            </div>

            <div
              className={styles.pathGrid}
              role="group"
              aria-label="Account role options"
            >
              {data.paths.map((path) => (
                <TileButtonsBig
                  key={path.id}
                  title={path.title}
                  subtitle={path.subtitle}
                  illustration={path.illustration}
                  selected={selectedRole === path.id}
                  onClick={() => handleSelectPath(path)}
                />
              ))}
            </div>
          </div>

          <div className={styles.scrollArea}>
            <button
              type="button"
              className={styles.scrollCue}
              onClick={handleExpandFromCue}
            >
              <span className="type-label-medium-medium">
                {data.scrollCueLabel}
              </span>
              <Icon name="mouse" size={20} className={styles.scrollCueIcon} />
            </button>
          </div>
        </section>

        <section
          className={styles.sheet}
          aria-label="Account onboarding setup"
          aria-hidden={!isExpanded}
        >
          {!isExpanded && (
            <div className={styles.sheetHandleArea}>
              <button
                type="button"
                className={styles.sheetHandleButton}
                aria-label="Continue to onboarding step"
                onClick={handleExpandFromCue}
              >
                <span className={styles.sheetHandle} aria-hidden="true" />
              </button>
            </div>
          )}

          <div
            className={styles.sheetBody}
            inert={!isExpanded ? true : undefined}
          >
            <OnboardingSidebar
              flowOverline={data.employerSetup.flowOverline}
              currentStep={currentStep}
              totalSteps={data.employerSetup.totalSteps}
              stepTitle={
                activeStepMeta?.stepTitle ?? data.employerSetup.stepTitle
              }
              steps={data.employerSetup.steps}
              copyrightText={data.copyrightText}
              privacyLabel={data.privacyLabel}
              privacyHref={data.privacyHref}
              termsLabel={data.termsLabel}
              termsHref={data.termsHref}
            />

            <div ref={mainPaneRef} className={styles.mainPane}>
              {currentStep === 1 && (
                <EmployerCompanyStep
                  config={data.employerSetup}
                  values={employerDraft.company}
                  onChange={(company) =>
                    setEmployerDraft((prev) => ({ ...prev, company }))
                  }
                  onBack={() => setStage("select")}
                  onContinue={() => goToStep(2)}
                />
              )}

              {currentStep === 2 && (
                <EmployerAccountStep
                  config={data.employerSetup}
                  values={employerDraft.account}
                  onChange={(account) =>
                    setEmployerDraft((prev) => ({ ...prev, account }))
                  }
                  onBack={() => goToStep(1)}
                  onContinue={() => goToStep(3)}
                />
              )}

              {currentStep === 3 && (
                <EmployerPlanStep
                  config={data.employerSetup}
                  values={employerDraft.plan}
                  onChange={(plan) =>
                    setEmployerDraft((prev) => ({ ...prev, plan }))
                  }
                  onBack={() => goToStep(2)}
                  onContinue={() => goToStep(4)}
                />
              )}

              {currentStep === 4 && (
                <EmployerBillingStep
                  config={data.employerSetup}
                  values={employerDraft.billing}
                  onChange={(billing) =>
                    setEmployerDraft((prev) => ({ ...prev, billing }))
                  }
                  onBack={() => goToStep(3)}
                  onContinue={() => goToStep(5)}
                />
              )}

              {currentStep === 5 && (
                <EmployerInviteStep
                  config={data.employerSetup}
                  values={employerDraft.invite}
                  onChange={(invite) =>
                    setEmployerDraft((prev) => ({ ...prev, invite }))
                  }
                  onBack={() => goToStep(4)}
                  onContinue={() => goToStep(6)}
                />
              )}

              {currentStep === 6 && (
                <EmployerReviewStep
                  config={data.employerSetup}
                  draft={employerDraft}
                  onChange={setEmployerDraft}
                  onBack={() => goToStep(5)}
                  onEditInvites={() => goToStep(5)}
                  onSuccess={(redirectPath) => {
                    setSuccessRedirectHref(redirectPath);
                    setStage("employer-success");
                  }}
                />
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
